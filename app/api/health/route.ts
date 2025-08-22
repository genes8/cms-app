import { NextResponse } from "next/server"
import { contentStore } from "@/lib/content-store"

// GET /api/health - Health check endpoint
export async function GET() {
  try {
    const content = contentStore.getAllContent()
    const publishedCount = content.filter((item) => item.status === "published").length

    return NextResponse.json({
      success: true,
      status: "healthy",
      timestamp: new Date().toISOString(),
      stats: {
        totalContent: content.length,
        publishedContent: publishedCount,
        draftContent: content.length - publishedCount,
      },
    })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        status: "unhealthy",
        error: "Service unavailable",
      },
      { status: 500 },
    )
  }
}
