import Database from 'better-sqlite3'
import path from 'path'
import fs from 'fs'
import { randomBytes } from 'crypto'

// Types - keeping same interface as existing ContentStore
export interface ContentItem {
  id: string
  title: string
  content: string
  slug: string
  type: 'text' | 'html' | 'markdown'
  status: 'draft' | 'published' | 'archived'
  excerpt?: string
  featured_image?: string
  seo_title?: string
  seo_description?: string
  author_id: string
  created_at: string
  updated_at: string
  published_at?: string
  scheduled_at?: string
  tags?: string[] // populated via join
}

export interface ContentTag {
  id: string
  name: string
  slug: string
  description?: string
  created_at: string
}

export interface ContentVersion {
  id: string
  content_id: string
  version_number: number
  title: string
  content: string
  slug: string
  type: 'text' | 'html' | 'markdown'
  status: 'draft' | 'published' | 'archived'
  excerpt?: string
  featured_image?: string
  seo_title?: string
  seo_description?: string
  author_id: string
  created_at: string
  change_summary?: string
  is_current: boolean
  tags?: string[]
}

export interface ContentType {
  id: string
  name: string
  slug: string
  description?: string
  icon?: string
  template?: any // JSON template
  is_active: boolean
  created_at: string
  updated_at: string
}

// Database connection singleton
let dbInstance: Database.Database | null = null
let isInitialized = false

function getDatabase(): Database.Database {
  if (!dbInstance) {
    const dbPath = path.join(process.cwd(), 'cms.db')
    dbInstance = new Database(dbPath)
    
    // Enable foreign keys and WAL mode for better performance
    dbInstance.pragma('foreign_keys = ON')
    dbInstance.pragma('journal_mode = WAL')
    
    // Auto-initialize on first access
    if (!isInitialized) {
      try {
        initializeDatabase()
        isInitialized = true
      } catch (error) {
        console.error('Auto-initialization failed:', error)
      }
    }
  }
  
  return dbInstance
}

// Utility functions
function generateId(): string {
  return randomBytes(9).toString('base64url')
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .trim()
}

// Initialize database with schema
export function initializeDatabase(): void {
  try {
    const db = getDatabase()
    
    // Read and execute schema migration
    const migrationPath = path.join(process.cwd(), 'scripts', 'migrate-content-schema.sql')
    
    if (!fs.existsSync(migrationPath)) {
      throw new Error(`Migration file not found: ${migrationPath}`)
    }
    
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8')
    
    // Execute migration in a transaction
    const migrate = db.transaction(() => {
      // Split by semicolon and execute each statement
      const statements = migrationSQL
        .split(';')
        .map(stmt => stmt.trim())
        .filter(stmt => stmt.length > 0)
      
      statements.forEach(statement => {
        db.exec(statement)
      })
    })
    
    migrate()
    
    // Apply versioning schema if not already applied
    try {
      const versioningPath = path.join(process.cwd(), 'scripts', 'add-versioning-schema.sql')
      if (fs.existsSync(versioningPath)) {
        const versioningSQL = fs.readFileSync(versioningPath, 'utf8')
        const versioningMigrate = db.transaction(() => {
          const statements = versioningSQL
            .split(';')
            .map(stmt => stmt.trim())
            .filter(stmt => stmt.length > 0)
          
          statements.forEach(statement => {
            try {
              db.exec(statement)
            } catch (error: any) {
              // Ignore column already exists errors
              if (!error.message.includes('duplicate column name')) {
                throw error
              }
            }
          })
        })
        
        versioningMigrate()
        console.log('✅ Content versioning schema applied')
      }
    } catch (error) {
      console.warn('⚠️ Versioning schema already applied or failed:', error)
    }
    
    console.log('✅ Content database schema initialized successfully')
    
    // Insert sample data if tables are empty
    insertSampleData()
    
  } catch (error) {
    console.error('❌ Database initialization failed:', error)
    throw error
  }
}

// Insert sample data
function insertSampleData(): void {
  const db = getDatabase()
  
  // Check if content already exists
  const contentCount = db.prepare('SELECT COUNT(*) as count FROM content').get() as { count: number }
  
  if (contentCount.count === 0) {
    console.log('📝 Inserting sample content...')
    
    // Create sample tags first
    const welcomeTagId = generateId()
    const sampleTagId = generateId()
    
    db.prepare(`
      INSERT INTO content_tags (id, name, slug, description)
      VALUES (?, ?, ?, ?)
    `).run(welcomeTagId, 'welcome', 'welcome', 'Welcome content tag')
    
    db.prepare(`
      INSERT INTO content_tags (id, name, slug, description)
      VALUES (?, ?, ?, ?)
    `).run(sampleTagId, 'sample', 'sample', 'Sample content tag')
    
    // Get existing user or create default
    let user = db.prepare('SELECT id FROM user LIMIT 1').get() as { id: string } | undefined
    
    if (!user) {
      // Create default user if none exists
      const defaultUserId = generateId()
      db.prepare(`
        INSERT INTO user (id, name, email, emailVerified, createdAt, updatedAt, role)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(
        defaultUserId, 
        'Default CMS User', 
        'admin@cms-app.local', 
        0, 
        new Date().toISOString(), 
        new Date().toISOString(), 
        'admin'
      )
      user = { id: defaultUserId }
      console.log('👤 Created default user for content authoring')
    }
    
    const defaultUserId = user.id
    
    // Create sample content
    const content1Id = generateId()
    const content2Id = generateId()
    
    db.prepare(`
      INSERT INTO content (
        id, title, content, slug, type, status, author_id, created_at, updated_at, published_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      content1Id,
      'Welcome to Your CMS',
      'This is your first piece of content. You can edit, delete, or create new content items from the dashboard.',
      'welcome-to-cms',
      'text',
      'published',
      defaultUserId,
      new Date().toISOString(),
      new Date().toISOString(),
      new Date().toISOString()
    )
    
    db.prepare(`
      INSERT INTO content (
        id, title, content, slug, type, status, author_id, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      content2Id,
      'Sample HTML Content',
      '<h2>Rich HTML Content</h2><p>This content supports <strong>HTML formatting</strong> and can be embedded anywhere on external websites.</p><p>Use the integration code to embed this content on any website!</p>',
      'sample-html-content',
      'html',
      'draft',
      defaultUserId,
      new Date().toISOString(),
      new Date().toISOString()
    )
    
    // Associate tags with content
    db.prepare('INSERT INTO content_tag_relations (content_id, tag_id) VALUES (?, ?)').run(content1Id, welcomeTagId)
    db.prepare('INSERT INTO content_tag_relations (content_id, tag_id) VALUES (?, ?)').run(content2Id, sampleTagId)
    
    console.log('✅ Sample content inserted successfully')
  }
}

// Content Service - replacement for ContentStore class
export class DatabaseContentService {
  private static db = getDatabase()
  
  // Get content count for pagination
  static getContentCount(filters: {
    status?: string
    type?: string
    author_id?: string
    tag?: string
    tags?: string[]
    tagsOr?: string[]
    search?: string
    dateFrom?: string
    dateTo?: string
    dateField?: 'created_at' | 'updated_at' | 'published_at'
    publishedOnly?: boolean
    includeDrafts?: boolean
    includeArchived?: boolean
  } = {}): number {
    let query = `
      SELECT COUNT(DISTINCT c.id) as count
      FROM content c
      LEFT JOIN content_tag_relations ctr ON c.id = ctr.content_id
      LEFT JOIN content_tags ct ON ctr.tag_id = ct.id
      WHERE 1=1
    `
    
    const params: any[] = []
    
    // Status filtering with enhanced logic
    if (filters.publishedOnly) {
      query += ' AND c.status = ?'
      params.push('published')
    } else if (filters.status) {
      query += ' AND c.status = ?'
      params.push(filters.status)
    } else {
      // Default behavior based on include flags
      const allowedStatuses = []
      if (filters.includeDrafts !== false) allowedStatuses.push('draft')
      if (filters.publishedOnly !== false) allowedStatuses.push('published')
      if (filters.includeArchived) allowedStatuses.push('archived')
      
      if (allowedStatuses.length > 0 && allowedStatuses.length < 3) {
        query += ` AND c.status IN (${allowedStatuses.map(() => '?').join(', ')})`
        params.push(...allowedStatuses)
      }
    }
    
    if (filters.type) {
      query += ' AND c.type = ?'
      params.push(filters.type)
    }
    
    if (filters.author_id) {
      query += ' AND c.author_id = ?'
      params.push(filters.author_id)
    }
    
    if (filters.tag) {
      query += ' AND ct.name = ?'
      params.push(filters.tag)
    }
    
    // Multiple tags (AND operation)
    if (filters.tags && filters.tags.length > 0) {
      const tagPlaceholders = filters.tags.map(() => '?').join(', ')
      query += `
        AND c.id IN (
          SELECT ctr2.content_id 
          FROM content_tag_relations ctr2 
          JOIN content_tags ct2 ON ctr2.tag_id = ct2.id 
          WHERE ct2.name IN (${tagPlaceholders})
          GROUP BY ctr2.content_id 
          HAVING COUNT(DISTINCT ct2.name) = ?
        )
      `
      params.push(...filters.tags, filters.tags.length)
    }
    
    // Multiple tags (OR operation)
    if (filters.tagsOr && filters.tagsOr.length > 0) {
      const tagPlaceholders = filters.tagsOr.map(() => '?').join(', ')
      query += `
        AND c.id IN (
          SELECT DISTINCT ctr2.content_id 
          FROM content_tag_relations ctr2 
          JOIN content_tags ct2 ON ctr2.tag_id = ct2.id 
          WHERE ct2.name IN (${tagPlaceholders})
        )
      `
      params.push(...filters.tagsOr)
    }
    
    if (filters.search) {
      query += ' AND (c.title LIKE ? OR c.content LIKE ? OR c.slug LIKE ? OR c.excerpt LIKE ? OR c.seo_title LIKE ? OR c.seo_description LIKE ?)'
      const searchPattern = `%${filters.search}%`
      params.push(searchPattern, searchPattern, searchPattern, searchPattern, searchPattern, searchPattern)
    }
    
    // Date range filtering
    if (filters.dateFrom || filters.dateTo) {
      const dateField = filters.dateField || 'created_at'
      
      if (filters.dateFrom) {
        query += ` AND c.${dateField} >= ?`
        params.push(filters.dateFrom)
      }
      
      if (filters.dateTo) {
        query += ` AND c.${dateField} <= ?`
        params.push(filters.dateTo)
      }
    }
    
    const stmt = this.db.prepare(query)
    const result = stmt.get(...params) as { count: number }
    
    return result.count
  }
  
  // Get all content with optional filters
  static getAllContent(filters: {
    status?: string
    type?: string
    author_id?: string
    tag?: string
    tags?: string[] // multiple tags (AND operation)
    tagsOr?: string[] // multiple tags (OR operation)
    search?: string
    limit?: number
    offset?: number
    sortBy?: string
    sortOrder?: string
    dateFrom?: string // ISO date string
    dateTo?: string // ISO date string
    dateField?: 'created_at' | 'updated_at' | 'published_at' // which date field to filter on
    publishedOnly?: boolean
    includeDrafts?: boolean
    includeArchived?: boolean
  } = {}): ContentItem[] {
    let query = `
      SELECT DISTINCT c.*, 
             GROUP_CONCAT(ct.name) as tags
      FROM content c
      LEFT JOIN content_tag_relations ctr ON c.id = ctr.content_id
      LEFT JOIN content_tags ct ON ctr.tag_id = ct.id
      WHERE 1=1
    `
    
    const params: any[] = []
    
    // Status filtering with enhanced logic
    if (filters.publishedOnly) {
      query += ' AND c.status = ?'
      params.push('published')
    } else if (filters.status) {
      query += ' AND c.status = ?'
      params.push(filters.status)
    } else {
      // Default behavior based on include flags
      const allowedStatuses = []
      if (filters.includeDrafts !== false) allowedStatuses.push('draft')
      if (filters.publishedOnly !== false) allowedStatuses.push('published')
      if (filters.includeArchived) allowedStatuses.push('archived')
      
      if (allowedStatuses.length > 0 && allowedStatuses.length < 3) {
        query += ` AND c.status IN (${allowedStatuses.map(() => '?').join(', ')})`
        params.push(...allowedStatuses)
      }
    }
    
    if (filters.type) {
      query += ' AND c.type = ?'
      params.push(filters.type)
    }
    
    if (filters.author_id) {
      query += ' AND c.author_id = ?'
      params.push(filters.author_id)
    }
    
    // Single tag filter
    if (filters.tag) {
      query += ' AND ct.name = ?'
      params.push(filters.tag)
    }
    
    // Multiple tags (AND operation) - content must have ALL specified tags
    if (filters.tags && filters.tags.length > 0) {
      const tagPlaceholders = filters.tags.map(() => '?').join(', ')
      query += `
        AND c.id IN (
          SELECT ctr2.content_id 
          FROM content_tag_relations ctr2 
          JOIN content_tags ct2 ON ctr2.tag_id = ct2.id 
          WHERE ct2.name IN (${tagPlaceholders})
          GROUP BY ctr2.content_id 
          HAVING COUNT(DISTINCT ct2.name) = ?
        )
      `
      params.push(...filters.tags, filters.tags.length)
    }
    
    // Multiple tags (OR operation) - content must have ANY of the specified tags
    if (filters.tagsOr && filters.tagsOr.length > 0) {
      const tagPlaceholders = filters.tagsOr.map(() => '?').join(', ')
      query += `
        AND c.id IN (
          SELECT DISTINCT ctr2.content_id 
          FROM content_tag_relations ctr2 
          JOIN content_tags ct2 ON ctr2.tag_id = ct2.id 
          WHERE ct2.name IN (${tagPlaceholders})
        )
      `
      params.push(...filters.tagsOr)
    }
    
    // Text search across multiple fields
    if (filters.search) {
      query += ' AND (c.title LIKE ? OR c.content LIKE ? OR c.slug LIKE ? OR c.excerpt LIKE ? OR c.seo_title LIKE ? OR c.seo_description LIKE ?)'
      const searchPattern = `%${filters.search}%`
      params.push(searchPattern, searchPattern, searchPattern, searchPattern, searchPattern, searchPattern)
    }
    
    // Date range filtering
    if (filters.dateFrom || filters.dateTo) {
      const dateField = filters.dateField || 'created_at'
      
      if (filters.dateFrom) {
        query += ` AND c.${dateField} >= ?`
        params.push(filters.dateFrom)
      }
      
      if (filters.dateTo) {
        query += ` AND c.${dateField} <= ?`
        params.push(filters.dateTo)
      }
    }
    
    query += ' GROUP BY c.id'
    
    // Add sorting
    const validSortBy = ['created_at', 'updated_at', 'published_at', 'title', 'status', 'type']
    const sortBy = validSortBy.includes(filters.sortBy || '') ? filters.sortBy : 'created_at'
    const sortOrder = filters.sortOrder === 'asc' ? 'ASC' : 'DESC'
    
    query += ` ORDER BY c.${sortBy} ${sortOrder}`
    
    if (filters.limit) {
      query += ' LIMIT ?'
      params.push(filters.limit)
      
      if (filters.offset) {
        query += ' OFFSET ?'
        params.push(filters.offset)
      }
    }
    
    const stmt = this.db.prepare(query)
    const results = stmt.all(...params) as any[]
    
    return results.map(row => ({
      ...row,
      tags: row.tags ? row.tags.split(',') : []
    }))
  }
  
  // Get content by ID
  static getContentById(id: string): ContentItem | null {
    const stmt = this.db.prepare(`
      SELECT c.*, 
             GROUP_CONCAT(ct.name) as tags
      FROM content c
      LEFT JOIN content_tag_relations ctr ON c.id = ctr.content_id
      LEFT JOIN content_tags ct ON ctr.tag_id = ct.id
      WHERE c.id = ?
      GROUP BY c.id
    `)
    
    const result = stmt.get(id) as any
    if (!result) return null
    
    return {
      ...result,
      tags: result.tags ? result.tags.split(',') : []
    }
  }
  
  // Get content by slug (for widget API)
  static getContentBySlug(slug: string): ContentItem | null {
    const stmt = this.db.prepare(`
      SELECT c.*, 
             GROUP_CONCAT(ct.name) as tags
      FROM content c
      LEFT JOIN content_tag_relations ctr ON c.id = ctr.content_id
      LEFT JOIN content_tags ct ON ctr.tag_id = ct.id
      WHERE c.slug = ?
      GROUP BY c.id
    `)
    
    const result = stmt.get(slug) as any
    if (!result) return null
    
    return {
      ...result,
      tags: result.tags ? result.tags.split(',') : []
    }
  }
  
  // Create content
  static createContent(data: Omit<ContentItem, 'id' | 'created_at' | 'updated_at'> & { tags?: string[] }): ContentItem {
    const id = generateId()
    const now = new Date().toISOString()
    
    const stmt = this.db.prepare(`
      INSERT INTO content (
        id, title, content, slug, type, status, excerpt, 
        featured_image, seo_title, seo_description, author_id, 
        created_at, updated_at, published_at, scheduled_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    
    stmt.run(
      id, data.title, data.content, data.slug, data.type, data.status,
      data.excerpt, data.featured_image, data.seo_title, data.seo_description,
      data.author_id, now, now, data.published_at, data.scheduled_at
    )
    
    // Handle tags
    if (data.tags && data.tags.length > 0) {
      this.setContentTags(id, data.tags)
    }
    
    return this.getContentById(id)!
  }
  
  // Update content
  static updateContent(id: string, data: Partial<ContentItem> & { tags?: string[] }): ContentItem | null {
    const existing = this.getContentById(id)
    if (!existing) return null
    
    const now = new Date().toISOString()
    
    const stmt = this.db.prepare(`
      UPDATE content SET
        title = ?, content = ?, slug = ?, type = ?, status = ?,
        excerpt = ?, featured_image = ?, seo_title = ?, seo_description = ?,
        updated_at = ?, published_at = ?, scheduled_at = ?
      WHERE id = ?
    `)
    
    stmt.run(
      data.title ?? existing.title,
      data.content ?? existing.content,
      data.slug ?? existing.slug,
      data.type ?? existing.type,
      data.status ?? existing.status,
      data.excerpt ?? existing.excerpt,
      data.featured_image ?? existing.featured_image,
      data.seo_title ?? existing.seo_title,
      data.seo_description ?? existing.seo_description,
      now,
      data.published_at ?? existing.published_at,
      data.scheduled_at ?? existing.scheduled_at,
      id
    )
    
    // Handle tags if provided
    if (data.tags !== undefined) {
      this.setContentTags(id, data.tags)
    }
    
    return this.getContentById(id)
  }
  
  // Delete content
  static deleteContent(id: string): boolean {
    const stmt = this.db.prepare('DELETE FROM content WHERE id = ?')
    const result = stmt.run(id)
    return result.changes > 0
  }
  
  // Set content tags
  static setContentTags(contentId: string, tags: string[]): void {
    // Remove existing tags
    const deleteStmt = this.db.prepare('DELETE FROM content_tag_relations WHERE content_id = ?')
    deleteStmt.run(contentId)
    
    if (tags.length === 0) return
    
    // Create tags if they don't exist and get their IDs
    const tagIds: string[] = []
    
    for (const tagName of tags) {
      let tag = this.getTagByName(tagName)
      if (!tag) {
        tag = this.createTag({
          name: tagName,
          slug: slugify(tagName)
        })
      }
      tagIds.push(tag.id)
    }
    
    // Insert new relations
    const insertStmt = this.db.prepare('INSERT INTO content_tag_relations (content_id, tag_id) VALUES (?, ?)')
    
    for (const tagId of tagIds) {
      insertStmt.run(contentId, tagId)
    }
  }
  
  // Tag operations
  static getAllTags(): ContentTag[] {
    const stmt = this.db.prepare('SELECT * FROM content_tags ORDER BY name')
    return stmt.all() as ContentTag[]
  }
  
  static getTagByName(name: string): ContentTag | null {
    const stmt = this.db.prepare('SELECT * FROM content_tags WHERE name = ?')
    return stmt.get(name) as ContentTag | null
  }
  
  static createTag(data: { name: string; slug: string; description?: string }): ContentTag {
    const id = generateId()
    const now = new Date().toISOString()
    
    const stmt = this.db.prepare(`
      INSERT INTO content_tags (id, name, slug, description, created_at)
      VALUES (?, ?, ?, ?, ?)
    `)
    
    stmt.run(id, data.name, data.slug, data.description, now)
    
    return {
      id,
      name: data.name,
      slug: data.slug,
      description: data.description,
      created_at: now
    }
  }
  
  // Content Types operations
  static getAllContentTypes(): ContentType[] {
    const stmt = this.db.prepare('SELECT * FROM content_types WHERE is_active = 1 ORDER BY name')
    return stmt.all() as ContentType[]
  }
  
  // Helper to get default user for content creation
  static getDefaultUserId(): string {
    const user = this.db.prepare('SELECT id FROM user LIMIT 1').get() as { id: string } | undefined
    if (!user) {
      throw new Error('No users found in database. Please create a user account first.')
    }
    return user.id
  }
  
  // Bulk operations
  static bulkUpdateContent(ids: string[], updates: Partial<ContentItem>): { updated: number; failed: string[] } {
    const failed: string[] = []
    let updated = 0
    
    for (const id of ids) {
      try {
        const result = this.updateContent(id, updates)
        if (result) {
          updated++
        } else {
          failed.push(id)
        }
      } catch (error) {
        failed.push(id)
      }
    }
    
    return { updated, failed }
  }
  
  static bulkDeleteContent(ids: string[]): { deleted: number; failed: string[] } {
    const failed: string[] = []
    let deleted = 0
    
    for (const id of ids) {
      try {
        const result = this.deleteContent(id)
        if (result) {
          deleted++
        } else {
          failed.push(id)
        }
      } catch (error) {
        failed.push(id)
      }
    }
    
    return { deleted, failed }
  }
  
  static bulkPublishContent(ids: string[]): { published: number; failed: string[] } {
    const now = new Date().toISOString()
    const result = this.bulkUpdateContent(ids, { 
      status: 'published', 
      published_at: now 
    })
    return {
      published: result.updated,
      failed: result.failed
    }
  }
  
  static bulkArchiveContent(ids: string[]): { archived: number; failed: string[] } {
    const result = this.bulkUpdateContent(ids, { status: 'archived' })
    return {
      archived: result.updated,
      failed: result.failed
    }
  }
  
  // Content Versioning Methods
  
  // Create a new version when content is updated
  static createContentVersion(contentId: string, changeSummary?: string): ContentVersion | null {
    const content = this.getContentById(contentId)
    if (!content) return null
    
    // Get the next version number
    const nextVersionStmt = this.db.prepare(
      'SELECT COALESCE(MAX(version_number), 0) + 1 as next_version FROM content_versions WHERE content_id = ?'
    )
    const { next_version } = nextVersionStmt.get(contentId) as { next_version: number }
    
    // Mark all existing versions as not current
    const unsetCurrentStmt = this.db.prepare(
      'UPDATE content_versions SET is_current = 0 WHERE content_id = ?'
    )
    unsetCurrentStmt.run(contentId)
    
    // Create new version
    const versionId = generateId()
    const now = new Date().toISOString()
    
    const stmt = this.db.prepare(`
      INSERT INTO content_versions (
        id, content_id, version_number, title, content, slug, type, status,
        excerpt, featured_image, seo_title, seo_description, author_id,
        created_at, change_summary, is_current
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    
    stmt.run(
      versionId, contentId, next_version, content.title, content.content,
      content.slug, content.type, content.status, content.excerpt,
      content.featured_image, content.seo_title, content.seo_description,
      content.author_id, now, changeSummary, 1
    )
    
    // Copy tags to version
    if (content.tags && content.tags.length > 0) {
      this.setVersionTags(versionId, content.tags)
    }
    
    // Update current_version in content table
    const updateContentStmt = this.db.prepare('UPDATE content SET current_version = ? WHERE id = ?')
    updateContentStmt.run(next_version, contentId)
    
    return this.getContentVersionById(versionId)
  }
  
  // Get all versions for a content item
  static getContentVersions(contentId: string): ContentVersion[] {
    const stmt = this.db.prepare(`
      SELECT cv.*, 
             GROUP_CONCAT(ct.name) as tags
      FROM content_versions cv
      LEFT JOIN content_version_tag_relations cvtr ON cv.id = cvtr.version_id
      LEFT JOIN content_tags ct ON cvtr.tag_id = ct.id
      WHERE cv.content_id = ?
      GROUP BY cv.id
      ORDER BY cv.version_number DESC
    `)
    
    const results = stmt.all(contentId) as any[]
    
    return results.map(row => ({
      ...row,
      is_current: Boolean(row.is_current),
      tags: row.tags ? row.tags.split(',') : []
    }))
  }
  
  // Get a specific version
  static getContentVersionById(versionId: string): ContentVersion | null {
    const stmt = this.db.prepare(`
      SELECT cv.*, 
             GROUP_CONCAT(ct.name) as tags
      FROM content_versions cv
      LEFT JOIN content_version_tag_relations cvtr ON cv.id = cvtr.version_id
      LEFT JOIN content_tags ct ON cvtr.tag_id = ct.id
      WHERE cv.id = ?
      GROUP BY cv.id
    `)
    
    const result = stmt.get(versionId) as any
    if (!result) return null
    
    return {
      ...result,
      is_current: Boolean(result.is_current),
      tags: result.tags ? result.tags.split(',') : []
    }
  }
  
  // Get current version of content
  static getCurrentContentVersion(contentId: string): ContentVersion | null {
    const stmt = this.db.prepare(`
      SELECT cv.*, 
             GROUP_CONCAT(ct.name) as tags
      FROM content_versions cv
      LEFT JOIN content_version_tag_relations cvtr ON cv.id = cvtr.version_id
      LEFT JOIN content_tags ct ON cvtr.tag_id = ct.id
      WHERE cv.content_id = ? AND cv.is_current = 1
      GROUP BY cv.id
    `)
    
    const result = stmt.get(contentId) as any
    if (!result) return null
    
    return {
      ...result,
      is_current: Boolean(result.is_current),
      tags: result.tags ? result.tags.split(',') : []
    }
  }
  
  // Restore content to a specific version
  static restoreContentVersion(contentId: string, versionNumber: number): ContentItem | null {
    const version = this.db.prepare(
      'SELECT * FROM content_versions WHERE content_id = ? AND version_number = ?'
    ).get(contentId, versionNumber) as any
    
    if (!version) return null
    
    // Update main content with version data
    const updates = {
      title: version.title,
      content: version.content,
      slug: version.slug,
      type: version.type,
      status: version.status,
      excerpt: version.excerpt,
      featured_image: version.featured_image,
      seo_title: version.seo_title,
      seo_description: version.seo_description
    }
    
    const result = this.updateContent(contentId, updates)
    
    if (result) {
      // Create a new version for this restoration
      this.createContentVersion(contentId, `Restored to version ${versionNumber}`)
    }
    
    return result
  }
  
  // Set tags for a version
  static setVersionTags(versionId: string, tags: string[]): void {
    // Remove existing version tags
    const deleteStmt = this.db.prepare('DELETE FROM content_version_tag_relations WHERE version_id = ?')
    deleteStmt.run(versionId)
    
    if (tags.length === 0) return
    
    // Create tags if they don't exist and get their IDs
    const tagIds: string[] = []
    
    for (const tagName of tags) {
      let tag = this.getTagByName(tagName)
      if (!tag) {
        tag = this.createTag({
          name: tagName,
          slug: slugify(tagName)
        })
      }
      tagIds.push(tag.id)
    }
    
    // Insert new version tag relations
    const insertStmt = this.db.prepare('INSERT INTO content_version_tag_relations (version_id, tag_id) VALUES (?, ?)')
    
    for (const tagId of tagIds) {
      insertStmt.run(versionId, tagId)
    }
  }
  
  // Enhanced update method that creates versions
  static updateContentWithVersioning(id: string, data: Partial<ContentItem> & { tags?: string[] }, changeSummary?: string): ContentItem | null {
    // Create version before update
    this.createContentVersion(id, changeSummary)
    
    // Perform the update
    return this.updateContent(id, data)
  }
}

// Export for backward compatibility
export const contentStore = DatabaseContentService