import {
  pgTable,
  text,
  boolean,
  integer,
  timestamp,
  uuid,
  jsonb,
  index,
  uniqueIndex,
} from 'drizzle-orm/pg-core'

/* -------------------------------------------------------------------------- */
/*  Better Auth Core Tables                                                   */
/* -------------------------------------------------------------------------- */

export const user = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('email_verified').notNull().default(false),
  image: text('image'),
  role: text('role').notNull().default('user'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
})

export const session = pgTable(
  'session',
  {
    id: text('id').primaryKey(),
    expiresAt: timestamp('expires_at').notNull(),
    token: text('token').notNull().unique(),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
    ipAddress: text('ip_address'),
    userAgent: text('user_agent'),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
  },
  (table) => [index('session_user_id_idx').on(table.userId)]
)

export const account = pgTable(
  'account',
  {
    id: text('id').primaryKey(),
    accountId: text('account_id').notNull(),
    providerId: text('provider_id').notNull(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    accessToken: text('access_token'),
    refreshToken: text('refresh_token'),
    idToken: text('id_token'),
    accessTokenExpiresAt: timestamp('access_token_expires_at'),
    refreshTokenExpiresAt: timestamp('refresh_token_expires_at'),
    scope: text('scope'),
    password: text('password'),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => [index('account_user_id_idx').on(table.userId)]
)

export const verification = pgTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
})

/* -------------------------------------------------------------------------- */
/*  Profile / About / Beyond / Contact Singleton                              */
/* -------------------------------------------------------------------------- */

export interface SpecEntry {
  label: string
  value: string
}

export const profile = pgTable('profile', {
  id: text('id').primaryKey().default('primary'),
  firstName: text('first_name').notNull(),
  lastName: text('last_name').notNull(),
  tagline: text('tagline').notNull(),
  portfolioVersion: text('portfolio_version').notNull().default('Portfolio Index 2026–27 · Ver. 02'),
  availabilityLabel: text('availability_label').notNull().default('Available for internships'),
  isAvailable: boolean('is_available').notNull().default(true),
  heroStatement: text('hero_statement').notNull(),
  location: text('location').notNull(),
  coordinates: text('coordinates').notNull().default('12.97° N, 77.59° E'),
  study: text('study').notNull(),
  college: text('college').notNull(),
  currentRole: text('current_role').notNull(),
  bioPrimary: text('bio_primary').notNull(),
  bioSecondary: text('bio_secondary').notNull(),
  marginNote: text('margin_note').notNull(),
  specs: jsonb('specs').$type<SpecEntry[]>().notNull().default([]),
  beyondQuote: text('beyond_quote').notNull(),
  beyondJourney: text('beyond_journey').notNull(),
  beyondExploring: text('beyond_exploring').notNull(),
  email: text('email').notNull(),
  phone: text('phone').notNull(),
  cityLabel: text('city_label').notNull(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
})

/* -------------------------------------------------------------------------- */
/*  Social Links                                                              */
/* -------------------------------------------------------------------------- */

export const socialLinks = pgTable(
  'social_links',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    displayCode: text('display_code').notNull().default('01'),
    title: text('title').notNull(),
    handle: text('handle').notNull(),
    url: text('url').notNull(),
    category: text('category').notNull().default('Social'),
    displayOrder: integer('display_order').notNull().default(0),
    published: boolean('published').notNull().default(true),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('social_links_title_uidx').on(table.title),
    index('social_links_order_idx').on(table.displayOrder),
  ]
)

/* -------------------------------------------------------------------------- */
/*  Projects                                                                  */
/* -------------------------------------------------------------------------- */

export const projects = pgTable(
  'projects',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    displayCode: text('display_code').notNull().default('01'),
    slug: text('slug').notNull(),
    title: text('title').notNull(),
    subtitle: text('subtitle').notNull().default(''),
    shortDescription: text('short_description').notNull(),
    fullDescription: text('full_description').notNull(),
    category: text('category').notNull().default('Build'),
    year: text('year').notNull().default('2026'),
    role: text('role').notNull().default(''),
    context: text('context').notNull().default(''),
    status: text('status').notNull().default('Completed'),
    accentColor: text('accent_color').notNull().default('#d13b22'),
    techStack: jsonb('tech_stack').$type<string[]>().notNull().default([]),
    highlights: jsonb('highlights').$type<string[]>().notNull().default([]),
    coverImage: text('cover_image'),
    galleryImages: jsonb('gallery_images').$type<string[]>().notNull().default([]),
    githubUrl: text('github_url'),
    liveUrl: text('live_url'),
    note: text('note'),
    displayOrder: integer('display_order').notNull().default(0),
    published: boolean('published').notNull().default(false),
    featured: boolean('featured').notNull().default(false),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('projects_slug_uidx').on(table.slug),
    index('projects_pub_order_idx').on(table.published, table.displayOrder),
    index('projects_featured_idx').on(table.featured),
  ]
)

/* -------------------------------------------------------------------------- */
/*  Skills                                                                    */
/* -------------------------------------------------------------------------- */

export const skills = pgTable(
  'skills',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    displayCode: text('display_code').notNull().default('01'),
    title: text('title').notNull(),
    level: text('level').notNull().default(''),
    description: text('description').notNull().default(''),
    category: text('category').notNull().default('Engineering'),
    displayOrder: integer('display_order').notNull().default(0),
    published: boolean('published').notNull().default(true),
    featured: boolean('featured').notNull().default(false),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('skills_title_uidx').on(table.title),
    index('skills_pub_order_idx').on(table.published, table.displayOrder),
  ]
)

/* -------------------------------------------------------------------------- */
/*  Experience                                                                */
/* -------------------------------------------------------------------------- */

export const experience = pgTable(
  'experience',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    displayCode: text('display_code').notNull().default('01'),
    title: text('title').notNull(),
    organization: text('organization').notNull(),
    duration: text('duration').notNull(),
    description: text('description').notNull().default(''),
    contributions: jsonb('contributions').$type<string[]>().notNull().default([]),
    skills: jsonb('skills').$type<string[]>().notNull().default([]),
    category: text('category').notNull().default('Leadership'),
    displayOrder: integer('display_order').notNull().default(0),
    published: boolean('published').notNull().default(true),
    featured: boolean('featured').notNull().default(false),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('experience_role_org_uidx').on(table.title, table.organization),
    index('experience_pub_order_idx').on(table.published, table.displayOrder),
  ]
)

/* -------------------------------------------------------------------------- */
/*  Hackathons                                                                */
/* -------------------------------------------------------------------------- */

export const hackathons = pgTable(
  'hackathons',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    displayCode: text('display_code').notNull().default('01'),
    title: text('title').notNull(),
    projectName: text('project_name').notNull(),
    description: text('description').notNull(),
    eventDate: text('event_date').notNull(),
    linkUrl: text('link_url'),
    category: text('category').notNull().default('Hackathon'),
    displayOrder: integer('display_order').notNull().default(0),
    published: boolean('published').notNull().default(true),
    featured: boolean('featured').notNull().default(false),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('hackathons_title_project_uidx').on(table.title, table.projectName),
    index('hackathons_pub_order_idx').on(table.published, table.displayOrder),
  ]
)

/* -------------------------------------------------------------------------- */
/*  Achievements                                                              */
/* -------------------------------------------------------------------------- */

export const achievements = pgTable(
  'achievements',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    displayCode: text('display_code').notNull().default('01'),
    title: text('title').notNull(),
    recognition: text('recognition').notNull().default(''),
    description: text('description').notNull().default(''),
    achievedDate: text('achieved_date').notNull().default(''),
    linkUrl: text('link_url'),
    imageUrl: text('image_url'),
    category: text('category').notNull().default('Milestone'),
    displayOrder: integer('display_order').notNull().default(0),
    published: boolean('published').notNull().default(true),
    featured: boolean('featured').notNull().default(false),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('achievements_title_uidx').on(table.title),
    index('achievements_pub_order_idx').on(table.published, table.displayOrder),
  ]
)

/* -------------------------------------------------------------------------- */
/*  Certifications                                                            */
/* -------------------------------------------------------------------------- */

export const certifications = pgTable(
  'certifications',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    displayCode: text('display_code').notNull().default('01'),
    title: text('title').notNull(),
    issuer: text('issuer').notNull(),
    issuedDate: text('issued_date').notNull(),
    description: text('description').notNull().default(''),
    imageUrl: text('image_url'),
    credentialUrl: text('credential_url'),
    category: text('category').notNull().default('Certification'),
    displayOrder: integer('display_order').notNull().default(0),
    published: boolean('published').notNull().default(true),
    featured: boolean('featured').notNull().default(false),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('certifications_title_issuer_uidx').on(table.title, table.issuer),
    index('certifications_pub_order_idx').on(table.published, table.displayOrder),
  ]
)

/* -------------------------------------------------------------------------- */
/*  Beyond Code / Interests                                                   */
/* -------------------------------------------------------------------------- */

export const beyondItems = pgTable(
  'beyond_items',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    displayCode: text('display_code').notNull().default('01'),
    title: text('title').notNull(),
    description: text('description').notNull().default(''),
    category: text('category').notNull().default('Interest'),
    imageUrl: text('image_url'),
    displayOrder: integer('display_order').notNull().default(0),
    published: boolean('published').notNull().default(true),
    featured: boolean('featured').notNull().default(false),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('beyond_items_title_uidx').on(table.title),
    index('beyond_items_pub_order_idx').on(table.published, table.displayOrder),
  ]
)

/* -------------------------------------------------------------------------- */
/*  Security Rate Limiting & Admin Audit Log                                  */
/* -------------------------------------------------------------------------- */

export const rateLimits = pgTable('rate_limits', {
  key: text('key').primaryKey(),
  count: integer('count').notNull().default(0),
  resetAt: timestamp('reset_at').notNull(),
})

export const auditLogs = pgTable(
  'audit_logs',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    entityType: text('entity_type').notNull(),
    entityId: text('entity_id').notNull(),
    action: text('action').notNull(),
    summary: text('summary').notNull(),
    actorEmail: text('actor_email').notNull(),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (table) => [index('audit_logs_created_idx').on(table.createdAt)]
)

/* -------------------------------------------------------------------------- */
/*  THE JOURNAL — Photography, Albums, Travel, Blogs, Life Lately & Recaps    */
/* -------------------------------------------------------------------------- */

export interface JournalGalleryImage {
  url: string
  caption?: string
}

export const journalPhotos = pgTable(
  'journal_photos',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    title: text('title').notNull(),
    caption: text('caption').notNull().default(''),
    description: text('description').notNull().default(''),
    imageUrl: text('image_url').notNull(),
    aspectRatio: text('aspect_ratio').notNull().default('landscape'),
    location: text('location').notNull().default(''),
    city: text('city').notNull().default(''),
    country: text('country').notNull().default(''),
    capturedAt: timestamp('captured_at'),
    publishedAt: timestamp('published_at').notNull().defaultNow(),
    category: text('category').notNull().default('Street'),
    tags: jsonb('tags').$type<string[]>().notNull().default([]),
    featured: boolean('featured').notNull().default(false),
    displayOrder: integer('display_order').notNull().default(0),
    published: boolean('published').notNull().default(false),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => [
    index('journal_photos_pub_date_idx').on(table.published, table.publishedAt),
    index('journal_photos_order_idx').on(table.displayOrder),
    index('journal_photos_featured_idx').on(table.featured),
  ]
)

export const journalAlbums = pgTable(
  'journal_albums',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    title: text('title').notNull(),
    slug: text('slug').notNull(),
    description: text('description').notNull().default(''),
    coverImage: text('cover_image'),
    category: text('category').notNull().default('Collection'),
    albumDate: timestamp('album_date'),
    location: text('location').notNull().default(''),
    city: text('city').notNull().default(''),
    country: text('country').notNull().default(''),
    displayOrder: integer('display_order').notNull().default(0),
    published: boolean('published').notNull().default(false),
    featured: boolean('featured').notNull().default(false),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('journal_albums_slug_uidx').on(table.slug),
    index('journal_albums_pub_order_idx').on(table.published, table.displayOrder),
  ]
)

export const journalAlbumPhotos = pgTable(
  'journal_album_photos',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    albumId: uuid('album_id')
      .notNull()
      .references(() => journalAlbums.id, { onDelete: 'cascade' }),
    photoId: uuid('photo_id')
      .notNull()
      .references(() => journalPhotos.id, { onDelete: 'cascade' }),
    displayOrder: integer('display_order').notNull().default(0),
    createdAt: timestamp('created_at').notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('journal_album_photos_uidx').on(table.albumId, table.photoId),
    index('journal_album_photos_album_idx').on(table.albumId, table.displayOrder),
  ]
)

export const journalTravels = pgTable(
  'journal_travels',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    title: text('title').notNull(),
    slug: text('slug').notNull(),
    destination: text('destination').notNull(),
    city: text('city').notNull().default(''),
    country: text('country').notNull().default(''),
    startDate: timestamp('start_date'),
    endDate: timestamp('end_date'),
    publishedAt: timestamp('published_at').notNull().defaultNow(),
    coverImage: text('cover_image'),
    intro: text('intro').notNull().default(''),
    story: text('story').notNull().default(''),
    galleryImages: jsonb('gallery_images').$type<JournalGalleryImage[]>().notNull().default([]),
    placesVisited: jsonb('places_visited').$type<string[]>().notNull().default([]),
    experiences: text('experiences').notNull().default(''),
    observations: text('observations').notNull().default(''),
    tags: jsonb('tags').$type<string[]>().notNull().default([]),
    featured: boolean('featured').notNull().default(false),
    published: boolean('published').notNull().default(false),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('journal_travels_slug_uidx').on(table.slug),
    index('journal_travels_pub_date_idx').on(table.published, table.publishedAt),
    index('journal_travels_featured_idx').on(table.featured),
  ]
)

export const journalBlogs = pgTable(
  'journal_blogs',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    title: text('title').notNull(),
    slug: text('slug').notNull(),
    coverImage: text('cover_image'),
    excerpt: text('excerpt').notNull().default(''),
    content: text('content').notNull().default(''),
    category: text('category').notNull().default('Thoughts'),
    tags: jsonb('tags').$type<string[]>().notNull().default([]),
    publishedAt: timestamp('published_at').notNull().defaultNow(),
    readingTime: integer('reading_time').notNull().default(3),
    featured: boolean('featured').notNull().default(false),
    published: boolean('published').notNull().default(false),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('journal_blogs_slug_uidx').on(table.slug),
    index('journal_blogs_pub_date_idx').on(table.published, table.publishedAt),
    index('journal_blogs_featured_idx').on(table.featured),
  ]
)

export const journalLifeEntries = pgTable(
  'journal_life_entries',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    title: text('title').notNull(),
    caption: text('caption').notNull().default(''),
    notes: text('notes').notNull().default(''),
    imageUrl: text('image_url'),
    galleryImages: jsonb('gallery_images').$type<string[]>().notNull().default([]),
    location: text('location').notNull().default(''),
    city: text('city').notNull().default(''),
    country: text('country').notNull().default(''),
    entryDate: timestamp('entry_date'),
    publishedAt: timestamp('published_at').notNull().defaultNow(),
    tags: jsonb('tags').$type<string[]>().notNull().default([]),
    featured: boolean('featured').notNull().default(false),
    published: boolean('published').notNull().default(false),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
  },
  (table) => [
    index('journal_life_pub_date_idx').on(table.published, table.publishedAt),
    index('journal_life_featured_idx').on(table.featured),
  ]
)

export const journalRecapSettings = pgTable('journal_recap_settings', {
  year: integer('year').primaryKey(),
  coverImage: text('cover_image'),
  intro: text('intro').notNull().default(''),
  closingMessage: text('closing_message').notNull().default(''),
  featuredPhotoIds: jsonb('featured_photo_ids').$type<string[]>().notNull().default([]),
  featuredTravelIds: jsonb('featured_travel_ids').$type<string[]>().notNull().default([]),
  featuredBlogIds: jsonb('featured_blog_ids').$type<string[]>().notNull().default([]),
  featuredLifeIds: jsonb('featured_life_ids').$type<string[]>().notNull().default([]),
  visible: boolean('visible').notNull().default(true),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
})
