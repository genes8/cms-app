import { NextResponse } from "next/server"
import { DatabaseContentService } from "@/lib/database"

// GET /api/health - Health check endpoint
export async function GET() {
  try {
    const allContent = DatabaseContentService.getAllContent()
    const publishedContent = DatabaseContentService.getAllContent({ status: "published" })
    const draftContent = DatabaseContentService.getAllContent({ status: "draft" })

    return NextResponse.json({
      success: true,
      status: "healthy",
      timestamp: new Date().toISOString(),
      stats: {
        totalContent: allContent.length,
        publishedContent: publishedContent.length,
        draftContent: draftContent.length,
      },
    })
  } catch (error) {
    console.error('Health check error:', error)
    return NextResponse.json(
      {
        success: false,
        status: "unhealthy",
        error: "Service unavailable",
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 },
    )
  }
}
