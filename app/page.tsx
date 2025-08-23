"use client"

import { useState, useEffect } from "react"
import { CMSSidebar } from "@/components/cms-sidebar"
import { ContentEditor } from "@/components/content-editor"
import { ContentList } from "@/components/content-list"
import { LoginForm } from "@/components/login-form"
import { UserMenu } from "@/components/user-menu"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { contentStore, type ContentItem } from "@/lib/content-store"
import { authClient } from "@/lib/auth-client"
import { type User } from "@/lib/auth"
import { BarChart3, FileText, Eye, Code, Copy, CheckCircle } from "lucide-react"

export default function CMSApp() {
  const { data: session, isPending: isLoading } = authClient.useSession()
  const [activeSection, setActiveSection] = useState("dashboard")
  const [content, setContent] = useState<ContentItem[]>([])
  const [editingContent, setEditingContent] = useState<ContentItem | null>(null)
  const [previewContent, setPreviewContent] = useState<ContentItem | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const loadContent = async () => {
      const contentData = await contentStore.getAllContent()
      setContent(contentData)
    }
    loadContent()
  }, [])

  const handleLogin = (loggedInUser: User) => {
    // With Better Auth, login is handled by the client automatically
    // This function can be simplified or removed
  }

  const handleLogout = async () => {
    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          setActiveSection("dashboard")
        }
      }
    })
  }

  // Show loading spinner while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  // Show login form if not authenticated
  if (!session?.user) {
    return <LoginForm onLogin={handleLogin} />
  }

  // Map Better Auth user to our User interface
  const user: User = {
    id: session.user.id,
    email: session.user.email,
    name: session.user.name || session.user.email,
    role: ((session.user as any).role as "admin" | "editor") || "editor"
  }

  const handleSaveContent = async (contentData: Omit<ContentItem, "id" | "createdAt" | "updatedAt">) => {
    try {
      if (editingContent) {
        await contentStore.updateContent(editingContent.id, contentData)
      } else {
        await contentStore.createContent(contentData)
      }
      const updatedContent = await contentStore.getAllContent()
      setContent(updatedContent)
      setEditingContent(null)
      setActiveSection("content")
    } catch (error) {
      console.error('Failed to save content:', error)
    }
  }

  const handleDeleteContent = async (id: string) => {
    try {
      await contentStore.deleteContent(id)
      const updatedContent = await contentStore.getAllContent()
      setContent(updatedContent)
      setEditingContent(null)
    } catch (error) {
      console.error('Failed to delete content:', error)
    }
  }

  const handleEditContent = (item: ContentItem) => {
    setEditingContent(item)
    setActiveSection("create")
  }

  const handlePreviewContent = (item: ContentItem) => {
    setPreviewContent(item)
    setActiveSection("preview")
  }

  const handleCreateNew = () => {
    setEditingContent(null)
    setActiveSection("create")
  }

  const copyIntegrationCode = () => {
    const code = `<!-- Universal CMS Integration -->
<script src="${typeof window !== "undefined" ? window.location.origin : "https://your-cms-domain.com"}/api/embed"></script>
<div data-cms-content="your-content-slug"></div>`
    navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const renderContent = () => {
    switch (activeSection) {
      case "dashboard":
        // Ensure content is always an array before filtering
        const contentArray = Array.isArray(content) ? content : []
        const publishedCount = contentArray.filter((item) => item.status === "published").length
        const draftCount = contentArray.filter((item) => item.status === "draft").length

        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-bold text-foreground mb-2">Dashboard</h1>
                <p className="text-muted-foreground">
                  Welcome back, {user.name}! Manage your content and monitor your CMS performance
                </p>
              </div>
              <UserMenu user={user} onLogout={handleLogout} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="bg-card">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-card-foreground">Total Content</CardTitle>
                  <FileText className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-card-foreground">{contentArray.length}</div>
                  <p className="text-xs text-muted-foreground">Content items created</p>
                </CardContent>
              </Card>

              <Card className="bg-card">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-card-foreground">Published</CardTitle>
                  <Eye className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-primary">{publishedCount}</div>
                  <p className="text-xs text-muted-foreground">Live content items</p>
                </CardContent>
              </Card>

              <Card className="bg-card">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-card-foreground">Drafts</CardTitle>
                  <BarChart3 className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-secondary">{draftCount}</div>
                  <p className="text-xs text-muted-foreground">Work in progress</p>
                </CardContent>
              </Card>
            </div>

            <Card className="bg-card">
              <CardHeader>
                <CardTitle className="text-card-foreground">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="flex gap-4">
                <Button onClick={handleCreateNew} className="bg-primary text-primary-foreground hover:bg-primary/90">
                  Create New Content
                </Button>
                <Button variant="outline" onClick={() => setActiveSection("content")}>
                  View All Content
                </Button>
                <Button variant="outline" onClick={() => setActiveSection("integration")}>
                  Get Integration Code
                </Button>
              </CardContent>
            </Card>
          </div>
        )

      case "content":
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-bold text-foreground mb-2">Content Management</h1>
                <p className="text-muted-foreground">Manage all your content items</p>
              </div>
              <div className="flex gap-3 items-center">
                <UserMenu user={user} onLogout={handleLogout} />
                <Button onClick={handleCreateNew} className="bg-primary text-primary-foreground hover:bg-primary/90">
                  Create New Content
                </Button>
              </div>
            </div>
            <ContentList
              content={content}
              onEdit={handleEditContent}
              onDelete={handleDeleteContent}
              onPreview={handlePreviewContent}
            />
          </div>
        )

      case "create":
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-bold text-foreground mb-2">
                  {editingContent ? "Edit Content" : "Create New Content"}
                </h1>
                <p className="text-muted-foreground">
                  {editingContent ? "Update your existing content" : "Add new content to your CMS"}
                </p>
              </div>
              <UserMenu user={user} onLogout={handleLogout} />
            </div>
            <ContentEditor
              content={editingContent || undefined}
              onSave={handleSaveContent}
              onDelete={handleDeleteContent}
              onPreview={handlePreviewContent}
            />
          </div>
        )

      case "preview":
        if (!previewContent) {
          return (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-foreground mb-2">Preview</h1>
                <UserMenu user={user} onLogout={handleLogout} />
              </div>
              <Card className="bg-card">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <p className="text-muted-foreground">No content selected for preview</p>
                </CardContent>
              </Card>
            </div>
          )
        }

        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-bold text-foreground mb-2">Preview</h1>
                <p className="text-muted-foreground">Preview how your content will appear</p>
              </div>
              <div className="flex gap-3 items-center">
                <div className="flex gap-2">
                  <Badge
                    variant={previewContent.status === "published" ? "default" : "secondary"}
                    className={previewContent.status === "published" ? "bg-primary text-primary-foreground" : ""}
                  >
                    {previewContent.status}
                  </Badge>
                  <Badge variant="outline">{previewContent.type}</Badge>
                </div>
                <UserMenu user={user} onLogout={handleLogout} />
              </div>
            </div>

            <Card className="bg-card">
              <CardHeader>
                <CardTitle className="text-card-foreground">{previewContent.title}</CardTitle>
                <div className="flex gap-2 mt-2">
                  {previewContent.tags.map((tag) => (
                    <Badge key={tag} variant="outline" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </CardHeader>
              <CardContent>
                {previewContent.type === "html" ? (
                  <div
                    className="prose max-w-none text-card-foreground"
                    dangerouslySetInnerHTML={{ __html: previewContent.content }}
                  />
                ) : (
                  <div className="whitespace-pre-wrap text-card-foreground">{previewContent.content}</div>
                )}
              </CardContent>
            </Card>
          </div>
        )

      case "integration":
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-bold text-foreground mb-2">Integration</h1>
                <p className="text-muted-foreground">Embed your CMS content into any website</p>
              </div>
              <UserMenu user={user} onLogout={handleLogout} />
            </div>

            {/* ... existing integration content ... */}
            <Card className="bg-card">
              <CardHeader>
                <CardTitle className="text-card-foreground flex items-center gap-2">
                  <Code className="h-5 w-5" />
                  Integration Code
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-muted-foreground">
                  Copy and paste this code into any website to display your CMS content:
                </p>
                <div className="bg-muted p-4 rounded-lg font-mono text-sm">
                  <pre className="text-muted-foreground">{`<!-- Universal CMS Integration -->
<script src="${typeof window !== "undefined" ? window.location.origin : "https://your-cms-domain.com"}/api/embed"></script>
<div data-cms-content="your-content-slug"></div>`}</pre>
                </div>
                <Button
                  onClick={copyIntegrationCode}
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  {copied ? (
                    <>
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 mr-2" />
                      Copy Code
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            <Card className="bg-card">
              <CardHeader>
                <CardTitle className="text-card-foreground">Available Content Slugs</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {content
                    .filter((item) => item.status === "published")
                    .map((item) => (
                      <div key={item.id} className="flex items-center justify-between p-3 bg-muted rounded">
                        <div className="flex-1">
                          <div className="font-mono text-sm text-muted-foreground">{item.slug}</div>
                          <div className="text-sm text-card-foreground mt-1">{item.title}</div>
                        </div>
                        <div className="flex gap-2">
                          <Badge variant="outline">{item.type}</Badge>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              const code = `<div data-cms-content="${item.slug}"></div>`
                              navigator.clipboard.writeText(code)
                              setCopied(true)
                              setTimeout(() => setCopied(false), 2000)
                            }}
                          >
                            <Copy className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  {content.filter((item) => item.status === "published").length === 0 && (
                    <p className="text-muted-foreground">No published content available for integration.</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        )

      case "demo":
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-bold text-foreground mb-2">Integration Demo</h1>
                <p className="text-muted-foreground">See how your CMS content appears on external websites</p>
              </div>
              <UserMenu user={user} onLogout={handleLogout} />
            </div>

            {/* ... existing demo content ... */}
            <Card className="bg-card">
              <CardHeader>
                <CardTitle className="text-card-foreground">Sample Website Integration</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="border-2 border-dashed border-border p-6 rounded-lg bg-background">
                  <div className="max-w-2xl mx-auto">
                    <h2 className="text-2xl font-bold mb-4">Sample Website</h2>
                    <p className="text-muted-foreground mb-6">
                      This is a sample website showing how CMS content integrates seamlessly.
                    </p>

                    {content
                      .filter((item) => item.status === "published")
                      .slice(0, 2)
                      .map((item) => (
                        <div key={item.id} className="mb-6 p-4 bg-card rounded border">
                          <div className="text-xs text-muted-foreground mb-2 font-mono">
                            &lt;div data-cms-content="{item.slug}"&gt;
                          </div>
                          <div className="border-l-4 border-primary pl-4">
                            {item.type === "html" ? (
                              <div dangerouslySetInnerHTML={{ __html: item.content }} />
                            ) : (
                              <div className="whitespace-pre-wrap">{item.content}</div>
                            )}
                          </div>
                          <div className="text-xs text-muted-foreground mt-2 font-mono">&lt;/div&gt;</div>
                        </div>
                      ))}

                    {content.filter((item) => item.status === "published").length === 0 && (
                      <div className="p-4 bg-muted rounded text-center">
                        <p className="text-muted-foreground">
                          No published content to demo. Create and publish some content first.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )

      default:
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h1 className="text-3xl font-bold text-foreground mb-2">Coming Soon</h1>
              <UserMenu user={user} onLogout={handleLogout} />
            </div>
            <Card className="bg-card">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <p className="text-muted-foreground">This section is under development.</p>
              </CardContent>
            </Card>
          </div>
        )
    }
  }

  return (
    <div className="flex h-screen bg-background">
      <CMSSidebar activeSection={activeSection} onSectionChange={setActiveSection} />
      <main className="flex-1 overflow-auto">
        <div className="p-8">{renderContent()}</div>
      </main>
    </div>
  )
}
