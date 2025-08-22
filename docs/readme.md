# Universal CMS

A modern, full-stack Content Management System built with React 19, Next.js 15.2.4, and TypeScript 5. Universal CMS provides a powerful admin interface for content management with Better Auth authentication system and seamless integration capabilities for embedding content across any website.

## 🚀 Features

### Core Content Management
- **CRUD Operations**: Create, read, update, and delete content with ease
- **Multiple Content Types**: Support for text, HTML, and markdown content
- **Draft & Publishing System**: Manage content lifecycle with draft and published states
- **Tagging System**: Organize content with flexible tagging
- **Automatic Slug Generation**: SEO-friendly URLs generated automatically
- **Real-time Preview**: Preview content before publishing

### Dashboard & Analytics
- **Content Analytics**: Monitor total content, published items, and drafts
- **Quick Actions**: Fast access to content creation and management
- **Status Overview**: Visual representation of content status
- **Health Monitoring**: System health checks and performance metrics

### User Management & Authentication
- **Better Auth v1.3.7**: Production-ready authentication system with SQLite backend
- **Email/Password Authentication**: Secure user registration and login with automatic password hashing
- **Social Login**: GitHub and Google OAuth integration (configurable via environment variables)
- **Session Management**: Database-stored sessions with 7-day expiration and 24-hour update cycles
- **Role-based Access**: Admin and Editor user roles with first-user admin privilege
- **CORS Protection**: Configured trusted origins for development (ports 3000, 3001, 3002)
- **User Profiles**: Complete profile management with user menus and logout functionality

### Widget & Integration System
- **Universal Widgets**: JavaScript widgets embeddable on any website via script tag
- **One-line Integration**: Simple copy-paste integration code: `<script>` + `<div data-cms-content="slug">`
- **Cross-domain Support**: CORS-enabled API endpoints for external embedding
- **Multiple Response Formats**: JSON and HTML responses based on `?format=json` parameter
- **Auto Content Loading**: Automatic content injection into elements with `data-cms-content` attribute
- **Error Handling**: Graceful fallbacks for missing content or network issues
- **Demo Integration**: Public HTML demo file showcasing widget capabilities

### Modern UI/UX
- **Responsive Design**: Mobile-first responsive interface
- **Dark/Light Mode**: Theme switching with next-themes
- **Accessible Components**: WCAG compliant UI built with Radix UI
- **40+ UI Components**: Complete component library
- **Toast Notifications**: Real-time feedback with Sonner

## 🛠 Technology Stack

### Frontend
- **React 19** - Latest React with Server Components
- **Next.js 15.2.4** - Full-stack React framework
- **TypeScript 5** - Type-safe development
- **Tailwind CSS 4.1.9** - Utility-first styling
- **Radix UI** - Accessible component primitives
- **Lucide React** - Beautiful icons

### Backend
- **Next.js API Routes** - Serverless API endpoints for content and authentication
- **Better Auth v1.3.7** - Production-ready authentication with database sessions
- **SQLite Database** - User, session, account, and verification storage (cms.db)
- **RESTful Architecture** - Standard REST API design with JSON/HTML responses
- **Content Store** - In-memory content management (easily replaceable with database)

### Development Tools
- **pnpm** - Fast, disk space efficient package manager
- **Better Auth CLI v1.3.7** - Database schema generation and migration management
- **PostCSS** - CSS processing and optimization
- **ESLint** - Code linting and quality
- **Autoprefixer** - CSS vendor prefixing
- **TypeScript 5** - Type safety with better-sqlite3 and Node.js type definitions

## 📦 Installation

### Prerequisites
- Node.js >= 18 (required for Next.js 15.2.4 and pnpm)
- pnpm (recommended) or npm
- SQLite3 (for database operations and debugging)

### Environment Variables

Create a `.env.local` file in the root directory:

```bash
# Better Auth Configuration
BETTER_AUTH_SECRET=your-secret-key-change-in-production
BETTER_AUTH_URL=http://localhost:3000

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Database Configuration
DATABASE_URL=./cms.db

# Optional: Social Login Configuration (uncomment and configure when needed)
# GITHUB_CLIENT_ID=your-github-client-id
# GITHUB_CLIENT_SECRET=your-github-client-secret
# GOOGLE_CLIENT_ID=your-google-client-id
# GOOGLE_CLIENT_SECRET=your-google-client-secret
```

### Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd cms-app
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Initialize the database**
   ```bash
   # Install required type definitions
   pnpm install @types/better-sqlite3 @types/node
   
   # Generate database schema
   pnpm run db:generate
   # or: npx @better-auth/cli generate
   
   # Apply migrations (creates cms.db SQLite database)
   pnpm run db:migrate
   # or: npx @better-auth/cli migrate
   
   # Optional: Initialize with default admin user
   pnpm run init-db
   ```

4. **Start development server**
   ```bash
   pnpm dev
   ```

5. **Access the application**
   - Navigate to `http://localhost:3000`
   - The first registered user automatically receives admin role
   - Create your admin account through the sign-up form
   - Or use the default test account: `admin@cms.com` / `admin123` (if pre-created)
   
6. **Verify setup**
   ```bash
   # Check database tables
   sqlite3 cms.db ".tables"
   
   # View created users
   sqlite3 cms.db "SELECT email, role FROM user;"
   
   # Test API health
   curl http://localhost:3000/api/health
   ```

### Available Scripts

```bash
# Start development server
pnpm dev

# Build for production
pnpm build

# Start production server
pnpm start

# Run linting
pnpm lint

# Database management
pnpm run db:generate    # Generate database schema
pnpm run db:migrate     # Apply database migrations
pnpm run init-db        # Initialize with default admin user
```

## 🔌 API Endpoints

### Content Management
- `GET /api/content` - List all content
- `POST /api/content` - Create new content
- `GET /api/content/[slug]` - Get content by slug
- `PUT /api/content/[slug]` - Update content by slug

### Widget & Embedding
- `GET /api/widget?slug=[slug]` - Get embeddable content
- `GET /api/embed` - Get universal widget JavaScript
- `GET /api/health` - System health check

### Request/Response Examples

**Create Content**
```bash
POST /api/content
Content-Type: application/json

{
  "title": "My New Post",
  "content": "This is the content body",
  "type": "text",
  "status": "published",
  "tags": ["news", "update"]
}
```

**Get Widget Content**
```bash
GET /api/widget?slug=my-content-slug&format=json
```

## 🌐 Integration Guide

### Embed Content in Any Website

#### Basic Integration
1. **Get the universal widget script**
2. **Add to your website:**

```html
<!-- Universal CMS Widget Integration -->
<script src="https://your-cms-domain.com/api/embed"></script>
<div data-cms-content="your-content-slug"></div>
```

#### Advanced Integration Options

**Multiple Widgets on One Page:**
```html
<script src="https://your-cms-domain.com/api/embed"></script>

<!-- Different content pieces -->
<div data-cms-content="welcome-message"></div>
<div data-cms-content="company-info"></div>
<div data-cms-content="contact-details"></div>
```

**Custom Styling:**
```html
<style>
  .cms-widget {
    border: 1px solid #ccc;
    padding: 1rem;
    border-radius: 8px;
  }
</style>
<div data-cms-content="styled-content" class="cms-widget"></div>
```

**Dynamic Loading:**
```html
<script src="https://your-cms-domain.com/api/embed"></script>
<script>
// Load content dynamically
function loadCustomContent() {
  const element = document.getElementById('dynamic-content');
  window.CMS.loadContent(element, 'dynamic-slug');
}
</script>
<div id="dynamic-content"></div>
```

### Widget API Options

#### Query Parameters
- **`?slug=content-slug`**: Specify which content to load (required)
- **`?format=json`**: Return JSON data instead of HTML
- **`?format=html`**: Return HTML content (default)

#### Content Format Examples

**JSON Format (`?format=json`)**:
```json
{
  "success": true,
  "data": {
    "id": "abc123",
    "title": "Welcome Message",
    "content": "Welcome to our website!",
    "type": "text",
    "status": "published",
    "slug": "welcome-message",
    "tags": ["welcome", "intro"]
  }
}
```

**HTML Format (default)**:
```html
<p>Welcome to our website!</p>
```

#### Error Responses
```json
{
  "success": false,
  "error": "Content not found or not published"
}
```

### JavaScript API

```javascript
// Available after loading the embed script
if (window.CMS) {
  // Refresh all widgets on the page
  window.CMS.refresh();
  
  // Load specific content into an element
  const element = document.getElementById('my-content');
  window.CMS.loadContent(element, 'content-slug');
  
  // Check if CMS is loaded and ready
  console.log('CMS Widget System Ready:', window.CMS.version);
}
```

#### Integration Example
See `/public/widget-demo.html` for a complete working example of widget integration.

## 📱 Usage

### Authentication

#### Better Auth System Features
- **Automatic Admin Assignment**: First registered user receives admin role
- **Session Security**: 7-day sessions with database storage and automatic cleanup
- **Password Security**: Bcrypt hashing with secure session tokens
- **CORS Protection**: Configured for development ports (3000, 3001, 3002)
- **Auto Sign-in**: Enabled for seamless user experience

#### Account Creation Process
1. Visit the application at `http://localhost:3000`
2. Click "Sign up" to create a new account
3. Fill in email, password, and name
4. First registered user automatically receives admin privileges
5. Additional users default to editor role
6. Admin users can manage content, editors can create/edit content

#### Default Test Account (Optional)
If using the init script:
- **Email**: `admin@cms.com`
- **Password**: `admin123`
- **Role**: admin (full system access)

> **Security Note**: Always change default credentials in production!

#### Social Authentication (Optional)
Better Auth supports GitHub and Google OAuth integration:

1. **GitHub OAuth App**:
   - Go to GitHub Settings > Developer settings > OAuth Apps
   - Create new OAuth App with callback URL: `http://localhost:3000/api/auth/sign-in/github`
   - Add `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET` to `.env.local`
   - Social providers are automatically enabled when credentials are present

2. **Google OAuth**:
   - Go to Google Cloud Console > APIs & Credentials
   - Create OAuth 2.0 Client ID with redirect URI: `http://localhost:3000/api/auth/sign-in/google`
   - Add `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` to `.env.local`
   - Providers are conditionally enabled based on environment variables

3. **Authentication Flow**:
   - Social login buttons appear automatically when credentials are configured
   - Users are redirected to root (/) after successful authentication
   - Session management is handled automatically by Better Auth

### Database Management

#### Schema Management
```bash
# Generate database schema from Better Auth configuration
pnpm run db:generate
# or: npx @better-auth/cli generate

# Apply migrations (creates/updates cms.db)
pnpm run db:migrate
# or: npx @better-auth/cli migrate

# Initialize with default admin user (optional)
pnpm run init-db

# The SQLite database (cms.db) stores:
# - user: User accounts and roles
# - session: Active user sessions
# - account: OAuth accounts and credentials
# - verification: Email verification tokens
```

#### Database Operations
```bash
# Inspect database structure
sqlite3 cms.db ".schema"

# View all users
sqlite3 cms.db "SELECT id, email, name, role, createdAt FROM user;"

# Check active sessions
sqlite3 cms.db "SELECT userId, expiresAt, createdAt FROM session;"

# Backup database
sqlite3 cms.db ".backup cms-backup.db"
```

### Embedding Content

1. Navigate to "Integration" section
2. Copy the provided integration code
3. Paste into your target website
4. Replace `your-content-slug` with actual content slug
5. Content will load automatically

## 🏗 Architecture

### Project Structure

```
cms-app/
├── app/                    # Next.js App Router
│   ├── api/               # API routes
│   │   ├── auth/[...all]/ # Better Auth endpoints
│   │   ├── content/       # Content CRUD operations
│   │   ├── embed/         # Widget embedding
│   │   ├── health/        # System health check
│   │   └── widget/        # Widget content API
│   ├── dashboard/         # Dashboard redirect page
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout with providers
│   └── page.tsx           # Main CMS application
├── components/            # React components
│   ├── ui/               # 40+ Reusable UI components (Radix UI)
│   ├── cms-sidebar.tsx   # Navigation sidebar
│   ├── content-editor.tsx # Content creation/editing
│   ├── content-list.tsx  # Content listing and management
│   ├── login-form.tsx    # Authentication form (sign-in/up)
│   ├── theme-provider.tsx # Dark/light theme management
│   └── user-menu.tsx     # User profile and logout
├── lib/                  # Core utilities and stores
│   ├── auth.ts          # Better Auth server configuration
│   ├── auth-client.ts   # Better Auth client hooks
│   ├── content-store.ts # In-memory content management
│   └── utils.ts         # Helper functions and utilities
├── hooks/               # Custom React hooks
├── scripts/            # Database and setup scripts
│   └── init-db.js      # Database initialization script
├── public/             # Static assets
│   └── widget-demo.html # Widget integration example
├── better-auth_migrations/ # Database migration files
└── docs/               # Documentation
    ├── readme.md       # This file
    └── auth.md         # Detailed authentication docs
```

### Design Patterns

- **Component-Driven Development**: Modular, reusable components with TypeScript
- **Server Components**: React 19 Server Components for optimal performance
- **Repository Pattern**: Abstracted data access layer via content-store
- **Provider Pattern**: Theme and authentication state management
- **Atomic Design**: Organized component hierarchy (ui/ components)
- **Session-Based Auth**: Secure database-stored sessions with Better Auth
- **RESTful API**: Standard REST endpoints with JSON/HTML responses

## 🚀 Deployment

### Vercel (Recommended)

1. Connect your repository to Vercel
2. Deploy automatically on push
3. Configure environment variables if needed

### Manual Deployment

```bash
# Build the application
pnpm build

# Start production server
pnpm start
```

### Environment Variables

```bash
NEXT_PUBLIC_APP_URL=https://your-domain.com
```

## 🔧 Configuration

### Authentication Setup

The CMS uses Better Auth for production-ready authentication. The first user to register will automatically receive admin privileges.

### Customizing Themes

Edit `tailwind.config.js` and `app/globals.css` to customize colors, fonts, and styling.

### Extending Authentication

Modify `lib/auth.ts` to add custom authentication features:

```typescript
// Add custom user fields
user: {
  additionalFields: {
    role: {
      type: "string",
      defaultValue: "editor",
      required: false
    },
    department: {
      type: "string",
      required: false
    }
  }
}
```

## 🛠 Troubleshooting

### Common Issues

#### Database Constraint Errors
```
SQLITE_CONSTRAINT_NOTNULL: NOT NULL constraint failed: session.id
```
**Solution**: Delete and recreate the database
```bash
# Remove corrupted database
rm cms.db

# Clear Next.js build cache
rm -rf .next

# Regenerate schema and migrate
pnpm run db:generate
pnpm run db:migrate

# Restart development server
pnpm dev
```

#### CORS Errors During Development
```
Access to fetch blocked by CORS policy
```
**Solution**: Better Auth CORS configuration includes trusted origins
```bash
# Verify environment variables match server port
echo $NEXT_PUBLIC_APP_URL  # Should match BETTER_AUTH_URL

# Check auth configuration includes your port in trustedOrigins
# Default: localhost:3000, 3001, 3002 and 127.0.0.1 variants

# Restart server after environment changes
pnpm dev
```

#### Authentication Issues
1. **Database Missing**: Check if database exists: `ls -la cms.db`
2. **Environment Variables**: Verify `.env.local` configuration
3. **Session Management**: Test session endpoint:
```bash
# Check session API
curl http://localhost:3000/api/auth/get-session

# Create new user (first user gets admin role)
curl -X POST http://localhost:3000/api/auth/sign-up/email \
  -H "Content-Type: application/json" \
  -d '{"email":"your-email@example.com","password":"securepassword","name":"Your Name"}'

# Sign in existing user
curl -X POST http://localhost:3000/api/auth/sign-in/email \
  -H "Content-Type: application/json" \
  -d '{"email":"your-email@example.com","password":"securepassword"}'
```

#### Port Already in Use
```
Port 3000 is already in use
```
**Solution**: Kill existing processes or use a different port
```bash
# Kill processes on port 3000
lsof -ti:3000 | xargs kill -9

# Or specify a different port
PORT=3001 pnpm dev
```

### Debug Commands
```bash
# Check database structure and data
sqlite3 cms.db ".tables"                                    # List all tables
sqlite3 cms.db "SELECT email, role, createdAt FROM user;"   # View users
sqlite3 cms.db "SELECT COUNT(*) FROM session;"             # Active sessions

# Test API endpoints
curl http://localhost:3000/api/health                      # System health
curl http://localhost:3000/api/auth/get-session           # Current session
curl http://localhost:3000/api/content                    # Published content
curl "http://localhost:3000/api/widget?slug=welcome-to-cms" # Widget content

# Development debugging
lsof -i :3000                                            # Check port usage
tail -f .next/trace                                       # Next.js logs
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🐛 Issues & Support

- Report bugs via GitHub Issues
- Check existing issues before creating new ones
- Provide detailed reproduction steps

## 🎯 Roadmap

### Authentication & Security
- [ ] Email verification workflow
- [ ] Password reset functionality
- [ ] Two-factor authentication (2FA)
- [ ] Advanced role permissions and ACL
- [ ] Session management dashboard
- [ ] Audit logging for user actions

### Content Management
- [ ] Database integration (PostgreSQL, MongoDB) to replace in-memory store
- [ ] File upload and media management
- [ ] Content versioning and revision history
- [ ] Advanced content types (forms, galleries, rich media)
- [ ] Content scheduling and automated publishing
- [ ] SEO optimization tools and meta management

### System Features
- [ ] Multi-language support and i18n
- [ ] Analytics and insights dashboard
- [ ] API documentation with Swagger/OpenAPI
- [ ] Comprehensive unit and integration tests
- [ ] Performance monitoring and logging
- [ ] CDN integration for widget embedding

---

**Built with ❤️ using React 19, Next.js 15, and modern web technologies.**