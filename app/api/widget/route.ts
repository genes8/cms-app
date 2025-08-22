import { type NextRequest, NextResponse } from "next/server"
import { contentStore } from "@/lib/content-store"

// GET /api/widget - Get widget JavaScript code
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const slug = searchParams.get("slug")
  const format = searchParams.get("format") || "html"

  if (!slug) {
    return NextResponse.json(
      {
        success: false,
        error: "Slug parameter is required",
      },
      { status: 400 },
    )
  }

  try {
    const content = contentStore.getAllContent()
    const item = content.find((c) => c.slug === slug && c.status === "published")

    if (!item) {
      return NextResponse.json(
        {
          success: false,
          error: "Content not found or not published",
        },
        { status: 404 },
      )
    }

    // Return content in different formats
    if (format === "json") {
      return NextResponse.json({
        success: true,
        data: item,
      })
    }

    // Return HTML content for direct embedding
    let htmlContent = ""
    if (item.type === "html") {
      htmlContent = item.content
    } else {
      // Wrap plain text in paragraph tags
      htmlContent = `<p>${item.content.replace(/\n/g, "</p><p>")}</p>`
    }

    return new NextResponse(htmlContent, {
      headers: {
        "Content-Type": "text/html",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET",
        "Access-Control-Allow-Headers": "Content-Type",
      },
    })
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch widget content",
      },
      { status: 500 },
    )
  }
}
