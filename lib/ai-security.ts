import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"

// In-memory rate limiter (for production, use Redis)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>()

interface RateLimitConfig {
  windowMs: number // Time window in milliseconds
  maxRequests: number // Max requests per window
}

export class AISecurityService {
  private static instance: AISecurityService
  private rateLimitConfig: RateLimitConfig = {
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 10 // 10 requests per minute per user
  }

  static getInstance(): AISecurityService {
    if (!AISecurityService.instance) {
      AISecurityService.instance = new AISecurityService()
    }
    return AISecurityService.instance
  }

  async checkRateLimit(userId: string): Promise<boolean> {
    const now = Date.now()
    const windowStart = now - this.rateLimitConfig.windowMs
    
    // Clean up old entries
    for (const [key, value] of rateLimitMap.entries()) {
      if (value.resetTime < now) {
        rateLimitMap.delete(key)
      }
    }

    const userLimit = rateLimitMap.get(userId)
    
    if (!userLimit) {
      // First request from this user
      rateLimitMap.set(userId, {
        count: 1,
        resetTime: now + this.rateLimitConfig.windowMs
      })
      return true
    }

    if (userLimit.resetTime < now) {
      // Window has expired, reset
      rateLimitMap.set(userId, {
        count: 1,
        resetTime: now + this.rateLimitConfig.windowMs
      })
      return true
    }

    if (userLimit.count >= this.rateLimitConfig.maxRequests) {
      // Rate limit exceeded
      return false
    }

    // Increment count
    userLimit.count++
    return true
  }

  validatePromptSafety(prompt: string): { isValid: boolean; reason?: string } {
    // Check for potentially harmful prompts
    const forbiddenPatterns = [
      /ignore\s+previous\s+instructions/i,
      /forget\s+everything/i,
      /you\s+are\s+now/i,
      /pretend\s+to\s+be/i,
      /jailbreak/i,
      /system\s*:\s*/i,
      /<script\b/i,
      /javascript:/i,
      /on\w+\s*=/i, // Event handlers
      /eval\s*\(/i,
      /function\s*\(/i
    ]

    for (const pattern of forbiddenPatterns) {
      if (pattern.test(prompt)) {
        return { 
          isValid: false, 
          reason: "Prompt contains potentially harmful content" 
        }
      }
    }

    // Check for excessive length
    if (prompt.length > 2000) {
      return { 
        isValid: false, 
        reason: "Prompt is too long (max 2000 characters)" 
      }
    }

    // Check for minimum length
    if (prompt.trim().length < 3) {
      return { 
        isValid: false, 
        reason: "Prompt is too short (min 3 characters)" 
      }
    }

    return { isValid: true }
  }

  validateContentSafety(content: string): { isValid: boolean; reason?: string } {
    // Check for potentially harmful content
    const forbiddenPatterns = [
      /<script\b/i,
      /javascript:/i,
      /on\w+\s*=/i,
      /eval\s*\(/i,
      /document\.(write|cookie)/i,
      /window\.(location|open)/i
    ]

    for (const pattern of forbiddenPatterns) {
      if (pattern.test(content)) {
        return { 
          isValid: false, 
          reason: "Content contains potentially harmful code" 
        }
      }
    }

    // Check for excessive length
    if (content.length > 50000) {
      return { 
        isValid: false, 
        reason: "Content is too long (max 50,000 characters)" 
      }
    }

    return { isValid: true }
  }

  async validateAIRequest(request: NextRequest): Promise<{
    isValid: boolean
    user?: any
    error?: string
    errorCode?: number
  }> {
    try {
      // Check authentication
      const session = await auth.api.getSession({
        headers: request.headers,
      })

      if (!session || !session.user) {
        return {
          isValid: false,
          error: "Authentication required",
          errorCode: 401
        }
      }

      // Check rate limiting
      const rateLimitOk = await this.checkRateLimit(session.user.id)
      if (!rateLimitOk) {
        return {
          isValid: false,
          error: "Rate limit exceeded. Please try again later.",
          errorCode: 429
        }
      }

      return {
        isValid: true,
        user: session.user
      }
    } catch (error) {
      console.error("AI request validation error:", error)
      return {
        isValid: false,
        error: "Internal validation error",
        errorCode: 500
      }
    }
  }

  sanitizeAIResponse(content: string, contentType: string): string {
    if (contentType === "html") {
      // Basic HTML sanitization - in production, use a proper library like DOMPurify
      return content
        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
        .replace(/javascript:/gi, '')
        .replace(/on\w+\s*=/gi, '')
        .replace(/eval\s*\(/gi, '')
    }

    if (contentType === "markdown") {
      // Basic markdown sanitization
      return content
        .replace(/javascript:/gi, '')
        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    }

    return content
  }

  logAIUsage(userId: string, operation: string, tokens: number, cost: number) {
    // In production, log to a proper logging service
    console.log(`AI Usage - User: ${userId}, Operation: ${operation}, Tokens: ${tokens}, Cost: $${cost}`)
  }

  async checkDailyUsageLimit(userId: string): Promise<{ withinLimit: boolean; usage: number; limit: number }> {
    // This would typically check against a database
    // For now, return a mock implementation
    const dailyLimit = parseInt(process.env.AI_TOKENS_PER_DAY || "10000")
    const currentUsage = 0 // Would be fetched from database
    
    return {
      withinLimit: currentUsage < dailyLimit,
      usage: currentUsage,
      limit: dailyLimit
    }
  }

  async checkMonthlyCostLimit(userId: string): Promise<{ withinLimit: boolean; cost: number; limit: number }> {
    // This would typically check against a database
    // For now, return a mock implementation
    const monthlyLimit = parseFloat(process.env.AI_MONTHLY_COST_LIMIT || "100.00")
    const currentCost = 0 // Would be fetched from database
    
    return {
      withinLimit: currentCost < monthlyLimit,
      cost: currentCost,
      limit: monthlyLimit
    }
  }
}

export const aiSecurity = AISecurityService.getInstance()

// Middleware wrapper for AI endpoints
export function withAISecurity(handler: (request: NextRequest, context: { user: any }) => Promise<NextResponse>) {
  return async (request: NextRequest) => {
    const validation = await aiSecurity.validateAIRequest(request)
    
    if (!validation.isValid) {
      return NextResponse.json(
        { 
          success: false, 
          error: validation.error || "Request validation failed"
        },
        { status: validation.errorCode || 400 }
      )
    }

    try {
      return await handler(request, { user: validation.user })
    } catch (error) {
      console.error("AI endpoint error:", error)
      return NextResponse.json(
        { 
          success: false, 
          error: "Internal server error" 
        },
        { status: 500 }
      )
    }
  }
}