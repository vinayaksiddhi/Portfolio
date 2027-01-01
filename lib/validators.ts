import { z } from 'zod'

/** Accepts empty string, relative paths (/images/...), or http(s) URLs only. */
export const safeUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) => {
      if (!val) return true
      if (val.startsWith('/') && !val.startsWith('//')) return true
      try {
        const parsed = new URL(val)
        return parsed.protocol === 'https:' || parsed.protocol === 'http:'
      } catch {
        return false
      }
    },
    { message: 'Enter a valid http(s) URL or relative path starting with /' }
  )

export const optionalUrlSchema = safeUrlSchema
  .optional()
  .nullable()
  .transform((v) => {
    const trimmed = v?.trim()
    return trimmed ? trimmed : null
  })

export const hexColorSchema = z
  .string()
  .trim()
  .regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, 'Use a valid hex color (e.g. #d13b22)')

export const slugSchema = z
  .string()
  .trim()
  .min(2, 'Slug must be at least 2 characters')
  .max(100)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers, and hyphens only')

export function parseCsvOrLines(input: string | string[] | undefined): string[] {
  const items = Array.isArray(input)
    ? input.map((v) => v.trim()).filter(Boolean)
    : input
    ? input
        .split(/\r?\n|,/)
        .map((v) => v.trim())
        .filter(Boolean)
    : []
  const seen = new Set<string>()
  return items.filter((item) => {
    const key = item.toLowerCase()
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

export function parseLines(input: string | string[] | undefined): string[] {
  if (Array.isArray(input)) {
    return input.map((v) => v.trim()).filter(Boolean)
  }
  if (!input) return []
  return input
    .split(/\r?\n/)
    .map((v) => v.trim())
    .filter(Boolean)
}

export const projectInputSchema = z.object({
  title: z.string().trim().min(2, 'Title is required').max(120),
  slug: slugSchema,
  subtitle: z.string().trim().max(180).default(''),
  shortDescription: z.string().trim().min(8, 'Short description is required').max(400),
  fullDescription: z.string().trim().min(10, 'Full description is required').max(4000),
  category: z.enum(['Build', 'Hackathon', 'Experiment', 'Design']).default('Build'),
  year: z.string().trim().min(2).max(24).default('2026'),
  role: z.string().trim().max(140).default(''),
  context: z.string().trim().max(140).default(''),
  status: z.enum(['Completed', 'In Progress', 'Concept']).default('Completed'),
  accentColor: hexColorSchema.default('#d13b22'),
  techStack: z.array(z.string().trim().min(1).max(60)).max(24).default([]),
  highlights: z.array(z.string().trim().min(1).max(400)).max(12).default([]),
  coverImage: optionalUrlSchema,
  galleryImages: z.array(safeUrlSchema).max(16).default([]),
  githubUrl: optionalUrlSchema,
  liveUrl: optionalUrlSchema,
  note: z
    .string()
    .trim()
    .max(500)
    .optional()
    .nullable()
    .transform((v) => (v?.trim() ? v.trim() : null)),
  displayOrder: z.coerce.number().int().min(0).max(9999).default(0),
  published: z.boolean().default(false),
  featured: z.boolean().default(false),
})

export const skillInputSchema = z.object({
  title: z.string().trim().min(1, 'Skill name is required').max(80),
  level: z.string().trim().max(80).default(''),
  description: z.string().trim().max(400).default(''),
  category: z.enum(['Engineering', 'Design', 'Operations']).default('Engineering'),
  displayOrder: z.coerce.number().int().min(0).max(9999).default(0),
  published: z.boolean().default(true),
  featured: z.boolean().default(false),
})

export const experienceInputSchema = z.object({
  title: z.string().trim().min(2, 'Role title is required').max(120),
  organization: z.string().trim().min(2, 'Organization is required').max(120),
  duration: z.string().trim().min(2, 'Duration is required').max(80),
  description: z.string().trim().max(1000).default(''),
  contributions: z.array(z.string().trim().min(1).max(500)).max(20).default([]),
  skills: z.array(z.string().trim().min(1).max(60)).max(24).default([]),
  category: z.string().trim().max(60).default('Leadership'),
  displayOrder: z.coerce.number().int().min(0).max(9999).default(0),
  published: z.boolean().default(true),
  featured: z.boolean().default(false),
})

export const hackathonInputSchema = z.object({
  title: z.string().trim().min(2, 'Hackathon name is required').max(120),
  projectName: z.string().trim().min(1, 'Project name is required').max(120),
  description: z.string().trim().min(8, 'Description is required').max(1500),
  eventDate: z.string().trim().min(2, 'Event date is required').max(60),
  linkUrl: optionalUrlSchema,
  category: z.string().trim().max(60).default('Hackathon'),
  displayOrder: z.coerce.number().int().min(0).max(9999).default(0),
  published: z.boolean().default(true),
  featured: z.boolean().default(false),
})

export const achievementInputSchema = z.object({
  title: z.string().trim().min(2, 'Title is required').max(160),
  recognition: z.string().trim().max(100).default(''),
  description: z.string().trim().max(1200).default(''),
  achievedDate: z.string().trim().max(60).default(''),
  linkUrl: optionalUrlSchema,
  imageUrl: optionalUrlSchema,
  category: z.string().trim().max(60).default('Milestone'),
  displayOrder: z.coerce.number().int().min(0).max(9999).default(0),
  published: z.boolean().default(true),
  featured: z.boolean().default(false),
})

export const certificationInputSchema = z.object({
  title: z.string().trim().min(2, 'Title is required').max(180),
  issuer: z.string().trim().min(2, 'Issuer is required').max(120),
  issuedDate: z.string().trim().min(2, 'Issued date is required').max(60),
  description: z.string().trim().max(1000).default(''),
  imageUrl: optionalUrlSchema,
  credentialUrl: optionalUrlSchema,
  category: z.string().trim().max(60).default('Certification'),
  displayOrder: z.coerce.number().int().min(0).max(9999).default(0),
  published: z.boolean().default(true),
  featured: z.boolean().default(false),
})

export const beyondInputSchema = z.object({
  title: z.string().trim().min(2, 'Title is required').max(120),
  description: z.string().trim().max(600).default(''),
  category: z.string().trim().max(60).default('Interest'),
  imageUrl: optionalUrlSchema,
  displayOrder: z.coerce.number().int().min(0).max(9999).default(0),
  published: z.boolean().default(true),
  featured: z.boolean().default(false),
})

export const socialLinkInputSchema = z.object({
  title: z.string().trim().min(1, 'Platform name is required').max(60),
  handle: z.string().trim().min(1, 'Handle is required').max(120),
  url: z
    .string()
    .trim()
    .refine((val) => {
      try {
        const parsed = new URL(val)
        return parsed.protocol === 'https:' || parsed.protocol === 'http:' || parsed.protocol === 'mailto:'
      } catch {
        return false
      }
    }, 'Must be a valid http(s) or mailto URL'),
  category: z.string().trim().max(40).default('Social'),
  displayOrder: z.coerce.number().int().min(0).max(9999).default(0),
  published: z.boolean().default(true),
})

export const profileInputSchema = z.object({
  firstName: z.string().trim().min(1).max(60),
  lastName: z.string().trim().min(1).max(60),
  tagline: z.string().trim().min(2).max(160),
  portfolioVersion: z.string().trim().min(2).max(80),
  availabilityLabel: z.string().trim().min(2).max(80),
  isAvailable: z.boolean(),
  heroStatement: z.string().trim().min(10).max(500),
  location: z.string().trim().min(2).max(100),
  coordinates: z.string().trim().max(60),
  study: z.string().trim().min(2).max(100),
  college: z.string().trim().min(2).max(100),
  currentRole: z.string().trim().min(2).max(100),
  bioPrimary: z.string().trim().min(10).max(1200),
  bioSecondary: z.string().trim().min(10).max(1200),
  marginNote: z.string().trim().min(2).max(300),
  specs: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(50),
        value: z.string().trim().min(1).max(160),
      })
    )
    .max(12),
  beyondQuote: z.string().trim().min(10).max(800),
  beyondJourney: z.string().trim().min(10).max(800),
  beyondExploring: z.string().trim().min(2).max(300),
  email: z.string().trim().email('Valid email required'),
  phone: z.string().trim().min(4).max(40),
  cityLabel: z.string().trim().min(2).max(80),
})

export const idSchema = z.string().uuid('Invalid record ID')
