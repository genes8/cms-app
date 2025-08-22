import { type NextRequest, NextResponse } from "next/server"
import { contentStore } from "@/lib/content-store"

// GET /api/content/[slug] - Get content by slug
export async function GET(request: NextRequest, { params }: { params: { slug: string } }) {
  try {
    const { slug } = params
    const content = contentStore.getAllContent()
    const item = content.find((c) => c.slug === slug && c.status === "published")

    if (!item) {
      return NextResponse.json(
        {
          success: false,
          error: "Content not found",
        },
        { status: 404 },
      )
    }

    return NextResponse.json({
      success: true,
      data: item,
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

// PUT /api/content/[slug] - Update content by slug (admin only)
export async function PUT(request: NextRequest, { params }: { params: { slug: string } }) {
  try {
    const { slug } = params
    const body = await request.json()
    const content = contentStore.getAllContent()
    const item = content.find((c) => c.slug === slug)

    if (!item) {
      return NextResponse.json(
        {
          success: false,
          error: "Content not found",
        },
        { status: 404 },
      )
    }

    const updatedContent = contentStore.updateContent(item.id, body)

    return NextResponse.json({
      success: true,
      data: updatedContent,
    })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: "Failed to update content",
      },
      { status: 500 },
    )
  }
}

// DELETE /api/content/[slug] - Delete content by slug (admin only)
export async function DELETE(request: NextRequest, { params }: { params: { slug: string } }) {
  try {
    const { slug } = params
    const content = contentStore.getAllContent()
    const item = content.find((c) => c.slug === slug)

    if (!item) {
      return NextResponse.json(
        {
          success: false,
          error: "Content not found",
        },
        { status: 404 },
      )
    }

    const deleted = contentStore.deleteContent(item.id)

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
    return NextResponse.json(
      {
        success: false,
        error: "Failed to delete content",
      },
      { status: 500 },
    )
  }
}
