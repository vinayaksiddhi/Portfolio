import { asc, desc } from 'drizzle-orm'
import { getDb, schema } from '@/db'
import { requireAdmin } from './auth-guard'

export async function getJournalAdminOverview() {
  await requireAdmin()
  const db = getDb()

  const [photos, albums, travels, blogs, life, recaps] = await Promise.all([
    db.select().from(schema.journalPhotos).orderBy(desc(schema.journalPhotos.publishedAt)),
    db.select().from(schema.journalAlbums).orderBy(asc(schema.journalAlbums.displayOrder)),
    db.select().from(schema.journalTravels).orderBy(desc(schema.journalTravels.publishedAt)),
    db.select().from(schema.journalBlogs).orderBy(desc(schema.journalBlogs.publishedAt)),
    db.select().from(schema.journalLifeEntries).orderBy(desc(schema.journalLifeEntries.publishedAt)),
    db.select().from(schema.journalRecapSettings),
  ])

  const yearsSet = new Set<number>()
  for (const r of [...photos, ...travels, ...blogs, ...life]) {
    if (r.published) {
      yearsSet.add(r.publishedAt.getUTCFullYear())
    }
  }
  const availableYears = Array.from(yearsSet).sort((a, b) => b - a)

  return {
    stats: {
      photosTotal: photos.length,
      photosPublished: photos.filter((p) => p.published).length,
      albumsTotal: albums.length,
      travelsTotal: travels.length,
      travelsPublished: travels.filter((t) => t.published).length,
      blogsTotal: blogs.length,
      blogsPublished: blogs.filter((b) => b.published).length,
      lifeTotal: life.length,
      lifePublished: life.filter((l) => l.published).length,
      recapYears: availableYears.length,
    },
    availableYears,
    recapsCount: recaps.length,
    recentEntries: [
      ...photos.slice(0, 4).map((p) => ({
        id: p.id,
        kind: 'Photography' as const,
        title: p.title,
        published: p.published,
        date: p.publishedAt.toISOString(),
        href: '/admin/journal/photography',
      })),
      ...travels.slice(0, 4).map((t) => ({
        id: t.id,
        kind: 'Travel' as const,
        title: t.title,
        published: t.published,
        date: t.publishedAt.toISOString(),
        href: '/admin/journal/travel',
      })),
      ...blogs.slice(0, 4).map((b) => ({
        id: b.id,
        kind: 'Blog' as const,
        title: b.title,
        published: b.published,
        date: b.publishedAt.toISOString(),
        href: '/admin/journal/blogs',
      })),
      ...life.slice(0, 4).map((l) => ({
        id: l.id,
        kind: 'Life Lately' as const,
        title: l.title,
        published: l.published,
        date: l.publishedAt.toISOString(),
        href: '/admin/journal/life-lately',
      })),
    ]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 10),
  }
}

export async function getAllJournalPhotosAdmin() {
  await requireAdmin()
  const db = getDb()
  const rows = await db
    .select()
    .from(schema.journalPhotos)
    .orderBy(asc(schema.journalPhotos.displayOrder), desc(schema.journalPhotos.publishedAt))
  return rows.map((p) => ({
    ...p,
    capturedAt: p.capturedAt ? p.capturedAt.toISOString() : null,
    publishedAt: p.publishedAt.toISOString(),
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  }))
}

export async function getAllJournalAlbumsAdmin() {
  await requireAdmin()
  const db = getDb()
  const [albums, links] = await Promise.all([
    db
      .select()
      .from(schema.journalAlbums)
      .orderBy(asc(schema.journalAlbums.displayOrder), desc(schema.journalAlbums.createdAt)),
    db
      .select()
      .from(schema.journalAlbumPhotos)
      .orderBy(asc(schema.journalAlbumPhotos.displayOrder)),
  ])
  return albums.map((a) => ({
    ...a,
    albumDate: a.albumDate ? a.albumDate.toISOString() : null,
    createdAt: a.createdAt.toISOString(),
    updatedAt: a.updatedAt.toISOString(),
    photoIds: links.filter((l) => l.albumId === a.id).map((l) => l.photoId),
  }))
}

export async function getAllJournalTravelsAdmin() {
  await requireAdmin()
  const db = getDb()
  const rows = await db
    .select()
    .from(schema.journalTravels)
    .orderBy(desc(schema.journalTravels.publishedAt))
  return rows.map((t) => ({
    ...t,
    startDate: t.startDate ? t.startDate.toISOString() : null,
    endDate: t.endDate ? t.endDate.toISOString() : null,
    publishedAt: t.publishedAt.toISOString(),
    createdAt: t.createdAt.toISOString(),
    updatedAt: t.updatedAt.toISOString(),
  }))
}

export async function getAllJournalBlogsAdmin() {
  await requireAdmin()
  const db = getDb()
  const rows = await db
    .select()
    .from(schema.journalBlogs)
    .orderBy(desc(schema.journalBlogs.publishedAt))
  return rows.map((b) => ({
    ...b,
    publishedAt: b.publishedAt.toISOString(),
    createdAt: b.createdAt.toISOString(),
    updatedAt: b.updatedAt.toISOString(),
  }))
}

export async function getAllJournalLifeAdmin() {
  await requireAdmin()
  const db = getDb()
  const rows = await db
    .select()
    .from(schema.journalLifeEntries)
    .orderBy(desc(schema.journalLifeEntries.publishedAt))
  return rows.map((l) => ({
    ...l,
    entryDate: l.entryDate ? l.entryDate.toISOString() : null,
    publishedAt: l.publishedAt.toISOString(),
    createdAt: l.createdAt.toISOString(),
    updatedAt: l.updatedAt.toISOString(),
  }))
}

export async function getJournalRecapsAdmin() {
  await requireAdmin()
  const db = getDb()
  const [photos, travels, blogs, life, settings] = await Promise.all([
    db.select().from(schema.journalPhotos).orderBy(desc(schema.journalPhotos.publishedAt)),
    db.select().from(schema.journalTravels).orderBy(desc(schema.journalTravels.publishedAt)),
    db.select().from(schema.journalBlogs).orderBy(desc(schema.journalBlogs.publishedAt)),
    db.select().from(schema.journalLifeEntries).orderBy(desc(schema.journalLifeEntries.publishedAt)),
    db.select().from(schema.journalRecapSettings),
  ])

  const yearSet = new Set<number>()
  for (const r of [...photos, ...travels, ...blogs, ...life]) {
    if (r.published) yearSet.add(r.publishedAt.getUTCFullYear())
  }
  for (const s of settings) yearSet.add(s.year)
  const years = Array.from(yearSet).sort((a, b) => b - a)

  return {
    years,
    settings: settings.map((s) => ({ ...s, updatedAt: s.updatedAt.toISOString() })),
    photos: photos
      .filter((p) => p.published)
      .map((p) => ({
        id: p.id,
        title: p.title,
        imageUrl: p.imageUrl,
        year: p.publishedAt.getUTCFullYear(),
      })),
    travels: travels
      .filter((t) => t.published)
      .map((t) => ({ id: t.id, title: t.title, year: t.publishedAt.getUTCFullYear() })),
    blogs: blogs
      .filter((b) => b.published)
      .map((b) => ({ id: b.id, title: b.title, year: b.publishedAt.getUTCFullYear() })),
    life: life
      .filter((l) => l.published)
      .map((l) => ({ id: l.id, title: l.title, year: l.publishedAt.getUTCFullYear() })),
  }
}

export async function getAllJournalEntriesAdmin() {
  await requireAdmin()
  const db = getDb()
  const [photos, travels, blogs, life] = await Promise.all([
    db.select().from(schema.journalPhotos),
    db.select().from(schema.journalTravels),
    db.select().from(schema.journalBlogs),
    db.select().from(schema.journalLifeEntries),
  ])

  return [
    ...photos.map((p) => ({
      id: p.id,
      kind: 'photo' as const,
      kindLabel: 'Photography',
      title: p.title,
      subtitle: p.category,
      published: p.published,
      featured: p.featured,
      year: p.publishedAt.getUTCFullYear(),
      publishedAt: p.publishedAt.toISOString(),
      imageUrl: p.imageUrl,
      editHref: '/admin/journal/photography',
      publicHref: '/journal/photography',
    })),
    ...travels.map((t) => ({
      id: t.id,
      kind: 'travel' as const,
      kindLabel: 'Travel',
      title: t.title,
      subtitle: t.destination,
      published: t.published,
      featured: t.featured,
      year: t.publishedAt.getUTCFullYear(),
      publishedAt: t.publishedAt.toISOString(),
      imageUrl: t.coverImage,
      editHref: '/admin/journal/travel',
      publicHref: `/journal/travel/${t.slug}`,
    })),
    ...blogs.map((b) => ({
      id: b.id,
      kind: 'blog' as const,
      kindLabel: 'Blog',
      title: b.title,
      subtitle: b.category,
      published: b.published,
      featured: b.featured,
      year: b.publishedAt.getUTCFullYear(),
      publishedAt: b.publishedAt.toISOString(),
      imageUrl: b.coverImage,
      editHref: '/admin/journal/blogs',
      publicHref: `/journal/blogs/${b.slug}`,
    })),
    ...life.map((l) => ({
      id: l.id,
      kind: 'life' as const,
      kindLabel: 'Life Lately',
      title: l.title,
      subtitle: l.location || l.caption,
      published: l.published,
      featured: l.featured,
      year: l.publishedAt.getUTCFullYear(),
      publishedAt: l.publishedAt.toISOString(),
      imageUrl: l.imageUrl,
      editHref: '/admin/journal/life-lately',
      publicHref: '/journal/life-lately',
    })),
  ].sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
}
