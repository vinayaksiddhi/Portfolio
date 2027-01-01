import { z } from 'zod'
import { optionalUrlSchema, safeUrlSchema, slugSchema } from './validators'

const optionalDateSchema = z
  .union([z.string(), z.date(), z.null(), z.undefined()])
  .transform((val) => {
    if (!val) return null
    if (val instanceof Date) return Number.isNaN(val.getTime()) ? null : val
    const trimmed = val.trim()
    if (!trimmed) return null
    const parsed = new Date(trimmed)
    return Number.isNaN(parsed.getTime()) ? null : parsed
  })

const dateWithDefaultSchema = z
  .union([z.string(), z.date(), z.null(), z.undefined()])
  .transform((val) => {
    if (val instanceof Date && !Number.isNaN(val.getTime())) return val
    if (typeof val === 'string' && val.trim()) {
      const parsed = new Date(val.trim())
      if (!Number.isNaN(parsed.getTime())) return parsed
    }
    return new Date()
  })

export function estimateReadingTimeMinutes(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.ceil(words / 200))
}

export const journalPhotoInputSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(140),
  caption: z.string().trim().max(300).default(''),
  description: z.string().trim().max(2000).default(''),
  imageUrl: safeUrlSchema.refine((v) => v.length > 0, 'Image URL is required'),
  aspectRatio: z.enum(['landscape', 'portrait', 'square', 'wide']).default('landscape'),
  location: z.string().trim().max(120).default(''),
  city: z.string().trim().max(80).default(''),
  country: z.string().trim().max(80).default(''),
  capturedAt: optionalDateSchema,
  publishedAt: dateWithDefaultSchema,
  category: z.string().trim().min(1).max(60).default('Street'),
  tags: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
  featured: z.boolean().default(false),
  displayOrder: z.coerce.number().int().min(0).max(99999).default(0),
  published: z.boolean().default(false),
})

export const journalAlbumInputSchema = z.object({
  title: z.string().trim().min(2, 'Album title is required').max(120),
  slug: slugSchema,
  description: z.string().trim().max(1500).default(''),
  coverImage: optionalUrlSchema,
  category: z.string().trim().min(1).max(60).default('Collection'),
  albumDate: optionalDateSchema,
  location: z.string().trim().max(120).default(''),
  city: z.string().trim().max(80).default(''),
  country: z.string().trim().max(80).default(''),
  displayOrder: z.coerce.number().int().min(0).max(99999).default(0),
  published: z.boolean().default(false),
  featured: z.boolean().default(false),
})

export const journalTravelGalleryItemSchema = z.object({
  url: safeUrlSchema.refine((v) => v.length > 0, 'Image URL required'),
  caption: z.string().trim().max(300).optional().default(''),
})

export const journalTravelInputSchema = z.object({
  title: z.string().trim().min(2, 'Story title is required').max(160),
  slug: slugSchema,
  destination: z.string().trim().min(2, 'Destination name is required').max(120),
  city: z.string().trim().max(80).default(''),
  country: z.string().trim().max(80).default(''),
  startDate: optionalDateSchema,
  endDate: optionalDateSchema,
  publishedAt: dateWithDefaultSchema,
  coverImage: optionalUrlSchema,
  intro: z.string().trim().max(800).default(''),
  story: z.string().trim().max(40000).default(''),
  galleryImages: z.array(journalTravelGalleryItemSchema).max(40).default([]),
  placesVisited: z.array(z.string().trim().min(1).max(120)).max(40).default([]),
  experiences: z.string().trim().max(10000).default(''),
  observations: z.string().trim().max(10000).default(''),
  tags: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
  featured: z.boolean().default(false),
  published: z.boolean().default(false),
})

export const journalBlogInputSchema = z.object({
  title: z.string().trim().min(2, 'Blog title is required').max(180),
  slug: slugSchema,
  coverImage: optionalUrlSchema,
  excerpt: z.string().trim().max(600).default(''),
  content: z.string().trim().min(1, 'Article content is required').max(80000),
  category: z.string().trim().min(1).max(60).default('Thoughts'),
  tags: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
  publishedAt: dateWithDefaultSchema,
  readingTime: z.coerce.number().int().min(1).max(180).optional(),
  featured: z.boolean().default(false),
  published: z.boolean().default(false),
})

export const journalLifeInputSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(140),
  caption: z.string().trim().max(400).default(''),
  notes: z.string().trim().max(8000).default(''),
  imageUrl: optionalUrlSchema,
  galleryImages: z.array(safeUrlSchema).max(20).default([]),
  location: z.string().trim().max(120).default(''),
  city: z.string().trim().max(80).default(''),
  country: z.string().trim().max(80).default(''),
  entryDate: optionalDateSchema,
  publishedAt: dateWithDefaultSchema,
  tags: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
  featured: z.boolean().default(false),
  published: z.boolean().default(false),
})

export const journalRecapSettingsSchema = z.object({
  year: z.coerce.number().int().min(2000).max(2100),
  coverImage: optionalUrlSchema,
  intro: z.string().trim().max(1500).default(''),
  closingMessage: z.string().trim().max(1500).default(''),
  featuredPhotoIds: z.array(z.string().uuid()).max(24).default([]),
  featuredTravelIds: z.array(z.string().uuid()).max(12).default([]),
  featuredBlogIds: z.array(z.string().uuid()).max(12).default([]),
  featuredLifeIds: z.array(z.string().uuid()).max(12).default([]),
  visible: z.boolean().default(true),
})
