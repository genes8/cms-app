-- Content Management Database Schema Migration
-- This extends the existing Better Auth schema with content management tables

-- Content Items Table
CREATE TABLE IF NOT EXISTS "content" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "slug" TEXT NOT NULL UNIQUE,
    "type" TEXT NOT NULL DEFAULT 'text' CHECK (type IN ('text', 'html', 'markdown')),
    "status" TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
    "excerpt" TEXT,
    "featured_image" TEXT,
    "seo_title" TEXT,
    "seo_description" TEXT,
    "author_id" TEXT NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "published_at" DATETIME,
    "scheduled_at" DATETIME
);

-- Content Tags Table
CREATE TABLE IF NOT EXISTS "content_tags" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL UNIQUE,
    "slug" TEXT NOT NULL UNIQUE,
    "description" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Content-Tags Junction Table (many-to-many)
CREATE TABLE IF NOT EXISTS "content_tag_relations" (
    "content_id" TEXT NOT NULL REFERENCES "content" ("id") ON DELETE CASCADE,
    "tag_id" TEXT NOT NULL REFERENCES "content_tags" ("id") ON DELETE CASCADE,
    PRIMARY KEY ("content_id", "tag_id")
);

-- Content Types Table (for future dynamic content types)
CREATE TABLE IF NOT EXISTS "content_types" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL UNIQUE,
    "description" TEXT,
    "icon" TEXT,
    "template" TEXT, -- JSON template for fields
    "is_active" INTEGER NOT NULL DEFAULT 1,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Widget Analytics Table (for tracking widget usage)
CREATE TABLE IF NOT EXISTS "widget_analytics" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "content_id" TEXT NOT NULL REFERENCES "content" ("id") ON DELETE CASCADE,
    "domain" TEXT,
    "page_url" TEXT,
    "user_agent" TEXT,
    "ip_address" TEXT,
    "viewed_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "session_id" TEXT
);

-- Performance Indexes
CREATE INDEX IF NOT EXISTS "idx_content_status" ON "content" ("status");
CREATE INDEX IF NOT EXISTS "idx_content_type" ON "content" ("type");
CREATE INDEX IF NOT EXISTS "idx_content_author" ON "content" ("author_id");
CREATE INDEX IF NOT EXISTS "idx_content_published" ON "content" ("published_at");
CREATE INDEX IF NOT EXISTS "idx_content_slug" ON "content" ("slug");
CREATE INDEX IF NOT EXISTS "idx_content_updated" ON "content" ("updated_at");
CREATE INDEX IF NOT EXISTS "idx_widget_analytics_content" ON "widget_analytics" ("content_id");
CREATE INDEX IF NOT EXISTS "idx_widget_analytics_viewed" ON "widget_analytics" ("viewed_at");

-- Insert default content types
INSERT OR IGNORE INTO "content_types" (
    "id", "name", "slug", "description", "icon", "template", "is_active"
) VALUES 
(
    'ct_text_001', 
    'Text Content', 
    'text-content', 
    'Simple text content for basic pages and articles',
    'FileText',
    '{"fields": [{"name": "title", "type": "text", "required": true}, {"name": "content", "type": "textarea", "required": true}]}',
    1
),
(
    'ct_html_002', 
    'HTML Content', 
    'html-content', 
    'Rich HTML content with formatting and styling',
    'Code',
    '{"fields": [{"name": "title", "type": "text", "required": true}, {"name": "content", "type": "html", "required": true}]}',
    1
),
(
    'ct_markdown_003', 
    'Markdown Content', 
    'markdown-content', 
    'Markdown formatted content for technical documentation',
    'FileCode',
    '{"fields": [{"name": "title", "type": "text", "required": true}, {"name": "content", "type": "markdown", "required": true}]}',
    1
);