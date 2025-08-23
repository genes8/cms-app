// Backward compatible content store interface
// This now acts as a client-side proxy that calls API endpoints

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

// Content Store that proxies to API endpoints
class ContentStore {
  private apiUrl = typeof window !== 'undefined' 
    ? window.location.origin 
    : process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

  // Content methods - now call API endpoints
  async getAllContent(): Promise<ContentItem[]> {
    try {
      const response = await fetch(`${this.apiUrl}/api/content?status=all`)
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`)
      }
      const result = await response.json()
      return result.data.map((item: any) => this.convertToClientFormat(item))
    } catch (error) {
      console.error('Failed to fetch content:', error)
      return []
    }
  }

  async getContentById(id: string): Promise<ContentItem | undefined> {
    try {
      const response = await fetch(`${this.apiUrl}/api/content/${id}`)
      if (!response.ok) {
        return undefined
      }
      const result = await response.json()
      return this.convertToClientFormat(result.data)
    } catch (error) {
      console.error('Failed to fetch content by id:', error)
      return undefined
    }
  }

  async createContent(data: Omit<ContentItem, "id" | "createdAt" | "updatedAt">): Promise<ContentItem> {
    try {
      const response = await fetch(`${this.apiUrl}/api/content`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          title: data.title,
          content: data.content,
          slug: data.slug,
          type: data.type,
          status: data.status,
          tags: data.tags
        })
      })
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`)
      }
      
      const result = await response.json()
      return this.convertToClientFormat(result.data)
    } catch (error) {
      console.error('Failed to create content:', error)
      throw error
    }
  }

  async updateContent(id: string, data: Partial<ContentItem>): Promise<ContentItem | null> {
    try {
      const response = await fetch(`${this.apiUrl}/api/content/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      })
      
      if (!response.ok) {
        return null
      }
      
      const result = await response.json()
      return this.convertToClientFormat(result.data)
    } catch (error) {
      console.error('Failed to update content:', error)
      return null
    }
  }

  async deleteContent(id: string): Promise<boolean> {
    try {
      const response = await fetch(`${this.apiUrl}/api/content/${id}`, {
        method: 'DELETE'
      })
      
      return response.ok
    } catch (error) {
      console.error('Failed to delete content:', error)
      return false
    }
  }

  // Convert server format to client format
  private convertToClientFormat(item: any): ContentItem {
    return {
      id: item.id,
      title: item.title,
      content: item.content,
      type: item.type,
      status: item.status,
      createdAt: new Date(item.createdAt || item.created_at),
      updatedAt: new Date(item.updatedAt || item.updated_at),
      tags: item.tags || [],
      slug: item.slug
    }
  }

  // Content type methods - placeholder for now
  async getAllContentTypes(): Promise<ContentType[]> {
    // Will implement in Phase 1.3
    return []
  }

  async createContentType(data: Omit<ContentType, "id" | "createdAt">): Promise<ContentType> {
    // Placeholder - will implement in Phase 1.3
    const id = Math.random().toString(36).substr(2, 9)
    return {
      ...data,
      id,
      createdAt: new Date()
    }
  }

  // Synchronous methods for backward compatibility (will be deprecated)
  getAllContentSync(): ContentItem[] {
    console.warn('getAllContentSync is deprecated. Use getAllContent() instead.')
    return []
  }

  getContentByIdSync(id: string): ContentItem | undefined {
    console.warn('getContentByIdSync is deprecated. Use getContentById() instead.')
    return undefined
  }

  createContentSync(data: Omit<ContentItem, "id" | "createdAt" | "updatedAt">): ContentItem {
    console.warn('createContentSync is deprecated. Use createContent() instead.')
    throw new Error('Sync content creation not supported')
  }

  updateContentSync(id: string, data: Partial<ContentItem>): ContentItem | null {
    console.warn('updateContentSync is deprecated. Use updateContent() instead.')
    return null
  }

  deleteContentSync(id: string): boolean {
    console.warn('deleteContentSync is deprecated. Use deleteContent() instead.')
    return false
  }

  getAllContentTypesSync(): ContentType[] {
    console.warn('getAllContentTypesSync is deprecated. Use getAllContentTypes() instead.')
    return []
  }

  createContentTypeSync(data: Omit<ContentType, "id" | "createdAt">): ContentType {
    console.warn('createContentTypeSync is deprecated. Use createContentType() instead.')
    throw new Error('Sync content type creation not supported')
  }
}

export const contentStore = new ContentStore()
