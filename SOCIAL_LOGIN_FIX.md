# Social Login Configuration Fix

## Problem
Social login with GitHub and Google was failing with errors because the OAuth app configurations were not set up with the correct redirect URIs.

## Root Cause
Better Auth requires specific callback URLs to handle OAuth redirects, but the OAuth apps in GitHub and Google were not configured with these URLs.

## Solution

### 1. GitHub OAuth App Configuration

**Steps:**
1. Go to [GitHub Developer Settings](https://github.com/settings/developers)
2. Find your OAuth App with Client ID: `YOUR_GITHUB_CLIENT_ID`
3. Update the **Authorization callback URL** to:
   - Development: `http://localhost:3000/api/auth/callback/github`
   - Production: `https://yourdomain.com/api/auth/callback/github`

**Important:** Make sure you're using an OAuth App, not a GitHub App. If you're using a GitHub App, you need to enable "Email addresses" permission under "Account permissions" and set it to "Read-only".

### 2. Google OAuth Configuration

**Steps:**
1. Go to [Google Cloud Console - Credentials](https://console.cloud.google.com/apis/credentials)
2. Find your OAuth 2.0 Client ID: `YOUR_GOOGLE_CLIENT_ID`
3. Add to **Authorized redirect URIs**:
   - Development: `http://localhost:3000/api/auth/callback/google`
   - Production: `https://yourdomain.com/api/auth/callback/google`

### 3. Environment Variables
Your environment variables are correctly configured:
```bash
GITHUB_CLIENT_ID=YOUR_GITHUB_CLIENT_ID
GITHUB_CLIENT_SECRET=YOUR_GITHUB_CLIENT_SECRET
GOOGLE_CLIENT_ID=YOUR_GOOGLE_CLIENT_ID
GOOGLE_CLIENT_SECRET=YOUR_GOOGLE_CLIENT_SECRET
```

## Testing
After updating the OAuth app configurations:

1. Restart your development server: `pnpm dev`
2. Try social login from your application
3. You should be redirected to the OAuth provider
4. After authorization, you should be redirected back to your app

## Expected OAuth URLs
The Better Auth system generates these OAuth URLs:

**GitHub:**
```
https://github.com/login/oauth/authorize?response_type=code&client_id=YOUR_GITHUB_CLIENT_ID&state=<state>&scope=read%3Auser+user%3Aemail&redirect_uri=http%3A%2F%2Flocalhost%3A3000%2Fapi%2Fauth%2Fcallback%2Fgithub
```

**Google:**
```
https://accounts.google.com/o/oauth2/auth?response_type=code&client_id=YOUR_GOOGLE_CLIENT_ID&state=<state>&scope=email+profile+openid&redirect_uri=http%3A%2F%2Flocalhost%3A3000%2Fapi%2Fauth%2Fcallback%2Fgoogle
```

## Verification
Your Better Auth configuration is correct:

- ✅ Environment variables loaded properly
- ✅ Social providers configured in auth.ts
- ✅ Better Auth endpoints working
- ✅ OAuth URLs generated correctly
- ❌ OAuth apps need redirect URI updates (this fix)

## Notes
- The Better Auth library version 1.3.7 is working correctly
- The client-side implementation is proper
- No code changes were needed, only OAuth app configuration