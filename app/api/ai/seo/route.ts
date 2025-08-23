import { NextRequest, NextResponse } from "next/server"
import { aiService, type SEOOptimizationRequest } from "@/lib/ai-service"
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
    const seoRequest: SEOOptimizationRequest = {
      content: body.content,
      targetKeywords: body.targetKeywords,
      metaTitle: body.metaTitle,
      metaDescription: body.metaDescription,
    }

    // Validate content length
    if (!seoRequest.content || seoRequest.content.length < 10) {
      return NextResponse.json(
        { 
          success: false, 
          error: "Content must be at least 10 characters long",
          data: {
            optimizedTitle: "",
            metaDescription: "",
            keywords: [],
            seoScore: 0,
            recommendations: [],
          },
          usage: { tokens: 0, cost: 0 }
        },
        { status: 400 }
      )
    }

    if (seoRequest.content.length > 10000) {
      return NextResponse.json(
        { 
          success: false, 
          error: "Content exceeds maximum length of 10,000 characters",
          data: {
            optimizedTitle: "",
            metaDescription: "",
            keywords: [],
            seoScore: 0,
            recommendations: [],
          },
          usage: { tokens: 0, cost: 0 }
        },
        { status: 400 }
      )
    }

    // Sanitize input content
    seoRequest.content = DOMPurify.sanitize(seoRequest.content, { 
      ALLOWED_TAGS: [],
      ALLOWED_ATTR: [] 
    })

    // Sanitize optional meta fields
    if (seoRequest.metaTitle) {
      seoRequest.metaTitle = DOMPurify.sanitize(seoRequest.metaTitle, { 
        ALLOWED_TAGS: [],
        ALLOWED_ATTR: [] 
      })
    }

    if (seoRequest.metaDescription) {
      seoRequest.metaDescription = DOMPurify.sanitize(seoRequest.metaDescription, { 
        ALLOWED_TAGS: [],
        ALLOWED_ATTR: [] 
      })
    }

    // Optimize SEO using AI service
    const result = await aiService.optimizeSEO(seoRequest)

    // Sanitize AI-generated SEO elements
    if (result.success) {
      result.data.optimizedTitle = DOMPurify.sanitize(result.data.optimizedTitle, { 
        ALLOWED_TAGS: [],
        ALLOWED_ATTR: [] 
      })
      
      result.data.metaDescription = DOMPurify.sanitize(result.data.metaDescription, { 
        ALLOWED_TAGS: [],
        ALLOWED_ATTR: [] 
      })

      // Sanitize keywords
      result.data.keywords = result.data.keywords.map(keyword => 
        DOMPurify.sanitize(keyword, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] })
      )

      // Sanitize recommendations
      result.data.recommendations = result.data.recommendations.map(rec => 
        DOMPurify.sanitize(rec, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] })
      )
    }

    return NextResponse.json(result)
  } catch (error) {
    console.error("AI SEO Optimization API Error:", error)
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : "Internal server error",
        data: {
          optimizedTitle: "",
          metaDescription: "",
          keywords: [],
          seoScore: 0,
          recommendations: [],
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
        service: "AI SEO Optimization",
        version: "1.0.0",
        features: [
          "Title optimization",
          "Meta description generation",
          "Keyword extraction",
          "SEO score calculation",
          "Actionable recommendations"
        ],
        limits: {
          minContentLength: 10,
          maxContentLength: 10000,
          maxTitleLength: 60,
          maxDescriptionLength: 160,
          maxKeywords: 10
        },
        bestPractices: {
          titleLength: "50-60 characters",
          descriptionLength: "150-160 characters",
          keywordDensity: "1-3% for primary keywords",
          contentLength: "300+ words for better SEO"
        }
      }
    })
  } catch (error) {
    console.error("AI SEO Optimization API Info Error:", error)
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    )
  }
}