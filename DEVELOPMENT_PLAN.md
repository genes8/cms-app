# 🚀 Universal CMS - Plan Daljeg Razvoja

## 📋 **Analiza Trenutnog Stanja**

### ✅ **Implementirano i Funkcionalno:**
- **Autentifikacija** - Better Auth sa email/password i social login (GitHub, Google)
- ✅ **Content management** - CRUD operacije za sadržaj (persistent SQLite database)
- **Widget embedding sistem** - Osnovna integracija preko `data-cms-content` atributa
- **Dashboard UI** - Osnovni pregled statistika i content lista
- **Content editor** - Jednostavan editor za text/HTML content
- **Integration page** - Kod za embed i osnovni demo
- ✅ **API endpoints** - `/api/content`, `/api/widget`, `/api/embed`, `/api/health`, `/api/content/bulk`, `/api/content/versions`
- **Frontend komponente** - Dashboard, sidebar, content list, editor
- ✅ **Enhanced API features** - Pagination, search, sorting, filtering, bulk operations, versioning
- ✅ **AI Copywriter Assistant** - Kompletna AI integracija za content generation
  - ✅ **Content Generation** - AI generiše sadržaj na osnovu prompt-a
  - ✅ **Content Improvement** - AI analizira i predlaže poboljšanja
  - ✅ **SEO Optimization** - AI kreira SEO title, description, keywords
  - ✅ **Template System** - Pre-built templates za različite tipove sadržaja
  - ✅ **AI Assistant Panel** - Integrisano u content editor sa tabbed interface
  - ✅ **Usage Monitoring** - Real-time praćenje token usage i cost
  - ✅ **Security Features** - Rate limiting, prompt validation, content sanitization
  - ✅ **DeepSeek Integration** - Potpuna integracija sa DeepSeek-3.1 API
  - ✅ **Multi-format Support** - Text, HTML, Markdown content generation

### ⚠️ **Delimично Implementirano:**
- **Content types** - Definisano u interfejsu, ali bez UI implementacije
- **Settings stranica** - Planirana u sidebar-u, ali prazna
- **Advanced AI Templates** - Basic templates postoje, treba smart suggestions i content calendar

### ❌ **Nedostaje/Nezapočeto:**
- **Advanced widget options** - Styling, customization, security
- **Security measures** - Rate limiting, input validation, CSRF protection
- **Analytics/Performance tracking** - Nema praćenja upotrebe
- **Media management** - Upload fajlova, slike, optimizacija
- **User roles & permissions** - Samo osnovno admin/editor
- **Advanced AI features** - Smart content suggestions, content calendar, A/B testing

---

## 🎯 **Plan Razvoja u Fazama**

## 🤖 **AI Copywriter Assistant - Implementacijski Pregled**

### **✅ Kompletno Implementirano:**

#### **Backend API Endpoints:**
- **`/api/ai/copywriter`** - Content generation sa tone, length, keywords
- **`/api/ai/improve`** - Content improvement i analysis
- **`/api/ai/seo`** - SEO optimization sa title/description generation
- **`/api/ai/templates`** - Template system sa variable substitution

#### **Frontend Components:**
- **`AIAssistantPanel`** - Main AI panel sa tabbed interface
- **`GenerateContentTab`** - Content generation interface
- **`ImproveContentTab`** - Content improvement suggestions
- **`SEOOptimizationTab`** - SEO analysis i optimization
- **`TemplatesTab`** - Template selection i generation

#### **AI Service Layer:**
- **`AIService`** - DeepSeek API integration
- **`AISecurityService`** - Prompt validation, content sanitization
- **`AIUsageTracker`** - Token usage i cost tracking
- **`AIErrorHandler`** - Comprehensive error handling

#### **Ključne Funkcionalnosti:**
1. **Content Generation**: 4 tona (formal, casual, professional, marketing)
2. **Content Improvement**: Grammar, clarity, engagement, SEO
3. **SEO Optimization**: Auto title/description, keyword extraction
4. **Template System**: Pre-built templates sa variable support
5. **Usage Monitoring**: Real-time token i cost tracking
6. **Security**: Rate limiting, prompt safety, content sanitization
7. **Integration**: Seamless integration u postojeći content editor

#### **Implementirani Templates:**
- Blog Post Template
- Product Description Template
- Landing Page Template
- Social Media Template
- Email Newsletter Template

#### **Security Features:**
- Rate limiting (10 requests/min per user)
- Daily token limits (configurable)
- Monthly cost limits (configurable)
- Prompt safety validation
- Content sanitization (XSS prevention)
- Session-based authentication

#### **Environment Configuration:**
```env
DEEPSEEK_API_KEY=your-api-key
DEEPSEEK_BASE_URL=https://api.deepseek.com
DEEPSEEK_MODEL=deepseek-chat
AI_MAX_TOKENS=2000
AI_TEMPERATURE=0.7
AI_REQUESTS_PER_MINUTE=60
AI_TOKENS_PER_DAY=100000
AI_DAILY_COST_LIMIT=10.00
AI_MONTHLY_COST_LIMIT=100.00
```

### **ℹ️ Next Steps za AI Features:**
1. **Smart Content Suggestions** - AI predlaže sledeći content
2. **Content Calendar Integration** - AI planira content calendar
3. **A/B Testing Support** - AI generiše content varijante
4. **Advanced Analytics** - AI usage analytics i performance metrics
5. **Custom Template Builder** - UI za kreiranje custom templates

---

### **🏗️ FAZA 1: Core Backend Infrastructure**
**Prioritet: KRITIČAN** - Bez ovoga sistem nije stabilan za produkciju

#### ✅ 1.1 Database Migration - COMPLETED
- **Problem**: In-memory storage se gubi pri restartu
- **Rešenje**: Persistent SQLite database sa proper schema
- **Tabele**: content, content_tags, content_types, media, analytics
- **Migracija**: Prebaciti postojeći ContentStore na DB operacije

#### ✅ 1.2 Content API Enhancement - COMPLETED
- ✅ **Dodati**: Paginacija (limit/offset) - COMPLETED
- ✅ **Dodati**: Pretraga po title/content/tags - COMPLETED
- ✅ **Dodati**: Sortiranje (date, title, status) - COMPLETED
- ✅ **Dodati**: Bulk operacije (mass publish/delete) - COMPLETED
- ✅ **Dodati**: Content versioning (draft → published → archived) - COMPLETED
- ✅ **Dodati**: Enhanced filtering (date ranges, author filtering, complex tag queries) - COMPLETED
- ✅ **Dodati**: Comprehensive input validation using Zod schemas - COMPLETED
- ✅ **Dodati**: API endpoints za bulk operacije (/api/content/bulk) - COMPLETED
- ✅ **Dodati**: API endpoints za versioning (/api/content/versions) - COMPLETED
- ✅ **Status**: All enhanced API functionality implemented and tested

#### 1.3 Content Types System
- **Implementirati**: Dinamičke content tipove
- **UI**: Content Types management stranica
- **Funkcionalnost**: Custom fields, validation rules
- **Tipovi polja**: text, textarea, html, image, select, date, checkbox

#### 1.4 Media Management
- **File upload**: Images, documents, videos
- **Image optimization**: Resize, compress, WebP conversion
- **CDN integration**: Cloudinary ili AWS S3
- **UI**: Media library, file browser

---

### **🤖 FAZA 2: AI Content Generation (MVP Feature) - ✅ VEĆINOM ZAVRŠENO**
**Prioritet: VISOK** - ✅ Glavni competitive advantage IMPLEMENTIRAN

#### ✅ 2.1 AI Integration Setup - COMPLETED
- ✅ **DeepSeek API**: DeepSeek 3.1 za content generation - IMPLEMENTED
- ✅ **Environment**: DEEPSEEK_API_KEY konfiguracija - CONFIGURED
- ✅ **Rate limiting**: Kontrola AI API poziva - IMPLEMENTED
- ✅ **Cost tracking**: Praćenje troškova API poziva - IMPLEMENTED
- ✅ **Security**: AI content validation i prompt safety - IMPLEMENTED

#### ✅ 2.2 Copywriter Assistant - COMPLETED
- ✅ **Generate content**: AI piše sadržaj na osnovu prompt-a - IMPLEMENTED
- ✅ **Improve content**: AI predlaže poboljšanja postojećeg sadržaja - IMPLEMENTED
- ✅ **SEO optimization**: AI generiše SEO title/description - IMPLEMENTED
- ✅ **Tone adjustment**: Formal, casual, professional, marketing - IMPLEMENTED
- ✅ **UI**: AI assistant panel u content editoru - IMPLEMENTED
- ✅ **Templates**: Pre-built content templates - IMPLEMENTED
- ✅ **Usage tracking**: Token i cost monitoring - IMPLEMENTED
- ✅ **Security**: Content sanitization i input validation - IMPLEMENTED

#### ⚠️ 2.3 Content Templates - PARCIJALNO IMPLEMENTIRANO
- ✅ **AI templates**: Blog post, product description, landing page - BASIC IMPLEMENTED
- ❌ **Smart suggestions**: AI predlaže sledeći sadržaj - NOT IMPLEMENTED
- ❌ **Content calendar**: AI planira objave - NOT IMPLEMENTED
- ❌ **A/B testing**: AI generiše varijante za testiranje - NOT IMPLEMENTED

---

### **🔗 FAZA 3: Advanced Integration System**
**Prioritet: SREDNJI** - Ključno za "universal" aspekt

#### 3.1 Enhanced Widget System
- **Custom styling**: CSS customization options
- **Loading states**: Skeleton loaders, animations
- **Error handling**: Fallback content, retry logic
- **Security**: Content sanitization, XSS protection
- **Performance**: Lazy loading, caching

#### 3.2 REST/GraphQL API
- **REST API**: Kompletna CRUD API za external apps
- **GraphQL**: Fleksibilni query system
- **API documentation**: Swagger/OpenAPI docs
- **SDK generation**: Auto-generated client libraries

#### 3.3 Webhook System
- **Real-time notifications**: Content publish/update/delete events
- **Delivery management**: Retry logic, failure handling
- **Security**: Webhook signatures, verification
- **UI**: Webhook management dashboard

#### 3.4 Integration SDKs
- **JavaScript SDK**: Vanilla JS library
- **React SDK**: React hooks i komponente
- **Vue.js SDK**: Vue kompozicije
- **NPM packages**: Easy installation

---

### **🎨 FAZA 4: Frontend Completion**
**Prioritet: SREDNJI** - Poboljšanje user experience

#### 4.1 Content Types Management UI
- **UI za kreiranje**: Drag & drop field builder
- **Field types**: Sve tipove polja sa validation
- **Templates**: Predefinisani content tipovi
- **Import/Export**: Backup i restore content tipova

#### 4.2 Advanced Content Editor
- **Rich text editor**: WYSIWYG editor (TinyMCE ili Tiptap)
- **Markdown support**: Real-time preview
- **Media insertion**: Drag & drop images/files
- **Code highlighting**: Syntax highlighting za code blocks
- **Auto-save**: Draft saving, version history

#### 4.3 Analytics Dashboard
- **Content performance**: Views, engagement metrics
- **Widget analytics**: Usage po sajtu, geografski podaci
- **AI usage**: Koliko je AI korišćen, cost tracking
- **Export reports**: PDF/CSV izvještaji

#### 4.4 Settings Management
- **System config**: Site settings, branding
- **API keys**: External service credentials
- **User preferences**: Theme, language, notifications
- **Backup/restore**: Data export/import

---

### **🔒 FAZA 5: Security & Performance**
**Prioritet: VISOK za produkciju**

#### 5.1 Security Hardening
- **Rate limiting**: API calls, login attempts
- **Input validation**: Zod schemas, sanitization
- **CSRF protection**: Token-based protection
- **Content Security Policy**: XSS prevention
- **SQL injection**: Prepared statements, validation

#### 5.2 Performance Optimization
- **Database optimization**: Indexes, query optimization
- **Caching**: Redis cache, API response caching
- **CDN**: Static asset delivery
- **Bundle optimization**: Code splitting, tree shaking
- **Image optimization**: WebP, lazy loading

#### 5.3 Monitoring & Logging
- **Error tracking**: Sentry integration
- **Performance monitoring**: Application performance
- **Audit logs**: User actions, system events
- **Health checks**: Service monitoring, uptime
- **Alerts**: Email/Slack notifications

---

### **🚀 FAZA 6: Production Deployment**
**Prioritet: FINALNI korak**

#### 6.1 Docker Configuration
- **Containerization**: Multi-stage Docker build
- **Docker Compose**: Development environment
- **Environment variables**: Configuration management
- **Health checks**: Container health monitoring

#### 6.2 CI/CD Pipeline
- **GitHub Actions**: Automated testing & deployment
- **Testing**: Unit tests, integration tests, E2E tests
- **Deployment**: Staging → Production pipeline
- **Rollback**: Automated rollback na failure

#### 6.3 Documentation & Guides
- **User documentation**: How-to guides, tutorials
- **Developer docs**: API reference, SDK docs
- **Deployment guide**: Self-hosting instructions
- **Troubleshooting**: Common issues & solutions

---

## 🚨 **Kritični Problemi - Prioriteti za Prvi Sprint**

### **Immediate Action Required:**
1. ✅ **Database Migration** - COMPLETED: Persistent SQLite database implemented
2. ✅ **AI Integration** - COMPLETED: DeepSeek AI copywriter assistant fully implemented
3. **Basic Security** - Rate limiting, input validation
4. **Error Handling** - Proper error responses i logging

### **Can Wait:**
- Advanced analytics
- Complex integrations
- Performance optimizations
- Advanced UI features

---

---

## 🔐 **FAZA 7: Advanced Better Auth Integration**
**Prioritet: VISOK** - Proširene sigurnosne funkcionalnosti i korisni doživljaj

### **7.1 Two-Factor Authentication (2FA)**
- **TOTP Support**: Google Authenticator, Authy kompatibilnost
- **SMS 2FA**: Twilio integracija za SMS kodove
- **Backup codes**: Recovery kodovi za slučaj gubitka uređaja
- **UI komponente**: 2FA setup wizard, QR kod generator
- **Session management**: Enforced 2FA za admin role
- **API endpoints**: `/api/auth/2fa/setup`, `/api/auth/2fa/verify`

### **7.2 Rate Limiting & Brute Force Protection**
- **Login attempts**: Ograničavanje broja pokušaja po IP/email
- **Captcha integration**: reCAPTCHA za sumnjive aktivnosti
- **IP blocking**: Automatic temporary IP bans
- **Account lockout**: Temporary account suspension
- **Monitoring**: Real-time alerts za security events
- **Whitelist functionality**: Trusted IP addresses

### **7.3 Password Policies & Security**
- **Password strength**: Configurable password requirements
- **Password history**: Prevent reusing last N passwords
- **Password expiration**: Force password change after X days
- **Breach detection**: Check against HaveIBeenPwned database
- **Secure password reset**: Time-limited, single-use tokens
- **Password strength meter**: Real-time UI feedback

### **7.4 Session Management Enhancements**
- **Multi-device sessions**: Manage sessions across devices
- **Session limits**: Maximum concurrent sessions per user
- **Device fingerprinting**: Track and identify devices
- **Suspicious activity detection**: Unusual location/device alerts
- **Remote logout**: Force logout from all devices
- **Session analytics**: Login history, device info

### **7.5 Magic Link Authentication**
- **Passwordless login**: Email-based authentication
- **Time-limited links**: Configurable expiration
- **One-time use**: Single use magic links
- **Custom email templates**: Branded magic link emails
- **Fallback options**: Email + password as backup
- **Mobile-friendly**: Optimized for mobile devices

### **7.6 Admin Panel & User Management**
- **User administration**: CRUD operations za admins
- **Role management**: Dynamic role assignment
- **Permission matrix**: Granular permission control
- **User activity logs**: Comprehensive audit trail
- **Bulk operations**: Mass user management actions
- **User search & filtering**: Advanced user discovery
- **Account status management**: Enable/disable accounts

### **7.7 Social Provider Extensions**
- **Additional providers**: Twitter/X, Facebook, LinkedIn, Discord
- **Provider-specific data**: Import profile information
- **Account linking**: Connect multiple social accounts
- **Provider switching**: Migrate between providers
- **Custom OAuth scopes**: Request specific permissions
- **Provider fallback**: Handle provider outages

### **7.8 Email Verification & Notifications**
- **Email verification**: Required email confirmation
- **Email templates**: Custom branded emails
- **Notification preferences**: User-configurable alerts
- **Welcome emails**: Onboarding email sequences
- **Security notifications**: Login alerts, password changes
- **Email delivery tracking**: Monitor email delivery status

### **7.9 API Security & Tokens**
- **JWT token management**: Refresh token rotation
- **API key authentication**: Service-to-service auth
- **Scope-based access**: Fine-grained API permissions
- **Token introspection**: Validate and inspect tokens
- **Rate limiting per API key**: Resource usage control
- **API audit logging**: Track API usage patterns

### **7.10 Compliance & Privacy Features**
- **GDPR compliance**: Data export/deletion tools
- **Privacy controls**: User data management
- **Consent management**: Track user consents
- **Data retention policies**: Automatic data cleanup
- **Privacy dashboard**: User privacy controls
- **Anonymization tools**: Remove personal data

---

## 📅 **UPDATED Timeline - Better Auth First Approach**

### **Week 1-2: Foundation (COMPLETED)**
- ✅ Database migration (Task 1.1) - COMPLETED
- ✅ AI integration setup (Task 2.1) - COMPLETED
- ✅ Basic email/password auth - COMPLETED
- ✅ GitHub & Google social auth - COMPLETED

### **Week 3-4: Critical Auth Features**
- ❗ **Apple Social Provider** - OBAVEZNO
- ❗ **Email Verification & Password Reset** - OBAVEZNO
- ❗ **Extended User Schema** - Foundation za sve ostalo
- 🛠️ **Enhanced Content API** (Task 1.2) - COMPLETED but needs integration with new auth

### **Week 5-6: Security & Multi-Tenancy Foundation**
- ❗ **Email OTP Authentication** - OBAVEZNO
- ❗ **Captcha Protection** - OBAVEZNO
- ❗ **Multi-Session Support** - OBAVEZNO
- ❗ **Organization/Multi-Tenancy Plugin** - OBAVEZNO (Start)
- 🛠️ Rate limiting & brute force protection

### **Week 7-8: Admin & API Management**
- ❗ **Organization/Multi-Tenancy Plugin** - OBAVEZNO (Complete)
- ❗ **Admin Plugin** - OBAVEZNO
- ❗ **API Key Management** - OBAVEZNO
- 🛠️ Content types system (Task 1.3) - Integrate with organizations

### **Week 9-10: Payment Integration**
- ❗ **Payment Integration (Stripe)** - OBAVEZNO
- 🛠️ Subscription management UI
- 🛠️ Usage limits based on plans
- 🛠️ Billing dashboard

### **Month 2: Advanced Features & Polish**
- 🛠️ **Custom Hooks System** - Preporučeno
- 🛠️ Two-Factor Authentication
- 🛠️ Media management (Task 1.4)
- 🛠️ Enhanced widget system (Task 3.1)
- 🛠️ Complete AI features (Task 2.3)

### **Month 3: Enterprise & Compliance**
- 🛠️ **SSO Support** - Za razmotriti
- 🛠️ **JWT Tokens** - Za razmotriti
- 🛠️ **Have I Been Pwned Integration** - Za razmotriti
- 🛠️ GDPR compliance tools
- 🛠️ Advanced integrations (Tasks 3.2-3.4)

### **Month 4: Production Ready**
- 🛠️ Security hardening (Phase 5)
- 🛠️ Performance optimization
- 🛠️ Documentation & deployment
- 🛠️ Load testing & monitoring

### **🚨 IMMEDIATE ACTION REQUIRED:**

**This Week (Week 3):**
1. **Apple Social Provider** - Setup Apple Developer account, configure OAuth
2. **Email Verification** - Enable email verification in Better Auth config
3. **Extended User Schema** - Add plan, preferences, lastAccessedProject fields

**Next Week (Week 4):**
1. **Email OTP** - Implement passwordless login option
2. **Captcha Protection** - Setup reCAPTCHA integration
3. **Multi-Session Support** - Allow multiple concurrent sessions

**Critical Path Dependencies:**
- **Organization plugin** je prerequisite za payment integration
- **API Key management** je prerequisite za external integrations
- **Admin plugin** je prerequisite za user management dashboard
- **Payment integration** je prerequisite za production launch

### **📊 Success Metrics - Updated:**

**Week 4 Goals:**
- Apple login functional
- Email verification mandatory
- User schema extended with SaaS fields

**Week 6 Goals:**
- Multi-tenancy working
- Captcha protecting all auth flows
- Email OTP as passwordless option

**Week 10 Goals:**
- Payment integration complete
- Subscription plans functional
- Admin interface operational

**Month 2 Goals:**
- Custom business logic via hooks
- Advanced security features active
- Media management integrated

**🔥 PRIORITY SHIFT**: Better Auth advanced features su pomerene na vrh prioriteta jer su foundation za SaaS model. Bez njih, ne možemo imati pravi multi-tenant CMS sa subscription modelom.

---

## 💡 **Tehničke Preporuke**

### **Technology Choices:**
- **Database**: SQLite za development, PostgreSQL za production
- **AI**: OpenAI GPT-4 (može se proširiti na Claude, Gemini)
- **File Storage**: Cloudinary za images, AWS S3 za files
- **Monitoring**: Sentry za errors, Vercel Analytics za performance
- **Testing**: Jest + React Testing Library + Playwright

### **Architecture Decisions:**
- **Monolith first**: Trenutni Next.js setup je dovoljan
- **Database-first**: Proper relational schema
- **API-first**: REST API sa GraphQL extension
- **Component-driven**: Existing Radix UI + custom components

---

## 🤔 **Pitanja za Razmotriti**

1. **Koji AI provider** želite da koristimo? (Zelim da koristim DeepSeek-3.1)
2. **Budget za AI API** - koliko calls monthly? - ne znam
3. **Deployment preference** - Hetzner, netlify
4. **Target market** - content creators, agencies
5. **Monetization model** - subscription, pay-per-use, one-time - nisam siugran.

---

## 🔍 **ANALIZA TRENUTNOG PLANA vs PREPORUČENE BETTER AUTH FUNKCIONALNOSTI**

### **✅ TRENUTNO IMPLEMENTIRANO:**
- ✅ Email & Password Authentication - COMPLETED
- ✅ GitHub Social Provider - COMPLETED
- ✅ Google Social Provider - COMPLETED
- ✅ Basic Session Management - COMPLETED
- ✅ Role-based Access Control (admin/editor) - COMPLETED
- ✅ SQLite Database Integration - COMPLETED

### **❌ NEDOSTAJE - OBAVEZNE FUNKCIONALNOSTI:**

#### **🍎 1. Apple Social Provider (OBAVEZNO)**
```typescript
// lib/auth.ts - Add Apple provider
socialProviders: {
  github: { /* existing */ },
  google: { /* existing */ },
  apple: {
    clientId: process.env.APPLE_CLIENT_ID as string,
    clientSecret: process.env.APPLE_CLIENT_SECRET as string,
    // Apple requires additional configuration
    teamId: process.env.APPLE_TEAM_ID as string,
    keyId: process.env.APPLE_KEY_ID as string,
    privateKey: process.env.APPLE_PRIVATE_KEY as string
  }
}
```

#### **📧 2. Email Verification & Password Reset (OBAVEZNO)**
```typescript
// lib/auth.ts - Enable email verification
emailAndPassword: {
  enabled: true,
  autoSignIn: false, // Change to require verification first
  requireEmailVerification: true, // Enable email verification
  sendResetPassword: async ({ user, url }) => {
    // Custom password reset email logic
    await sendEmail({
      to: user.email,
      subject: "Reset Your Password",
      html: `<a href="${url}">Reset Password</a>`
    })
  }
}
```

#### **🔢 3. Email OTP (One-Time Password) (OBAVEZNO)**
```typescript
// lib/auth.ts - Add Email OTP plugin
import { emailOTP } from "better-auth/plugins/email-otp"

export const auth = betterAuth({
  // ... existing config
  plugins: [
    emailOTP({
      async sendOTP({ email, otp }) {
        await sendEmail({
          to: email,
          subject: "Your Login Code",
          html: `Your verification code is: <strong>${otp}</strong>`
        })
      },
      expiresIn: 60 * 5, // 5 minutes
      maxAttempts: 3
    })
  ]
})
```

#### **🤖 4. Captcha Protection (OBAVEZNO)**
```typescript
// lib/auth.ts - Add Captcha plugin
import { captcha } from "better-auth/plugins/captcha"

export const auth = betterAuth({
  // ... existing config
  plugins: [
    captcha({
      provider: "recaptcha", // or "turnstile", "hcaptcha"
      siteKey: process.env.RECAPTCHA_SITE_KEY as string,
      secretKey: process.env.RECAPTCHA_SECRET_KEY as string,
      triggerOn: ["signUp", "signIn", "resetPassword"]
    })
  ]
})
```

#### **🏢 5. Organization/Multi-Tenancy Plugin (OBAVEZNO)**
```typescript
// lib/auth.ts - Add Organization plugin
import { organization } from "better-auth/plugins/organization"

export const auth = betterAuth({
  // ... existing config
  plugins: [
    organization({
      allowUserToCreateOrganization: true,
      organizationLimit: 5, // Limit organizations per user
      roleSchema: {
        owner: ["create", "read", "update", "delete", "manage"],
        admin: ["create", "read", "update", "delete"],
        editor: ["create", "read", "update"],
        viewer: ["read"]
      }
    })
  ]
})
```

#### **👨‍💼 6. Admin Plugin (OBAVEZNO)**
```typescript
// lib/auth.ts - Add Admin plugin
import { admin } from "better-auth/plugins/admin"

export const auth = betterAuth({
  // ... existing config
  plugins: [
    admin({
      impersonationSessionDuration: 60 * 60, // 1 hour
      disableSignUp: false, // Allow admin to create users
      adminEmails: ["admin@cms.com"] // Auto-admin emails
    })
  ]
})
```

#### **🔑 7. API Key Management (OBAVEZNO)**
```typescript
// lib/auth.ts - Add API Key plugin
import { apiKey } from "better-auth/plugins/api-key"

export const auth = betterAuth({
  // ... existing config
  plugins: [
    apiKey({
      prefix: "cms_",
      expiresIn: 60 * 60 * 24 * 365, // 1 year
      allowMultiple: true, // Multiple keys per user
      rateLimit: {
        window: 60 * 60, // 1 hour
        max: 1000 // 1000 requests per hour
      }
    })
  ]
})
```

#### **💳 8. Payment Integration (OBAVEZNO)**
```typescript
// lib/auth.ts - Add Stripe billing plugin
import { stripeBilling } from "better-auth/plugins/stripe-billing"

export const auth = betterAuth({
  // ... existing config
  plugins: [
    stripeBilling({
      stripeSecretKey: process.env.STRIPE_SECRET_KEY as string,
      stripePublishableKey: process.env.STRIPE_PUBLISHABLE_KEY as string,
      webhookSecret: process.env.STRIPE_WEBHOOK_SECRET as string,
      plans: {
        free: {
          name: "Free Plan",
          price: 0,
          features: ["5 content items", "Basic support"]
        },
        pro: {
          name: "Pro Plan",
          price: 29,
          stripePriceId: "price_xxx",
          features: ["Unlimited content", "Priority support", "API access"]
        }
      }
    })
  ]
})
```

#### **🔗 9. Multi-Session Support (OBAVEZNO)**
```typescript
// lib/auth.ts - Add Multi-Session plugin
import { multiSession } from "better-auth/plugins/multi-session"

export const auth = betterAuth({
  // ... existing config
  plugins: [
    multiSession({
      maximumSessions: 5, // Max 5 concurrent sessions
      sessionStorage: "database" // Store in database
    })
  ]
})
```

### **🔄 PREPORUČENE FUNKCIONALNOSTI - VISOK PRIORITET:**

#### **🪝 Custom Hooks System**
```typescript
// lib/auth-hooks.ts
export const authHooks = {
  before: {
    signUp: async (user) => {
      // Check if user limit reached for organization
      console.log(`User ${user.email} attempting to sign up`)
    },
    createContent: async (user, content) => {
      // Enforce content creation limits based on plan
      const plan = await getUserPlan(user.id)
      if (plan === 'free' && await getContentCount(user.id) >= 5) {
        throw new Error('Content limit reached. Upgrade to Pro.')
      }
    }
  },
  after: {
    signUp: async (user) => {
      // Send welcome email, create default organization
      await createDefaultOrganization(user.id)
      await sendWelcomeEmail(user.email)
    }
  }
}
```

#### **📊 Extended User & Session Schema**
```typescript
// lib/auth.ts - Extend user schema
user: {
  additionalFields: {
    role: {
      type: "string",
      defaultValue: "editor",
      required: false
    },
    plan: {
      type: "string",
      defaultValue: "free",
      required: false
    },
    lastAccessedProject: {
      type: "string",
      required: false
    },
    contentContributorRole: {
      type: "string",
      defaultValue: "contributor",
      required: false
    },
    preferences: {
      type: "json",
      required: false
    }
  }
}
```

### **🤔 ZA RAZMOTRITI - SREDNJI PRIORITET:**

#### **🔐 Two-Factor Authentication**
- **Razlog za implementaciju**: Dodatna sigurnost za admin naloge
- **Implementacija**: TOTP + backup kodovi + trusted devices

#### **🕵️ Have I Been Pwned Integration**
- **Razlog za implementaciju**: Sprečavanje korišćenja kompromitovanih password-a
- **Implementacija**: Check protiv breach database

#### **🔗 Single Sign-On (SSO)**
- **Razlog za implementaciju**: Enterprise klijenti očekuju SSO
- **Implementacija**: OpenID Connect, SAML 2.0 support

#### **🎫 JWT Tokens**
- **Razlog za implementaciju**: Integracija sa external servisima
- **Implementacija**: JWT endpoint + JWKS for verification

### **📝 NEDOSTAJU U NAŠEM PLANU - KRITIČNE DODATKE:**

1. **Apple Social Provider** - Eksplicitno traženo
2. **Email Verification System** - Obavezno za produkciju
3. **Email OTP Authentication** - Passwordless opcija
4. **Organization/Multi-tenancy** - Temelj za SaaS model
5. **Payment Integration** - Osnova za monetizaciju
6. **API Key Management** - Potrebno za programmatic access
7. **Admin Management Interface** - User management za admins
8. **Captcha Protection** - Zaštita od bot napada

### **🚨 ACTION ITEMS - Šta treba dodati u plan:**

1. **Reorganizovati prioritete** - Pomeriti obavezne Better Auth funkcionalnosti u FAZU 1
2. **Dodati Apple provider** - Kao treći social provider
3. **Implementirati email verification** - Pre bilo koje druge funkcionalnosti
4. **Dodati Organization plugin** - Foundation za multi-tenancy
5. **Integrisati payment system** - Stripe plugin za subscriptions
6. **Kreirati admin interface** - Za user management
7. **Dodati API key management** - Za programmatic access
8. **Implementirati Email OTP** - Kao passwordless opcija

**Zaključak**: Naš trenutni plan pokriva osnovne funkcionalnosti, ali nedostaju ključne enterprise/SaaS funkcionalnosti koje su označene kao obavezne. Trebamo reorganizovati prioritete i dodati missing critical features.

### **🎯 UPDATED Priority Matrix za Better Auth Features:**

| Feature | Prioritet | Kompleksnost | Impact | Timeline | Status |
|---------|-----------|--------------|--------|----------|--------|
| **OBAVEZNE FUNKCIONALNOSTI** |
| Apple Social Provider | 🔥 KRITIČAN | 🟡 Srednji | 🟢 Visok | Week 4 | ❌ Missing |
| Email Verification & Reset | 🔥 KRITIČAN | 🟠 Nizak | 🟢 Visok | Week 4 | ❌ Missing |
| Email OTP Authentication | 🔥 KRITIČAN | 🟡 Srednji | 🟢 Visok | Week 5 | ❌ Missing |
| Captcha Protection | 🔥 KRITIČAN | 🟠 Nizak | 🟢 Visok | Week 5 | ❌ Missing |
| Organization/Multi-Tenancy | 🔥 KRITIČAN | 🟢 Visok | 🟢 Visok | Week 6-7 | ❌ Missing |
| Admin Plugin | 🔥 KRITIČAN | 🟡 Srednji | 🟢 Visok | Week 6 | ❌ Missing |
| API Key Management | 🔥 KRITIČAN | 🟡 Srednji | 🟢 Visok | Week 7 | ❌ Missing |
| Payment Integration (Stripe) | 🔥 KRITIČAN | 🟢 Visok | 🟢 Visok | Week 8-9 | ❌ Missing |
| Multi-Session Support | 🔥 KRITIČAN | 🟠 Nizak | 🟡 Srednji | Week 5 | ❌ Missing |
| **TRENUTNO IMPLEMENTIRANE** |
| Rate Limiting & Brute Force | 🟡 SREDNJI | 🟠 Nizak | 🟢 Visok | Week 5 | ✅ Planned |
| Two-Factor Authentication | 🟡 SREDNJI | 🟡 Srednji | 🟡 Srednji | Week 8 | ✅ Planned |
| Password Policies | 🟠 NIZAK | 🟠 Nizak | 🟡 Srednji | Week 6 | ✅ Planned |
| **PREPORUČENE FUNKCIONALNOSTI** |
| Custom Hooks System | 🟡 SREDNJI | 🟡 Srednji | 🟢 Visok | Month 2 | ❌ Missing |
| Extended User Schema | 🟡 SREDNJI | 🟠 Nizak | 🟢 Visok | Week 6 | ❌ Missing |
| Have I Been Pwned | 🟠 NIZAK | 🟠 Nizak | 🟡 Srednji | Month 2 | ❌ Missing |
| SSO Support | 🟠 NIZAK | 🟢 Visok | 🟢 Visok | Month 3 | ❌ Missing |
| JWT Tokens | 🟠 NIZAK | 🟡 Srednji | 🟡 Srednji | Month 2 | ❌ Missing |

### **🛠️ Implementacijski Koraci po Prioritetu:**

#### **🔥 FAZA 1: Kritične Sigurnosne Funkcije (Week 5-6)**

**1. Rate Limiting & Brute Force Protection**
```typescript
// lib/auth-middleware.ts
import { betterAuth } from "better-auth"
import { rateLimit } from "better-auth/plugins/rate-limit"

export const auth = betterAuth({
  // ... existing config
  plugins: [
    rateLimit({
      window: 60, // 1 minute
      max: 5, // 5 attempts per minute
      storage: "database", // Store in SQLite
      message: "Too many login attempts. Please try again later.",
      skipOnSuccess: true
    })
  ]
})
```

**2. Two-Factor Authentication Setup**
```typescript
// lib/auth.ts - Update configuration
import { twoFactor } from "better-auth/plugins/two-factor"

export const auth = betterAuth({
  // ... existing config
  plugins: [
    twoFactor({
      issuer: "Universal CMS",
      totpOptions: {
        period: 30,
        digits: 6,
        algorithm: "SHA1"
      }
    })
  ]
})
```

**3. Password Policies Implementation**
```typescript
// lib/password-policy.ts
export const passwordPolicy = {
  minLength: 8,
  requireUppercase: true,
  requireLowercase: true,
  requireNumbers: true,
  requireSpecialChars: true,
  preventReuse: 5, // Last 5 passwords
  maxAge: 90 // days
}
```

#### **🟡 FAZA 2: Korisnost i Experience (Week 7-8)**

**4. Enhanced Session Management**
```typescript
// lib/session-manager.ts
export const sessionConfig = {
  maxConcurrentSessions: 3,
  deviceFingerprinting: true,
  suspiciousActivityDetection: true,
  forceLogoutOnSuspicious: true,
  sessionActivityLogging: true
}
```

**5. Magic Link Authentication**
```typescript
// lib/auth.ts - Add magic link support
import { magicLink } from "better-auth/plugins/magic-link"

export const auth = betterAuth({
  // ... existing config
  plugins: [
    magicLink({
      expiresIn: 60 * 15, // 15 minutes
      sendMagicLink: async ({ email, url }) => {
        // Custom email sending logic
        await sendEmail({
          to: email,
          subject: "Your Magic Login Link",
          html: `<a href="${url}">Click here to login</a>`
        })
      }
    })
  ]
})
```

#### **🟢 FAZA 3: Administracija i Management (Month 2)**

**6. Admin Panel Development**
- **User management interface** - CRUD operacije
- **Role assignment** - Dynamic role management
- **Activity monitoring** - Real-time user activity
- **Bulk operations** - Mass user actions

#### **🍎 7. Apple Social Provider Only (OBAVEZNO)**
```typescript
// lib/auth.ts - Add only Apple provider
socialProviders: {
  github: { /* existing */ },
  google: { /* existing */ },
  apple: {
    clientId: process.env.APPLE_CLIENT_ID as string,
    clientSecret: process.env.APPLE_CLIENT_SECRET as string,
    // Apple requires additional configuration
    teamId: process.env.APPLE_TEAM_ID as string,
    keyId: process.env.APPLE_KEY_ID as string,
    privateKey: process.env.APPLE_PRIVATE_KEY as string
  }
  // NO Twitter, Discord, LinkedIn - not needed
}
```

#### **🟢 FAZA 4: API Security & Compliance (Month 3)**

**8. JWT Token Management**
```typescript
// lib/jwt-config.ts
export const jwtConfig = {
  accessTokenExpiration: '15m',
  refreshTokenExpiration: '7d',
  tokenRotation: true,
  secureOnly: true,
  httpOnly: true,
  sameSite: 'strict'
}
```

**9. GDPR Compliance Tools**
```typescript
// lib/gdpr-tools.ts
export class GDPRCompliance {
  async exportUserData(userId: string) {
    // Export all user data in JSON format
  }
  
  async deleteUserData(userId: string) {
    // Complete data deletion with audit trail
  }
  
  async anonymizeUser(userId: string) {
    // Replace personal data with anonymous identifiers
  }
}
```

### **📝 Required Environment Variables:**

```env
# Existing
BETTER_AUTH_SECRET=your-secret-key
BETTER_AUTH_URL=http://localhost:3000
GITHUB_CLIENT_ID=your-github-client-id
GITHUB_CLIENT_SECRET=your-github-client-secret
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret

# Apple Provider (OBAVEZNO)
APPLE_CLIENT_ID=your-apple-client-id
APPLE_CLIENT_SECRET=your-apple-client-secret
APPLE_TEAM_ID=your-apple-team-id
APPLE_KEY_ID=your-apple-key-id
APPLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----..."

# Email service (for magic links)
SMTP_HOST=your-smtp-host
SMTP_PORT=587
SMTP_USER=your-smtp-user
SMTP_PASS=your-smtp-password

# SMS service (for 2FA)
TWILIO_ACCOUNT_SID=your-twilio-sid
TWILIO_AUTH_TOKEN=your-twilio-token
TWILIO_PHONE_NUMBER=your-twilio-phone

# Security
RATE_LIMIT_WINDOW=60
RATE_LIMIT_MAX=5
MAX_CONCURRENT_SESSIONS=3
PASSWORD_MIN_LENGTH=8
PASSWORD_MAX_AGE_DAYS=90
```

### **📊 Success Metrics za Better Auth Integration:**

1. **Security Metrics**:
   - ↓ Reduced brute force attempts (>95%)
   - ↑ 2FA adoption rate (>60%)
   - ↓ Account compromise incidents (0)

2. **User Experience Metrics**:
   - ↑ Login success rate (>98%)
   - ↓ Password reset requests (<5% monthly)
   - ↑ User satisfaction with auth flow

3. **Technical Metrics**:
   - ↓ Auth-related support tickets (<2% total)
   - ↑ Session security score
   - ↓ Authentication latency (<200ms)

### **🚀 Quick Wins - First Week Implementation:**

1. **Day 1-2**: Rate limiting setup
2. **Day 3-4**: Basic password policies
3. **Day 5-7**: 2FA foundation (TOTP support)

---

## 📝 **EXECUTIVE SUMMARY - PLAN REVISION**

### **🔴 KRITIČNI PROBLEMI SA TRENUTNIM PLANOM:**

1. **Missing SaaS Foundation**: Naš plan ne pokriva ključne SaaS funkcionalnosti
2. **No Multi-Tenancy**: Bez organization plugin-a, ne možemo imati pravi multi-tenant sistem
3. **No Payment Integration**: Bez payment sistema, ne možemo monetizovati produkt
4. **Incomplete Authentication**: Nedostaju obavezne auth funkcionalnosti kao što su email verification
5. **No API Management**: Bez API key management-a, ne možemo pružiti programmatic access

### **🔄 MAJOR PLAN CHANGES REQUIRED:**

#### **Before (Old Priorities):**
1. Content Types System
2. Media Management  
3. Widget Enhancements
4. AI Features
5. Better Auth (basic)

#### **After (New Priorities):**
1. **Better Auth - Critical SaaS Features** 🔥
2. **Organization/Multi-Tenancy** 🔥
3. **Payment Integration** 🔥
4. **API Key Management** 🔥
5. Content Types + Media (integrated with orgs)

### **💰 BUSINESS IMPACT:**

**Without These Changes:**
- ❌ Cannot launch as true SaaS product
- ❌ No revenue model (no payments)
- ❌ No multi-tenancy (single-tenant only)
- ❌ No programmatic access (no API keys)
- ❌ Security vulnerabilities (no email verification)

**With These Changes:**
- ✅ Full SaaS capability
- ✅ Subscription revenue model
- ✅ Multi-tenant architecture
- ✅ Enterprise-ready features
- ✅ Production-grade security

### **🛠️ IMPLEMENTATION STRATEGY:**

#### **Phase 1: Foundation (Week 3-4)**
```typescript
// Priority order:
1. Apple Social Provider (1 day)
2. Email Verification System (2 days)
3. Extended User Schema (1 day)
4. Email OTP Setup (2 days)
```

#### **Phase 2: Multi-Tenancy (Week 5-7)**
```typescript
// Critical for SaaS:
1. Organization Plugin Setup (3 days)
2. Role-based Permissions (2 days)
3. Multi-tenant Content Isolation (3 days)
4. Admin Interface (2 days)
```

#### **Phase 3: Monetization (Week 8-10)**
```typescript
// Revenue generation:
1. Stripe Integration (3 days)
2. Subscription Plans (2 days)
3. Usage Limits Enforcement (3 days)
4. Billing Dashboard (2 days)
```

### **📊 ROI ANALYSIS:**

| Feature | Development Time | Business Value | ROI Score |
|---------|------------------|----------------|----------|
| Organization Plugin | 5 days | Multi-tenancy | 🟢 9/10 |
| Payment Integration | 5 days | Revenue generation | 🟢 10/10 |
| Apple Social Login | 1 day | User acquisition | 🟡 8/10 |
| Email Verification | 2 days | Security & trust | 🟢 9/10 |
| API Key Management | 3 days | Enterprise appeal | 🟡 8/10 |
| Admin Interface | 2 days | Operational efficiency | 🟡 7/10 |

### **🚀 NEXT STEPS:**

**Immediate (This Week):**
1. 🔴 Setup Apple Developer account
2. 🔴 Configure email verification in Better Auth
3. 🔴 Extend user schema for SaaS fields
4. 🔴 Setup reCAPTCHA account

**Week 4:**
1. 🟡 Implement Email OTP
2. 🟡 Add Captcha protection
3. 🟡 Setup multi-session support
4. 🟡 Begin organization plugin integration

**Week 5:**
1. 🟠 Complete organization plugin
2. 🟠 Implement admin interface
3. 🟠 Add API key management
4. 🟠 Setup Stripe account

### **📝 ENVIRONMENT VARIABLES TO ADD:**

```env
# Apple Provider
APPLE_CLIENT_ID=your-apple-client-id
APPLE_CLIENT_SECRET=your-apple-client-secret
APPLE_TEAM_ID=your-apple-team-id
APPLE_KEY_ID=your-apple-key-id
APPLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----..."

# Email Services
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# Captcha
RECAPTCHA_SITE_KEY=your-recaptcha-site-key
RECAPTCHA_SECRET_KEY=your-recaptcha-secret-key

# Stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# SMS (Optional)
TWILIO_ACCOUNT_SID=your-twilio-sid
TWILIO_AUTH_TOKEN=your-twilio-token
TWILIO_PHONE_NUMBER=+1234567890
```

### **🚨 RISK ASSESSMENT:**

**High Risk (Must Address):**
- 🔴 Delaying payment integration = No revenue model
- 🔴 Skipping multi-tenancy = Not a real SaaS product
- 🔴 Missing email verification = Security vulnerability

**Medium Risk:**
- 🟡 Apple login missing = Reduced user acquisition
- 🟡 No API keys = Limited enterprise appeal

**Low Risk:**
- 🟢 Advanced AI features delay = Feature can wait
- 🟢 Media management delay = Can use external services

**CONCLUSION**: Naš trenutni plan je bio fokusiran na content management features, ali je zanemarivao SaaS infrastructure. Ova revizija stavlja Better Auth advanced features na vrh prioriteta jer su oni foundation za sve ostalo. Bez njih, imamo samo osnovni CMS, a ne SaaS produkt.