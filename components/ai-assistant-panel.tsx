"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Sparkles, Wand2, Search, FileText } from "lucide-react"
import { GenerateContentTab } from "./ai-tabs/generate-content-tab"
import { ImproveContentTab } from "./ai-tabs/improve-content-tab" 
import { SEOOptimizationTab } from "./ai-tabs/seo-optimization-tab"
import { TemplatesTab } from "./ai-tabs/templates-tab"

export interface AIUsageStats {
  tokensUsed: number
  cost: number
  requestsToday: number
  requestLimit: number
}

export interface AIAssistantPanelProps {
  content: string
  contentType: "text" | "html" | "markdown"
  onContentUpdate: (content: string) => void
  onSEOUpdate?: (seo: { title: string; description: string; keywords: string[] }) => void
  isVisible: boolean
  onToggle: () => void
}

export function AIAssistantPanel({
  content,
  contentType,
  onContentUpdate,
  onSEOUpdate,
  isVisible,
  onToggle
}: AIAssistantPanelProps) {
  const [activeTab, setActiveTab] = useState("generate")
  const [usageStats, setUsageStats] = useState<AIUsageStats>({
    tokensUsed: 0,
    cost: 0,
    requestsToday: 0,
    requestLimit: 60
  })

  const updateUsageStats = (tokens: number, cost: number) => {
    setUsageStats(prev => ({
      ...prev,
      tokensUsed: prev.tokensUsed + tokens,
      cost: prev.cost + cost,
      requestsToday: prev.requestsToday + 1
    }))
  }

  if (!isVisible) {
    return null
  }

  return (
    <Card className="w-80 h-full border-l bg-card flex flex-col">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-card-foreground">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            AI Assistant
          </div>
          <Badge variant="secondary" className="text-xs">
            {usageStats.requestsToday}/{usageStats.requestLimit}
          </Badge>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="flex-1 flex flex-col p-3">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
          <TabsList className="grid w-full grid-cols-4 mb-3">
            <TabsTrigger value="generate" className="text-xs">
              <Wand2 className="h-3 w-3 mr-1" />
              Generate
            </TabsTrigger>
            <TabsTrigger value="improve" className="text-xs">
              <Sparkles className="h-3 w-3 mr-1" />
              Improve
            </TabsTrigger>
            <TabsTrigger value="seo" className="text-xs">
              <Search className="h-3 w-3 mr-1" />
              SEO
            </TabsTrigger>
            <TabsTrigger value="templates" className="text-xs">
              <FileText className="h-3 w-3 mr-1" />
              Templates
            </TabsTrigger>
          </TabsList>
          
          <div className="flex-1 overflow-y-auto">
            <TabsContent value="generate" className="mt-0 h-full">
              <GenerateContentTab
                contentType={contentType}
                onGenerate={onContentUpdate}
                onUsageUpdate={updateUsageStats}
                existingContent={content}
              />
            </TabsContent>
            
            <TabsContent value="improve" className="mt-0 h-full">
              <ImproveContentTab
                content={content}
                contentType={contentType}
                onImprove={onContentUpdate}
                onUsageUpdate={updateUsageStats}
              />
            </TabsContent>
            
            <TabsContent value="seo" className="mt-0 h-full">
              <SEOOptimizationTab
                content={content}
                onOptimize={onSEOUpdate}
                onUsageUpdate={updateUsageStats}
              />
            </TabsContent>
            
            <TabsContent value="templates" className="mt-0 h-full">
              <TemplatesTab
                onTemplateSelect={onContentUpdate}
                onUsageUpdate={updateUsageStats}
                contentType={contentType}
              />
            </TabsContent>
          </div>
        </Tabs>

        {/* Usage Stats Footer */}
        <div className="mt-3 pt-3 border-t">
          <div className="text-xs text-muted-foreground space-y-1">
            <div className="flex justify-between">
              <span>Tokens used:</span>
              <span>{usageStats.tokensUsed.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span>Cost today:</span>
              <span>${usageStats.cost.toFixed(4)}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}