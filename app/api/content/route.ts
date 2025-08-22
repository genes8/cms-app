import { type NextRequest, NextResponse } from "next/server"
import { contentStore } from "@/lib/content-store"

// GET /api/content - Get all published content or filter by query params
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get("status")
    const type = searchParams.get("type")
    const tag = searchParams.get("tag")
    const limit = searchParams.get("limit")

    let content = contentStore.getAllContent()

    // Filter by status (default to published for public API)
    if (status) {
      content = content.filter((item) => item.status === status)
    } else {
      // Default to only published content for public API
      content = content.filter((item) => item.status === "published")
    }

    // Filter by type
    if (type) {
      content = content.filter((item) => item.type === type)
    }

    // Filter by tag
    if (tag) {
      content = content.filter((item) => item.tags.includes(tag))
    }

    // Apply limit
    if (limit) {
      const limitNum = Number.parseInt(limit, 10)
      if (!isNaN(limitNum) && limitNum > 0) {
        content = content.slice(0, limitNum)
      }
    }

    // Sort by updatedAt descending
    content.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())

    return NextResponse.json({
      success: true,
      data: content,
      count: content.length,
    })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch content",
      },
      { status: 500 },
    )
  }
}

// POST /api/content - Create new content (admin only)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { title, content, type, status, tags, slug } = body

    // Basic validation
    if (!title || !content) {
      return NextResponse.json(
        {
          success: false,
          error: "Title and content are required",
        },
        { status: 400 },
      )
    }

    const newContent = contentStore.createContent({
      title,
      content,
      type: type || "text",
      status: status || "draft",
      tags: tags || [],
      slug:
        slug ||
        title
          .toLowerCase()
          .replace(/\s+/g, "-")
          .replace(/[^a-z0-9-]/g, ""),
    })

    return NextResponse.json({
      success: true,
      data: newContent,
    })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: "Failed to create content",
      },
      { status: 500 },
    )
  }
}
