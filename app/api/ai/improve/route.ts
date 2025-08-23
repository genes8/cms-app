import { NextRequest, NextResponse } from "next/server"
import { aiService, type ImproveContentRequest } from "@/lib/ai-service"
import { auth } from "@/lib/auth"
import DOMPurify from 'isomorphic-dompurify'

export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const session = await auth.api.getSession({
      headers: request.headers,
    })

    if (!session) {
      return NextResponse.json(
        { success: false, error: "Authentication required" },
        { status: 401 }
      )
    }

    const body = await request.json()
    
    // Validate request body
    const improveRequest: ImproveContentRequest = {
      content: body.content,
      contentType: body.contentType || "text",
      improvementType: body.improvementType || "all",
      targetTone: body.targetTone,
    }

    // Validate content length
    if (!improveRequest.content || improveRequest.content.length < 10) {
      return NextResponse.json(
        { 
          success: false, 
          error: "Content must be at least 10 characters long",
          data: {
            content: "",
            suggestions: [],
            seoScore: 0,
            wordCount: 0,
            readabilityScore: 0,
          },
          usage: { tokens: 0, cost: 0 }
        },
        { status: 400 }
      )
    }

    if (improveRequest.content.length > 10000) {
      return NextResponse.json(
        { 
          success: false, 
          error: "Content exceeds maximum length of 10,000 characters",
          data: {
            content: "",
            suggestions: [],
            seoScore: 0,
            wordCount: 0,
            readabilityScore: 0,
          },
          usage: { tokens: 0, cost: 0 }
        },
        { status: 400 }
      )
    }

    // Sanitize input content if it's HTML
    if (improveRequest.contentType === "html") {
      improveRequest.content = DOMPurify.sanitize(improveRequest.content, {
        ALLOWED_TAGS: [
          'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 
          'strong', 'em', 'u', 'ul', 'ol', 'li', 
          'a', 'br', 'blockquote', 'code', 'pre'
        ],
        ALLOWED_ATTR: ['href', 'title', 'target', 'rel']
      })
    }

    // Improve content using AI service
    const result = await aiService.improveContent(improveRequest)

    // Sanitize AI-improved content if it's HTML
    if (result.success && improveRequest.contentType === "html") {
      result.data.content = DOMPurify.sanitize(result.data.content, {
        ALLOWED_TAGS: [
          'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 
          'strong', 'em', 'u', 'ul', 'ol', 'li', 
          'a', 'br', 'blockquote', 'code', 'pre'
        ],
        ALLOWED_ATTR: ['href', 'title', 'target', 'rel']
      })
    }

    return NextResponse.json(result)
  } catch (error) {
    console.error("AI Content Improvement API Error:", error)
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
    // Check authentication
    const session = await auth.api.getSession({
      headers: request.headers,
    })

    if (!session) {
      return NextResponse.json(
        { success: false, error: "Authentication required" },
        { status: 401 }
      )
    }

    // Return API information
    return NextResponse.json({
      success: true,
      data: {
        service: "AI Content Improvement",
        version: "1.0.0",
        features: [
          "Grammar correction",
          "Clarity enhancement",
          "Engagement optimization",
          "SEO improvement",
          "All-in-one improvement"
        ],
        limits: {
          minContentLength: 10,
          maxContentLength: 10000,
          supportedContentTypes: ["text", "html", "markdown"],
          improvementTypes: ["grammar", "clarity", "engagement", "seo", "all"]
        }
      }
    })
  } catch (error) {
    console.error("AI Content Improvement API Info Error:", error)
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    )
  }
}