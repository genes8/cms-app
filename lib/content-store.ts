export interface ContentItem {
  id: string
  title: string
  content: string
  type: "text" | "html" | "markdown"
  status: "draft" | "published"
  createdAt: Date
  updatedAt: Date
  tags: string[]
  slug: string
}

export interface ContentType {
  id: string
  name: string
  fields: ContentField[]
  createdAt: Date
}

export interface ContentField {
  id: string
  name: string
  type: "text" | "textarea" | "html" | "image" | "select"
  required: boolean
  options?: string[]
}

// Simple in-memory store (can be replaced with database later)
class ContentStore {
  private content: ContentItem[] = []
  private contentTypes: ContentType[] = []

  // Content methods
  getAllContent(): ContentItem[] {
    return this.content
  }

  getContentById(id: string): ContentItem | undefined {
    return this.content.find((item) => item.id === id)
  }

  createContent(data: Omit<ContentItem, "id" | "createdAt" | "updatedAt">): ContentItem {
    const item: ContentItem = {
      ...data,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    this.content.push(item)
    return item
  }

  updateContent(id: string, data: Partial<ContentItem>): ContentItem | null {
    const index = this.content.findIndex((item) => item.id === id)
    if (index === -1) return null

    this.content[index] = {
      ...this.content[index],
      ...data,
      updatedAt: new Date(),
    }
    return this.content[index]
  }

  deleteContent(id: string): boolean {
    const index = this.content.findIndex((item) => item.id === id)
    if (index === -1) return false

    this.content.splice(index, 1)
    return true
  }

  // Content type methods
  getAllContentTypes(): ContentType[] {
    return this.contentTypes
  }

  createContentType(data: Omit<ContentType, "id" | "createdAt">): ContentType {
    const contentType: ContentType = {
      ...data,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date(),
    }
    this.contentTypes.push(contentType)
    return contentType
  }
}

export const contentStore = new ContentStore()

// Initialize with sample data
contentStore.createContent({
  title: "Welcome to Your CMS",
  content: "This is your first piece of content. You can edit, delete, or create new content items.",
  type: "text",
  status: "published",
  tags: ["welcome", "getting-started"],
  slug: "welcome-to-cms",
})

contentStore.createContent({
  title: "Sample HTML Content",
  content:
    "<h2>Rich HTML Content</h2><p>This content supports <strong>HTML formatting</strong> and can be embedded anywhere.</p>",
  type: "html",
  status: "draft",
  tags: ["sample", "html"],
  slug: "sample-html-content",
})
