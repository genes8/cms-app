import { type NextRequest, NextResponse } from "next/server"
import { DatabaseContentService } from "@/lib/database"
import { validateUpdateContent, formatValidationErrors } from "@/lib/validation"

// GET /api/content/[slug] - Get content by slug
export async function GET(request: NextRequest, { params }: { params: { slug: string } }) {
  try {
    const { slug } = params
    const item = DatabaseContentService.getContentBySlug(slug)

    if (!item || item.status !== "published") {
      return NextResponse.json(
        {
          success: false,
          error: "Content not found",
        },
        { status: 404 },
      )
    }

    // Convert to client format
    const clientContent = {
      id: item.id,
      title: item.title,
      content: item.content,
      type: item.type,
      status: item.status,
      createdAt: item.created_at,
      updatedAt: item.updated_at,
      tags: item.tags || [],
      slug: item.slug
    }

    return NextResponse.json({
      success: true,
      data: clientContent,
    })
  } catch (error) {
    console.error('Content fetch by slug error:', error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch content",
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 },
    )
  }
}

// PUT /api/content/[slug] - Update content by slug (admin only)
export async function PUT(request: NextRequest, { params }: { params: { slug: string } }) {
  try {
    const { slug } = params
    
    // Validate slug parameter
    if (!slug || typeof slug !== 'string' || slug.trim().length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid slug parameter",
        },
        { status: 400 },
      )
    }
    
    const body = await request.json()
    
    // Validate request body
    const validationResult = validateUpdateContent(body)
    
    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid content data",
          validation: formatValidationErrors(validationResult.error)
        },
        { status: 400 }
      )
    }
    
    const data = validationResult.data
    const item = DatabaseContentService.getContentBySlug(slug)

    if (!item) {
      return NextResponse.json(
        {
          success: false,
          error: "Content not found",
        },
        { status: 404 },
      )
    }

    const updatedContent = DatabaseContentService.updateContent(item.id, data)

    if (!updatedContent) {
      return NextResponse.json(
        {
          success: false,
          error: "Failed to update content",
        },
        { status: 500 },
      )
    }

    // Convert to client format
    const clientContent = {
      id: updatedContent.id,
      title: updatedContent.title,
      content: updatedContent.content,
      type: updatedContent.type,
      status: updatedContent.status,
      createdAt: updatedContent.created_at,
      updatedAt: updatedContent.updated_at,
      publishedAt: updatedContent.published_at,
      tags: updatedContent.tags || [],
      slug: updatedContent.slug,
      excerpt: updatedContent.excerpt,
      authorId: updatedContent.author_id
    }

    return NextResponse.json({
      success: true,
      data: clientContent,
    })
  } catch (error) {
    console.error('Content update error:', error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to update content",
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 },
    )
  }
}

// DELETE /api/content/[slug] - Delete content by slug (admin only)
export async function DELETE(request: NextRequest, { params }: { params: { slug: string } }) {
  try {
    const { slug } = params
    const item = DatabaseContentService.getContentBySlug(slug)

    if (!item) {
      return NextResponse.json(
        {
          success: false,
          error: "Content not found",
        },
        { status: 404 },
      )
    }

    const deleted = DatabaseContentService.deleteContent(item.id)

    if (!deleted) {
      return NextResponse.json(
        {
          success: false,
          error: "Failed to delete content",
        },
        { status: 500 },
      )
    }

    return NextResponse.json({
      success: true,
      message: "Content deleted successfully",
    })
  } catch (error) {
    console.error('Content deletion error:', error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to delete content",
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 },
    )
  }
}
