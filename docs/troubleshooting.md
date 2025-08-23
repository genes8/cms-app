# Troubleshooting Guide

Common issues and solutions for the Universal CMS application. This guide covers installation, authentication, deployment, and runtime issues.

## Table of Contents

- [Installation Issues](#installation-issues)
- [Authentication Problems](#authentication-problems)
- [Database Issues](#database-issues)
- [API Errors](#api-errors)
- [Widget Integration Issues](#widget-integration-issues)
- [Build and Deployment Problems](#build-and-deployment-problems)
- [Performance Issues](#performance-issues)
- [Development Environment](#development-environment)

## Installation Issues

### Node.js Version Compatibility

**Problem**: Application fails to start with Node.js version errors.

**Symptoms**:
```bash
Error: Unsupported Node.js version
```

**Solution**:
```bash
# Check current Node.js version
node --version

# Install Node.js 18+ using nvm
nvm install 18
nvm use 18

# Or update using package manager
# macOS: brew install node
# Ubuntu: sudo apt update && sudo apt install nodejs npm
```

### Package Installation Failures

**Problem**: Dependencies fail to install.

**Symptoms**:
```bash
npm ERR! peer dep missing
npm ERR! code ERESOLVE
```

**Solutions**:

1. **Clear npm cache**:
   ```bash
   npm cache clean --force
   rm -rf node_modules package-lock.json
   npm install
   ```

2. **Use pnpm (recommended)**:
   ```bash
   npm install -g pnpm
   pnpm install
   ```

3. **Force legacy peer deps**:
   ```bash
   npm install --legacy-peer-deps
   ```

### TypeScript Compilation Errors

**Problem**: TypeScript errors during development.

**Symptoms**:
```
Type 'any' is not assignable to type 'User'
Property 'role' does not exist on type 'User'
```

**Solution**:
```bash
# Install missing type definitions
pnpm add -D @types/better-sqlite3 @types/node

# Check TypeScript configuration
npx tsc --noEmit

# Restart TypeScript server in VS Code
Ctrl/Cmd + Shift + P > "TypeScript: Restart TS Server"
```

## Authentication Problems

### CORS Errors

**Problem**: Cross-origin request blocked errors.

**Symptoms**:
```
Access to fetch at 'http://localhost:3000/api/auth/sign-in' blocked by CORS policy
```

**Solution**:

1. **Check trusted origins configuration**:
   ```typescript
   // lib/auth.ts
   export const auth = betterAuth({
     trustedOrigins: [
       "http://localhost:3000",
       "http://localhost:3001",
       "http://localhost:3002",
       "http://127.0.0.1:3000"
     ]
   })
   ```

2. **Verify environment variables**:
   ```bash
   # .env.local
   BETTER_AUTH_URL=http://localhost:3000
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```

3. **Restart development server**:
   ```bash
   rm -rf .next
   pnpm dev
   ```

### Session Not Persisting

**Problem**: User gets logged out after page refresh.

**Symptoms**:
- User redirected to login after browser refresh
- Session appears to be lost

**Solutions**:

1. **Check session configuration**:
   ```typescript
   // lib/auth.ts
   session: {
     expiresIn: 60 * 60 * 24 * 7, // 7 days
     updateAge: 60 * 60 * 24 // 24 hours
   }
   ```

2. **Verify database session table**:
   ```bash
   sqlite3 cms.db "SELECT * FROM session LIMIT 5;"
   ```

3. **Check browser cookies**:
   - Open DevTools > Application > Cookies
   - Verify auth session cookie exists
   - Check cookie domain and path

### Login/Registration Failures

**Problem**: Authentication requests fail with 500 errors.

**Symptoms**:
```
POST /api/auth/sign-in/email 500 Internal Server Error
```

**Solutions**:

1. **Check database initialization**:
   ```bash
   pnpm run db:generate
   pnpm run db:migrate
   ```

2. **Verify environment variables**:
   ```bash
   # Required variables
   BETTER_AUTH_SECRET=your-secret-key
   BETTER_AUTH_URL=http://localhost:3000
   ```

3. **Check server logs**:
   ```bash
   # Development
   pnpm dev

   # Look for detailed error messages in console
   ```

4. **Test database connection**:
   ```bash
   sqlite3 cms.db ".tables"
   # Should show: user, session, account, verification
   ```

## Database Issues

### Database Not Found

**Problem**: SQLite database file not found.

**Symptoms**:
```
Error: SQLITE_CANTOPEN: unable to open database file
```

**Solution**:
```bash
# Initialize database
pnpm run db:generate
pnpm run db:migrate

# Check if file was created
ls -la cms.db
```

### Schema Mismatch Errors

**Problem**: Database schema doesn't match expected structure.

**Symptoms**:
```
SQLITE_ERROR: no such column: user.role
SQLITE_ERROR: table user has no column named role
```

**Solution**:
```bash
# Reset database completely
rm cms.db
pnpm run db:generate
pnpm run db:migrate

# Check schema
sqlite3 cms.db ".schema user"
```

### Session ID Constraint Errors

**Problem**: Session creation fails with constraint errors.

**Symptoms**:
```
SQLITE_CONSTRAINT: NOT NULL constraint failed: session.id
```

**Solution**:
```bash
# Remove corrupted database
rm cms.db

# Regenerate clean database
pnpm run db:generate
pnpm run db:migrate

# Restart development server
pnpm dev
```

### Database Lock Issues

**Problem**: Database operations hang or fail with lock errors.

**Symptoms**:
```
SQLITE_BUSY: database is locked
```

**Solutions**:

1. **Close all database connections**:
   ```bash
   # Stop development server
   Ctrl+C

   # Check for open processes
   lsof cms.db

   # Restart server
   pnpm dev
   ```

2. **Use WAL mode for better concurrency**:
   ```typescript
   // lib/auth.ts
   const db = new Database("./cms.db")
   db.pragma('journal_mode = WAL')
   ```

## API Errors

### 404 Not Found on API Routes

**Problem**: API endpoints return 404 errors.

**Symptoms**:
```
GET /api/content 404 Not Found
```

**Solutions**:

1. **Clear Next.js build cache**:
   ```bash
   rm -rf .next
   pnpm dev
   ```

2. **Check file structure**:
   ```
   app/api/content/route.ts  ✓ Correct
   app/api/content.ts        ✗ Wrong
   ```

3. **Verify export syntax**:
   ```typescript
   // Correct
   export async function GET(request: NextRequest) {}

   // Wrong
   export default function handler() {}
   ```

### Internal Server Errors (500)

**Problem**: API routes crash with 500 errors.

**Symptoms**:
```
POST /api/content 500 Internal Server Error
```

**Solutions**:

1. **Check server logs**:
   ```bash
   pnpm dev
   # Look for detailed error messages
   ```

2. **Add error logging**:
   ```typescript
   export async function POST(request: NextRequest) {
     try {
       // Your code
     } catch (error) {
       console.error("API Error:", error)
       return NextResponse.json(
         { success: false, error: error.message },
         { status: 500 }
       )
     }
   }
   ```

3. **Verify request format**:
   ```bash
   # Test with curl
   curl -X POST http://localhost:3000/api/content \
     -H "Content-Type: application/json" \
     -d '{"title": "Test", "content": "Test content"}'
   ```

### Authentication Required Errors

**Problem**: API returns 401 Unauthorized for authenticated requests.

**Symptoms**:
```json
{
  "success": false,
  "error": "Authentication required"
}
```

**Solutions**:

1. **Check session validity**:
   ```bash
   curl http://localhost:3000/api/auth/get-session \
     -H "Cookie: better-auth.session_token=your-token"
   ```

2. **Verify auth middleware**:
   ```typescript
   const session = await auth.api.getSession({ 
     headers: request.headers 
   })
   
   if (!session) {
     return NextResponse.json(
       { success: false, error: "Authentication required" },
       { status: 401 }
     )
   }
   ```

## Widget Integration Issues

### Widget Not Loading

**Problem**: CMS content doesn't appear on external websites.

**Symptoms**:
- Empty div where content should appear
- No network requests to CMS API

**Solutions**:

1. **Check script inclusion**:
   ```html
   <!-- Must be included -->
   <script src="https://your-cms-domain.com/api/embed"></script>
   ```

2. **Verify data attribute**:
   ```html
   <!-- Correct -->
   <div data-cms-content="your-content-slug"></div>

   <!-- Wrong -->
   <div data-content="your-content-slug"></div>
   ```

3. **Check browser console**:
   ```javascript
   // Should be available
   console.log(window.CMS)
   ```

### CORS Issues with Widget

**Problem**: Widget fails to load content due to CORS restrictions.

**Symptoms**:
```
Access to fetch at 'https://cms.com/api/widget' blocked by CORS policy
```

**Solution**:
```typescript
// app/api/widget/route.ts
return new NextResponse(htmlContent, {
  headers: {
    "Content-Type": "text/html",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET",
    "Access-Control-Allow-Headers": "Content-Type",
  },
})
```

### Content Not Found Errors

**Problem**: Widget shows "Content unavailable" message.

**Symptoms**:
- Widget loads but shows fallback content

**Solutions**:

1. **Verify content is published**:
   ```bash
   curl "http://localhost:3000/api/content?status=published"
   ```

2. **Check slug accuracy**:
   ```bash
   curl "http://localhost:3000/api/widget?slug=exact-slug-name"
   ```

3. **Test with JSON format**:
   ```bash
   curl "http://localhost:3000/api/widget?slug=your-slug&format=json"
   ```

## Build and Deployment Problems

### Build Failures

**Problem**: `pnpm build` fails with compilation errors.

**Symptoms**:
```
Type error: Property 'role' does not exist on type 'User'
Failed to compile.
```

**Solutions**:

1. **Fix TypeScript errors**:
   ```bash
   npx tsc --noEmit
   # Fix reported errors
   ```

2. **Check imports and exports**:
   ```typescript
   // Ensure all imports are correct
   import { User } from "@/lib/auth"
   ```

3. **Clear build cache**:
   ```bash
   rm -rf .next
   pnpm build
   ```

### Environment Variables Missing

**Problem**: Application fails in production due to missing environment variables.

**Symptoms**:
```
Error: BETTER_AUTH_SECRET is required
```

**Solution**:
```bash
# Check environment variables
printenv | grep -E "(BETTER_AUTH|NEXT_PUBLIC)"

# Set missing variables
export BETTER_AUTH_SECRET=your-secret
export BETTER_AUTH_URL=https://your-domain.com
export NEXT_PUBLIC_APP_URL=https://your-domain.com
```

### Database Migration Issues

**Problem**: Database schema not applied in production.

**Symptoms**:
- Authentication fails in production
- Missing database tables

**Solution**:
```bash
# Run migrations in production
NODE_ENV=production npx @better-auth/cli migrate

# Or reset database
rm cms.db
NODE_ENV=production npx @better-auth/cli generate
NODE_ENV=production npx @better-auth/cli migrate
```

## Performance Issues

### Slow Page Load Times

**Problem**: Application loads slowly.

**Symptoms**:
- Long time to first contentful paint
- Slow navigation between pages

**Solutions**:

1. **Check bundle size**:
   ```bash
   npm install -g @next/bundle-analyzer
   ANALYZE=true pnpm build
   ```

2. **Optimize images**:
   ```typescript
   import Image from "next/image"
   
   <Image
     src="/image.jpg"
     alt="Description"
     width={400}
     height={300}
     priority // For above-the-fold images
   />
   ```

3. **Use lazy loading**:
   ```typescript
   import { lazy, Suspense } from "react"
   
   const HeavyComponent = lazy(() => import("@/components/heavy-component"))
   
   <Suspense fallback={<div>Loading...</div>}>
     <HeavyComponent />
   </Suspense>
   ```

### High Memory Usage

**Problem**: Application consumes excessive memory.

**Symptoms**:
- Slow performance over time
- Out of memory errors

**Solutions**:

1. **Check for memory leaks**:
   ```typescript
   // Clean up event listeners
   useEffect(() => {
     const handler = () => {}
     window.addEventListener('resize', handler)
     
     return () => {
       window.removeEventListener('resize', handler)
     }
   }, [])
   ```

2. **Optimize content store**:
   ```typescript
   // Consider using a proper database instead of in-memory store
   // for large amounts of content
   ```

3. **Use React DevTools Profiler**:
   - Identify components causing re-renders
   - Optimize component structure

## Development Environment

### Hot Reload Not Working

**Problem**: Changes don't appear without manual refresh.

**Symptoms**:
- Need to manually refresh browser
- Changes not reflected immediately

**Solutions**:

1. **Check file paths**:
   ```bash
   # Ensure files are in correct locations
   # Check for typos in import paths
   ```

2. **Restart development server**:
   ```bash
   Ctrl+C
   pnpm dev
   ```

3. **Clear browser cache**:
   ```bash
   # Hard refresh: Ctrl+Shift+R (Windows/Linux) or Cmd+Shift+R (Mac)
   ```

### VS Code IntelliSense Issues

**Problem**: TypeScript IntelliSense not working properly.

**Symptoms**:
- No auto-completion
- Missing type information

**Solutions**:

1. **Restart TypeScript server**:
   ```
   Ctrl/Cmd + Shift + P > "TypeScript: Restart TS Server"
   ```

2. **Check TypeScript version**:
   ```bash
   npx tsc --version
   # Should be 5.x
   ```

3. **Verify workspace settings**:
   ```json
   // .vscode/settings.json
   {
     "typescript.preferences.moduleSpecifier": "relative"
   }
   ```

## Getting Help

### Debug Information Collection

When reporting issues, include:

1. **System Information**:
   ```bash
   node --version
   npm --version
   uname -a  # or systeminfo on Windows
   ```

2. **Package Information**:
   ```bash
   cat package.json | grep version
   pnpm list --depth=0
   ```

3. **Error Logs**:
   ```bash
   # Development server logs
   pnpm dev > debug.log 2>&1
   
   # Build logs
   pnpm build > build.log 2>&1
   ```

4. **Environment Variables** (sanitized):
   ```bash
   printenv | grep -E "(NODE_ENV|NEXT_PUBLIC_|DATABASE_URL)" | sed 's/=.*/=***/'
   ```

### Useful Commands for Diagnosis

```bash
# Health check
curl http://localhost:3000/api/health

# Database inspection
sqlite3 cms.db ".tables"
sqlite3 cms.db "SELECT COUNT(*) FROM user;"

# Network debugging
curl -v http://localhost:3000/api/content

# File permissions (Unix/Linux/Mac)
ls -la cms.db
find . -name "*.ts" -type f | head -5 | xargs ls -la
```

### Community Resources

- **GitHub Issues**: Check existing issues and solutions
- **Documentation**: Refer to README.md and other docs
- **Stack Overflow**: Search for Next.js and Better Auth issues
- **Discord/Slack**: Join relevant development communities

---

*If you encounter an issue not covered in this guide, please consider contributing the solution by updating this document.*