import { type NextRequest, NextResponse } from "next/server"
import { DatabaseContentService } from "@/lib/database"
import { validateContentFilters, validateCreateContent, formatValidationErrors } from "@/lib/validation"

// GET /api/content - Get all published content or filter by query params
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    
    // Validate query parameters
    const validationResult = validateContentFilters(searchParams)
    
    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid query parameters",
          validation: formatValidationErrors(validationResult.error)
        },
        { status: 400 }
      )
    }
    
    const filters = validationResult.data
    
    // Apply default status filtering for public API
    if (!filters.status && !filters.publishedOnly && !filters.includeDrafts && !filters.includeArchived) {
      filters.publishedOnly = true
    }
    
    // Handle 'all' status filter
    if (filters.status === 'all') {
      delete filters.status
      filters.includeDrafts = true
      filters.includeArchived = true
    }

    const content = DatabaseContentService.getAllContent(filters)
    const totalCount = DatabaseContentService.getContentCount(filters)

    // Convert to client format
    const clientContent = content.map(item => ({
      id: item.id,
      title: item.title,
      content: item.content,
      type: item.type,
      status: item.status,
      createdAt: item.created_at,
      updatedAt: item.updated_at,
      publishedAt: item.published_at,
      tags: item.tags || [],
      slug: item.slug,
      excerpt: item.excerpt,
      authorId: item.author_id
    }))

    return NextResponse.json({
      success: true,
      data: clientContent,
      count: clientContent.length,
      totalCount,
      filters: {
        applied: filters,
        available: {
          status: ['draft', 'published', 'archived'],
          type: ['text', 'html', 'markdown'],
          sortBy: ['created_at', 'updated_at', 'published_at', 'title', 'status', 'type'],
          sortOrder: ['asc', 'desc'],
          dateField: ['created_at', 'updated_at', 'published_at']
        }
      },
      pagination: {
        limit: filters.limit || clientContent.length,
        offset: filters.offset || 0,
        hasMore: (filters.offset || 0) + clientContent.length < totalCount
      }
    })
  } catch (error) {
    console.error('Content fetch error:', error)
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

// POST /api/content - Create new content (admin only)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validate request body
    const validationResult = validateCreateContent(body)
    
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

    // Generate slug if not provided
    const finalSlug = data.slug || data.title
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "")

    // For now, we'll use a default author_id since auth isn't fully integrated
    // TODO: Get real user ID from session when auth is properly integrated
    const authorId = DatabaseContentService.getDefaultUserId()

    const newContent = DatabaseContentService.createContent({
      title: data.title,
      content: data.content,
      slug: finalSlug,
      type: data.type || "text",
      status: data.status || "draft",
      excerpt: data.excerpt,
      featured_image: data.featured_image,
      seo_title: data.seo_title,
      seo_description: data.seo_description,
      scheduled_at: data.scheduled_at,
      author_id: authorId,
      tags: data.tags || [],
    })

    // Convert to client format
    const clientContent = {
      id: newContent.id,
      title: newContent.title,
      content: newContent.content,
      type: newContent.type,
      status: newContent.status,
      createdAt: newContent.created_at,
      updatedAt: newContent.updated_at,
      publishedAt: newContent.published_at,
      tags: newContent.tags || [],
      slug: newContent.slug,
      excerpt: newContent.excerpt,
      authorId: newContent.author_id
    }

    return NextResponse.json({
      success: true,
      data: clientContent,
    })
  } catch (error) {
    console.error('Content creation error:', error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to create content",
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 },
    )
  }
}
