# Development Guide

Complete guide for developers who want to contribute to, extend, or understand the Universal CMS codebase.

## Table of Contents

- [Getting Started](#getting-started)
- [Project Architecture](#project-architecture)
- [Development Workflow](#development-workflow)
- [Code Standards](#code-standards)
- [Testing](#testing)
- [Adding Features](#adding-features)
- [Database Development](#database-development)
- [Debugging](#debugging)
- [Performance Optimization](#performance-optimization)
- [Contributing](#contributing)

## Getting Started

### Prerequisites

- **Node.js**: 18.x or higher
- **Package Manager**: pnpm (recommended), npm, or yarn
- **Database**: SQLite (development), PostgreSQL (production)
- **Editor**: VS Code with recommended extensions

### Recommended VS Code Extensions

```json
{
  "recommendations": [
    "bradlc.vscode-tailwindcss",
    "esbenp.prettier-vscode",
    "ms-vscode.vscode-typescript-next",
    "bradlc.vscode-tailwindcss",
    "formulahendry.auto-rename-tag",
    "christian-kohler.path-intellisense",
    "ms-vscode.vscode-json"
  ]
}
```

### Development Setup

1. **Clone Repository**
   ```bash
   git clone <repository-url>
   cd cms-app
   ```

2. **Install Dependencies**
   ```bash
   pnpm install
   ```

3. **Environment Configuration**
   ```bash
   cp .env.example .env.local
   ```

4. **Database Setup**
   ```bash
   pnpm run db:generate
   pnpm run db:migrate
   ```

5. **Start Development Server**
   ```bash
   pnpm dev
   ```

6. **Access Application**
   - Frontend: http://localhost:3000
   - API Health: http://localhost:3000/api/health
   - Widget Demo: http://localhost:3000/widget-demo.html

## Project Architecture

### Technology Stack

```mermaid
graph TB
    A[Next.js 15] --> B[React 19]
    A --> C[TypeScript 5]
    A --> D[Tailwind CSS]
    B --> E[Better Auth]
    B --> F[Radix UI]
    E --> G[SQLite/PostgreSQL]
    D --> H[CSS Modules]
    
    subgraph "Frontend"
        B
        F
        D
        H
    end
    
    subgraph "Backend"
        A
        E
        G
    end
    
    subgraph "Development"
        C
        I[ESLint]
        J[Prettier]
    end
```

### Directory Structure

```
cms-app/
├── app/                    # Next.js App Router
│   ├── api/               # API routes
│   │   ├── auth/          # Better Auth endpoints
│   │   ├── content/       # Content CRUD operations
│   │   ├── widget/        # Widget content delivery
│   │   ├── embed/         # Embed script generation
│   │   └── health/        # Health check endpoint
│   ├── dashboard/         # Dashboard page (redirects)
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout component
│   └── page.tsx           # Main application page
├── components/            # React components
│   ├── ui/               # Reusable UI components (Radix)
│   ├── cms-sidebar.tsx   # Navigation sidebar
│   ├── content-editor.tsx # Content creation/editing
│   ├── content-list.tsx   # Content management
│   ├── login-form.tsx     # Authentication form
│   ├── theme-provider.tsx # Theme context provider
│   └── user-menu.tsx      # User profile menu
├── hooks/                 # Custom React hooks
│   ├── use-mobile.ts     # Mobile detection hook
│   └── use-toast.ts      # Toast notification hook
├── lib/                   # Utilities and configuration
│   ├── auth.ts           # Better Auth server config
│   ├── auth-client.ts    # Better Auth client config
│   ├── content-store.ts  # Content management (in-memory)
│   └── utils.ts          # Helper functions
├── public/               # Static assets
│   └── widget-demo.html  # Integration demonstration
├── scripts/              # Utility scripts
│   └── init-db.js        # Database initialization
├── styles/               # Additional styles
│   └── globals.css       # Global CSS imports
├── docs/                 # Documentation
│   ├── api-reference.md  # API documentation
│   ├── deployment.md     # Deployment guide
│   └── development.md    # This file
├── auth.md               # Authentication documentation
├── README.md             # Main project documentation
├── package.json          # Project dependencies
└── tsconfig.json         # TypeScript configuration
```

### Data Flow

```mermaid
sequenceDiagram
    participant U as User
    participant C as Component
    participant A as API Route
    participant S as Content Store
    participant D as Database
    
    U->>C: Interact with UI
    C->>A: HTTP Request
    A->>S: Query/Update Data
    S->>D: Persist Data
    D->>S: Return Result
    S->>A: Return Data
    A->>C: JSON Response
    C->>U: Update UI
```

## Development Workflow

### Branch Strategy

```bash
# Main branches
main          # Production-ready code
develop       # Integration branch

# Feature branches
feature/auth-improvements
feature/content-versioning
feature/media-uploads

# Bug fix branches
bugfix/login-redirect
hotfix/security-patch
```

### Development Process

1. **Create Feature Branch**
   ```bash
   git checkout develop
   git pull origin develop
   git checkout -b feature/your-feature-name
   ```

2. **Development Cycle**
   ```bash
   # Make changes
   pnpm dev
   
   # Test changes
   pnpm test
   pnpm lint
   
   # Commit changes
   git add .
   git commit -m "feat: add new feature description"
   ```

3. **Pre-commit Checks**
   ```bash
   # Type checking
   pnpm type-check
   
   # Linting
   pnpm lint
   
   # Build verification
   pnpm build
   ```

4. **Pull Request**
   ```bash
   git push origin feature/your-feature-name
   # Create PR on GitHub/GitLab
   ```

### Available Scripts

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "lint:fix": "next lint --fix",
    "type-check": "tsc --noEmit",
    "db:generate": "npx @better-auth/cli generate",
    "db:migrate": "npx @better-auth/cli migrate",
    "db:reset": "rm -f cms.db && npm run db:generate && npm run db:migrate",
    "init-db": "node scripts/init-db.js",
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage"
  }
}
```

## Code Standards

### TypeScript Configuration

```json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "es6"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [
      {
        "name": "next"
      }
    ],
    "baseUrl": ".",
    "paths": {
      "@/*": ["./*"]
    }
  }
}
```

### ESLint Configuration

```json
{
  "extends": [
    "next/core-web-vitals",
    "@typescript-eslint/recommended"
  ],
  "rules": {
    "@typescript-eslint/no-unused-vars": "error",
    "@typescript-eslint/no-explicit-any": "warn",
    "prefer-const": "error",
    "no-var": "error",
    "no-console": "warn"
  }
}
```

### Coding Conventions

#### Component Structure

```typescript
"use client" // Only when needed

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import type { User } from "@/lib/auth"

interface ComponentProps {
  user: User
  onAction: (data: string) => void
}

export function ComponentName({ user, onAction }: ComponentProps) {
  const [state, setState] = useState<string>("")
  
  useEffect(() => {
    // Effect logic
  }, [])
  
  const handleAction = () => {
    // Handler logic
    onAction(state)
  }
  
  return (
    <Card>
      <Button onClick={handleAction}>
        Action
      </Button>
    </Card>
  )
}
```

#### API Route Structure

```typescript
import { type NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"

export async function GET(request: NextRequest) {
  try {
    // Authentication check
    const session = await auth.api.getSession({ 
      headers: request.headers 
    })
    
    if (!session) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      )
    }
    
    // Business logic
    const data = await getData()
    
    return NextResponse.json({
      success: true,
      data
    })
  } catch (error) {
    console.error("API Error:", error)
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    )
  }
}
```

#### Utility Functions

```typescript
import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric"
  }).format(date)
}
```

### Naming Conventions

- **Files**: kebab-case (`content-editor.tsx`)
- **Components**: PascalCase (`ContentEditor`)
- **Functions**: camelCase (`handleSubmit`)
- **Constants**: UPPER_SNAKE_CASE (`API_BASE_URL`)
- **Types/Interfaces**: PascalCase (`ContentItem`, `User`)

## Testing

### Test Structure

```
├── __tests__/
│   ├── components/
│   │   ├── content-editor.test.tsx
│   │   └── login-form.test.tsx
│   ├── api/
│   │   ├── content.test.ts
│   │   └── auth.test.ts
│   └── utils/
│       └── helpers.test.ts
```

### Component Testing

```typescript
import { render, screen, fireEvent } from "@testing-library/react"
import { ContentEditor } from "@/components/content-editor"

describe("ContentEditor", () => {
  const mockOnSave = jest.fn()
  
  beforeEach(() => {
    mockOnSave.mockClear()
  })
  
  it("renders content editor form", () => {
    render(<ContentEditor onSave={mockOnSave} />)
    
    expect(screen.getByLabelText(/title/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/content/i)).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /save/i })).toBeInTheDocument()
  })
  
  it("calls onSave with form data", () => {
    render(<ContentEditor onSave={mockOnSave} />)
    
    fireEvent.change(screen.getByLabelText(/title/i), {
      target: { value: "Test Title" }
    })
    
    fireEvent.change(screen.getByLabelText(/content/i), {
      target: { value: "Test content" }
    })
    
    fireEvent.click(screen.getByRole("button", { name: /save/i }))
    
    expect(mockOnSave).toHaveBeenCalledWith({
      title: "Test Title",
      content: "Test content",
      type: "text",
      status: "draft",
      tags: [],
      slug: "test-title"
    })
  })
})
```

### API Testing

```typescript
import { createMocks } from "node-mocks-http"
import { GET } from "@/app/api/content/route"

describe("/api/content", () => {
  it("returns published content", async () => {
    const { req } = createMocks({
      method: "GET",
    })
    
    const response = await GET(req)
    const data = await response.json()
    
    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
    expect(Array.isArray(data.data)).toBe(true)
  })
})
```

### Running Tests

```bash
# Run all tests
pnpm test

# Run tests in watch mode
pnpm test:watch

# Run tests with coverage
pnpm test:coverage

# Run specific test file
pnpm test content-editor.test.tsx
```

## Adding Features

### Adding a New Content Type

1. **Update Content Store Interface**
   ```typescript
   // lib/content-store.ts
   export interface ContentItem {
     id: string
     title: string
     content: string
     type: "text" | "html" | "markdown" | "video" // Add new type
     // ... other fields
   }
   ```

2. **Update Content Editor**
   ```typescript
   // components/content-editor.tsx
   <SelectItem value="video">Video</SelectItem>
   ```

3. **Update API Validation**
   ```typescript
   // app/api/content/route.ts
   const validTypes = ["text", "html", "markdown", "video"]
   if (!validTypes.includes(type)) {
     return NextResponse.json({ error: "Invalid content type" }, { status: 400 })
   }
   ```

### Adding a New API Endpoint

1. **Create Route File**
   ```typescript
   // app/api/analytics/route.ts
   import { type NextRequest, NextResponse } from "next/server"
   
   export async function GET(request: NextRequest) {
     // Implementation
   }
   ```

2. **Add Authentication (if needed)**
   ```typescript
   const session = await auth.api.getSession({ headers: request.headers })
   if (!session) {
     return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
   }
   ```

3. **Update API Documentation**
   ```markdown
   # docs/api-reference.md
   ### GET /api/analytics
   Get usage analytics data.
   ```

### Adding a New UI Component

1. **Create Component File**
   ```typescript
   // components/analytics-dashboard.tsx
   "use client"
   
   import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
   
   export function AnalyticsDashboard() {
     // Component implementation
   }
   ```

2. **Add to Main Page**
   ```typescript
   // app/page.tsx
   import { AnalyticsDashboard } from "@/components/analytics-dashboard"
   
   // Add to navigation and render logic
   ```

3. **Update Navigation**
   ```typescript
   // components/cms-sidebar.tsx
   const navigationItems = [
     // ... existing items
     { id: "analytics", label: "Analytics", icon: BarChart3 }
   ]
   ```

## Database Development

### Schema Changes

1. **Generate Migration**
   ```bash
   pnpm run db:generate
   ```

2. **Review Generated SQL**
   ```sql
   -- better-auth_migrations/timestamp.sql
   ALTER TABLE user ADD COLUMN new_field TEXT;
   ```

3. **Apply Migration**
   ```bash
   pnpm run db:migrate
   ```

### Working with Better Auth Schema

```typescript
// lib/auth.ts
export const auth = betterAuth({
  database: db,
  user: {
    additionalFields: {
      role: {
        type: "string",
        defaultValue: "editor",
        required: false
      },
      // Add new fields here
      department: {
        type: "string",
        required: false
      }
    }
  }
})
```

### Database Utilities

```typescript
// lib/db-utils.ts
import Database from "better-sqlite3"

export function getDatabase() {
  return new Database("./cms.db")
}

export function resetDatabase() {
  const db = getDatabase()
  db.exec("DELETE FROM content;")
  db.exec("DELETE FROM session;")
  db.close()
}
```

## Debugging

### Development Tools

1. **VS Code Debugger Configuration**
   ```json
   // .vscode/launch.json
   {
     "version": "0.2.0",
     "configurations": [
       {
         "name": "Next.js: debug server-side",
         "type": "node-terminal",
         "request": "launch",
         "command": "npm run dev"
       }
     ]
   }
   ```

2. **React Developer Tools**
   - Install React DevTools browser extension
   - Use for component inspection and state debugging

3. **Network Debugging**
   ```bash
   # Enable verbose logging
   DEBUG=* pnpm dev
   
   # Database debugging
   DEBUG=better-auth:* pnpm dev
   ```

### Common Debugging Scenarios

#### Authentication Issues

```typescript
// lib/auth-client.ts
const authClient = createAuthClient({
  baseURL: getBaseURL(),
  debug: process.env.NODE_ENV === "development" // Enable debug mode
})
```

#### Database Connection Issues

```bash
# Check database file
ls -la cms.db

# Inspect database contents
sqlite3 cms.db ".tables"
sqlite3 cms.db "SELECT * FROM user LIMIT 5;"
```

#### API Response Issues

```typescript
// Add logging middleware
export async function GET(request: NextRequest) {
  console.log("Request headers:", request.headers)
  console.log("Request URL:", request.url)
  
  try {
    const result = await processRequest()
    console.log("Result:", result)
    return NextResponse.json(result)
  } catch (error) {
    console.error("API Error:", error)
    throw error
  }
}
```

## Performance Optimization

### Code Splitting

```typescript
// Lazy load components
import { lazy, Suspense } from "react"

const AnalyticsDashboard = lazy(() => import("@/components/analytics-dashboard"))

function App() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <AnalyticsDashboard />
    </Suspense>
  )
}
```

### API Optimization

```typescript
// Add caching headers
export async function GET() {
  const data = await getData()
  
  return NextResponse.json(data, {
    headers: {
      "Cache-Control": "public, max-age=300, stale-while-revalidate=60"
    }
  })
}
```

### Database Optimization

```sql
-- Add indexes for better query performance
CREATE INDEX idx_content_status ON content(status);
CREATE INDEX idx_content_created_at ON content(created_at);
CREATE INDEX idx_user_email ON user(email);
```

## Contributing

### Code Review Checklist

- [ ] Code follows established conventions
- [ ] TypeScript types are properly defined
- [ ] Components are properly tested
- [ ] API endpoints include proper error handling
- [ ] Documentation is updated
- [ ] No console.log statements in production code
- [ ] Accessibility considerations are addressed
- [ ] Performance impact is considered

### Pull Request Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Unit tests pass
- [ ] Integration tests pass
- [ ] Manual testing completed

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Documentation updated
- [ ] Tests added/updated
```

### Release Process

1. **Update Version**
   ```bash
   npm version patch # or minor/major
   ```

2. **Update Changelog**
   ```markdown
   ## [1.1.0] - 2024-01-01
   ### Added
   - New analytics dashboard
   ### Fixed
   - Authentication redirect issue
   ```

3. **Create Release**
   ```bash
   git tag v1.1.0
   git push origin v1.1.0
   ```

---

*This development guide is continuously updated. For the latest information, refer to the current version in the repository.*