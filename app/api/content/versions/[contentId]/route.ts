import { type NextRequest, NextResponse } from "next/server"
import { DatabaseContentService } from "@/lib/database"

// GET /api/content/versions/[contentId] - Get all versions for a content item
export async function GET(request: NextRequest, { params }: { params: { contentId: string } }) {
  try {
    const { contentId } = params
    
    // Validate content exists
    const content = DatabaseContentService.getContentById(contentId)
    if (!content) {
      return NextResponse.json(
        {
          success: false,
          error: "Content not found",
        },
        { status: 404 },
      )
    }
    
    const versions = DatabaseContentService.getContentVersions(contentId)
    
    // Convert to client format
    const clientVersions = versions.map(version => ({
      id: version.id,
      contentId: version.content_id,
      versionNumber: version.version_number,
      title: version.title,
      content: version.content,
      type: version.type,
      status: version.status,
      excerpt: version.excerpt,
      changeSummary: version.change_summary,
      isCurrent: version.is_current,
      createdAt: version.created_at,
      authorId: version.author_id,
      tags: version.tags || [],
      slug: version.slug
    }))

    return NextResponse.json({
      success: true,
      data: {
        contentId,
        contentTitle: content.title,
        versions: clientVersions,
        totalVersions: clientVersions.length
      }
    })
  } catch (error) {
    console.error('Version fetch error:', error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch content versions",
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 },
    )
  }
}

// POST /api/content/versions/[contentId] - Create a new version (manual versioning)
export async function POST(request: NextRequest, { params }: { params: { contentId: string } }) {
  try {
    const { contentId } = params
    const body = await request.json()
    const { changeSummary } = body
    
    // Validate content exists
    const content = DatabaseContentService.getContentById(contentId)
    if (!content) {
      return NextResponse.json(
        {
          success: false,
          error: "Content not found",
        },
        { status: 404 },
      )
    }
    
    const newVersion = DatabaseContentService.createContentVersion(contentId, changeSummary)
    
    if (!newVersion) {
      return NextResponse.json(
        {
          success: false,
          error: "Failed to create content version",
        },
        { status: 500 },
      )
    }
    
    // Convert to client format
    const clientVersion = {
      id: newVersion.id,
      contentId: newVersion.content_id,
      versionNumber: newVersion.version_number,
      title: newVersion.title,
      content: newVersion.content,
      type: newVersion.type,
      status: newVersion.status,
      excerpt: newVersion.excerpt,
      changeSummary: newVersion.change_summary,
      isCurrent: newVersion.is_current,
      createdAt: newVersion.created_at,
      authorId: newVersion.author_id,
      tags: newVersion.tags || [],
      slug: newVersion.slug
    }

    return NextResponse.json({
      success: true,
      data: clientVersion,
      message: "Content version created successfully"
    })
  } catch (error) {
    console.error('Version creation error:', error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to create content version",
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 },
    )
  }
}