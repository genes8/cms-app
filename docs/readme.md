# Universal CMS

A modern, full-stack Content Management System built with React 19, Next.js 15, and TypeScript. Universal CMS provides a powerful admin interface for content management and seamless integration capabilities for embedding content across any website.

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
- **Better Auth Integration**: Production-ready authentication system
- **Email/Password Authentication**: Secure user registration and login
- **Social Login**: GitHub and Google OAuth integration (optional)
- **Session Management**: Secure session handling with database storage
- **Role-based Access**: Admin and Editor user roles
- **User Profiles**: Profile management with user menus

### Widget & Integration System
- **Universal Widgets**: Embeddable JavaScript widgets for any website
- **One-line Integration**: Simple copy-paste integration code
- **Cross-domain Support**: CORS-enabled for external embedding
- **Multiple Formats**: JSON and HTML response formats
- **Error Handling**: Graceful fallbacks for content loading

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
- **Next.js API Routes** - Serverless API endpoints
- **Better Auth** - Production-ready authentication system
- **SQLite Database** - User and session storage
- **RESTful Architecture** - Standard REST API design

### Development Tools
- **pnpm** - Fast, disk space efficient package manager
- **Better Auth CLI** - Database schema management
- **PostCSS** - CSS processing and optimization
- **ESLint** - Code linting and quality
- **Autoprefixer** - CSS vendor prefixing

## 📦 Installation

### Prerequisites
- Node.js >= 18
- pnpm (recommended) or npm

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
   # Generate database schema
   npx @better-auth/cli generate
   
   # Apply migrations
   npx @better-auth/cli migrate
   ```

4. **Start development server**
   ```bash
   pnpm dev
   ```

5. **Create admin account**
   - Navigate to `http://localhost:3000`
   - Register with email: `admin@cms.com` and password: `admin123`
   - Or use the API directly:
   ```bash
   curl -X POST http://localhost:3000/api/auth/sign-up/email \
     -H "Content-Type: application/json" \
     -d '{"email":"admin@cms.com","password":"admin123","name":"Admin User"}'
   ```

6. **Set admin role** (if needed)
   ```bash
   echo "UPDATE user SET role = 'admin' WHERE email = 'admin@cms.com';" | sqlite3 cms.db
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

1. **Get the integration code from your CMS dashboard**
2. **Add to your website:**

```html
<!-- Universal CMS Integration -->
<script src="https://your-cms-domain.com/api/embed"></script>
<div data-cms-content="your-content-slug"></div>
```

### Widget Options

- **JSON Format**: Add `?format=json` for JSON responses
- **HTML Format**: Default format for direct embedding
- **Custom Styling**: Style the container div as needed
- **Multiple Widgets**: Use multiple `data-cms-content` elements

### JavaScript API

```javascript
// Refresh all widgets on the page
window.CMS.refresh();

// Load specific content into an element
window.CMS.loadContent(element, 'content-slug');
```

## 📱 Usage

### Authentication

#### Default Admin Account
After setup, login with:
- **Email**: `admin@cms.com`
- **Password**: `admin123`
- **Role**: admin (full system access)

> **Security Note**: Change the default admin password in production!

#### Email/Password Registration
1. Visit the application at `http://localhost:3000`
2. Use the default admin credentials above, or
3. Create a new account using email and password
4. First registered user automatically receives admin privileges
5. Additional users will have editor role by default

#### Social Authentication (Optional)
To enable GitHub/Google login:

1. **GitHub OAuth App**:
   - Go to GitHub Settings > Developer settings > OAuth Apps
   - Create new OAuth App with callback URL: `http://localhost:3000/api/auth/callback/github`
   - Add client ID and secret to `.env.local`

2. **Google OAuth**:
   - Go to Google Cloud Console > APIs & Credentials
   - Create OAuth 2.0 Client ID with redirect URI: `http://localhost:3000/api/auth/callback/google`
   - Add client ID and secret to `.env.local`

### Database Management

```bash
# Generate database schema
npx @better-auth/cli generate

# Run database migrations
npx @better-auth/cli migrate

# The SQLite database will be created as cms.db in your project root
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
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Main application
├── components/            # React components
│   ├── ui/               # Reusable UI components
│   ├── cms-sidebar.tsx   # Navigation sidebar
│   ├── content-editor.tsx # Content creation/editing
│   ├── content-list.tsx  # Content listing
│   └── login-form.tsx    # Authentication form
├── lib/                  # Utilities and stores
│   ├── auth.ts          # Authentication logic
│   ├── content-store.ts # Content management
│   └── utils.ts         # Helper functions
├── hooks/               # Custom React hooks
└── public/             # Static assets
```

### Design Patterns

- **Component-Driven Development**: Modular, reusable components
- **Server Components**: React 19 Server Components for performance
- **Repository Pattern**: Abstracted data access layer
- **Provider Pattern**: Theme and state management
- **Atomic Design**: Organized component hierarchy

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
rm cms.db
npx @better-auth/cli generate
npx @better-auth/cli migrate
```

#### CORS Errors During Development
```
Access to fetch blocked by CORS policy
```
**Solution**: Ensure frontend and backend run on the same port (usually 3000)

#### Login Not Working
1. Check if database exists: `ls -la cms.db`
2. Verify environment variables in `.env.local`
3. Recreate admin user if needed:
```bash
curl -X POST http://localhost:3000/api/auth/sign-up/email \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@cms.com","password":"admin123","name":"Admin User"}'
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
# Check database tables
sqlite3 cms.db ".tables"

# View users
sqlite3 cms.db "SELECT * FROM user;"

# Test API endpoints
curl http://localhost:3000/api/health
curl http://localhost:3000/api/auth/get-session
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

- [ ] Database integration (PostgreSQL, MongoDB)
- [ ] File upload and media management
- [ ] Advanced user roles and permissions
- [ ] Content versioning and history
- [ ] SEO optimization tools
- [ ] Analytics and insights
- [ ] Multi-language support
- [ ] Advanced content types (forms, galleries)
- [ ] API documentation with Swagger
- [ ] Unit and integration tests

---

**Built with ❤️ using React 19, Next.js 15, and modern web technologies.**