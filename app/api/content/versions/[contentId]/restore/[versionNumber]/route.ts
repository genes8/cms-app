import { type NextRequest, NextResponse } from "next/server"
import { DatabaseContentService } from "@/lib/database"

// POST /api/content/versions/[contentId]/restore/[versionNumber] - Restore content to specific version
export async function POST(
  request: NextRequest, 
  { params }: { params: { contentId: string; versionNumber: string } }
) {
  try {
    const { contentId, versionNumber } = params
    const versionNum = parseInt(versionNumber, 10)
    
    if (isNaN(versionNum) || versionNum < 1) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid version number",
        },
        { status: 400 },
      )
    }
    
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
    
    // Restore to version
    const restoredContent = DatabaseContentService.restoreContentVersion(contentId, versionNum)
    
    if (!restoredContent) {
      return NextResponse.json(
        {
          success: false,
          error: "Failed to restore content version. Version may not exist.",
        },
        { status: 404 },
      )
    }
    
    // Convert to client format
    const clientContent = {
      id: restoredContent.id,
      title: restoredContent.title,
      content: restoredContent.content,
      type: restoredContent.type,
      status: restoredContent.status,
      createdAt: restoredContent.created_at,
      updatedAt: restoredContent.updated_at,
      tags: restoredContent.tags || [],
      slug: restoredContent.slug
    }

    return NextResponse.json({
      success: true,
      data: clientContent,
      message: `Content restored to version ${versionNum}`,
      restoredVersion: versionNum
    })
  } catch (error) {
    console.error('Version restore error:', error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to restore content version",
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 },
    )
  }
}