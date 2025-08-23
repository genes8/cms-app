# Universal CMS Application

A modern, full-featured content management system built with Next.js 15, React 19, and TypeScript. Features universal widget embedding, role-based authentication, and a clean, responsive interface.

## 🚀 Features

### Content Management
- **Full CRUD Operations**: Create, read, update, and delete content items
- **Multiple Content Types**: Support for plain text, HTML, and Markdown content
- **Draft/Publish Workflow**: Draft content privately before publishing
- **Tagging System**: Organize content with tags for better categorization
- **URL-friendly Slugs**: Automatic slug generation for SEO-friendly URLs
- **Content Preview**: Real-time preview of how content will appear

### Universal Widget Embedding
- **Cross-site Integration**: Embed CMS content on any external website
- **Simple Implementation**: Just add a script tag and data attribute
- **Asynchronous Loading**: Non-blocking content loading with graceful fallbacks
- **CORS Support**: Proper cross-origin resource sharing configuration
- **API Endpoints**: RESTful API for programmatic content access

### Authentication & Security
- **Better Auth Integration**: Modern authentication with SQLite backend
- **Role-based Access Control**: Admin and Editor roles with different permissions
- **Session Management**: Secure, database-stored sessions
- **Social Login Ready**: GitHub and Google OAuth support (configurable)
- **First-user Admin**: Automatic admin privileges for the first registered user

### Modern Tech Stack
- **Next.js 15.2.4**: Latest App Router with server components
- **React 19**: Modern React with hooks and context
- **TypeScript 5**: Full type safety throughout the application
- **Tailwind CSS 4.1.9**: Utility-first styling with dark/light theme support
- **Radix UI**: Accessible, unstyled UI components
- **Better SQLite3**: Fast, reliable SQLite database

## 📋 Table of Contents

- [Quick Start](#quick-start)
- [Installation](#installation)
- [Configuration](#configuration)
- [Usage Guide](#usage-guide)
- [API Documentation](#api-documentation)
- [Widget Integration](#widget-integration)
- [Authentication](#authentication)
- [Development](#development)
- [Deployment](#deployment)
- [Contributing](#contributing)

## 🚀 Quick Start

1. **Clone and Install**
   ```bash
   git clone <repository-url>
   cd cms-app
   pnpm install
   ```

2. **Setup Environment**
   ```bash
   cp .env.example .env.local
   # Edit .env.local with your configuration
   ```

3. **Initialize Database**
   ```bash
   pnpm run db:generate
   pnpm run db:migrate
   ```

4. **Start Development Server**
   ```bash
   pnpm dev
   ```

5. **Access Application**
   - Open [http://localhost:3000](http://localhost:3000)
   - Register the first user (becomes admin automatically)
   - Start creating content!

## 📦 Installation

### Prerequisites
- Node.js 18+ 
- pnpm (recommended) or npm
- SQLite3

### Dependencies Installation
```bash
# Install all dependencies
pnpm install

# Install additional type definitions if needed
pnpm add -D @types/better-sqlite3 @types/node
```

### Database Setup
```bash
# Generate Better Auth schema
pnpm run db:generate

# Apply database migrations
pnpm run db:migrate

# Optional: Initialize with sample data
pnpm run init-db
```

## ⚙️ Configuration

### Environment Variables (.env.local)
```bash
# Required: Better Auth Configuration
BETTER_AUTH_SECRET=your-super-secret-key-change-in-production
BETTER_AUTH_URL=http://localhost:3000

# Required: Application URL
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Optional: Social Authentication (GitHub)
GITHUB_CLIENT_ID=your-github-client-id
GITHUB_CLIENT_SECRET=your-github-client-secret

# Optional: Social Authentication (Google)
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret

# Optional: Database URL (defaults to ./cms.db)
DATABASE_URL=./cms.db
```

### Default Admin Account
For testing and initial setup:
- **Email**: admin@cms.com
- **Password**: admin123
- **Role**: admin

## 📖 Usage Guide

### Dashboard Overview
The main dashboard provides:
- **Content Statistics**: Total content, published items, drafts
- **Quick Actions**: Create content, view all content, get integration code
- **Navigation Sidebar**: Easy access to all features

### Creating Content
1. Navigate to "Create Content" or click "+" in the sidebar
2. Fill in content details:
   - **Title**: Display name for your content
   - **Slug**: URL-friendly identifier (auto-generated if empty)
   - **Content Type**: Choose between Text, HTML, or Markdown
   - **Status**: Save as Draft or Publish immediately
   - **Tags**: Comma-separated tags for organization
   - **Content**: Your actual content

3. Save or Preview your content

### Managing Content
- **Content List**: View all content with filtering and search
- **Edit**: Click edit icon to modify existing content
- **Delete**: Remove content permanently
- **Preview**: See how content will appear when embedded
- **Status Toggle**: Switch between draft and published states

### Widget Integration
1. Navigate to "Integration" section
2. Copy the universal embed code:
   ```html
   <!-- Universal CMS Integration -->
   <script src="https://your-cms-domain.com/api/embed"></script>
   <div data-cms-content="your-content-slug"></div>
   ```
3. Paste into any website where you want the content to appear
4. The widget will automatically load and display your content

## 🔌 API Documentation

### Content API

#### GET /api/content
Retrieve published content with optional filtering.

**Query Parameters:**
- `status`: Filter by status (draft, published)
- `type`: Filter by type (text, html, markdown)
- `tag`: Filter by tag
- `limit`: Limit number of results

**Example:**
```bash
curl "http://localhost:3000/api/content?type=html&limit=5"
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "abc123",
      "title": "Sample Content",
      "content": "<p>HTML content</p>",
      "type": "html",
      "status": "published",
      "slug": "sample-content",
      "tags": ["sample", "html"],
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "count": 1
}
```

#### POST /api/content
Create new content (authentication required).

**Request Body:**
```json
{
  "title": "New Content",
  "content": "Content body",
  "type": "text",
  "status": "draft",
  "tags": ["tag1", "tag2"],
  "slug": "new-content"
}
```

### Widget API

#### GET /api/widget?slug={slug}
Get specific content for widget embedding.

**Parameters:**
- `slug`: Content slug identifier
- `format`: Response format (html, json)

**Example:**
```bash
curl "http://localhost:3000/api/widget?slug=welcome-content&format=html"
```

### Embed API

#### GET /api/embed
Get the universal widget JavaScript for embedding.

**Example:**
```html
<script src="http://localhost:3000/api/embed"></script>
```

### Authentication API

All authentication endpoints are handled by Better Auth:
- `POST /api/auth/sign-in/email`: Email/password sign-in
- `POST /api/auth/sign-up/email`: User registration
- `POST /api/auth/sign-out`: Sign out
- `GET /api/auth/get-session`: Get current session

## 🔧 Widget Integration

### Basic Integration
Add this to any HTML page:

```html
<!DOCTYPE html>
<html>
<head>
    <title>My Website</title>
</head>
<body>
    <h1>My Website</h1>
    
    <!-- CMS Content will appear here -->
    <div data-cms-content="welcome-message"></div>
    
    <!-- Multiple content blocks -->
    <div data-cms-content="about-us"></div>
    <div data-cms-content="contact-info"></div>
    
    <!-- Load the CMS widget script -->
    <script src="https://your-cms-domain.com/api/embed"></script>
</body>
</html>
```

### Advanced Integration
For Single Page Applications (SPAs):

```javascript
// Refresh widgets after dynamic content changes
if (window.CMS) {
    window.CMS.refresh();
}

// Load specific content programmatically
const element = document.getElementById('my-content');
window.CMS.loadContent(element, 'content-slug');
```

### Styling Widget Content
Widget content inherits the host page's styles:

```css
/* Style all CMS content */
[data-cms-content] {
    margin: 20px 0;
    padding: 15px;
    border-left: 4px solid #007acc;
    background: #f5f5f5;
}

/* Style specific content by slug */
[data-cms-content="welcome-message"] {
    font-size: 18px;
    color: #333;
}
```

## 🔐 Authentication

### User Roles
- **Admin**: Full access to all features, user management
- **Editor**: Content creation and editing, no user management

### Session Management
- **Duration**: 7 days by default
- **Storage**: Database-stored sessions
- **Security**: HTTP-only cookies, CSRF protection

### Social Authentication Setup

#### GitHub OAuth
1. Create GitHub OAuth App at https://github.com/settings/applications/new
2. Set Authorization callback URL: `http://localhost:3000/api/auth/callback/github`
3. Add client ID and secret to `.env.local`

#### Google OAuth
1. Create Google OAuth App in Google Cloud Console
2. Set authorized redirect URI: `http://localhost:3000/api/auth/callback/google`
3. Add client ID and secret to `.env.local`

## 🛠️ Development

### Available Scripts
```bash
# Development
pnpm dev          # Start development server
pnpm build        # Build for production
pnpm start        # Start production server
pnpm lint         # Run ESLint

# Database
pnpm run db:generate   # Generate database schema
pnpm run db:migrate    # Apply migrations
pnpm run init-db       # Initialize with sample data
```

### Project Structure
```
cms-app/
├── app/                    # Next.js App Router
│   ├── api/               # API routes
│   │   ├── auth/          # Authentication endpoints
│   │   ├── content/       # Content CRUD API
│   │   ├── widget/        # Widget content API
│   │   └── embed/         # Embed script API
│   ├── dashboard/         # Dashboard page (redirects to /)
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Main application
├── components/            # React components
│   ├── ui/               # Reusable UI components
│   ├── cms-sidebar.tsx   # Navigation sidebar
│   ├── content-editor.tsx # Content creation/editing
│   ├── content-list.tsx   # Content management
│   ├── login-form.tsx     # Authentication form
│   └── user-menu.tsx      # User profile menu
├── lib/                   # Utilities and configuration
│   ├── auth.ts           # Better Auth server config
│   ├── auth-client.ts    # Better Auth client config
│   ├── content-store.ts  # Content management (in-memory)
│   └── utils.ts          # Helper functions
├── public/               # Static assets
│   └── widget-demo.html  # Integration demonstration
├── scripts/              # Utility scripts
│   └── init-db.js        # Database initialization
└── auth.md               # Authentication documentation
```

### Adding New Features
1. **New Content Types**: Extend `ContentItem` interface in `lib/content-store.ts`
2. **API Endpoints**: Add routes in `app/api/` directory
3. **UI Components**: Create in `components/` using Radix UI primitives
4. **Database Changes**: Use Better Auth CLI for schema updates

### Debugging
```bash
# Check database contents
sqlite3 cms.db "SELECT * FROM user;"
sqlite3 cms.db "SELECT * FROM session;"

# Test API endpoints
curl http://localhost:3000/api/content
curl http://localhost:3000/api/widget?slug=welcome-content

# Clear build cache if needed
rm -rf .next
pnpm dev
```

## 🚀 Deployment

### Environment Setup
1. **Production Environment Variables**:
   ```bash
   BETTER_AUTH_SECRET=your-production-secret-key
   BETTER_AUTH_URL=https://your-domain.com
   NEXT_PUBLIC_APP_URL=https://your-domain.com
   ```

2. **Database**: Consider PostgreSQL for production:
   ```bash
   DATABASE_URL=postgresql://user:password@host:port/database
   ```

### Vercel Deployment
1. **Connect Repository**: Import project in Vercel dashboard
2. **Environment Variables**: Add all required environment variables
3. **Build Settings**: 
   - Framework: Next.js
   - Build Command: `pnpm build`
   - Install Command: `pnpm install`
4. **Deploy**: Automatic deployment on git push

### Self-hosted Deployment
```bash
# Build application
pnpm build

# Start production server
pnpm start

# Or use PM2 for process management
pm2 start "pnpm start" --name cms-app
```

### Docker Deployment
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

## 🤝 Contributing

### Development Setup
1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Install dependencies: `pnpm install`
4. Set up environment: Copy `.env.example` to `.env.local`
5. Initialize database: `pnpm run db:generate && pnpm run db:migrate`
6. Start development: `pnpm dev`

### Coding Standards
- **TypeScript**: Use strict type checking
- **ESLint**: Follow configured linting rules
- **Prettier**: Format code consistently
- **Components**: Use Radix UI primitives for accessibility
- **API**: Follow RESTful conventions

### Pull Request Process
1. Update documentation for new features
2. Add tests for new functionality
3. Ensure all tests pass
4. Update changelog if applicable
5. Request review from maintainers

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

### Common Issues
- **CORS Errors**: Check `trustedOrigins` in auth configuration
- **Database Errors**: Remove `cms.db` and re-run migrations
- **Build Errors**: Clear `.next` directory and restart
- **Authentication Issues**: Verify environment variables

### Getting Help
- Check the [Authentication Documentation](auth.md)
- Review existing issues in the repository
- Create a new issue with detailed description

### Roadmap
- [ ] Email verification workflow
- [ ] Password reset functionality
- [ ] Two-factor authentication
- [ ] Content versioning
- [ ] Media file uploads
- [ ] Content templates
- [ ] Advanced permissions
- [ ] Audit logging
- [ ] Content scheduling
- [ ] Multi-language support

---

**Built with ❤️ using modern web technologies**