import { NextRequest, NextResponse } from "next/server"
import { aiService, type GenerateContentRequest } from "@/lib/ai-service"
import { aiSecurity } from "@/lib/ai-security"
import DOMPurify from 'isomorphic-dompurify'

export async function POST(request: NextRequest) {
  try {
    // Validate request with security middleware
    const validation = await aiSecurity.validateAIRequest(request)
    
    if (!validation.isValid) {
      return NextResponse.json(
        { success: false, error: validation.error },
        { status: validation.errorCode || 400 }
      )
    }

    const body = await request.json()
    
    // Validate prompt safety
    const promptValidation = aiSecurity.validatePromptSafety(body.prompt || "")
    if (!promptValidation.isValid) {
      return NextResponse.json(
        { success: false, error: promptValidation.reason },
        { status: 400 }
      )
    }
    
    // Validate request body
    const generateRequest: GenerateContentRequest = {
      prompt: body.prompt,
      contentType: body.contentType || "text",
      tone: body.tone || "professional",
      length: body.length || "medium",
      keywords: body.keywords,
      targetAudience: body.targetAudience,
      existingContent: body.existingContent,
    }

    // Sanitize input prompt to prevent injection attacks
    const sanitizedPrompt = DOMPurify.sanitize(generateRequest.prompt, { 
      ALLOWED_TAGS: [],
      ALLOWED_ATTR: [] 
    })
    
    generateRequest.prompt = sanitizedPrompt

    // Generate content using AI service
    const result = await aiService.generateContent(generateRequest)

    // Sanitize AI-generated content
    if (result.success) {
      result.data.content = aiSecurity.sanitizeAIResponse(
        result.data.content, 
        generateRequest.contentType
      )
      
      // Log usage for monitoring
      aiSecurity.logAIUsage(
        validation.user.id,
        'generate_content',
        result.usage.tokens,
        result.usage.cost
      )
    }

    return NextResponse.json(result)
  } catch (error) {
    console.error("AI Copywriter API Error:", error)
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : "Internal server error",
        data: {
          content: "",
          suggestions: [],
          seoScore: 0,
          wordCount: 0,
          readabilityScore: 0,
        },
        usage: { tokens: 0, cost: 0 }
      },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    // Validate request with security middleware
    const validation = await aiSecurity.validateAIRequest(request)
    
    if (!validation.isValid) {
      return NextResponse.json(
        { success: false, error: validation.error },
        { status: validation.errorCode || 400 }
      )
    }

    // Return API information and usage limits
    const dailyLimit = await aiSecurity.checkDailyUsageLimit(validation.user.id)
    const monthlyLimit = await aiSecurity.checkMonthlyCostLimit(validation.user.id)
    return NextResponse.json({
      success: true,
      data: {
        service: "AI Copywriter",
        version: "1.0.0",
        features: [
          "Content Generation",
          "Content Improvement", 
          "SEO Optimization",
          "Template-based Generation"
        ],
        limits: {
          maxPromptLength: 1000,
          maxContentLength: 10000,
          supportedContentTypes: ["text", "html", "markdown"],
          supportedTones: ["formal", "casual", "professional", "marketing"],
          supportedLengths: ["short", "medium", "long"],
          dailyTokens: {
            used: dailyLimit.usage,
            limit: dailyLimit.limit,
            remaining: dailyLimit.limit - dailyLimit.usage
          },
          monthlyCost: {
            used: monthlyLimit.cost,
            limit: monthlyLimit.limit,
            remaining: monthlyLimit.limit - monthlyLimit.cost
          }
        }
      }
    })
  } catch (error) {
    console.error("AI Copywriter API Info Error:", error)
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    )
  }
}