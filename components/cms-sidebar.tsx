"use client"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { FileText, Settings, Plus, BarChart3, Layout, Code, Eye } from "lucide-react"

interface CMSSidebarProps {
  activeSection: string
  onSectionChange: (section: string) => void
}

export function CMSSidebar({ activeSection, onSectionChange }: CMSSidebarProps) {
  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: BarChart3 },
    { id: "content", label: "Content", icon: FileText },
    { id: "create", label: "Create New", icon: Plus },
    { id: "types", label: "Content Types", icon: Layout },
    { id: "integration", label: "Integration", icon: Code },
    { id: "demo", label: "Demo", icon: Eye }, // Added demo menu item
    { id: "settings", label: "Settings", icon: Settings },
  ]

  return (
    <div className="w-64 bg-sidebar border-r border-sidebar-border h-screen flex flex-col">
      <div className="p-6 border-b border-sidebar-border">
        <h1 className="text-xl font-bold text-sidebar-foreground">Universal CMS</h1>
        <p className="text-sm text-muted-foreground mt-1">Content Management System</p>
      </div>

      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon
            return (
              <li key={item.id}>
                <Button
                  variant={activeSection === item.id ? "default" : "ghost"}
                  className={cn(
                    "w-full justify-start gap-3 h-10",
                    activeSection === item.id
                      ? "bg-sidebar-primary text-sidebar-primary-foreground"
                      : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                  )}
                  onClick={() => onSectionChange(item.id)}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Button>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="p-4 border-t border-sidebar-border">
        <div className="text-xs text-muted-foreground">v1.0.0 • Ready to integrate</div>
      </div>
    </div>
  )
}
