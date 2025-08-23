"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Loader2, FileText, Copy, Check, Wand2 } from "lucide-react"
import { toast } from "sonner"

interface ContentTemplate {
  id: string
  name: string
  description: string
  category: string
  prompt: string
  variables: TemplateVariable[]
}

interface TemplateVariable {
  name: string
  type: "text" | "select" | "textarea"
  required: boolean
  options?: string[]
}

interface TemplatesTabProps {
  onTemplateSelect: (content: string) => void
  onUsageUpdate: (tokens: number, cost: number) => void
  contentType: "text" | "html" | "markdown"
}

export function TemplatesTab({
  onTemplateSelect,
  onUsageUpdate,
  contentType
}: TemplatesTabProps) {
  const [templates, setTemplates] = useState<ContentTemplate[]>([])
  const [categories, setCategories] = useState<string[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [selectedTemplate, setSelectedTemplate] = useState<ContentTemplate | null>(null)
  const [variables, setVariables] = useState<Record<string, string>>({})
  const [isLoadingTemplates, setIsLoadingTemplates] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedContent, setGeneratedContent] = useState("")
  const [copied, setCopied] = useState(false)

  // Load templates on component mount
  useEffect(() => {
    loadTemplates()
  }, [])

  const loadTemplates = async () => {
    setIsLoadingTemplates(true)
    try {
      const response = await fetch("/api/ai/templates")
      const result = await response.json()

      if (result.success) {
        setTemplates(result.data.templates)
        setCategories(["all", ...result.data.categories])
      } else {
        toast.error("Failed to load templates")
      }
    } catch (error) {
      console.error("Template loading error:", error)
      toast.error("Network error while loading templates")
    } finally {
      setIsLoadingTemplates(false)
    }
  }

  const filteredTemplates = selectedCategory === "all" 
    ? templates 
    : templates.filter(t => t.category === selectedCategory)

  const handleTemplateSelect = (template: ContentTemplate) => {
    setSelectedTemplate(template)
    setGeneratedContent("")
    
    // Initialize variables with empty values
    const initialVariables: Record<string, string> = {}
    template.variables.forEach(variable => {
      initialVariables[variable.name] = ""
    })
    setVariables(initialVariables)
  }

  const handleVariableChange = (variableName: string, value: string) => {
    setVariables(prev => ({
      ...prev,
      [variableName]: value
    }))
  }

  const validateVariables = (): string[] => {
    if (!selectedTemplate) return ["No template selected"]
    
    const missingRequired = selectedTemplate.variables
      .filter(v => v.required && !variables[v.name]?.trim())
      .map(v => v.name)
    
    return missingRequired.length > 0 
      ? [`Missing required fields: ${missingRequired.join(", ")}`]
      : []
  }

  const handleGenerateFromTemplate = async () => {
    if (!selectedTemplate) return

    const validationErrors = validateVariables()
    if (validationErrors.length > 0) {
      toast.error(validationErrors[0])
      return
    }

    setIsGenerating(true)
    
    try {
      const response = await fetch("/api/ai/templates", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          templateId: selectedTemplate.id,
          variables
        }),
      })

      const result = await response.json()

      if (result.success) {
        setGeneratedContent(result.data.content)
        onUsageUpdate(result.usage.tokens, result.usage.cost)
        toast.success("Content generated from template!")
      } else {
        toast.error(result.error || "Failed to generate content from template")
      }
    } catch (error) {
      console.error("Template generation error:", error)
      toast.error("Network error. Please try again.")
    } finally {
      setIsGenerating(false)
    }
  }

  const handleUseGenerated = () => {
    if (generatedContent) {
      onTemplateSelect(generatedContent)
      toast.success("Template content applied to editor!")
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

  const renderVariableInput = (variable: TemplateVariable) => {
    const value = variables[variable.name] || ""

    switch (variable.type) {
      case "select":
        return (
          <Select value={value} onValueChange={(val) => handleVariableChange(variable.name, val)}>
            <SelectTrigger className="text-sm">
              <SelectValue placeholder={`Select ${variable.name}`} />
            </SelectTrigger>
            <SelectContent>
              {variable.options?.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )

      case "textarea":
        return (
          <Textarea
            value={value}
            onChange={(e) => handleVariableChange(variable.name, e.target.value)}
            placeholder={`Enter ${variable.name}`}
            className="text-sm min-h-[60px]"
          />
        )

      default:
        return (
          <Input
            value={value}
            onChange={(e) => handleVariableChange(variable.name, e.target.value)}
            placeholder={`Enter ${variable.name}`}
            className="text-sm"
          />
        )
    }
  }

  return (
    <div className="space-y-4">
      {/* Category Filter */}
      <div className="space-y-2">
        <Label className="text-sm font-medium">Category</Label>
        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger className="text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {categories.map((category) => (
              <SelectItem key={category} value={category}>
                <span className="capitalize">{category}</span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Templates List */}
      <div className="space-y-2">
        <Label className="text-sm font-medium">Choose Template</Label>
        {isLoadingTemplates ? (
          <div className="flex items-center justify-center py-4">
            <Loader2 className="h-4 w-4 animate-spin mr-2" />
            <span className="text-sm text-muted-foreground">Loading templates...</span>
          </div>
        ) : (
          <ScrollArea className="h-32 border rounded-md">
            <div className="space-y-1 p-2">
              {filteredTemplates.map((template) => (
                <Card
                  key={template.id}
                  className={`cursor-pointer transition-colors hover:bg-muted/50 ${
                    selectedTemplate?.id === template.id ? "bg-muted border-primary" : ""
                  }`}
                  onClick={() => handleTemplateSelect(template)}
                >
                  <CardContent className="p-2">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="font-medium text-sm">{template.name}</div>
                        <div className="text-xs text-muted-foreground mb-1">
                          {template.description}
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {template.category}
                        </Badge>
                      </div>
                      <FileText className="h-4 w-4 text-muted-foreground" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </ScrollArea>
        )}
      </div>

      {/* Template Variables */}
      {selectedTemplate && (
        <div className="space-y-3 border rounded-lg p-3 bg-muted/50">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            <Label className="text-sm font-medium">{selectedTemplate.name}</Label>
          </div>
          
          <div className="text-xs text-muted-foreground">
            {selectedTemplate.description}
          </div>

          {selectedTemplate.variables.length > 0 && (
            <div className="space-y-3">
              <Label className="text-xs font-medium">Fill in the template variables:</Label>
              {selectedTemplate.variables.map((variable) => (
                <div key={variable.name} className="space-y-1">
                  <Label className="text-xs font-medium">
                    {variable.name.replace(/_/g, " ").replace(/\b\w/g, l => l.toUpperCase())}
                    {variable.required && <span className="text-red-500 ml-1">*</span>}
                  </Label>
                  {renderVariableInput(variable)}
                </div>
              ))}
            </div>
          )}

          <Button
            onClick={handleGenerateFromTemplate}
            disabled={isGenerating || validateVariables().length > 0}
            className="w-full"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Wand2 className="h-4 w-4 mr-2" />
                Generate from Template
              </>
            )}
          </Button>
        </div>
      )}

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

          <ScrollArea className="max-h-40">
            <div className="text-sm bg-background p-2 rounded border">
              <pre className="whitespace-pre-wrap font-sans">{generatedContent}</pre>
            </div>
          </ScrollArea>
        </div>
      )}

      {/* Empty State */}
      {!isLoadingTemplates && filteredTemplates.length === 0 && (
        <div className="text-center py-8 text-muted-foreground">
          <FileText className="h-8 w-8 mx-auto mb-2 opacity-50" />
          <p className="text-sm">No templates found in this category</p>
        </div>
      )}

      {!selectedTemplate && !isLoadingTemplates && filteredTemplates.length > 0 && (
        <div className="text-center py-4 text-muted-foreground">
          <p className="text-sm">Select a template above to get started</p>
        </div>
      )}
    </div>
  )
}