import { z } from "zod"

// Type definitions for AI service
export interface AIServiceConfig {
  apiKey: string
  baseUrl: string
  model: string
  maxTokens: number
  temperature: number
  rateLimits: {
    requestsPerMinute: number
    tokensPerDay: number
  }
  costLimits: {
    dailyLimit: number
    monthlyLimit: number
  }
}

export interface GenerateContentRequest {
  prompt: string
  contentType: "text" | "html" | "markdown"
  tone: "formal" | "casual" | "professional" | "marketing"
  length: "short" | "medium" | "long"
  keywords?: string[]
  targetAudience?: string
  existingContent?: string
}

export interface AIResponse {
  success: boolean
  data: {
    content: string
    suggestions: string[]
    seoScore: number
    wordCount: number
    readabilityScore: number
  }
  usage: {
    tokens: number
    cost: number
  }
  error?: string
}

export interface ImproveContentRequest {
  content: string
  contentType: "text" | "html" | "markdown"
  improvementType: "grammar" | "clarity" | "engagement" | "seo" | "all"
  targetTone?: string
}

export interface SEOOptimizationRequest {
  content: string
  targetKeywords?: string[]
  metaTitle?: string
  metaDescription?: string
}

export interface SEOOptimizationResponse {
  success: boolean
  data: {
    optimizedTitle: string
    metaDescription: string
    keywords: string[]
    seoScore: number
    recommendations: string[]
  }
  usage: {
    tokens: number
    cost: number
  }
  error?: string
}

export interface ContentTemplate {
  id: string
  name: string
  description: string
  category: string
  prompt: string
  variables: TemplateVariable[]
}

export interface TemplateVariable {
  name: string
  type: "text" | "select" | "textarea"
  required: boolean
  options?: string[]
}

// Validation schemas
export const generateContentSchema = z.object({
  prompt: z.string().min(10).max(1000),
  contentType: z.enum(["text", "html", "markdown"]),
  tone: z.enum(["formal", "casual", "professional", "marketing"]),
  length: z.enum(["short", "medium", "long"]),
  keywords: z.array(z.string()).optional(),
  targetAudience: z.string().optional(),
  existingContent: z.string().optional(),
})

export const improveContentSchema = z.object({
  content: z.string().min(10).max(10000),
  contentType: z.enum(["text", "html", "markdown"]),
  improvementType: z.enum(["grammar", "clarity", "engagement", "seo", "all"]),
  targetTone: z.string().optional(),
})

export const seoOptimizationSchema = z.object({
  content: z.string().min(10).max(10000),
  targetKeywords: z.array(z.string()).optional(),
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
})

class AIService {
  private config: AIServiceConfig
  private usageTracker: Map<string, { requests: number, tokens: number, cost: number, date: string }> = new Map()

  constructor() {
    this.config = {
      apiKey: process.env.DEEPSEEK_API_KEY || "",
      baseUrl: process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com",
      model: process.env.DEEPSEEK_MODEL || "deepseek-chat",
      maxTokens: parseInt(process.env.AI_MAX_TOKENS || "2000"),
      temperature: parseFloat(process.env.AI_TEMPERATURE || "0.7"),
      rateLimits: {
        requestsPerMinute: parseInt(process.env.AI_REQUESTS_PER_MINUTE || "60"),
        tokensPerDay: parseInt(process.env.AI_TOKENS_PER_DAY || "100000"),
      },
      costLimits: {
        dailyLimit: parseFloat(process.env.AI_DAILY_COST_LIMIT || "10.00"),
        monthlyLimit: parseFloat(process.env.AI_MONTHLY_COST_LIMIT || "100.00"),
      },
    }
  }

  private async callDeepSeekAPI(messages: any[], maxTokens?: number): Promise<any> {
    if (!this.config.apiKey) {
      throw new Error("DeepSeek API key not configured")
    }

    const response = await fetch(`${this.config.baseUrl}/v1/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${this.config.apiKey}`,
      },
      body: JSON.stringify({
        model: this.config.model,
        messages,
        max_tokens: maxTokens || this.config.maxTokens,
        temperature: this.config.temperature,
      }),
    })

    if (!response.ok) {
      const error = await response.text()
      throw new Error(`DeepSeek API error: ${response.status} - ${error}`)
    }

    return response.json()
  }

  private buildPrompt(request: GenerateContentRequest): string {
    const lengthMap = {
      short: "1-2 paragraphs (100-200 words)",
      medium: "3-4 paragraphs (300-500 words)",
      long: "5+ paragraphs (600+ words)"
    }

    const toneMap = {
      formal: "formal and professional",
      casual: "casual and conversational",
      professional: "professional but approachable",
      marketing: "persuasive and engaging"
    }

    let prompt = `Create ${request.contentType} content with the following requirements:

Topic/Prompt: ${request.prompt}
Tone: ${toneMap[request.tone]}
Length: ${lengthMap[request.length]}
Content Type: ${request.contentType.toUpperCase()}`

    if (request.keywords && request.keywords.length > 0) {
      prompt += `\nKeywords to include: ${request.keywords.join(", ")}`
    }

    if (request.targetAudience) {
      prompt += `\nTarget Audience: ${request.targetAudience}`
    }

    if (request.existingContent) {
      prompt += `\nExisting content to build upon:\n${request.existingContent}`
    }

    prompt += `\n\nPlease generate high-quality content that is engaging, well-structured, and optimized for readability. If HTML format is requested, use semantic HTML tags.`

    return prompt
  }

  private buildImprovementPrompt(request: ImproveContentRequest): string {
    const improvementMap = {
      grammar: "grammar, spelling, and punctuation errors",
      clarity: "clarity, readability, and sentence structure",
      engagement: "engagement, flow, and persuasiveness",
      seo: "SEO optimization and keyword density",
      all: "overall quality including grammar, clarity, engagement, and SEO"
    }

    let prompt = `Please analyze and improve the following ${request.contentType} content focusing on ${improvementMap[request.improvementType]}:

Original Content:
${request.content}

Requirements:
- Maintain the original meaning and key information
- Improve ${improvementMap[request.improvementType]}
- Keep the same content type (${request.contentType.toUpperCase()})`

    if (request.targetTone) {
      prompt += `\n- Adjust tone to be ${request.targetTone}`
    }

    prompt += `\n\nProvide the improved content and a list of specific changes made.`

    return prompt
  }

  private buildSEOPrompt(request: SEOOptimizationRequest): string {
    let prompt = `Analyze the following content and generate SEO-optimized elements:

Content:
${request.content}

Please provide:
1. An SEO-optimized title (50-60 characters)
2. A compelling meta description (150-160 characters)
3. 5-8 relevant keywords
4. An SEO score (1-100)
5. Specific recommendations for improvement`

    if (request.targetKeywords && request.targetKeywords.length > 0) {
      prompt += `\n\nTarget keywords to prioritize: ${request.targetKeywords.join(", ")}`
    }

    if (request.metaTitle) {
      prompt += `\n\nCurrent title to improve: ${request.metaTitle}`
    }

    if (request.metaDescription) {
      prompt += `\n\nCurrent description to improve: ${request.metaDescription}`
    }

    return prompt
  }

  private calculateReadabilityScore(content: string): number {
    // Simple readability calculation based on sentence and word length
    const sentences = content.split(/[.!?]+/).length - 1
    const words = content.split(/\s+/).length
    const avgWordsPerSentence = words / sentences
    const avgCharsPerWord = content.replace(/\s+/g, "").length / words

    // Flesch Reading Ease approximation
    const score = 206.835 - (1.015 * avgWordsPerSentence) - (84.6 * (avgCharsPerWord / 100))
    return Math.max(0, Math.min(100, Math.round(score)))
  }

  private calculateSEOScore(content: string, keywords: string[]): number {
    // Simple SEO score based on content length, keyword presence, and structure
    let score = 0
    
    // Content length (20 points)
    if (content.length > 300) score += 20
    else if (content.length > 150) score += 10
    
    // Keyword presence (30 points)
    const lowerContent = content.toLowerCase()
    keywords.forEach(keyword => {
      if (lowerContent.includes(keyword.toLowerCase())) {
        score += 30 / keywords.length
      }
    })
    
    // Structure indicators (50 points)
    if (content.includes("<h1>") || content.includes("# ")) score += 15
    if (content.includes("<h2>") || content.includes("## ")) score += 10
    if (content.includes("<p>") || content.split('\n').length > 3) score += 10
    if (content.includes("<a ") || content.includes("[")) score += 15
    
    return Math.round(score)
  }

  private estimateCost(tokens: number): number {
    // Approximate cost calculation for DeepSeek API
    // Adjust based on actual pricing
    return (tokens / 1000) * 0.002
  }

  async generateContent(request: GenerateContentRequest): Promise<AIResponse> {
    try {
      const validation = generateContentSchema.safeParse(request)
      if (!validation.success) {
        return {
          success: false,
          data: {
            content: "",
            suggestions: [],
            seoScore: 0,
            wordCount: 0,
            readabilityScore: 0,
          },
          usage: { tokens: 0, cost: 0 },
          error: validation.error.errors.map(e => e.message).join(", ")
        }
      }

      const prompt = this.buildPrompt(request)
      const messages = [
        {
          role: "system",
          content: "You are an expert content writer and copywriter. Generate high-quality, engaging content that meets the user's specifications."
        },
        {
          role: "user",
          content: prompt
        }
      ]

      const response = await this.callDeepSeekAPI(messages)
      const generatedContent = response.choices[0]?.message?.content || ""
      const tokensUsed = response.usage?.total_tokens || 0
      const cost = this.estimateCost(tokensUsed)

      return {
        success: true,
        data: {
          content: generatedContent,
          suggestions: [
            "Consider adding more specific examples",
            "Review keyword density for SEO optimization",
            "Add call-to-action if appropriate"
          ],
          seoScore: this.calculateSEOScore(generatedContent, request.keywords || []),
          wordCount: generatedContent.split(/\s+/).length,
          readabilityScore: this.calculateReadabilityScore(generatedContent),
        },
        usage: { tokens: tokensUsed, cost }
      }
    } catch (error) {
      return {
        success: false,
        data: {
          content: "",
          suggestions: [],
          seoScore: 0,
          wordCount: 0,
          readabilityScore: 0,
        },
        usage: { tokens: 0, cost: 0 },
        error: error instanceof Error ? error.message : "Unknown error occurred"
      }
    }
  }

  async improveContent(request: ImproveContentRequest): Promise<AIResponse> {
    try {
      const validation = improveContentSchema.safeParse(request)
      if (!validation.success) {
        return {
          success: false,
          data: {
            content: "",
            suggestions: [],
            seoScore: 0,
            wordCount: 0,
            readabilityScore: 0,
          },
          usage: { tokens: 0, cost: 0 },
          error: validation.error.errors.map(e => e.message).join(", ")
        }
      }

      const prompt = this.buildImprovementPrompt(request)
      const messages = [
        {
          role: "system",
          content: "You are an expert editor and content improver. Analyze content and provide specific improvements while maintaining the original meaning."
        },
        {
          role: "user",
          content: prompt
        }
      ]

      const response = await this.callDeepSeekAPI(messages)
      const improvedContent = response.choices[0]?.message?.content || ""
      const tokensUsed = response.usage?.total_tokens || 0
      const cost = this.estimateCost(tokensUsed)

      return {
        success: true,
        data: {
          content: improvedContent,
          suggestions: [
            "Original structure maintained",
            "Readability improved",
            "Grammar and clarity enhanced"
          ],
          seoScore: this.calculateSEOScore(improvedContent, []),
          wordCount: improvedContent.split(/\s+/).length,
          readabilityScore: this.calculateReadabilityScore(improvedContent),
        },
        usage: { tokens: tokensUsed, cost }
      }
    } catch (error) {
      return {
        success: false,
        data: {
          content: "",
          suggestions: [],
          seoScore: 0,
          wordCount: 0,
          readabilityScore: 0,
        },
        usage: { tokens: 0, cost: 0 },
        error: error instanceof Error ? error.message : "Unknown error occurred"
      }
    }
  }

  async optimizeSEO(request: SEOOptimizationRequest): Promise<SEOOptimizationResponse> {
    try {
      const validation = seoOptimizationSchema.safeParse(request)
      if (!validation.success) {
        return {
          success: false,
          data: {
            optimizedTitle: "",
            metaDescription: "",
            keywords: [],
            seoScore: 0,
            recommendations: [],
          },
          usage: { tokens: 0, cost: 0 },
          error: validation.error.errors.map(e => e.message).join(", ")
        }
      }

      const prompt = this.buildSEOPrompt(request)
      const messages = [
        {
          role: "system",
          content: "You are an SEO expert. Analyze content and provide optimized SEO elements including titles, descriptions, keywords, and actionable recommendations."
        },
        {
          role: "user",
          content: prompt
        }
      ]

      const response = await this.callDeepSeekAPI(messages)
      const seoContent = response.choices[0]?.message?.content || ""
      const tokensUsed = response.usage?.total_tokens || 0
      const cost = this.estimateCost(tokensUsed)

      // Parse AI response to extract SEO elements
      // This is a simplified parsing - in production, you'd want more robust parsing
      const lines = seoContent.split('\n')
      let optimizedTitle = ""
      let metaDescription = ""
      let keywords: string[] = []
      let seoScore = 75
      let recommendations: string[] = []

      lines.forEach(line => {
        if (line.toLowerCase().includes('title:')) {
          optimizedTitle = line.split(':')[1]?.trim() || ""
        } else if (line.toLowerCase().includes('description:')) {
          metaDescription = line.split(':')[1]?.trim() || ""
        } else if (line.toLowerCase().includes('keywords:')) {
          keywords = line.split(':')[1]?.split(',').map(k => k.trim()) || []
        } else if (line.toLowerCase().includes('score:')) {
          const match = line.match(/\d+/)
          if (match) seoScore = parseInt(match[0])
        } else if (line.trim().startsWith('-') || line.trim().match(/^\d+\./)) {
          recommendations.push(line.trim())
        }
      })

      return {
        success: true,
        data: {
          optimizedTitle: optimizedTitle || "SEO Optimized Title",
          metaDescription: metaDescription || "SEO optimized meta description",
          keywords: keywords.length > 0 ? keywords : ["content", "optimization", "seo"],
          seoScore,
          recommendations: recommendations.length > 0 ? recommendations : [
            "Add more relevant keywords",
            "Optimize content length",
            "Improve content structure"
          ],
        },
        usage: { tokens: tokensUsed, cost }
      }
    } catch (error) {
      return {
        success: false,
        data: {
          optimizedTitle: "",
          metaDescription: "",
          keywords: [],
          seoScore: 0,
          recommendations: [],
        },
        usage: { tokens: 0, cost: 0 },
        error: error instanceof Error ? error.message : "Unknown error occurred"
      }
    }
  }

  async getTemplates(): Promise<ContentTemplate[]> {
    // Predefined templates for common content types
    return [
      {
        id: "blog-post",
        name: "Blog Post",
        description: "Standard blog post with intro, body, and conclusion",
        category: "Blog",
        prompt: "Write a blog post about {{topic}} targeting {{audience}}. Include an engaging introduction, detailed body content, and a strong conclusion with a call-to-action.",
        variables: [
          { name: "topic", type: "text", required: true },
          { name: "audience", type: "text", required: true },
          { name: "tone", type: "select", required: false, options: ["formal", "casual", "professional", "marketing"] }
        ]
      },
      {
        id: "product-description",
        name: "Product Description",
        description: "Compelling product description for e-commerce",
        category: "E-commerce",
        prompt: "Create a persuasive product description for {{product_name}}. Highlight key features: {{features}}. Target benefits for {{target_customer}}. Include a compelling call-to-action.",
        variables: [
          { name: "product_name", type: "text", required: true },
          { name: "features", type: "textarea", required: true },
          { name: "target_customer", type: "text", required: true }
        ]
      },
      {
        id: "landing-page",
        name: "Landing Page",
        description: "High-converting landing page copy",
        category: "Marketing",
        prompt: "Create landing page copy for {{offer}}. Include a compelling headline, benefit-focused subheadline, feature list, social proof section, and strong call-to-action. Target audience: {{audience}}.",
        variables: [
          { name: "offer", type: "text", required: true },
          { name: "audience", type: "text", required: true },
          { name: "benefits", type: "textarea", required: false }
        ]
      },
      {
        id: "social-media",
        name: "Social Media Post",
        description: "Engaging social media content",
        category: "Social Media",
        prompt: "Create a {{platform}} post about {{topic}}. Make it engaging, include relevant hashtags, and encourage interaction. Tone: {{tone}}.",
        variables: [
          { name: "platform", type: "select", required: true, options: ["Facebook", "Twitter", "LinkedIn", "Instagram"] },
          { name: "topic", type: "text", required: true },
          { name: "tone", type: "select", required: false, options: ["formal", "casual", "professional", "marketing"] }
        ]
      },
      {
        id: "email-newsletter",
        name: "Email Newsletter",
        description: "Newsletter content with multiple sections",
        category: "Email Marketing",
        prompt: "Create an email newsletter about {{main_topic}}. Include a compelling subject line, introduction, {{sections}} main sections, and a clear call-to-action. Keep it engaging and scannable.",
        variables: [
          { name: "main_topic", type: "text", required: true },
          { name: "sections", type: "text", required: true },
          { name: "audience", type: "text", required: false }
        ]
      }
    ]
  }

  async generateFromTemplate(templateId: string, variables: Record<string, string>): Promise<AIResponse> {
    const templates = await this.getTemplates()
    const template = templates.find(t => t.id === templateId)
    
    if (!template) {
      return {
        success: false,
        data: {
          content: "",
          suggestions: [],
          seoScore: 0,
          wordCount: 0,
          readabilityScore: 0,
        },
        usage: { tokens: 0, cost: 0 },
        error: "Template not found"
      }
    }

    // Replace template variables
    let prompt = template.prompt
    Object.entries(variables).forEach(([key, value]) => {
      prompt = prompt.replace(new RegExp(`{{${key}}}`, 'g'), value)
    })

    // Check for missing required variables
    const missingVariables = template.variables
      .filter(v => v.required && !variables[v.name])
      .map(v => v.name)

    if (missingVariables.length > 0) {
      return {
        success: false,
        data: {
          content: "",
          suggestions: [],
          seoScore: 0,
          wordCount: 0,
          readabilityScore: 0,
        },
        usage: { tokens: 0, cost: 0 },
        error: `Missing required variables: ${missingVariables.join(", ")}`
      }
    }

    // Generate content using the populated prompt
    const request: GenerateContentRequest = {
      prompt,
      contentType: "html",
      tone: (variables.tone as any) || "professional",
      length: "medium"
    }

    return this.generateContent(request)
  }
}

export const aiService = new AIService()