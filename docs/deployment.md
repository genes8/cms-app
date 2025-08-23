# Deployment Guide

Complete guide for deploying the Universal CMS application to various hosting platforms and environments.

## Table of Contents

- [Pre-deployment Checklist](#pre-deployment-checklist)
- [Environment Configuration](#environment-configuration)
- [Vercel Deployment](#vercel-deployment)
- [Netlify Deployment](#netlify-deployment)
- [Railway Deployment](#railway-deployment)
- [Self-hosted Deployment](#self-hosted-deployment)
- [Docker Deployment](#docker-deployment)
- [Database Considerations](#database-considerations)
- [Post-deployment Setup](#post-deployment-setup)
- [Monitoring and Maintenance](#monitoring-and-maintenance)

## Pre-deployment Checklist

Before deploying, ensure you have:

- [ ] Tested the application locally
- [ ] Set up production environment variables
- [ ] Generated a secure `BETTER_AUTH_SECRET`
- [ ] Configured your database (SQLite for simple setups, PostgreSQL for production)
- [ ] Set up social authentication providers (optional)
- [ ] Tested authentication flows
- [ ] Verified API endpoints work correctly
- [ ] Built the application successfully

## Environment Configuration

### Required Environment Variables

Create these environment variables in your deployment platform:

```bash
# Authentication (Required)
BETTER_AUTH_SECRET=your-super-secure-secret-key-at-least-32-chars
BETTER_AUTH_URL=https://your-domain.com

# Application URL (Required)
NEXT_PUBLIC_APP_URL=https://your-domain.com

# Database (Optional - defaults to SQLite)
DATABASE_URL=./cms.db

# Social Authentication (Optional)
GITHUB_CLIENT_ID=your-github-client-id
GITHUB_CLIENT_SECRET=your-github-client-secret
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
```

### Generating Secure Secrets

```bash
# Generate a secure secret for BETTER_AUTH_SECRET
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Or use OpenSSL
openssl rand -hex 32
```

## Vercel Deployment

Vercel is the recommended platform for Next.js applications.

### Quick Deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/your-username/cms-app)

### Manual Deployment

1. **Install Vercel CLI**
   ```bash
   npm i -g vercel
   ```

2. **Login to Vercel**
   ```bash
   vercel login
   ```

3. **Deploy from Project Directory**
   ```bash
   vercel
   ```

4. **Set Environment Variables**
   ```bash
   vercel env add BETTER_AUTH_SECRET
   vercel env add BETTER_AUTH_URL
   vercel env add NEXT_PUBLIC_APP_URL
   ```

5. **Redeploy with Environment Variables**
   ```bash
   vercel --prod
   ```

### Vercel Configuration (vercel.json)

```json
{
  "version": 2,
  "builds": [
    {
      "src": "next.config.mjs",
      "use": "@vercel/next"
    }
  ],
  "env": {
    "BETTER_AUTH_SECRET": "@better-auth-secret",
    "BETTER_AUTH_URL": "@better-auth-url",
    "NEXT_PUBLIC_APP_URL": "@next-public-app-url"
  },
  "functions": {
    "app/api/*/route.ts": {
      "maxDuration": 30
    }
  }
}
```

### Database on Vercel

For production, use Vercel's database offerings:

1. **Vercel Postgres**
   ```bash
   vercel postgres create
   ```

2. **Update Environment Variable**
   ```bash
   vercel env add DATABASE_URL
   # Enter the Postgres connection string
   ```

## Netlify Deployment

### Quick Deploy

1. **Connect Repository**
   - Go to Netlify dashboard
   - Click "New site from Git"
   - Connect your repository

2. **Build Settings**
   - Build command: `npm run build`
   - Publish directory: `.next`
   - Node version: 18+

3. **Environment Variables**
   Add in Netlify dashboard under Site settings > Environment variables

### netlify.toml Configuration

```toml
[build]
  command = "npm run build"
  publish = ".next"

[build.environment]
  NODE_VERSION = "18"

[[redirects]]
  from = "/api/*"
  to = "/.netlify/functions/:splat"
  status = 200

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

## Railway Deployment

Railway provides simple deployment with database integration.

### Deploy Steps

1. **Connect Repository**
   - Go to Railway dashboard
   - Click "New Project"
   - Connect GitHub repository

2. **Environment Variables**
   Add in Railway dashboard:
   ```
   BETTER_AUTH_SECRET=your-secret
   BETTER_AUTH_URL=${{RAILWAY_STATIC_URL}}
   NEXT_PUBLIC_APP_URL=${{RAILWAY_STATIC_URL}}
   ```

3. **Database Setup**
   ```bash
   # Add PostgreSQL service
   railway add postgresql
   ```

### railway.json Configuration

```json
{
  "$schema": "https://railway.app/railway.schema.json",
  "build": {
    "builder": "NIXPACKS"
  },
  "deploy": {
    "numReplicas": 1,
    "sleepApplication": false,
    "restartPolicyType": "ON_FAILURE"
  }
}
```

## Self-hosted Deployment

### Using PM2 (Recommended)

1. **Install Dependencies**
   ```bash
   npm install -g pm2
   ```

2. **Build Application**
   ```bash
   npm run build
   ```

3. **PM2 Configuration (ecosystem.config.js)**
   ```javascript
   module.exports = {
     apps: [{
       name: 'cms-app',
       script: 'npm',
       args: 'start',
       instances: 'max',
       exec_mode: 'cluster',
       env: {
         NODE_ENV: 'production',
         PORT: 3000,
         BETTER_AUTH_SECRET: 'your-secret',
         BETTER_AUTH_URL: 'https://your-domain.com',
         NEXT_PUBLIC_APP_URL: 'https://your-domain.com'
       }
     }]
   }
   ```

4. **Start Application**
   ```bash
   pm2 start ecosystem.config.js
   pm2 save
   pm2 startup
   ```

### Using systemd

1. **Create Service File** (`/etc/systemd/system/cms-app.service`)
   ```ini
   [Unit]
   Description=CMS Application
   After=network.target

   [Service]
   Type=simple
   User=www-data
   WorkingDirectory=/var/www/cms-app
   ExecStart=/usr/bin/npm start
   Restart=on-failure
   Environment=NODE_ENV=production
   Environment=BETTER_AUTH_SECRET=your-secret
   Environment=BETTER_AUTH_URL=https://your-domain.com
   Environment=NEXT_PUBLIC_APP_URL=https://your-domain.com

   [Install]
   WantedBy=multi-user.target
   ```

2. **Enable and Start Service**
   ```bash
   sudo systemctl enable cms-app
   sudo systemctl start cms-app
   sudo systemctl status cms-app
   ```

### Nginx Configuration

```nginx
server {
    listen 80;
    server_name your-domain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com;

    ssl_certificate /path/to/ssl/cert.pem;
    ssl_certificate_key /path/to/ssl/private.key;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## Docker Deployment

### Dockerfile

```dockerfile
# Multi-stage build for smaller production image
FROM node:18-alpine AS deps
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install --frozen-lockfile

FROM node:18-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm install -g pnpm && pnpm build

FROM node:18-alpine AS runner
WORKDIR /app

ENV NODE_ENV production
ENV NEXT_TELEMETRY_DISABLED 1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT 3000

CMD ["node", "server.js"]
```

### Docker Compose

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - BETTER_AUTH_SECRET=${BETTER_AUTH_SECRET}
      - BETTER_AUTH_URL=${BETTER_AUTH_URL}
      - NEXT_PUBLIC_APP_URL=${NEXT_PUBLIC_APP_URL}
      - DATABASE_URL=${DATABASE_URL}
    volumes:
      - ./data:/app/data
    depends_on:
      - db
    restart: unless-stopped

  db:
    image: postgres:15-alpine
    environment:
      - POSTGRES_DB=cms
      - POSTGRES_USER=cms_user
      - POSTGRES_PASSWORD=${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    restart: unless-stopped

volumes:
  postgres_data:
```

### Build and Deploy

```bash
# Build image
docker build -t cms-app .

# Run with environment file
docker run -d \
  --name cms-app \
  --env-file .env.production \
  -p 3000:3000 \
  cms-app

# Or use Docker Compose
docker-compose up -d
```

## Database Considerations

### SQLite (Development/Small Scale)

Good for:
- Development and testing
- Small-scale deployments
- Single-server setups

Limitations:
- No concurrent writes
- File-based storage
- Not suitable for serverless

### PostgreSQL (Production Recommended)

Benefits:
- Concurrent connections
- ACID compliance
- Scalability
- Robust backup options

Setup:
```bash
# Install PostgreSQL
sudo apt install postgresql postgresql-contrib

# Create database and user
sudo -u postgres psql
CREATE DATABASE cms_app;
CREATE USER cms_user WITH PASSWORD 'secure_password';
GRANT ALL PRIVILEGES ON DATABASE cms_app TO cms_user;
```

### Database Migration

When switching from SQLite to PostgreSQL:

1. **Update Environment Variable**
   ```bash
   DATABASE_URL=postgresql://cms_user:password@localhost:5432/cms_app
   ```

2. **Run Migrations**
   ```bash
   npm run db:generate
   npm run db:migrate
   ```

3. **Migrate Data** (if needed)
   ```bash
   # Export from SQLite
   sqlite3 cms.db ".dump" > backup.sql
   
   # Import to PostgreSQL (after formatting)
   psql -U cms_user -d cms_app -f backup.sql
   ```

## Post-deployment Setup

### 1. Create Admin User

Visit your deployed application and register the first user to get admin privileges automatically.

### 2. Verify Authentication

Test the authentication flow:
- Sign up with a new account
- Sign in with existing credentials
- Test session persistence

### 3. Test API Endpoints

```bash
# Test health check
curl https://your-domain.com/api/health

# Test content API
curl https://your-domain.com/api/content

# Test widget embedding
curl "https://your-domain.com/api/widget?slug=welcome-content"
```

### 4. Configure Domain Settings

Update environment variables with your actual domain:
```bash
BETTER_AUTH_URL=https://your-domain.com
NEXT_PUBLIC_APP_URL=https://your-domain.com
```

### 5. Set Up SSL/TLS

Ensure HTTPS is enabled for:
- Security of authentication
- Cookie handling
- Widget embedding across domains

## Monitoring and Maintenance

### Health Monitoring

Set up monitoring for:
- Application uptime
- API response times
- Database connectivity
- Error rates

Example monitoring script:
```bash
#!/bin/bash
# health-check.sh

DOMAIN="https://your-domain.com"
RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" $DOMAIN/api/health)

if [ $RESPONSE -eq 200 ]; then
    echo "✅ Application is healthy"
else
    echo "❌ Application health check failed: $RESPONSE"
    # Send alert (email, Slack, etc.)
fi
```

### Logging

Configure logging for:
- Authentication events
- API usage
- Error tracking
- Performance metrics

### Backup Strategy

1. **Database Backups**
   ```bash
   # PostgreSQL backup
   pg_dump -U cms_user cms_app > backup_$(date +%Y%m%d_%H%M%S).sql
   
   # SQLite backup
   sqlite3 cms.db ".backup backup_$(date +%Y%m%d_%H%M%S).db"
   ```

2. **Automated Backups**
   ```bash
   # Cron job for daily backups
   0 2 * * * /path/to/backup-script.sh
   ```

### Security Updates

- Keep dependencies updated
- Monitor security advisories
- Regular security audits
- Update SSL certificates

### Performance Optimization

1. **CDN Configuration**
   - Use CDN for static assets
   - Configure caching headers

2. **Database Optimization**
   - Add database indexes
   - Monitor query performance
   - Regular maintenance

3. **Application Monitoring**
   - Use APM tools (New Relic, DataDog)
   - Monitor memory usage
   - Track response times

## Troubleshooting

### Common Deployment Issues

1. **Build Failures**
   ```bash
   # Clear cache and rebuild
   rm -rf .next node_modules
   npm install
   npm run build
   ```

2. **Environment Variable Issues**
   - Verify all required variables are set
   - Check variable names and values
   - Restart application after changes

3. **Database Connection Errors**
   - Verify DATABASE_URL format
   - Check network connectivity
   - Ensure database exists and user has permissions

4. **Authentication Not Working**
   - Verify BETTER_AUTH_SECRET is set
   - Check BETTER_AUTH_URL matches domain
   - Ensure HTTPS is properly configured

### Debug Commands

```bash
# Check environment variables
printenv | grep -E "(BETTER_AUTH|NEXT_PUBLIC)"

# Test database connection
npm run db:generate

# Check application logs
pm2 logs cms-app

# Test API endpoints
curl -v https://your-domain.com/api/health
```

---

*For additional support, refer to the platform-specific documentation and the main README.md file.*