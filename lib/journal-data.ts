import { unstable_cache } from 'next/cache'
import { asc, desc, eq } from 'drizzle-orm'
import { getDb, isDatabaseConfigured, schema } from '@/db'

export const JOURNAL_CACHE_TAG = 'journal'

export interface JournalPhotoDTO {
  id: string
  title: string
  caption: string
  description: string
  imageUrl: string
  aspectRatio: string
  location: string
  city: string
  country: string
  capturedAt: string | null
  publishedAt: string
  category: string
  tags: string[]
  featured: boolean
  displayOrder: number
}

export interface JournalAlbumDTO {
  id: string
  title: string
  slug: string
  description: string
  coverImage: string | null
  category: string
  albumDate: string | null
  location: string
  city: string
  country: string
  displayOrder: number
  featured: boolean
  photoCount: number
}

export interface JournalTravelDTO {
  id: string
  title: string
  slug: string
  destination: string
  city: string
  country: string
  startDate: string | null
  endDate: string | null
  publishedAt: string
  coverImage: string | null
  intro: string
  story: string
  galleryImages: { url: string; caption?: string }[]
  placesVisited: string[]
  experiences: string
  observations: string
  tags: string[]
  featured: boolean
}

export interface JournalBlogDTO {
  id: string
  title: string
  slug: string
  coverImage: string | null
  excerpt: string
  content: string
  category: string
  tags: string[]
  publishedAt: string
  readingTime: number
  featured: boolean
}

export interface JournalLifeDTO {
  id: string
  title: string
  caption: string
  notes: string
  imageUrl: string | null
  galleryImages: string[]
  location: string
  city: string
  country: string
  entryDate: string | null
  publishedAt: string
  tags: string[]
  featured: boolean
}

export interface JournalYearSummary {
  year: number
  totalEntries: number
  photos: number
  travels: number
  blogs: number
  life: number
  coverImage: string | null
  recapVisible: boolean
}

export interface TimelineEntry {
  id: string
  kind: 'photo' | 'travel' | 'blog' | 'life'
  title: string
  subtitle: string
  date: string
  href: string
  imageUrl: string | null
  location: string
  featured: boolean
}

export interface MonthBucket {
  monthIndex: number // 0..11
  monthName: string
  shortName: string
  count: number
  entries: TimelineEntry[]
}

export interface JournalRecapPayload {
  year: number
  availableYears: number[]
  prevYear: number | null
  nextYear: number | null
  settings: {
    coverImage: string | null
    intro: string
    closingMessage: string
    visible: boolean
  }
  stats: {
    totalPhotos: number
    totalTravels: number
    totalBlogs: number
    totalLife: number
    totalEntries: number
    destinationsCount: number
    countriesCount: number
    destinations: string[]
    countries: string[]
  }
  photos: JournalPhotoDTO[]
  travels: JournalTravelDTO[]
  blogs: JournalBlogDTO[]
  life: JournalLifeDTO[]
  featuredPhotos: JournalPhotoDTO[]
  featuredTravels: JournalTravelDTO[]
  featuredBlogs: JournalBlogDTO[]
  featuredLife: JournalLifeDTO[]
  months: MonthBucket[]
}

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

const MONTH_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
]

function yearOf(iso: string): number {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? new Date().getUTCFullYear() : d.getUTCFullYear()
}

function monthOf(iso: string): number {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? 0 : d.getUTCMonth()
}

async function fetchAllPublishedJournal() {
  if (!isDatabaseConfigured()) {
    return {
      photos: [] as JournalPhotoDTO[],
      albums: [] as JournalAlbumDTO[],
      albumLinks: [] as { albumId: string; photoId: string; displayOrder: number }[],
      travels: [] as JournalTravelDTO[],
      blogs: [] as JournalBlogDTO[],
      life: [] as JournalLifeDTO[],
      recapSettings: [] as (typeof schema.journalRecapSettings.$inferSelect)[],
    }
  }

  const db = getDb()
  const [photosRaw, albumsRaw, linksRaw, travelsRaw, blogsRaw, lifeRaw, recapRaw] =
    await Promise.all([
      db
        .select()
        .from(schema.journalPhotos)
        .where(eq(schema.journalPhotos.published, true))
        .orderBy(asc(schema.journalPhotos.displayOrder), desc(schema.journalPhotos.publishedAt)),
      db
        .select()
        .from(schema.journalAlbums)
        .where(eq(schema.journalAlbums.published, true))
        .orderBy(asc(schema.journalAlbums.displayOrder), desc(schema.journalAlbums.createdAt)),
      db
        .select()
        .from(schema.journalAlbumPhotos)
        .orderBy(asc(schema.journalAlbumPhotos.displayOrder)),
      db
        .select()
        .from(schema.journalTravels)
        .where(eq(schema.journalTravels.published, true))
        .orderBy(desc(schema.journalTravels.publishedAt)),
      db
        .select()
        .from(schema.journalBlogs)
        .where(eq(schema.journalBlogs.published, true))
        .orderBy(desc(schema.journalBlogs.publishedAt)),
      db
        .select()
        .from(schema.journalLifeEntries)
        .where(eq(schema.journalLifeEntries.published, true))
        .orderBy(desc(schema.journalLifeEntries.publishedAt)),
      db.select().from(schema.journalRecapSettings),
    ])

  const publishedPhotoIds = new Set(photosRaw.map((p) => p.id))
  const countByAlbum = new Map<string, number>()
  for (const link of linksRaw) {
    if (!publishedPhotoIds.has(link.photoId)) continue
    countByAlbum.set(link.albumId, (countByAlbum.get(link.albumId) ?? 0) + 1)
  }

  const photos: JournalPhotoDTO[] = photosRaw.map((p) => ({
    id: p.id,
    title: p.title,
    caption: p.caption,
    description: p.description,
    imageUrl: p.imageUrl,
    aspectRatio: p.aspectRatio,
    location: p.location,
    city: p.city,
    country: p.country,
    capturedAt: p.capturedAt ? p.capturedAt.toISOString() : null,
    publishedAt: p.publishedAt.toISOString(),
    category: p.category,
    tags: Array.isArray(p.tags) ? p.tags : [],
    featured: p.featured,
    displayOrder: p.displayOrder,
  }))

  const albums: JournalAlbumDTO[] = albumsRaw.map((a) => ({
    id: a.id,
    title: a.title,
    slug: a.slug,
    description: a.description,
    coverImage: a.coverImage || null,
    category: a.category,
    albumDate: a.albumDate ? a.albumDate.toISOString() : null,
    location: a.location,
    city: a.city,
    country: a.country,
    displayOrder: a.displayOrder,
    featured: a.featured,
    photoCount: countByAlbum.get(a.id) ?? 0,
  }))

  const travels: JournalTravelDTO[] = travelsRaw.map((t) => ({
    id: t.id,
    title: t.title,
    slug: t.slug,
    destination: t.destination,
    city: t.city,
    country: t.country,
    startDate: t.startDate ? t.startDate.toISOString() : null,
    endDate: t.endDate ? t.endDate.toISOString() : null,
    publishedAt: t.publishedAt.toISOString(),
    coverImage: t.coverImage || null,
    intro: t.intro,
    story: t.story,
    galleryImages: Array.isArray(t.galleryImages) ? t.galleryImages : [],
    placesVisited: Array.isArray(t.placesVisited) ? t.placesVisited : [],
    experiences: t.experiences,
    observations: t.observations,
    tags: Array.isArray(t.tags) ? t.tags : [],
    featured: t.featured,
  }))

  const blogs: JournalBlogDTO[] = blogsRaw.map((b) => ({
    id: b.id,
    title: b.title,
    slug: b.slug,
    coverImage: b.coverImage || null,
    excerpt: b.excerpt,
    content: b.content,
    category: b.category,
    tags: Array.isArray(b.tags) ? b.tags : [],
    publishedAt: b.publishedAt.toISOString(),
    readingTime: b.readingTime,
    featured: b.featured,
  }))

  const life: JournalLifeDTO[] = lifeRaw.map((l) => ({
    id: l.id,
    title: l.title,
    caption: l.caption,
    notes: l.notes,
    imageUrl: l.imageUrl || null,
    galleryImages: Array.isArray(l.galleryImages) ? l.galleryImages : [],
    location: l.location,
    city: l.city,
    country: l.country,
    entryDate: l.entryDate ? l.entryDate.toISOString() : null,
    publishedAt: l.publishedAt.toISOString(),
    tags: Array.isArray(l.tags) ? l.tags : [],
    featured: l.featured,
  }))

  return {
    photos,
    albums,
    albumLinks: linksRaw.map((l) => ({
      albumId: l.albumId,
      photoId: l.photoId,
      displayOrder: l.displayOrder,
    })),
    travels,
    blogs,
    life,
    recapSettings: recapRaw,
  }
}

const getCachedJournalBundle = unstable_cache(
  async () => fetchAllPublishedJournal(),
  ['public-journal-v1'],
  { tags: [JOURNAL_CACHE_TAG], revalidate: 300 }
)

export async function getPublishedJournalBundle() {
  try {
    return await getCachedJournalBundle()
  } catch (err) {
    console.warn('Journal database query failed, rendering empty state:', err)
    return {
      photos: [] as JournalPhotoDTO[],
      albums: [] as JournalAlbumDTO[],
      albumLinks: [] as { albumId: string; photoId: string; displayOrder: number }[],
      travels: [] as JournalTravelDTO[],
      blogs: [] as JournalBlogDTO[],
      life: [] as JournalLifeDTO[],
      recapSettings: [] as (typeof schema.journalRecapSettings.$inferSelect)[],
    }
  }
}

export function computeYearSummaries(
  bundle: Awaited<ReturnType<typeof getPublishedJournalBundle>>
): JournalYearSummary[] {
  const map = new Map<number, JournalYearSummary>()
  const settingsMap = new Map(bundle.recapSettings.map((s) => [s.year, s]))

  const ensure = (yr: number): JournalYearSummary => {
    let entry = map.get(yr)
    if (!entry) {
      const setting = settingsMap.get(yr)
      entry = {
        year: yr,
        totalEntries: 0,
        photos: 0,
        travels: 0,
        blogs: 0,
        life: 0,
        coverImage: setting?.coverImage || null,
        recapVisible: setting ? setting.visible : true,
      }
      map.set(yr, entry)
    }
    return entry
  }

  for (const p of bundle.photos) {
    const s = ensure(yearOf(p.publishedAt))
    s.photos += 1
    s.totalEntries += 1
    if (!s.coverImage && p.imageUrl) s.coverImage = p.imageUrl
  }
  for (const t of bundle.travels) {
    const s = ensure(yearOf(t.publishedAt))
    s.travels += 1
    s.totalEntries += 1
    if (!s.coverImage && t.coverImage) s.coverImage = t.coverImage
  }
  for (const b of bundle.blogs) {
    const s = ensure(yearOf(b.publishedAt))
    s.blogs += 1
    s.totalEntries += 1
    if (!s.coverImage && b.coverImage) s.coverImage = b.coverImage
  }
  for (const l of bundle.life) {
    const s = ensure(yearOf(l.publishedAt))
    s.life += 1
    s.totalEntries += 1
    if (!s.coverImage && l.imageUrl) s.coverImage = l.imageUrl
  }

  return Array.from(map.values()).sort((a, b) => b.year - a.year)
}

export async function getJournalHomeData() {
  const bundle = await getPublishedJournalBundle()
  const years = computeYearSummaries(bundle)
  const featuredPhoto =
    bundle.photos.find((p) => p.featured) ?? bundle.photos[0] ?? null

  return {
    featuredPhoto,
    featuredTravels: bundle.travels.filter((t) => t.featured).slice(0, 3),
    recentTravels: bundle.travels.slice(0, 4),
    recentPhotos: bundle.photos.slice(0, 9),
    albums: bundle.albums.slice(0, 6),
    recentBlogs: bundle.blogs.slice(0, 4),
    recentLife: bundle.life.slice(0, 6),
    years,
    totals: {
      photos: bundle.photos.length,
      albums: bundle.albums.length,
      travels: bundle.travels.length,
      blogs: bundle.blogs.length,
      life: bundle.life.length,
    },
  }
}

export async function getJournalAlbumBySlug(slug: string) {
  const bundle = await getPublishedJournalBundle()
  const album = bundle.albums.find((a) => a.slug === slug)
  if (!album) return null

  const photoMap = new Map(bundle.photos.map((p) => [p.id, p]))
  const photos = bundle.albumLinks
    .filter((l) => l.albumId === album.id)
    .sort((a, b) => a.displayOrder - b.displayOrder)
    .map((l) => photoMap.get(l.photoId))
    .filter((p): p is JournalPhotoDTO => Boolean(p))

  const otherAlbums = bundle.albums.filter((a) => a.id !== album.id).slice(0, 4)
  return { album, photos, otherAlbums }
}

export async function getJournalTravelBySlug(slug: string) {
  const bundle = await getPublishedJournalBundle()
  const travel = bundle.travels.find((t) => t.slug === slug)
  if (!travel) return null

  const related = bundle.travels.filter((t) => t.id !== travel.id).slice(0, 3)
  return { travel, related }
}

export async function getJournalBlogBySlug(slug: string) {
  const bundle = await getPublishedJournalBundle()
  const blog = bundle.blogs.find((b) => b.slug === slug)
  if (!blog) return null

  const related = bundle.blogs.filter((b) => b.id !== blog.id).slice(0, 3)
  return { blog, related }
}

export async function getJournalYearData(year: number): Promise<JournalRecapPayload | null> {
  if (!Number.isInteger(year) || year < 2000 || year > 2100) return null

  const bundle = await getPublishedJournalBundle()
  const allYears = computeYearSummaries(bundle).map((y) => y.year).sort((a, b) => a - b)

  const photos = bundle.photos.filter((p) => yearOf(p.publishedAt) === year)
  const travels = bundle.travels.filter((t) => yearOf(t.publishedAt) === year)
  const blogs = bundle.blogs.filter((b) => yearOf(b.publishedAt) === year)
  const life = bundle.life.filter((l) => yearOf(l.publishedAt) === year)

  const totalEntries = photos.length + travels.length + blogs.length + life.length
  if (totalEntries === 0) return null

  const setting = bundle.recapSettings.find((s) => s.year === year)

  const destSet = new Set<string>()
  const countrySet = new Set<string>()
  for (const t of travels) {
    if (t.destination.trim()) destSet.add(t.destination.trim())
    if (t.country.trim()) countrySet.add(t.country.trim())
  }
  for (const p of photos) {
    if (p.city.trim()) destSet.add(p.city.trim())
    if (p.country.trim()) countrySet.add(p.country.trim())
  }
  for (const l of life) {
    if (l.city.trim()) destSet.add(l.city.trim())
    if (l.country.trim()) countrySet.add(l.country.trim())
  }

  const pickByIds = <T extends { id: string; featured: boolean }>(
    all: T[],
    ids: string[] | undefined,
    fallbackLimit: number
  ): T[] => {
    if (ids && ids.length > 0) {
      const idSet = new Set(ids)
      const picked = all.filter((x) => idSet.has(x.id))
      if (picked.length > 0) return picked
    }
    const starred = all.filter((x) => x.featured)
    return starred.length > 0 ? starred.slice(0, fallbackLimit) : all.slice(0, fallbackLimit)
  }

  const months: MonthBucket[] = MONTH_NAMES.map((name, idx) => ({
    monthIndex: idx,
    monthName: name,
    shortName: MONTH_SHORT[idx],
    count: 0,
    entries: [],
  }))

  const pushEntry = (iso: string, entry: TimelineEntry) => {
    const m = months[monthOf(iso)]
    if (m) {
      m.entries.push(entry)
      m.count += 1
    }
  }

  for (const p of photos) {
    pushEntry(p.publishedAt, {
      id: p.id,
      kind: 'photo',
      title: p.title,
      subtitle: p.caption || p.category,
      date: p.capturedAt || p.publishedAt,
      href: '/journal/photography',
      imageUrl: p.imageUrl,
      location: [p.city, p.country].filter(Boolean).join(', ') || p.location,
      featured: p.featured,
    })
  }
  for (const t of travels) {
    pushEntry(t.publishedAt, {
      id: t.id,
      kind: 'travel',
      title: t.title,
      subtitle: t.destination,
      date: t.startDate || t.publishedAt,
      href: `/journal/travel/${t.slug}`,
      imageUrl: t.coverImage,
      location: [t.city, t.country].filter(Boolean).join(', ') || t.destination,
      featured: t.featured,
    })
  }
  for (const b of blogs) {
    pushEntry(b.publishedAt, {
      id: b.id,
      kind: 'blog',
      title: b.title,
      subtitle: b.excerpt || b.category,
      date: b.publishedAt,
      href: `/journal/blogs/${b.slug}`,
      imageUrl: b.coverImage,
      location: `${b.readingTime} min read`,
      featured: b.featured,
    })
  }
  for (const l of life) {
    pushEntry(l.publishedAt, {
      id: l.id,
      kind: 'life',
      title: l.title,
      subtitle: l.caption,
      date: l.entryDate || l.publishedAt,
      href: '/journal/life-lately',
      imageUrl: l.imageUrl,
      location: [l.city, l.country].filter(Boolean).join(', ') || l.location,
      featured: l.featured,
    })
  }

  for (const m of months) {
    m.entries.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  }

  const yrIdx = allYears.indexOf(year)
  const prevYear = yrIdx > 0 ? allYears[yrIdx - 1] : null
  const nextYear = yrIdx >= 0 && yrIdx < allYears.length - 1 ? allYears[yrIdx + 1] : null

  const defaultCover =
    setting?.coverImage ||
    photos.find((p) => p.featured)?.imageUrl ||
    travels.find((t) => t.coverImage)?.coverImage ||
    photos[0]?.imageUrl ||
    blogs.find((b) => b.coverImage)?.coverImage ||
    life.find((l) => l.imageUrl)?.imageUrl ||
    null

  return {
    year,
    availableYears: [...allYears].sort((a, b) => b - a),
    prevYear,
    nextYear,
    settings: {
      coverImage: defaultCover,
      intro: setting?.intro || '',
      closingMessage: setting?.closingMessage || '',
      visible: setting ? setting.visible : true,
    },
    stats: {
      totalPhotos: photos.length,
      totalTravels: travels.length,
      totalBlogs: blogs.length,
      totalLife: life.length,
      totalEntries,
      destinationsCount: destSet.size,
      countriesCount: countrySet.size,
      destinations: Array.from(destSet),
      countries: Array.from(countrySet),
    },
    photos,
    travels,
    blogs,
    life,
    featuredPhotos: pickByIds(photos, setting?.featuredPhotoIds, 6),
    featuredTravels: pickByIds(travels, setting?.featuredTravelIds, 3),
    featuredBlogs: pickByIds(blogs, setting?.featuredBlogIds, 3),
    featuredLife: pickByIds(life, setting?.featuredLifeIds, 4),
    months,
  }
}
