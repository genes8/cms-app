# API Reference Guide

Complete documentation for the Universal CMS API endpoints, including authentication, content management, and widget integration.

## Base URL
```
Local Development: http://localhost:3000
Production: https://your-domain.com
```

## Authentication

All API endpoints use Better Auth for authentication. Some endpoints require authentication, while public endpoints are available for content consumption.

### Authentication Headers
For authenticated requests, include the session cookie or use the JavaScript client:

```javascript
// Using the auth client
import { authClient } from '@/lib/auth-client'

const response = await authClient.fetch('/api/content', {
  method: 'POST',
  body: JSON.stringify(data)
})
```

## Content API

### GET /api/content
Retrieve published content with optional filtering.

**Method**: `GET`  
**Authentication**: Not required (returns only published content)  
**Content-Type**: `application/json`

#### Query Parameters
| Parameter | Type | Description | Example |
|-----------|------|-------------|---------|
| `status` | string | Filter by status: `draft`, `published` | `?status=published` |
| `type` | string | Filter by type: `text`, `html`, `markdown` | `?type=html` |
| `tag` | string | Filter by specific tag | `?tag=tutorial` |
| `limit` | integer | Limit number of results | `?limit=10` |

#### Examples

**Get all published content:**
```bash
curl "http://localhost:3000/api/content"
```

**Get HTML content only:**
```bash
curl "http://localhost:3000/api/content?type=html"
```

**Get content with specific tag:**
```bash
curl "http://localhost:3000/api/content?tag=tutorial&limit=5"
```

#### Response Format
```json
{
  "success": true,
  "data": [
    {
      "id": "abc123def456",
      "title": "Welcome to CMS",
      "content": "This is sample content",
      "type": "text",
      "status": "published",
      "slug": "welcome-to-cms",
      "tags": ["welcome", "tutorial"],
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T12:00:00.000Z"
    }
  ],
  "count": 1
}
```

#### Error Responses
```json
{
  "success": false,
  "error": "Failed to fetch content"
}
```

### POST /api/content
Create new content item.

**Method**: `POST`  
**Authentication**: Required  
**Content-Type**: `application/json`

#### Request Body
```json
{
  "title": "New Article",
  "content": "<h1>Article Content</h1><p>This is the article body.</p>",
  "type": "html",
  "status": "draft",
  "tags": ["article", "blog"],
  "slug": "new-article"
}
```

#### Field Validation
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `title` | string | Yes | Content title (1-200 chars) |
| `content` | string | Yes | Content body |
| `type` | string | No | Content type (default: "text") |
| `status` | string | No | Status (default: "draft") |
| `tags` | array | No | Array of tag strings |
| `slug` | string | No | URL slug (auto-generated if empty) |

#### Example Request
```bash
curl -X POST "http://localhost:3000/api/content" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "API Tutorial",
    "content": "Learn how to use our API",
    "type": "text",
    "status": "published",
    "tags": ["api", "tutorial"]
  }'
```

#### Success Response
```json
{
  "success": true,
  "data": {
    "id": "xyz789abc123",
    "title": "API Tutorial",
    "content": "Learn how to use our API",
    "type": "text",
    "status": "published",
    "slug": "api-tutorial",
    "tags": ["api", "tutorial"],
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

## Content Item API

### GET /api/content/[slug]
Retrieve specific content item by slug.

**Method**: `GET`  
**Authentication**: Not required (published content only)  
**Content-Type**: `application/json`

#### Path Parameters
| Parameter | Type | Description |
|-----------|------|-------------|
| `slug` | string | Content slug identifier |

#### Example
```bash
curl "http://localhost:3000/api/content/welcome-to-cms"
```

#### Response
```json
{
  "success": true,
  "data": {
    "id": "abc123",
    "title": "Welcome to CMS",
    "content": "Welcome content here",
    "type": "text",
    "status": "published",
    "slug": "welcome-to-cms",
    "tags": ["welcome"],
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

### PUT /api/content/[slug]
Update existing content item.

**Method**: `PUT`  
**Authentication**: Required  
**Content-Type**: `application/json`

#### Example
```bash
curl -X PUT "http://localhost:3000/api/content/welcome-to-cms" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Updated Welcome Message",
    "content": "Updated content here"
  }'
```

### DELETE /api/content/[slug]
Delete content item.

**Method**: `DELETE`  
**Authentication**: Required (Admin only)

#### Example
```bash
curl -X DELETE "http://localhost:3000/api/content/old-content"
```

## Widget API

### GET /api/widget
Retrieve content for widget embedding.

**Method**: `GET`  
**Authentication**: Not required  
**CORS**: Enabled for cross-origin requests

#### Query Parameters
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `slug` | string | Yes | Content slug to retrieve |
| `format` | string | No | Response format: `html` (default), `json` |

#### HTML Response (default)
```bash
curl "http://localhost:3000/api/widget?slug=welcome-content"
```

Returns HTML content ready for embedding:
```html
<p>This is sample content that will be embedded.</p>
```

#### JSON Response
```bash
curl "http://localhost:3000/api/widget?slug=welcome-content&format=json"
```

Returns structured data:
```json
{
  "success": true,
  "data": {
    "id": "abc123",
    "title": "Welcome Content",
    "content": "This is sample content",
    "type": "text",
    "status": "published",
    "slug": "welcome-content",
    "tags": ["welcome"],
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

#### Error Response
```json
{
  "success": false,
  "error": "Content not found or not published"
}
```

## Embed API

### GET /api/embed
Get the universal widget JavaScript code.

**Method**: `GET`  
**Authentication**: Not required  
**Content-Type**: `application/javascript`  
**Cache-Control**: `public, max-age=3600`

#### Example
```bash
curl "http://localhost:3000/api/embed"
```

Returns JavaScript code that can be embedded in any website:
```javascript
(function() {
  // Universal CMS Widget
  const CMS_API_BASE = 'http://localhost:3000/api';
  
  function loadContent(element, slug) {
    // Widget implementation
  }
  
  function initializeWidgets() {
    // Auto-initialization logic
  }
  
  // Global CMS object
  window.CMS = {
    refresh: initializeWidgets,
    loadContent: loadContent
  };
})();
```

## Authentication API

All authentication endpoints are managed by Better Auth. Here are the main endpoints:

### POST /api/auth/sign-up/email
Register new user account.

#### Request Body
```json
{
  "email": "user@example.com",
  "password": "securepassword123",
  "name": "User Name"
}
```

#### Response
```json
{
  "token": "session-token-here",
  "user": {
    "id": "user-id",
    "email": "user@example.com",
    "name": "User Name",
    "role": "editor"
  }
}
```

### POST /api/auth/sign-in/email
Authenticate existing user.

#### Request Body
```json
{
  "email": "user@example.com",
  "password": "securepassword123"
}
```

### GET /api/auth/get-session
Get current session information.

#### Response
```json
{
  "session": {
    "token": "session-token",
    "expiresAt": "2024-01-08T00:00:00.000Z"
  },
  "user": {
    "id": "user-id",
    "email": "user@example.com",
    "name": "User Name",
    "role": "admin"
  }
}
```

### POST /api/auth/sign-out
Sign out current user.

## Health Check API

### GET /api/health
Check API health status.

**Method**: `GET`  
**Authentication**: Not required

#### Response
```json
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "version": "1.0.0"
}
```

## Error Handling

All API endpoints follow consistent error response format:

### Error Response Structure
```json
{
  "success": false,
  "error": "Error message description",
  "details": "Additional error details (optional)"
}
```

### HTTP Status Codes
- `200` - Success
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (authentication required)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `500` - Internal Server Error

### Common Errors

#### Authentication Required
```json
{
  "success": false,
  "error": "Authentication required"
}
```

#### Validation Error
```json
{
  "success": false,
  "error": "Title and content are required"
}
```

#### Not Found
```json
{
  "success": false,
  "error": "Content not found or not published"
}
```

## Rate Limiting

Currently, no rate limiting is implemented. For production use, consider implementing rate limiting middleware.

## CORS Configuration

The API is configured to allow cross-origin requests for widget embedding:

```javascript
// Allowed headers
"Access-Control-Allow-Origin": "*"
"Access-Control-Allow-Methods": "GET, POST, PUT, DELETE"
"Access-Control-Allow-Headers": "Content-Type, Authorization"
```

## Client Libraries

### JavaScript/TypeScript Client
Use the built-in auth client for authenticated requests:

```typescript
import { authClient } from '@/lib/auth-client'

// Create content
const response = await authClient.fetch('/api/content', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    title: 'New Content',
    content: 'Content body',
    type: 'text'
  })
})

const result = await response.json()
```

### Fetch API Examples
For non-authenticated requests:

```javascript
// Get published content
const response = await fetch('http://localhost:3000/api/content')
const data = await response.json()

// Get specific content for widget
const widgetResponse = await fetch('http://localhost:3000/api/widget?slug=content-slug')
const html = await widgetResponse.text()
```

## Testing

### Using curl
Test API endpoints with curl:

```bash
# Test health endpoint
curl http://localhost:3000/api/health

# Get content
curl http://localhost:3000/api/content

# Test widget endpoint
curl "http://localhost:3000/api/widget?slug=welcome-content&format=json"
```

### Using Postman
Import the API collection with these endpoints:
- `GET {{baseUrl}}/api/content`
- `POST {{baseUrl}}/api/content`
- `GET {{baseUrl}}/api/widget?slug=example`
- `GET {{baseUrl}}/api/embed`

### JavaScript Testing
```javascript
// Test basic functionality
async function testAPI() {
  try {
    // Test health check
    const health = await fetch('/api/health')
    console.log('Health:', await health.json())
    
    // Test content retrieval
    const content = await fetch('/api/content')
    console.log('Content:', await content.json())
    
    // Test widget
    const widget = await fetch('/api/widget?slug=welcome-content')
    console.log('Widget HTML:', await widget.text())
    
  } catch (error) {
    console.error('API Test Error:', error)
  }
}

testAPI()
```

---

*This API reference is automatically updated with each release. For the latest information, always refer to the current version.*