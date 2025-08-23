# Copywriter Assistant Design

## Overview

The Copywriter Assistant is an AI-powered content generation and enhancement feature for the Universal CMS application. It integrates DeepSeek-3.1 AI model to provide intelligent content creation, improvement suggestions, SEO optimization, and tone adjustment capabilities directly within the content editor interface.

This feature transforms the existing basic content editor into an AI-enhanced writing assistant that helps content creators generate high-quality content efficiently while maintaining consistency and SEO best practices.

## Architecture

### System Integration

The Copywriter Assistant integrates with the existing CMS architecture through multiple layers:

```mermaid
graph TB
    subgraph "Frontend Layer"
        CE[Content Editor]
        CAP[Copywriter Assistant Panel]
        AIC[AI Integration Component]
    end
    
    subgraph "API Layer"
        CAE[/api/ai/copywriter]
        CTE[/api/ai/content-types]
        SEO[/api/ai/seo]
    end
    
    subgraph "Service Layer"
        AIS[AI Service]
        CS[Content Service]
        TS[Template Service]
    end
    
    subgraph "External Services"
        DS[DeepSeek-3.1 API]
    end
    
    CE --> CAP
    CAP --> AIC
    AIC --> CAE
    CAE --> AIS
    AIS --> DS
    
    CAE --> CTE
    CAE --> SEO
    
    AIS --> CS
    AIS --> TS
```

### Component Architecture

#### AI Assistant Panel Component
A collapsible side panel integrated into the existing ContentEditor component that provides:

- **Content Generation Interface**: Input fields for prompts and content requirements
- **Content Improvement Tools**: Analysis and suggestion display
- **SEO Optimization Panel**: Meta title, description, and keyword optimization
- **Tone Adjustment Controls**: Buttons for different writing tones
- **Template Selection**: Pre-defined content templates
- **Progress Indicators**: Real-time feedback during AI processing

#### AI Service Layer
A service layer that handles:

- **DeepSeek API Integration**: Request formatting and response handling
- **Prompt Engineering**: Optimized prompts for different content types
- **Content Analysis**: Existing content evaluation and improvement suggestions
- **Error Handling**: API failures, rate limiting, and fallback strategies
- **Cost Tracking**: Usage monitoring and billing integration

## API Endpoints Reference

### POST /api/ai/copywriter

Generates new content based on user prompts and requirements.

**Request Schema:**
```typescript
interface GenerateContentRequest {
  prompt: string
  contentType: "text" | "html" | "markdown"
  tone: "formal" | "casual" | "professional" | "marketing"
  length: "short" | "medium" | "long"
  keywords?: string[]
  targetAudience?: string
  existingContent?: string
}
```

**Response Schema:**
```typescript
interface GenerateContentResponse {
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
}
```

### POST /api/ai/improve

Analyzes and improves existing content.

**Request Schema:**
```typescript
interface ImproveContentRequest {
  content: string
  contentType: "text" | "html" | "markdown"
  improvementType: "grammar" | "clarity" | "engagement" | "seo" | "all"
  targetTone?: string
}
```

### POST /api/ai/seo

Generates SEO-optimized titles, descriptions, and keywords.

**Request Schema:**
```typescript
interface SEOOptimizationRequest {
  content: string
  targetKeywords?: string[]
  metaTitle?: string
  metaDescription?: string
}
```

**Response Schema:**
```typescript
interface SEOOptimizationResponse {
  success: boolean
  data: {
    optimizedTitle: string
    metaDescription: string
    keywords: string[]
    seoScore: number
    recommendations: string[]
  }
}
```

### GET /api/ai/templates

Retrieves available content templates.

**Response Schema:**
```typescript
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
```

## Data Models & Integration

### Extended Content Model

The existing ContentItem interface remains unchanged, but the AI assistant works with additional metadata:

```typescript
interface AIContentMetadata {
  contentId: string
  generationHistory: AIGeneration[]
  seoAnalysis?: SEOAnalysis
  improvementSuggestions: string[]
  lastAIUpdate: Date
}

interface AIGeneration {
  id: string
  prompt: string
  generatedContent: string
  tone: string
  timestamp: Date
  tokensUsed: number
  cost: number
}

interface SEOAnalysis {
  score: number
  title: string
  description: string
  keywords: string[]
  recommendations: string[]
  lastAnalyzed: Date
}
```

### AI Service Configuration

```typescript
interface AIServiceConfig {
  apiKey: string
  baseUrl: string
  model: "deepseek-chat" | "deepseek-coder"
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
```

## Business Logic Layer

### Content Generation Engine

The content generation engine implements the following workflow:

```mermaid
flowchart TD
    A[User Input] --> B[Validate Request]
    B --> C[Build AI Prompt]
    C --> D[Call DeepSeek API]
    D --> E[Process Response]
    E --> F[Content Analysis]
    F --> G[SEO Evaluation]
    G --> H[Format Output]
    H --> I[Store Metadata]
    I --> J[Return to User]
    
    B --> K[Rate Limit Check]
    K --> L{Within Limits?}
    L -->|No| M[Error Response]
    L -->|Yes| C
    
    D --> N{API Success?}
    N -->|No| O[Fallback Strategy]
    N -->|Yes| E
```

### Content Improvement Pipeline

```typescript
class ContentImprovementService {
  async analyzeContent(content: string, contentType: string): Promise<ContentAnalysis> {
    // Analyze readability, engagement, SEO potential
  }
  
  async generateImprovements(
    content: string, 
    analysisType: ImprovementType
  ): Promise<ImprovementSuggestion[]> {
    // Generate specific improvement suggestions
  }
  
  async applyImprovements(
    content: string, 
    improvements: string[]
  ): Promise<string> {
    // Apply selected improvements
  }
}
```

### Template System

```typescript
class TemplateService {
  async getTemplatesByCategory(category: string): Promise<ContentTemplate[]> {
    // Retrieve templates for specific content categories
  }
  
  async generateFromTemplate(
    templateId: string, 
    variables: Record<string, string>
  ): Promise<string> {
    // Generate content using template with user variables
  }
  
  async createCustomTemplate(template: ContentTemplate): Promise<void> {
    // Allow users to create custom templates
  }
}
```

## UI Component Integration

### Enhanced Content Editor

The existing ContentEditor component will be enhanced with an AI assistant panel:

```typescript
interface EnhancedContentEditorProps extends ContentEditorProps {
  aiAssistantEnabled?: boolean
  onAIGenerate?: (content: string) => void
  onAIImprove?: (suggestions: string[]) => void
}
```

### AI Assistant Panel

```mermaid
graph LR
    subgraph "AI Assistant Panel"
        A[Generate Tab]
        B[Improve Tab]
        C[SEO Tab]
        D[Templates Tab]
    end
    
    A --> A1[Prompt Input]
    A --> A2[Tone Selector]
    A --> A3[Length Selector]
    A --> A4[Generate Button]
    
    B --> B1[Analysis Display]
    B --> B2[Suggestions List]
    B --> B3[Apply Buttons]
    
    C --> C1[SEO Score]
    C --> C2[Title Input]
    C --> C3[Description Input]
    C --> C4[Keywords List]
    
    D --> D1[Template List]
    D --> D2[Variables Form]
    D --> D3[Preview Area]
```

### Component Structure

```typescript
const AIAssistantPanel = ({ 
  content, 
  onContentUpdate, 
  onSEOUpdate 
}: AIAssistantPanelProps) => {
  const [activeTab, setActiveTab] = useState("generate")
  const [isLoading, setIsLoading] = useState(false)
  const [aiResponse, setAIResponse] = useState<AIResponse | null>(null)

  return (
    <Card className="w-80 h-full border-l">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-5 w-5" />
          AI Assistant
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="generate">Generate</TabsTrigger>
            <TabsTrigger value="improve">Improve</TabsTrigger>
            <TabsTrigger value="seo">SEO</TabsTrigger>
            <TabsTrigger value="templates">Templates</TabsTrigger>
          </TabsList>
          
          <TabsContent value="generate">
            <GenerateContentTab 
              onGenerate={handleGenerate}
              isLoading={isLoading}
            />
          </TabsContent>
          
          <TabsContent value="improve">
            <ImproveContentTab 
              content={content}
              onImprove={handleImprove}
              isLoading={isLoading}
            />
          </TabsContent>
          
          <TabsContent value="seo">
            <SEOOptimizationTab 
              content={content}
              onOptimize={handleSEOOptimize}
              isLoading={isLoading}
            />
          </TabsContent>
          
          <TabsContent value="templates">
            <TemplatesTab 
              onTemplateSelect={handleTemplateSelect}
              isLoading={isLoading}
            />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
```

## Security Implementation

### API Security

- **Rate Limiting**: Implement per-user rate limits to prevent API abuse
- **Input Validation**: Sanitize all user inputs before sending to AI service
- **Content Filtering**: Filter generated content for inappropriate material
- **Cost Monitoring**: Track and limit AI API usage per user/organization

### Data Protection

```typescript
class AISecurityService {
  async validatePrompt(prompt: string): Promise<boolean> {
    // Check for malicious prompts, PII, inappropriate content
  }
  
  async sanitizeAIResponse(content: string): Promise<string> {
    // Remove potential XSS vectors from AI-generated content
  }
  
  async checkUsageLimits(userId: string): Promise<boolean> {
    // Verify user hasn't exceeded daily/monthly limits
  }
}
```

### Content Sanitization

All AI-generated HTML content must be sanitized before storage or display:

```typescript
import DOMPurify from 'dompurify'

const sanitizeAIContent = (content: string, contentType: string): string => {
  if (contentType === 'html') {
    return DOMPurify.sanitize(content, {
      ALLOWED_TAGS: ['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'strong', 'em', 'ul', 'ol', 'li', 'a'],
      ALLOWED_ATTR: ['href', 'title', 'target']
    })
  }
  return content
}
```

## Error Handling & Fallbacks

### API Error Management

```typescript
class AIErrorHandler {
  async handleAPIError(error: AIAPIError): Promise<AIResponse> {
    switch (error.type) {
      case 'RATE_LIMIT_EXCEEDED':
        return this.handleRateLimit(error)
      case 'QUOTA_EXCEEDED':
        return this.handleQuotaExceeded(error)
      case 'SERVICE_UNAVAILABLE':
        return this.handleServiceUnavailable(error)
      default:
        return this.handleGenericError(error)
    }
  }

  private async handleRateLimit(error: AIAPIError): Promise<AIResponse> {
    // Implement exponential backoff retry logic
  }

  private async handleQuotaExceeded(error: AIAPIError): Promise<AIResponse> {
    // Return user-friendly message about limits
  }
}
```

### Fallback Strategies

1. **Template Fallbacks**: When AI is unavailable, provide static templates
2. **Cached Responses**: Store successful AI responses for similar prompts
3. **Progressive Enhancement**: Ensure editor works without AI features
4. **Graceful Degradation**: Show helpful error messages with alternatives

## Performance Optimization

### Caching Strategy

```typescript
interface AIResponseCache {
  promptHash: string
  response: AIResponse
  expiresAt: Date
  usageCount: number
}

class AICacheService {
  async getCachedResponse(prompt: string): Promise<AIResponse | null> {
    // Check for cached responses to similar prompts
  }
  
  async cacheResponse(prompt: string, response: AIResponse): Promise<void> {
    // Store successful responses with expiration
  }
}
```

### Response Streaming

For long content generation, implement streaming responses:

```typescript
const streamAIResponse = async (prompt: string): Promise<ReadableStream> => {
  const response = await fetch('/api/ai/stream', {
    method: 'POST',
    body: JSON.stringify({ prompt }),
    headers: { 'Content-Type': 'application/json' }
  })
  
  return response.body
}
```

## Usage Analytics & Monitoring

### Metrics Collection

Track key metrics for AI feature usage:

```typescript
interface AIUsageMetrics {
  userId: string
  feature: 'generate' | 'improve' | 'seo' | 'template'
  tokensUsed: number
  cost: number
  responseTime: number
  userSatisfaction?: number
  timestamp: Date
}
```

### Cost Monitoring Dashboard

Provide administrators with usage and cost insights:

- Daily/monthly token usage
- Cost breakdown by feature
- User usage patterns
- Popular templates and prompts
- Performance metrics

## Integration Testing

### Test Scenarios

1. **Content Generation Tests**
   - Generate content for different tones and lengths
   - Validate output quality and format
   - Test error handling for invalid prompts

2. **Content Improvement Tests**
   - Test improvement suggestions accuracy
   - Validate grammar and clarity enhancements
   - Ensure original meaning preservation

3. **SEO Optimization Tests**
   - Verify SEO score calculations
   - Test meta title and description generation
   - Validate keyword extraction accuracy

4. **Template System Tests**
   - Test template variable substitution
   - Validate custom template creation
   - Test template categorization

### Mock AI Service

For development and testing, implement a mock AI service:

```typescript
class MockAIService implements IAIService {
  async generateContent(request: GenerateContentRequest): Promise<AIResponse> {
    // Return predefined responses for testing
    return {
      success: true,
      data: {
        content: `Mock generated content for: ${request.prompt}`,
        suggestions: ['Use more engaging headlines', 'Add call-to-action'],
        seoScore: 85,
        wordCount: 150,
        readabilityScore: 75
      },
      usage: { tokens: 100, cost: 0.01 }
    }
  }
}
```