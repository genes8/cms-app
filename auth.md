# Authentication System Documentation

## Overview

The CMS application uses Better Auth v1.3.7 with SQLite backend for robust, session-based authentication. This system supports email/password authentication, role-based access control, and OAuth providers (GitHub, Google).

## Architecture

### Technology Stack
- **Framework**: Better Auth v1.3.7
- **Database**: SQLite (cms.db)
- **Session Management**: Database-stored sessions
- **Frontend Integration**: React hooks via better-auth/react
- **API Routes**: Next.js App Router pattern

### Core Components
- **Server Configuration**: `lib/auth.ts`
- **Client Integration**: `lib/auth-client.ts`
- **API Routes**: `app/api/auth/[...all]/route.ts`
- **UI Components**: `components/login-form.tsx`
- **Session Management**: `app/page.tsx`

## Database Schema

### Tables
Better Auth automatically creates and manages the following tables:

```sql
-- User table
CREATE TABLE user (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  emailVerified INTEGER NOT NULL,
  image TEXT,
  createdAt DATE NOT NULL,
  updatedAt DATE NOT NULL,
  role TEXT DEFAULT 'editor'
);

-- Account table (for credentials and OAuth)
CREATE TABLE account (
  id TEXT PRIMARY KEY,
  accountId TEXT NOT NULL,
  providerId TEXT NOT NULL,
  userId TEXT NOT NULL,
  accessToken TEXT,
  refreshToken TEXT,
  idToken TEXT,
  accessTokenExpiresAt DATE,
  refreshTokenExpiresAt DATE,
  scope TEXT,
  password TEXT,
  createdAt DATE NOT NULL,
  updatedAt DATE NOT NULL
);

-- Session table
CREATE TABLE session (
  id TEXT PRIMARY KEY,
  expiresAt DATE NOT NULL,
  token TEXT NOT NULL UNIQUE,
  createdAt DATE NOT NULL,
  updatedAt DATE NOT NULL,
  ipAddress TEXT,
  userAgent TEXT,
  userId TEXT NOT NULL
);

-- Verification table
CREATE TABLE verification (
  id TEXT PRIMARY KEY,
  identifier TEXT NOT NULL,
  value TEXT NOT NULL,
  expiresAt DATE NOT NULL,
  createdAt DATE,
  updatedAt DATE
);
```

### Role System
- **Admin**: Full access to all CMS features
- **Editor**: Content creation and editing privileges
- **First User**: Automatically receives admin role

## Configuration

### Environment Variables (.env.local)
```bash
# Better Auth Configuration
BETTER_AUTH_SECRET=your-secret-key-change-in-production
BETTER_AUTH_URL=http://localhost:3000

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Database Configuration
DATABASE_URL=./cms.db

# Optional: Social Login Configuration
# GITHUB_CLIENT_ID=your-github-client-id
# GITHUB_CLIENT_SECRET=your-github-client-secret
# GOOGLE_CLIENT_ID=your-google-client-id
# GOOGLE_CLIENT_SECRET=your-google-client-secret
```

### Server Configuration (lib/auth.ts)
```typescript
export const auth = betterAuth({
  database: db,
  trustedOrigins: [
    "http://localhost:3000",
    "http://localhost:3001", 
    "http://localhost:3002"
  ],
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
    requireEmailVerification: false
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        defaultValue: "editor",
        required: false
      }
    }
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24 // 24 hours
  }
});
```

### Client Configuration (lib/auth-client.ts)
```typescript
export const authClient = createAuthClient({
  baseURL: getBaseURL() // Dynamically determined URL
});
```

## Authentication Flows

### Sign-Up Flow
1. User submits email, password, and optional name
2. Better Auth validates input and creates user record
3. Password is hashed and stored in account table
4. User receives editor role (or admin if first user)
5. Session is created and user is authenticated
6. Frontend redirects to dashboard

### Sign-In Flow
1. User submits email and password
2. Better Auth validates credentials
3. Session is created with token
4. Frontend receives user data and session
5. User is redirected to dashboard

### Session Management
1. Frontend checks session on page load
2. Session tokens are validated server-side
3. Expired sessions are automatically cleaned up
4. Users can sign out to invalidate sessions

## API Endpoints

### Authentication Routes
- `GET /api/auth/get-session` - Retrieve current session
- `POST /api/auth/sign-in/email` - Email/password sign-in
- `POST /api/auth/sign-up/email` - Email/password registration
- `POST /api/auth/sign-out` - Sign out and invalidate session
- `GET /api/auth/sign-in/github` - GitHub OAuth (optional)
- `GET /api/auth/sign-in/google` - Google OAuth (optional)

### Request/Response Examples

#### Sign-Up
```bash
curl -X POST http://localhost:3000/api/auth/sign-up/email \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com", "password": "password123", "name": "User Name"}'
```

Response:
```json
{
  "token": "session-token",
  "user": {
    "id": "user-id",
    "email": "user@example.com",
    "name": "User Name",
    "role": "editor"
  }
}
```

#### Sign-In
```bash
curl -X POST http://localhost:3000/api/auth/sign-in/email \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com", "password": "password123"}'
```

## UI Components

### Login Form Features
- **Dual Mode**: Toggle between sign-in and sign-up
- **Field Validation**: Email format, password confirmation
- **Error Handling**: Display authentication errors
- **Loading States**: Show progress during requests
- **Auto-redirect**: Navigate to dashboard on success

### Form Fields
- **Sign-In Mode**: Email, Password
- **Sign-Up Mode**: Email, Password, Confirm Password, Name (optional)

## Setup Instructions

### 1. Install Dependencies
```bash
pnpm install
```

### 2. Environment Configuration
Create `.env.local` with required variables (see Configuration section)

### 3. Database Initialization
```bash
# Generate schema
npx @better-auth/cli generate

# Apply migrations
npx @better-auth/cli migrate
```

### 4. Start Development Server
```bash
pnpm dev
```

### 5. Access Application
- Open http://localhost:3000
- First user registration automatically receives admin role

## Default Credentials

For testing purposes, the system includes a default admin account:
- **Email**: admin@cms.com
- **Password**: admin123
- **Role**: admin

## Security Features

### Password Security
- Automatic password hashing using bcrypt
- Secure session token generation
- Session expiration and rotation

### CORS Protection
- Configured trusted origins for development
- Prevents unauthorized cross-origin requests

### Session Security
- HTTP-only session cookies
- Session token validation
- Automatic cleanup of expired sessions

### Role-Based Access
- Admin vs Editor role distinction
- Protected routes and operations
- First-user admin privilege elevation

## Troubleshooting

### Common Issues

#### 1. CORS Errors
**Symptoms**: "Access to fetch blocked by CORS policy"
**Solution**: 
- Verify environment variables match server port
- Check trustedOrigins in auth configuration
- Restart development server

#### 2. Build Cache Issues
**Symptoms**: "404 errors on auth endpoints"
**Solution**:
```bash
rm -rf .next
pnpm dev
```

#### 3. Database Errors
**Symptoms**: "NOT NULL constraint failed"
**Solution**:
```bash
rm cms.db
npx @better-auth/cli generate
npx @better-auth/cli migrate
```

#### 4. Session Not Persisting
**Symptoms**: User redirected to login after refresh
**Solution**:
- Check session token in browser cookies
- Verify session table in database
- Ensure consistent port configuration

#### 5. Sign-up Works but Sign-in Fails
**Symptoms**: "Invalid email or password" error
**Solution**:
- Test with direct API call
- Check password hashing in account table
- Verify user exists in database

### Debug Commands

#### Check Database Users
```bash
sqlite3 cms.db "SELECT id, email, name, role FROM user;"
```

#### Check Sessions
```bash
sqlite3 cms.db "SELECT userId, token, expiresAt FROM session;"
```

#### Test API Endpoints
```bash
# Test session
curl http://localhost:3000/api/auth/get-session

# Test sign-in
curl -X POST http://localhost:3000/api/auth/sign-in/email \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@cms.com", "password": "admin123"}'
```

### Error Log Analysis
Monitor development server logs for:
- `ERROR [Better Auth]: Invalid password`
- `ENOENT: no such file or directory` (build cache issue)
- CORS policy violations

## Development Notes

### Port Configuration
- Development server typically runs on port 3000
- Environment variables must match actual server port
- CORS configuration includes ports 3000, 3001, 3002

### Frontend Integration
- Use `authClient.useSession()` for session state
- Implement loading states for auth operations
- Force page reload after successful authentication

### Database Management
- SQLite database file: `cms.db`
- Automatic schema generation via Better Auth CLI
- Manual inspection using sqlite3 command-line tool

## Production Deployment

### Environment Variables
- Generate secure `BETTER_AUTH_SECRET`
- Update `BETTER_AUTH_URL` to production domain
- Configure OAuth provider credentials

### Database
- Consider PostgreSQL for production
- Implement proper backup strategy
- Monitor session table growth

### Security Hardening
- Enable email verification
- Implement rate limiting
- Add security headers
- Use HTTPS in production

## Roadmap

### Planned Features
- [ ] Email verification workflow
- [ ] Password reset functionality
- [ ] Two-factor authentication
- [ ] Account management UI
- [ ] Audit logging
- [ ] Advanced role permissions
- [ ] Session management dashboard

### OAuth Integration
- [ ] Complete GitHub OAuth setup
- [ ] Add Google OAuth configuration
- [ ] Social account linking
- [ ] Profile picture integration

---

*Last updated: 2025-08-22*
*Version: 1.0.0*