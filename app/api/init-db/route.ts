import { NextRequest, NextResponse } from "next/server"
import { initializeDatabase } from "@/lib/database"

// POST /api/init-db - Initialize content database
export async function POST(request: NextRequest) {
  try {
    console.log('🚀 Initializing content management database...')
    
    initializeDatabase()
    
    return NextResponse.json({
      success: true,
      message: "Database initialized successfully",
      timestamp: new Date().toISOString()
    })
    
  } catch (error) {
    console.error('❌ Database initialization failed:', error)
    
    return NextResponse.json(
      {
        success: false,
        error: "Database initialization failed",
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    )
  }
}

// GET /api/init-db - Check database status
export async function GET(request: NextRequest) {
  try {
    // Simple check - try to import the database service
    const { DatabaseContentService } = await import("@/lib/database")
    
    // Test basic functionality
    const contentCount = DatabaseContentService.getAllContent().length
    const tagsCount = DatabaseContentService.getAllTags().length
    
    return NextResponse.json({
      success: true,
      status: "Database is operational",
      stats: {
        contentItems: contentCount,
        tags: tagsCount
      },
      timestamp: new Date().toISOString()
    })
    
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        status: "Database not initialized",
        error: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    )
  }
}