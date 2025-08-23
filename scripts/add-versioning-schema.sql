-- Content Versioning Migration
-- This adds content versioning capabilities to track changes over time

-- Content Versions Table (for tracking version history)
CREATE TABLE IF NOT EXISTS "content_versions" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "content_id" TEXT NOT NULL REFERENCES "content" ("id") ON DELETE CASCADE,
    "version_number" INTEGER NOT NULL DEFAULT 1,
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'text' CHECK (type IN ('text', 'html', 'markdown')),
    "status" TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
    "excerpt" TEXT,
    "featured_image" TEXT,
    "seo_title" TEXT,
    "seo_description" TEXT,
    "author_id" TEXT NOT NULL REFERENCES "user" ("id") ON DELETE CASCADE,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "change_summary" TEXT, -- Brief description of what changed
    "is_current" INTEGER NOT NULL DEFAULT 0, -- 1 if this is the current version
    UNIQUE ("content_id", "version_number")
);

-- Content Version Tags Junction Table
CREATE TABLE IF NOT EXISTS "content_version_tag_relations" (
    "version_id" TEXT NOT NULL REFERENCES "content_versions" ("id") ON DELETE CASCADE,
    "tag_id" TEXT NOT NULL REFERENCES "content_tags" ("id") ON DELETE CASCADE,
    PRIMARY KEY ("version_id", "tag_id")
);

-- Add version tracking to content table
ALTER TABLE "content" ADD COLUMN "current_version" INTEGER DEFAULT 1;

-- Performance Indexes for Versioning
CREATE INDEX IF NOT EXISTS "idx_content_versions_content" ON "content_versions" ("content_id");
CREATE INDEX IF NOT EXISTS "idx_content_versions_current" ON "content_versions" ("is_current");
CREATE INDEX IF NOT EXISTS "idx_content_versions_created" ON "content_versions" ("created_at");
CREATE INDEX IF NOT EXISTS "idx_content_current_version" ON "content" ("current_version");