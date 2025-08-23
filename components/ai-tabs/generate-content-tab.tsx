"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Loader2, Wand2, Copy, Check } from "lucide-react"
import { toast } from "sonner"

interface GenerateContentTabProps {
  contentType: "text" | "html" | "markdown"
  onGenerate: (content: string) => void
  onUsageUpdate: (tokens: number, cost: number) => void
  existingContent?: string
}

export function GenerateContentTab({
  contentType,
  onGenerate,
  onUsageUpdate,
  existingContent
}: GenerateContentTabProps) {
  const [prompt, setPrompt] = useState("")
  const [tone, setTone] = useState<"formal" | "casual" | "professional" | "marketing">("professional")
  const [length, setLength] = useState<"short" | "medium" | "long">("medium")
  const [keywords, setKeywords] = useState("")
  const [targetAudience, setTargetAudience] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [generatedContent, setGeneratedContent] = useState("")
  const [lastGeneration, setLastGeneration] = useState<{
    suggestions: string[]
    seoScore: number
    wordCount: number
    readabilityScore: number
  } | null>(null)
  const [copied, setCopied] = useState(false)

  const toneDescriptions = {
    formal: "Professional and authoritative",
    casual: "Conversational and friendly",
    professional: "Business-appropriate",
    marketing: "Persuasive and engaging"
  }

  const lengthDescriptions = {
    short: "100-200 words",
    medium: "300-500 words", 
    long: "600+ words"
  }

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast.error("Please enter a prompt")
      return
    }

    setIsLoading(true)
    
    try {
      const response = await fetch("/api/ai/copywriter", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt: prompt.trim(),
          contentType,
          tone,
          length,
          keywords: keywords ? keywords.split(",").map(k => k.trim()).filter(Boolean) : undefined,
          targetAudience: targetAudience || undefined,
          existingContent: existingContent || undefined,
        }),
      })

      const result = await response.json()

      if (result.success) {
        setGeneratedContent(result.data.content)
        setLastGeneration({
          suggestions: result.data.suggestions,
          seoScore: result.data.seoScore,
          wordCount: result.data.wordCount,
          readabilityScore: result.data.readabilityScore,
        })
        onUsageUpdate(result.usage.tokens, result.usage.cost)
        toast.success("Content generated successfully!")
      } else {
        toast.error(result.error || "Failed to generate content")
      }
    } catch (error) {
      console.error("Generation error:", error)
      toast.error("Network error. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleUseGenerated = () => {
    if (generatedContent) {
      onGenerate(generatedContent)
      toast.success("Content applied to editor!")
    }
  }

  const handleCopyToClipboard = async () => {
    if (generatedContent) {
      try {
        await navigator.clipboard.writeText(generatedContent)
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
      {/* Prompt Input */}
      <div className="space-y-2">
        <Label htmlFor="prompt" className="text-sm font-medium">
          What would you like to write about?
        </Label>
        <Textarea
          id="prompt"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe what content you want to generate..."
          className="min-h-[80px] text-sm"
          maxLength={1000}
        />
        <div className="text-xs text-muted-foreground text-right">
          {prompt.length}/1000
        </div>
      </div>

      {/* Tone Selection */}
      <div className="space-y-2">
        <Label className="text-sm font-medium">Tone</Label>
        <Select value={tone} onValueChange={(value: any) => setTone(value)}>
          <SelectTrigger className="text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(toneDescriptions).map(([key, description]) => (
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

      {/* Length Selection */}
      <div className="space-y-2">
        <Label className="text-sm font-medium">Content Length</Label>
        <Select value={length} onValueChange={(value: any) => setLength(value)}>
          <SelectTrigger className="text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(lengthDescriptions).map(([key, description]) => (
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

      {/* Optional Fields */}
      <div className="space-y-3">
        <div className="space-y-2">
          <Label htmlFor="keywords" className="text-sm font-medium">
            Keywords (optional)
          </Label>
          <Input
            id="keywords"
            value={keywords}
            onChange={(e) => setKeywords(e.target.value)}
            placeholder="keyword1, keyword2, keyword3"
            className="text-sm"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="audience" className="text-sm font-medium">
            Target Audience (optional)
          </Label>
          <Input
            id="audience"
            value={targetAudience}
            onChange={(e) => setTargetAudience(e.target.value)}
            placeholder="e.g., business professionals, teenagers, parents"
            className="text-sm"
          />
        </div>
      </div>

      {/* Generate Button */}
      <Button 
        onClick={handleGenerate} 
        disabled={isLoading || !prompt.trim()}
        className="w-full"
      >
        {isLoading ? (
          <>
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            Generating...
          </>
        ) : (
          <>
            <Wand2 className="h-4 w-4 mr-2" />
            Generate Content
          </>
        )}
      </Button>

      {/* Generated Content Display */}
      {generatedContent && (
        <div className="space-y-3 border rounded-lg p-3 bg-muted/50">
          <div className="flex items-center justify-between">
            <Label className="text-sm font-medium">Generated Content</Label>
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
                onClick={handleUseGenerated}
                variant="default"
                size="sm"
                className="h-7"
              >
                Use This
              </Button>
            </div>
          </div>

          <div className="max-h-40 overflow-y-auto text-sm bg-background p-2 rounded border">
            <pre className="whitespace-pre-wrap font-sans">{generatedContent}</pre>
          </div>

          {/* Content Stats */}
          {lastGeneration && (
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary" className="text-xs">
                {lastGeneration.wordCount} words
              </Badge>
              <Badge 
                variant={lastGeneration.seoScore >= 70 ? "default" : "secondary"} 
                className="text-xs"
              >
                SEO: {lastGeneration.seoScore}/100
              </Badge>
              <Badge 
                variant={lastGeneration.readabilityScore >= 60 ? "default" : "secondary"}
                className="text-xs"
              >
                Readability: {lastGeneration.readabilityScore}/100
              </Badge>
            </div>
          )}

          {/* Suggestions */}
          {lastGeneration?.suggestions && lastGeneration.suggestions.length > 0 && (
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground">
                Suggestions:
              </Label>
              <ul className="text-xs text-muted-foreground space-y-1">
                {lastGeneration.suggestions.map((suggestion, index) => (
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
    </div>
  )
}