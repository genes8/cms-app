import { z } from 'zod'

// Base schemas for common types
export const ContentTypeSchema = z.enum(['text', 'html', 'markdown'])
export const ContentStatusSchema = z.enum(['draft', 'published', 'archived'])
export const SortOrderSchema = z.enum(['asc', 'desc'])
export const DateFieldSchema = z.enum(['created_at', 'updated_at', 'published_at'])

// Content creation schema
export const CreateContentSchema = z.object({
  title: z.string()
    .min(1, 'Title is required')
    .max(200, 'Title must be less than 200 characters')
    .trim(),
  content: z.string()
    .min(1, 'Content is required')
    .max(50000, 'Content must be less than 50,000 characters'),
  slug: z.string()
    .max(100, 'Slug must be less than 100 characters')
    .regex(/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens')
    .optional(),
  type: ContentTypeSchema.default('text'),
  status: ContentStatusSchema.default('draft'),
  excerpt: z.string()
    .max(500, 'Excerpt must be less than 500 characters')
    .optional(),
  featured_image: z.string()
    .url('Featured image must be a valid URL')
    .optional(),
  seo_title: z.string()
    .max(60, 'SEO title must be less than 60 characters')
    .optional(),
  seo_description: z.string()
    .max(160, 'SEO description must be less than 160 characters')
    .optional(),
  tags: z.array(z.string().min(1).max(50))
    .max(10, 'Maximum 10 tags allowed')
    .optional(),
  scheduled_at: z.string()
    .datetime('Scheduled date must be a valid ISO date')
    .optional()
}).strict()

// Content update schema (partial of create schema)
export const UpdateContentSchema = CreateContentSchema.partial().strict()

// Content filtering schema for GET requests
export const ContentFiltersSchema = z.object({
  status: z.enum(['draft', 'published', 'archived', 'all']).optional(),
  type: ContentTypeSchema.optional(),
  tag: z.string().max(50).optional(),
  tags: z.string()
    .transform(val => val.split(',').map(t => t.trim()).filter(t => t.length > 0))
    .pipe(z.array(z.string().min(1).max(50)).max(10))
    .optional(),
  tagsOr: z.string()
    .transform(val => val.split(',').map(t => t.trim()).filter(t => t.length > 0))
    .pipe(z.array(z.string().min(1).max(50)).max(10))
    .optional(),
  authorId: z.string().min(1).optional(),
  search: z.string()
    .min(2, 'Search query must be at least 2 characters')
    .max(100, 'Search query must be less than 100 characters')
    .optional(),
  limit: z.string()
    .transform(val => parseInt(val, 10))
    .pipe(z.number().int().min(1).max(100))
    .optional(),
  offset: z.string()
    .transform(val => parseInt(val, 10))
    .pipe(z.number().int().min(0))
    .optional(),
  sortBy: z.enum(['created_at', 'updated_at', 'published_at', 'title', 'status', 'type'])
    .default('created_at'),
  sortOrder: SortOrderSchema.default('desc'),
  dateFrom: z.string()
    .datetime('Date from must be a valid ISO date')
    .optional(),
  dateTo: z.string()
    .datetime('Date to must be a valid ISO date')
    .optional(),
  dateField: DateFieldSchema.optional(),
  publishedOnly: z.string()
    .transform(val => val === 'true')
    .pipe(z.boolean())
    .optional(),
  includeDrafts: z.string()
    .transform(val => val !== 'false')
    .pipe(z.boolean())
    .optional(),
  includeArchived: z.string()
    .transform(val => val === 'true')
    .pipe(z.boolean())
    .optional()
}).strict()

// Bulk operations schema
export const BulkOperationSchema = z.object({
  action: z.enum(['delete', 'publish', 'archive', 'update']),
  ids: z.array(z.string().min(1))
    .min(1, 'At least one content ID is required')
    .max(50, 'Maximum 50 items can be processed at once'),
  updates: z.object({
    title: z.string().min(1).max(200).optional(),
    content: z.string().min(1).max(50000).optional(),
    type: ContentTypeSchema.optional(),
    status: ContentStatusSchema.optional(),
    excerpt: z.string().max(500).optional(),
    seo_title: z.string().max(60).optional(),
    seo_description: z.string().max(160).optional(),
    tags: z.array(z.string().min(1).max(50)).max(10).optional()
  }).strict().optional()
}).strict().refine(
  (data) => data.action !== 'update' || data.updates,
  {
    message: "Updates object is required when action is 'update'",
    path: ['updates']
  }
)

// Bulk status update schema
export const BulkStatusUpdateSchema = z.object({
  ids: z.array(z.string().min(1))
    .min(1, 'At least one content ID is required')
    .max(50, 'Maximum 50 items can be processed at once'),
  status: ContentStatusSchema
}).strict()

// Versioning schemas
export const CreateVersionSchema = z.object({
  changeSummary: z.string()
    .max(200, 'Change summary must be less than 200 characters')
    .optional()
}).strict()

export const RestoreVersionSchema = z.object({
  contentId: z.string().min(1),
  versionNumber: z.string()
    .transform(val => parseInt(val, 10))
    .pipe(z.number().int().min(1))
}).strict()

// Validation helper functions
export const validateContentFilters = (searchParams: URLSearchParams) => {
  const params = Object.fromEntries(searchParams.entries())
  return ContentFiltersSchema.safeParse(params)
}

export const validateCreateContent = (data: unknown) => {
  return CreateContentSchema.safeParse(data)
}

export const validateUpdateContent = (data: unknown) => {
  return UpdateContentSchema.safeParse(data)
}

export const validateBulkOperation = (data: unknown) => {
  return BulkOperationSchema.safeParse(data)
}

export const validateBulkStatusUpdate = (data: unknown) => {
  return BulkStatusUpdateSchema.safeParse(data)
}

export const validateCreateVersion = (data: unknown) => {
  return CreateVersionSchema.safeParse(data)
}

export const validateRestoreVersion = (params: { contentId: string; versionNumber: string }) => {
  return RestoreVersionSchema.safeParse(params)
}

// Error formatting helper
export const formatValidationErrors = (errors: z.ZodError) => {
  return {
    message: 'Validation failed',
    errors: errors.errors.map(err => ({
      field: err.path.join('.'),
      message: err.message,
      code: err.code
    }))
  }
}