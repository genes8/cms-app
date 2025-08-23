"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Loader2, Search, Copy, Check, Target, TrendingUp } from "lucide-react"
import { toast } from "sonner"

interface SEOOptimizationTabProps {
  content: string
  onOptimize?: (seo: { title: string; description: string; keywords: string[] }) => void
  onUsageUpdate: (tokens: number, cost: number) => void
}

export function SEOOptimizationTab({
  content,
  onOptimize,
  onUsageUpdate
}: SEOOptimizationTabProps) {
  const [targetKeywords, setTargetKeywords] = useState("")
  const [currentTitle, setCurrentTitle] = useState("")
  const [currentDescription, setCurrentDescription] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [seoResults, setSeoResults] = useState<{
    optimizedTitle: string
    metaDescription: string
    keywords: string[]
    seoScore: number
    recommendations: string[]
  } | null>(null)
  const [copiedField, setCopiedField] = useState<string | null>(null)

  const calculateCurrentSEO = () => {
    if (!content.trim()) return null

    let score = 0
    const issues = []
    const suggestions = []

    // Content length check
    if (content.length > 300) {
      score += 20
    } else {
      issues.push("Content too short (< 300 chars)")
      suggestions.push("Add more content (aim for 300+ words)")
    }

    // Title length check
    if (currentTitle.length >= 30 && currentTitle.length <= 60) {
      score += 20
    } else if (currentTitle.length > 0) {
      issues.push(`Title length: ${currentTitle.length} chars (optimal: 30-60)`)
      suggestions.push("Optimize title length (30-60 characters)")
    } else {
      issues.push("No title provided")
      suggestions.push("Add a compelling title")
    }

    // Description length check
    if (currentDescription.length >= 120 && currentDescription.length <= 160) {
      score += 20
    } else if (currentDescription.length > 0) {
      issues.push(`Description length: ${currentDescription.length} chars (optimal: 120-160)`)
      suggestions.push("Optimize description length (120-160 characters)")
    } else {
      issues.push("No meta description provided")
      suggestions.push("Add a meta description")
    }

    // Keyword presence
    const keywords = targetKeywords.split(",").map(k => k.trim()).filter(Boolean)
    if (keywords.length > 0) {
      const contentLower = content.toLowerCase()
      const keywordsFound = keywords.filter(k => contentLower.includes(k.toLowerCase()))
      if (keywordsFound.length === keywords.length) {
        score += 25
      } else {
        score += Math.round((keywordsFound.length / keywords.length) * 25)
        suggestions.push(`Include all target keywords in content`)
      }
    } else {
      suggestions.push("Define target keywords")
    }

    // Structure check
    if (content.includes('</h1>') || content.includes('# ')) {
      score += 15
    } else {
      suggestions.push("Add H1 heading")
    }

    return {
      score: Math.min(100, score),
      issues,
      suggestions,
      keywords
    }
  }

  const currentSEO = calculateCurrentSEO()

  const handleOptimize = async () => {
    if (!content.trim()) {
      toast.error("No content to optimize")
      return
    }

    setIsLoading(true)
    
    try {
      const response = await fetch("/api/ai/seo", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          content: content.trim(),
          targetKeywords: targetKeywords ? targetKeywords.split(",").map(k => k.trim()).filter(Boolean) : undefined,
          metaTitle: currentTitle || undefined,
          metaDescription: currentDescription || undefined,
        }),
      })

      const result = await response.json()

      if (result.success) {
        setSeoResults(result.data)
        onUsageUpdate(result.usage.tokens, result.usage.cost)
        toast.success("SEO optimization completed!")
      } else {
        toast.error(result.error || "Failed to optimize SEO")
      }
    } catch (error) {
      console.error("SEO optimization error:", error)
      toast.error("Network error. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleApplySEO = () => {
    if (seoResults && onOptimize) {
      onOptimize({
        title: seoResults.optimizedTitle,
        description: seoResults.metaDescription,
        keywords: seoResults.keywords
      })
      toast.success("SEO data applied!")
    }
  }

  const handleCopyField = async (field: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopiedField(field)
      setTimeout(() => setCopiedField(null), 2000)
      toast.success(`${field} copied to clipboard!`)
    } catch (error) {
      toast.error(`Failed to copy ${field}`)
    }
  }

  const getSEOScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600"
    if (score >= 60) return "text-yellow-600"
    return "text-red-600"
  }

  const getSEOScoreVariant = (score: number) => {
    if (score >= 80) return "default"
    if (score >= 60) return "secondary"
    return "destructive"
  }

  return (
    <div className="space-y-4">
      {/* Current SEO Analysis */}
      {currentSEO && (
        <Card className="bg-muted/50">
          <CardContent className="p-3 space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-medium">Current SEO Score</Label>
              <Badge 
                variant={getSEOScoreVariant(currentSEO.score)}
                className="text-xs"
              >
                {currentSEO.score}/100
              </Badge>
            </div>
            
            <Progress value={currentSEO.score} className="h-2" />

            {currentSEO.suggestions.length > 0 && (
              <div className="space-y-1">
                <Label className="text-xs font-medium text-muted-foreground">
                  Recommendations:
                </Label>
                <ul className="text-xs text-muted-foreground space-y-1">
                  {currentSEO.suggestions.slice(0, 3).map((suggestion, index) => (
                    <li key={index} className="flex items-start gap-1">
                      <span className="text-primary">•</span>
                      <span>{suggestion}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* SEO Input Fields */}
      <div className="space-y-3">
        <div className="space-y-2">
          <Label htmlFor="keywords" className="text-sm font-medium">
            Target Keywords
          </Label>
          <Input
            id="keywords"
            value={targetKeywords}
            onChange={(e) => setTargetKeywords(e.target.value)}
            placeholder="primary keyword, secondary keyword, long tail keyword"
            className="text-sm"
          />
          <p className="text-xs text-muted-foreground">
            Separate keywords with commas
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="title" className="text-sm font-medium">
            Current Title (optional)
          </Label>
          <Input
            id="title"
            value={currentTitle}
            onChange={(e) => setCurrentTitle(e.target.value)}
            placeholder="Your current page title"
            className="text-sm"
            maxLength={70}
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Optimal: 30-60 characters</span>
            <span className={currentTitle.length > 60 ? "text-red-500" : ""}>
              {currentTitle.length}/70
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="description" className="text-sm font-medium">
            Current Meta Description (optional)
          </Label>
          <Textarea
            id="description"
            value={currentDescription}
            onChange={(e) => setCurrentDescription(e.target.value)}
            placeholder="Your current meta description"
            className="text-sm min-h-[60px]"
            maxLength={170}
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Optimal: 120-160 characters</span>
            <span className={currentDescription.length > 160 ? "text-red-500" : ""}>
              {currentDescription.length}/170
            </span>
          </div>
        </div>
      </div>

      {/* Optimize Button */}
      <Button 
        onClick={handleOptimize} 
        disabled={isLoading || !content.trim()}
        className="w-full"
      >
        {isLoading ? (
          <>
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            Optimizing SEO...
          </>
        ) : (
          <>
            <Search className="h-4 w-4 mr-2" />
            Optimize SEO
          </>
        )}
      </Button>

      {/* SEO Results */}
      {seoResults && (
        <div className="space-y-3 border rounded-lg p-3 bg-muted/50">
          <div className="flex items-center justify-between">
            <Label className="text-sm font-medium flex items-center gap-1">
              <TrendingUp className="h-3 w-3 text-green-600" />
              SEO Optimization Results
            </Label>
            <div className="flex items-center gap-2">
              <Badge 
                variant={getSEOScoreVariant(seoResults.seoScore)}
                className="text-xs"
              >
                Score: {seoResults.seoScore}/100
              </Badge>
              {onOptimize && (
                <Button
                  onClick={handleApplySEO}
                  variant="default"
                  size="sm"
                  className="h-7"
                >
                  Apply All
                </Button>
              )}
            </div>
          </div>

          {/* Optimized Title */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-medium">Optimized Title</Label>
              <Button
                onClick={() => handleCopyField("title", seoResults.optimizedTitle)}
                variant="outline"
                size="sm"
                className="h-6 text-xs"
              >
                {copiedField === "title" ? (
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
            </div>
            <div className="text-sm bg-background p-2 rounded border">
              {seoResults.optimizedTitle}
            </div>
            <div className="text-xs text-muted-foreground">
              Length: {seoResults.optimizedTitle.length} characters
            </div>
          </div>

          {/* Meta Description */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-medium">Meta Description</Label>
              <Button
                onClick={() => handleCopyField("description", seoResults.metaDescription)}
                variant="outline"
                size="sm"
                className="h-6 text-xs"
              >
                {copiedField === "description" ? (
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
            </div>
            <div className="text-sm bg-background p-2 rounded border">
              {seoResults.metaDescription}
            </div>
            <div className="text-xs text-muted-foreground">
              Length: {seoResults.metaDescription.length} characters
            </div>
          </div>

          {/* Keywords */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-medium">Recommended Keywords</Label>
              <Button
                onClick={() => handleCopyField("keywords", seoResults.keywords.join(", "))}
                variant="outline"
                size="sm"
                className="h-6 text-xs"
              >
                {copiedField === "keywords" ? (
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
            </div>
            <div className="flex flex-wrap gap-1">
              {seoResults.keywords.map((keyword, index) => (
                <Badge key={index} variant="outline" className="text-xs">
                  {keyword}
                </Badge>
              ))}
            </div>
          </div>

          {/* Recommendations */}
          {seoResults.recommendations.length > 0 && (
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground">
                Additional Recommendations:
              </Label>
              <ul className="text-xs text-muted-foreground space-y-1">
                {seoResults.recommendations.map((recommendation, index) => (
                  <li key={index} className="flex items-start gap-1">
                    <span className="text-primary">•</span>
                    <span>{recommendation}</span>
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
          <Target className="h-8 w-8 mx-auto mb-2 opacity-50" />
          <p className="text-sm">Add some content to the editor to analyze and optimize SEO</p>
        </div>
      )}
    </div>
  )
}