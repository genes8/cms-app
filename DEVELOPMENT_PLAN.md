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

### ⚠️ **Delimično Implementirano:**
- **Content types** - Definisano u interfejsu, ali bez UI implementacije
- **Settings stranica** - Planirana u sidebar-u, ali prazna

### ❌ **Nedostaje/Nezapočeto:**
- **AI funkcionalnosti** - Nisu implementirane (glavni selling point)
- **Advanced widget options** - Styling, customization, security
- **Security measures** - Rate limiting, input validation, CSRF protection
- **Analytics/Performance tracking** - Nema praćenja upotrebe
- **Media management** - Upload fajlova, slike, optimizacija
- **User roles & permissions** - Samo osnovno admin/editor

---

## 🎯 **Plan Razvoja u Fazama**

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

### **🤖 FAZA 2: AI Content Generation (MVP Feature)**
**Prioritet: VISOK** - Ovo je glavni competitive advantage

#### 2.1 AI Integration Setup
- **OpenAI API**: Deepseek 3.1 za content generation
- **Environment**: DEEPSEEK_API_KEY konfiguracija
- **Rate limiting**: Kontrola AI API poziva
- **Cost tracking**: Praćenje troškova API poziva

#### 2.2 Copywriter Assistant
- **Generate content**: AI piše sadržaj na osnovu prompt-a
- **Improve content**: AI predlaže poboljšanja postojećeg sadržaja
- **SEO optimization**: AI generiše SEO title/description
- **Tone adjustment**: Formal, casual, professional, marketing
- **UI**: AI assistant panel u content editoru

#### 2.3 Content Templates
- **AI templates**: Blog post, product description, landing page
- **Smart suggestions**: AI predlaže sledeći sadržaj
- **Content calendar**: AI planira objave
- **A/B testing**: AI generiše varijante za testiranje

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
2. **Basic Security** - Rate limiting, input validation
3. **Error Handling** - Proper error responses i logging
4. **AI Integration** - Osnovni copywriter functionality

### **Can Wait:**
- Advanced analytics
- Complex integrations
- Performance optimizations
- Advanced UI features

---

## 📅 **Predlog Timeline-a**

### **Week 1-2: Foundation**
- ✅ Database migration (Task 1.1) - COMPLETED
- Basic security measures
- AI integration setup (Task 2.1)

### **Week 3-4: MVP Features**
- ✅ Enhanced Content API (Task 1.2) - COMPLETED
- Basic AI copywriter (Task 2.2)
- Content types system (Task 1.3)

### **Week 5-6: Polish & Testing**
- Media management (Task 1.4)
- Enhanced widget system (Task 3.1)
- Testing & bug fixes

### **Month 2: Advanced Features**
- Complete AI features (Task 2.3)
- Advanced integrations (Tasks 3.2-3.4)
- Analytics implementation

### **Month 3: Production Ready**
- Security hardening (Phase 5)
- Performance optimization
- Documentation & deployment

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

**Sledeći korak**: Odaberite koju fazu/task želite da prioritizujemo i počnemo implementaciju! 🚀