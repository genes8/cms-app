import { NextRequest, NextResponse } from "next/server"
import { aiService } from "@/lib/ai-service"
import { auth } from "@/lib/auth"
import DOMPurify from 'isomorphic-dompurify'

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

    // Get URL parameters
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')

    // Get all templates
    const templates = await aiService.getTemplates()

    // Filter by category if specified
    const filteredTemplates = category 
      ? templates.filter(t => t.category.toLowerCase() === category.toLowerCase())
      : templates

    return NextResponse.json({
      success: true,
      data: {
        templates: filteredTemplates,
        categories: [...new Set(templates.map(t => t.category))],
        total: filteredTemplates.length
      }
    })
  } catch (error) {
    console.error("AI Templates API Error:", error)
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    )
  }
}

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
    const { templateId, variables } = body

    if (!templateId) {
      return NextResponse.json(
        { 
          success: false, 
          error: "Template ID is required",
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

    if (!variables || typeof variables !== 'object') {
      return NextResponse.json(
        { 
          success: false, 
          error: "Variables object is required",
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

    // Sanitize all variable values
    const sanitizedVariables: Record<string, string> = {}
    Object.entries(variables).forEach(([key, value]) => {
      if (typeof value === 'string') {
        sanitizedVariables[key] = DOMPurify.sanitize(value, { 
          ALLOWED_TAGS: [],
          ALLOWED_ATTR: [] 
        })
      }
    })

    // Generate content from template
    const result = await aiService.generateFromTemplate(templateId, sanitizedVariables)

    // Sanitize AI-generated content
    if (result.success && result.data.content) {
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
    console.error("AI Template Generation API Error:", error)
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