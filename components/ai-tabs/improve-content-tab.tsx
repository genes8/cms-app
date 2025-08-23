"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Loader2, Sparkles, Copy, Check, TrendingUp, AlertTriangle } from "lucide-react"
import { toast } from "sonner"

interface ImproveContentTabProps {
  content: string
  contentType: "text" | "html" | "markdown"
  onImprove: (content: string) => void
  onUsageUpdate: (tokens: number, cost: number) => void
}

export function ImproveContentTab({
  content,
  contentType,
  onImprove,
  onUsageUpdate
}: ImproveContentTabProps) {
  const [improvementType, setImprovementType] = useState<"grammar" | "clarity" | "engagement" | "seo" | "all">("all")
  const [targetTone, setTargetTone] = useState("none")
  const [isLoading, setIsLoading] = useState(false)
  const [improvedContent, setImprovedContent] = useState("")
  const [analysis, setAnalysis] = useState<{
    suggestions: string[]
    seoScore: number
    wordCount: number
    readabilityScore: number
    originalReadability?: number
    improvementSummary?: string[]
  } | null>(null)
  const [copied, setCopied] = useState(false)

  const improvementTypes = {
    grammar: "Fix grammar, spelling, and punctuation",
    clarity: "Improve clarity and sentence structure", 
    engagement: "Enhance engagement and flow",
    seo: "Optimize for search engines",
    all: "Comprehensive improvement"
  }

  const toneOptions = [
    "formal", "casual", "professional", "marketing", "academic", "friendly"
  ]

  const analyzeCurrentContent = () => {
    if (!content.trim()) return null

    const wordCount = content.split(/\s+/).length
    const sentences = content.split(/[.!?]+/).length - 1
    const avgWordsPerSentence = sentences > 0 ? wordCount / sentences : 0
    const avgCharsPerWord = content.replace(/\s+/g, "").length / wordCount

    // Simple readability calculation
    const readabilityScore = Math.max(0, Math.min(100, 
      Math.round(206.835 - (1.015 * avgWordsPerSentence) - (84.6 * (avgCharsPerWord / 100)))
    ))

    return {
      wordCount,
      sentences,
      avgWordsPerSentence: Math.round(avgWordsPerSentence * 10) / 10,
      readabilityScore,
      issues: [
        ...(avgWordsPerSentence > 20 ? ["Long sentences detected"] : []),
        ...(readabilityScore < 50 ? ["Low readability score"] : []),
        ...(wordCount < 100 ? ["Content might be too short"] : [])
      ]
    }
  }

  const currentAnalysis = analyzeCurrentContent()

  const handleImprove = async () => {
    if (!content.trim()) {
      toast.error("No content to improve")
      return
    }

    setIsLoading(true)
    
    try {
      const response = await fetch("/api/ai/improve", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          content: content.trim(),
          contentType,
          improvementType,
          targetTone: targetTone && targetTone !== "none" ? targetTone : undefined,
        }),
      })

      const result = await response.json()

      if (result.success) {
        setImprovedContent(result.data.content)
        setAnalysis({
          suggestions: result.data.suggestions,
          seoScore: result.data.seoScore,
          wordCount: result.data.wordCount,
          readabilityScore: result.data.readabilityScore,
          originalReadability: currentAnalysis?.readabilityScore,
          improvementSummary: [
            `Readability: ${currentAnalysis?.readabilityScore || 0} → ${result.data.readabilityScore}`,
            `Word count: ${currentAnalysis?.wordCount || 0} → ${result.data.wordCount}`,
            `SEO score: ${result.data.seoScore}/100`
          ]
        })
        onUsageUpdate(result.usage.tokens, result.usage.cost)
        toast.success("Content improved successfully!")
      } else {
        toast.error(result.error || "Failed to improve content")
      }
    } catch (error) {
      console.error("Improvement error:", error)
      toast.error("Network error. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleUseImproved = () => {
    if (improvedContent) {
      onImprove(improvedContent)
      toast.success("Improved content applied to editor!")
    }
  }

  const handleCopyToClipboard = async () => {
    if (improvedContent) {
      try {
        await navigator.clipboard.writeText(improvedContent)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
        toast.success("Content copied to clipboard!")
      } catch (error) {
        toast.error("Failed to copy content")
      }
    }
  }

  return (
    <div className="space-y-4">
      {/* Current Content Analysis */}
      {currentAnalysis && (
        <Card className="bg-muted/50">
          <CardContent className="p-3 space-y-2">
            <Label className="text-sm font-medium">Current Content Analysis</Label>
            
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary" className="text-xs">
                {currentAnalysis.wordCount} words
              </Badge>
              <Badge variant="secondary" className="text-xs">
                {currentAnalysis.sentences} sentences
              </Badge>
              <Badge 
                variant={currentAnalysis.readabilityScore >= 60 ? "default" : "secondary"}
                className="text-xs"
              >
                Readability: {currentAnalysis.readabilityScore}/100
              </Badge>
            </div>

            {currentAnalysis.issues.length > 0 && (
              <div className="space-y-1">
                <Label className="text-xs font-medium text-amber-600 flex items-center gap-1">
                  <AlertTriangle className="h-3 w-3" />
                  Issues Found:
                </Label>
                <ul className="text-xs text-muted-foreground space-y-1">
                  {currentAnalysis.issues.map((issue, index) => (
                    <li key={index} className="flex items-start gap-1">
                      <span className="text-amber-500">•</span>
                      <span>{issue}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Improvement Options */}
      <div className="space-y-3">
        <div className="space-y-2">
          <Label className="text-sm font-medium">Improvement Focus</Label>
          <Select value={improvementType} onValueChange={(value: any) => setImprovementType(value)}>
            <SelectTrigger className="text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(improvementTypes).map(([key, description]) => (
                <SelectItem key={key} value={key}>
                  <div>
                    <div className="font-medium capitalize">{key}</div>
                    <div className="text-xs text-muted-foreground">{description}</div>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="target-tone" className="text-sm font-medium">
            Target Tone (optional)
          </Label>
          <Select value={targetTone} onValueChange={setTargetTone}>
            <SelectTrigger className="text-sm">
              <SelectValue placeholder="Keep current tone" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">Keep current tone</SelectItem>
              {toneOptions.map((tone) => (
                <SelectItem key={tone} value={tone}>
                  <span className="capitalize">{tone}</span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Improve Button */}
      <Button 
        onClick={handleImprove} 
        disabled={isLoading || !content.trim()}
        className="w-full"
      >
        {isLoading ? (
          <>
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            Improving...
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4 mr-2" />
            Improve Content
          </>
        )}
      </Button>

      {/* Improved Content Display */}
      {improvedContent && analysis && (
        <div className="space-y-3 border rounded-lg p-3 bg-muted/50">
          <div className="flex items-center justify-between">
            <Label className="text-sm font-medium flex items-center gap-1">
              <TrendingUp className="h-3 w-3 text-green-600" />
              Improved Content
            </Label>
            <div className="flex gap-2">
              <Button
                onClick={handleCopyToClipboard}
                variant="outline"
                size="sm"
                className="h-7"
              >
                {copied ? (
                  <>
                    <Check className="h-3 w-3 mr-1" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3 mr-1" />
                    Copy
                  </>
                )}
              </Button>
              <Button
                onClick={handleUseImproved}
                variant="default"
                size="sm"
                className="h-7"
              >
                Use This
              </Button>
            </div>
          </div>

          <div className="max-h-40 overflow-y-auto text-sm bg-background p-2 rounded border">
            <pre className="whitespace-pre-wrap font-sans">{improvedContent}</pre>
          </div>

          {/* Improvement Summary */}
          {analysis.improvementSummary && (
            <div className="space-y-2">
              <Label className="text-xs font-medium text-green-600">
                Improvements:
              </Label>
              <div className="flex flex-wrap gap-2">
                {analysis.improvementSummary.map((summary, index) => (
                  <Badge key={index} variant="outline" className="text-xs">
                    {summary}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Updated Stats */}
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary" className="text-xs">
              {analysis.wordCount} words
            </Badge>
            <Badge 
              variant={analysis.seoScore >= 70 ? "default" : "secondary"} 
              className="text-xs"
            >
              SEO: {analysis.seoScore}/100
            </Badge>
            <Badge 
              variant={analysis.readabilityScore >= 60 ? "default" : "secondary"}
              className="text-xs"
            >
              Readability: {analysis.readabilityScore}/100
              {analysis.originalReadability && (
                <span className="ml-1 text-green-600">
                  (+{analysis.readabilityScore - analysis.originalReadability})
                </span>
              )}
            </Badge>
          </div>

          {/* Suggestions */}
          {analysis.suggestions && analysis.suggestions.length > 0 && (
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground">
                Additional Suggestions:
              </Label>
              <ul className="text-xs text-muted-foreground space-y-1">
                {analysis.suggestions.map((suggestion, index) => (
                  <li key={index} className="flex items-start gap-1">
                    <span className="text-primary">•</span>
                    <span>{suggestion}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Empty State */}
      {!content.trim() && (
        <div className="text-center py-8 text-muted-foreground">
          <Sparkles className="h-8 w-8 mx-auto mb-2 opacity-50" />
          <p className="text-sm">Add some content to the editor to see improvement suggestions</p>
        </div>
      )}
    </div>
  )
}