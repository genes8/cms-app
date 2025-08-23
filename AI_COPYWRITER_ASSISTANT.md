# 🤖 AI Copywriter Assistant

The AI Copywriter Assistant is a comprehensive AI-powered content generation and enhancement feature integrated into the Universal CMS. It leverages DeepSeek-3.1 to provide intelligent content creation, improvement suggestions, SEO optimization, and template-based generation.

## ✨ Features

### 🎯 Content Generation
- **Smart Prompts**: Generate content from descriptive prompts
- **Tone Control**: Choose from formal, casual, professional, or marketing tones
- **Length Options**: Short (100-200 words), Medium (300-500 words), Long (600+ words)
- **Content Types**: Support for text, HTML, and Markdown formats
- **Keyword Integration**: Include specific keywords for SEO optimization
- **Audience Targeting**: Tailor content for specific target audiences

### 🔧 Content Improvement
- **Grammar & Spelling**: Automatic correction of language errors
- **Clarity Enhancement**: Improve sentence structure and readability
- **Engagement Optimization**: Enhance content flow and persuasiveness
- **SEO Improvement**: Optimize content for search engines
- **Comprehensive Analysis**: All-in-one content enhancement

### 🎯 SEO Optimization
- **Title Generation**: Create SEO-optimized titles (30-60 characters)
- **Meta Descriptions**: Generate compelling descriptions (120-160 characters)
- **Keyword Extraction**: Automatic keyword identification and suggestions
- **SEO Scoring**: Real-time SEO score calculation (1-100)
- **Actionable Recommendations**: Specific improvement suggestions

### 📋 Template System
- **Pre-built Templates**: Blog posts, product descriptions, landing pages, social media, email newsletters
- **Variable Support**: Dynamic content generation with custom variables
- **Category Organization**: Templates organized by content type
- **Custom Templates**: Create and save custom content templates

## 🚀 Getting Started

### 1. Configuration

Add the following environment variables to your `.env.local`:

```bash
# AI Configuration (DeepSeek)
DEEPSEEK_API_KEY=your-deepseek-api-key-here
DEEPSEEK_BASE_URL=https://api.deepseek.com
DEEPSEEK_MODEL=deepseek-chat

# AI Settings
AI_MAX_TOKENS=2000
AI_TEMPERATURE=0.7
AI_REQUESTS_PER_MINUTE=60
AI_TOKENS_PER_DAY=100000
AI_DAILY_COST_LIMIT=10.00
AI_MONTHLY_COST_LIMIT=100.00
```

### 2. Installation

The AI Copywriter Assistant is already integrated into the CMS. No additional installation required.

### 3. Usage

1. **Open Content Editor**: Navigate to the content creation/editing page
2. **Enable AI Assistant**: Click the "AI Assistant" button to open the side panel
3. **Choose Feature**: Select from Generate, Improve, SEO, or Templates tabs
4. **Configure Options**: Set your preferences (tone, length, keywords, etc.)
5. **Generate Content**: Click the appropriate action button
6. **Review & Apply**: Review the generated content and apply it to your editor

## 🛡️ Security Features

### Rate Limiting
- **Per-User Limits**: 10 requests per minute per user
- **Daily Token Limits**: Configurable daily token usage limits
- **Monthly Cost Limits**: Prevent excessive API costs

### Content Validation
- **Prompt Safety**: Automatic detection of harmful or malicious prompts
- **Content Sanitization**: XSS prevention and HTML sanitization
- **Input Validation**: Comprehensive input validation using Zod schemas

### Authentication
- **Session-based**: Requires valid user authentication
- **User Context**: All requests tied to authenticated user sessions

## 📊 Usage Monitoring

### Real-time Stats
- **Token Usage**: Track tokens used today, this month, and total
- **Cost Tracking**: Monitor API costs with real-time calculation
- **Request Limits**: Visual indicators for rate limits and quotas

### Analytics
- **Usage History**: Complete log of AI operations per user
- **Performance Metrics**: Response times and success rates
- **Cost Analysis**: Detailed cost breakdown by operation type

## 🔧 API Endpoints

### Generate Content
```http
POST /api/ai/copywriter
Content-Type: application/json

{
  "prompt": "Write about sustainable technology",
  "contentType": "text",
  "tone": "professional",
  "length": "medium",
  "keywords": ["sustainability", "technology"],
  "targetAudience": "business professionals"
}
```

### Improve Content
```http
POST /api/ai/improve
Content-Type: application/json

{
  "content": "Your existing content here",
  "contentType": "text",
  "improvementType": "all",
  "targetTone": "professional"
}
```

### SEO Optimization
```http
POST /api/ai/seo
Content-Type: application/json

{
  "content": "Your content to optimize",
  "targetKeywords": ["main keyword", "secondary keyword"],
  "metaTitle": "Current title",
  "metaDescription": "Current description"
}
```

### Templates
```http
GET /api/ai/templates
GET /api/ai/templates?category=Blog

POST /api/ai/templates
Content-Type: application/json

{
  "templateId": "blog-post",
  "variables": {
    "topic": "AI in Healthcare",
    "audience": "medical professionals"
  }
}
```

## 🎨 UI Components

### AI Assistant Panel
- **Tabbed Interface**: Organized by functionality
- **Responsive Design**: Works on all screen sizes
- **Real-time Feedback**: Loading states and progress indicators
- **Error Handling**: Comprehensive error messages and retry options

### Content Integration
- **Seamless Integration**: Embedded directly in content editor
- **One-click Application**: Apply generated content with single click
- **Preview Mode**: Review content before applying
- **Copy to Clipboard**: Easy content sharing

## 🧪 Testing

Run the test suite to validate AI features:

```bash
node scripts/test-ai-features.js
```

### Test Coverage
- ✅ AI Service Configuration
- ✅ Security Validation
- ✅ Content Generation Structure
- ✅ Template System
- ✅ API Endpoint Responses
- ✅ Error Handling

## 🔍 Troubleshooting

### Common Issues

**API Key Not Working**
- Verify your DeepSeek API key in `.env.local`
- Check API key permissions and quotas
- Ensure the key is active and not expired

**Rate Limit Exceeded**
- Wait for the rate limit window to reset (1 minute)
- Check your usage patterns and optimize requests
- Consider increasing rate limits if needed

**Content Not Generating**
- Check network connectivity
- Verify prompt length and content
- Review server logs for detailed errors

**Template Variables Not Working**
- Ensure all required variables are provided
- Check variable names for typos
- Verify template structure and syntax

### Debug Mode

Enable debug logging by setting:
```bash
DEBUG=true
NODE_ENV=development
```

## 📈 Performance Optimization

### Caching
- **Response Caching**: Cache frequent AI responses
- **Template Caching**: Store templates in memory
- **Rate Limit Caching**: Efficient rate limit tracking

### Error Handling
- **Graceful Degradation**: Continue working without AI features
- **Retry Logic**: Automatic retry with exponential backoff
- **Fallback Options**: Static templates when AI is unavailable

## 🔮 Future Enhancements

### Planned Features
- [ ] **Custom Models**: Support for multiple AI providers
- [ ] **Advanced Templates**: More sophisticated template engine
- [ ] **Content Collaboration**: Multi-user content editing
- [ ] **A/B Testing**: Content variant generation and testing
- [ ] **Voice Input**: Speech-to-text for content prompts
- [ ] **Image Generation**: AI-powered image creation
- [ ] **Multi-language**: Support for content in multiple languages

### Integration Ideas
- [ ] **WordPress Plugin**: Export as WordPress plugin
- [ ] **Browser Extension**: Standalone browser extension
- [ ] **API Client Libraries**: SDKs for different programming languages
- [ ] **Webhook Integration**: Real-time content updates

## 💡 Best Practices

### Content Generation
1. **Clear Prompts**: Use specific, descriptive prompts
2. **Context Setting**: Provide sufficient context and background
3. **Iterative Refinement**: Use improvement features to polish content
4. **SEO Integration**: Always run SEO optimization for published content

### Security
1. **Regular Updates**: Keep API keys and dependencies updated
2. **Monitor Usage**: Track costs and usage patterns
3. **Input Validation**: Always validate user inputs
4. **Content Review**: Review AI-generated content before publishing

### Performance
1. **Efficient Prompts**: Use concise but descriptive prompts
2. **Batch Operations**: Group similar operations together
3. **Cache Results**: Cache frequently used templates and responses
4. **Monitor Limits**: Stay within API rate and cost limits

## 📞 Support

For issues, questions, or feature requests:

1. **Check Documentation**: Review this guide and API documentation
2. **Search Issues**: Look for existing solutions in project issues
3. **Debug Logs**: Enable debug mode and check server logs
4. **Community Support**: Ask questions in project discussions

---

**Built with ❤️ using DeepSeek-3.1 and Next.js 15**