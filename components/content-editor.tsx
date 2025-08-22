"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { ContentItem } from "@/lib/content-store"
import { Save, Eye, Trash2 } from "lucide-react"

interface ContentEditorProps {
  content?: ContentItem
  onSave: (content: Omit<ContentItem, "id" | "createdAt" | "updatedAt">) => void
  onDelete?: (id: string) => void
  onPreview?: (content: ContentItem) => void
}

export function ContentEditor({ content, onSave, onDelete, onPreview }: ContentEditorProps) {
  const [title, setTitle] = useState(content?.title || "")
  const [contentText, setContentText] = useState(content?.content || "")
  const [type, setType] = useState<"text" | "html" | "markdown">(content?.type || "text")
  const [status, setStatus] = useState<"draft" | "published">(content?.status || "draft")
  const [tags, setTags] = useState(content?.tags?.join(", ") || "")
  const [slug, setSlug] = useState(content?.slug || "")

  const handleSave = () => {
    const contentData = {
      title,
      content: contentText,
      type,
      status,
      tags: tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
      slug:
        slug ||
        title
          .toLowerCase()
          .replace(/\s+/g, "-")
          .replace(/[^a-z0-9-]/g, ""),
    }
    onSave(contentData)
  }

  const handlePreview = () => {
    if (content && onPreview) {
      onPreview({
        ...content,
        title,
        content: contentText,
        type,
        status,
        tags: tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
        slug,
      })
    }
  }

  return (
    <Card className="bg-card">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-card-foreground">{content ? "Edit Content" : "Create New Content"}</CardTitle>
        <div className="flex gap-2">
          {content && onPreview && (
            <Button variant="outline" size="sm" onClick={handlePreview}>
              <Eye className="h-4 w-4 mr-2" />
              Preview
            </Button>
          )}
          {content && onDelete && (
            <Button variant="destructive" size="sm" onClick={() => onDelete(content.id)}>
              <Trash2 className="h-4 w-4 mr-2" />
              Delete
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium text-card-foreground mb-2 block">Title</label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter content title"
              className="bg-input"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-card-foreground mb-2 block">Slug</label>
            <Input
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="url-friendly-slug"
              className="bg-input"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium text-card-foreground mb-2 block">Content Type</label>
            <Select value={type} onValueChange={(value: "text" | "html" | "markdown") => setType(value)}>
              <SelectTrigger className="bg-input">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="text">Plain Text</SelectItem>
                <SelectItem value="html">HTML</SelectItem>
                <SelectItem value="markdown">Markdown</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-sm font-medium text-card-foreground mb-2 block">Status</label>
            <Select value={status} onValueChange={(value: "draft" | "published") => setStatus(value)}>
              <SelectTrigger className="bg-input">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="published">Published</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div>
          <label className="text-sm font-medium text-card-foreground mb-2 block">Content</label>
          <Textarea
            value={contentText}
            onChange={(e) => setContentText(e.target.value)}
            placeholder={`Enter your ${type} content here...`}
            className="min-h-[200px] bg-input"
          />
        </div>

        <div>
          <label className="text-sm font-medium text-card-foreground mb-2 block">Tags (comma-separated)</label>
          <Input
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="tag1, tag2, tag3"
            className="bg-input"
          />
        </div>

        <div className="flex justify-between items-center pt-4">
          <div className="flex gap-2">
            {status === "published" && (
              <Badge variant="default" className="bg-primary text-primary-foreground">
                Published
              </Badge>
            )}
            {status === "draft" && <Badge variant="secondary">Draft</Badge>}
          </div>
          <Button onClick={handleSave} className="bg-primary text-primary-foreground hover:bg-primary/90">
            <Save className="h-4 w-4 mr-2" />
            Save Content
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
