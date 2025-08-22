"use client"

import type { ContentItem } from "@/lib/content-store"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Edit, Eye, Trash2 } from "lucide-react"
import { formatDistanceToNow } from "date-fns"

interface ContentListProps {
  content: ContentItem[]
  onEdit: (content: ContentItem) => void
  onDelete: (id: string) => void
  onPreview: (content: ContentItem) => void
}

export function ContentList({ content, onEdit, onDelete, onPreview }: ContentListProps) {
  if (content.length === 0) {
    return (
      <Card className="bg-card">
        <CardContent className="flex flex-col items-center justify-center py-12">
          <div className="text-muted-foreground text-center">
            <h3 className="text-lg font-medium mb-2">No content yet</h3>
            <p>Create your first piece of content to get started.</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {content.map((item) => (
        <Card key={item.id} className="bg-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <div className="flex-1">
              <CardTitle className="text-lg text-card-foreground">{item.title}</CardTitle>
              <div className="flex items-center gap-2 mt-2">
                <Badge
                  variant={item.status === "published" ? "default" : "secondary"}
                  className={item.status === "published" ? "bg-primary text-primary-foreground" : ""}
                >
                  {item.status}
                </Badge>
                <Badge variant="outline">{item.type}</Badge>
                <span className="text-sm text-muted-foreground">
                  Updated {formatDistanceToNow(item.updatedAt, { addSuffix: true })}
                </span>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => onPreview(item)}>
                <Eye className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={() => onEdit(item)}>
                <Edit className="h-4 w-4" />
              </Button>
              <Button variant="destructive" size="sm" onClick={() => onDelete(item.id)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground line-clamp-2">
              {item.content.length > 150 ? `${item.content.substring(0, 150)}...` : item.content}
            </p>
            {item.tags.length > 0 && (
              <div className="flex gap-1 mt-3">
                {item.tags.map((tag) => (
                  <Badge key={tag} variant="outline" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
