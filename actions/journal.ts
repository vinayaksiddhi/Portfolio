'use server'

import { revalidatePath, revalidateTag } from 'next/cache'
import { eq, inArray } from 'drizzle-orm'
import { del } from '@vercel/blob'
import { z } from 'zod'
import { getDb, schema } from '@/db'
import { requireAdmin } from '@/lib/auth-guard'
import { recordAudit } from '@/lib/audit'
import { JOURNAL_CACHE_TAG } from '@/lib/journal-data'
import { extractPrivateBlobPath, isVercelBlobUrl } from '@/lib/url'
import { idSchema } from '@/lib/validators'
import {
  estimateReadingTimeMinutes,
  journalAlbumInputSchema,
  journalBlogInputSchema,
  journalLifeInputSchema,
  journalPhotoInputSchema,
  journalRecapSettingsSchema,
  journalTravelInputSchema,
} from '@/lib/journal-validators'
import type { ActionResult } from './admin'

function formatZodError(error: z.ZodError): ActionResult {
  const fieldErrors: Record<string, string> = {}
  for (const issue of error.issues) {
    const key = issue.path.join('.') || 'form'
    if (!fieldErrors[key]) fieldErrors[key] = issue.message
  }
  return {
    ok: false,
    error: error.issues[0]?.message || 'Validation failed.',
    fieldErrors,
  }
}

function refreshJournalCache() {
  revalidateTag(JOURNAL_CACHE_TAG, 'max')
  revalidatePath('/journal', 'layout')
  revalidatePath('/admin/journal', 'layout')
}

async function cleanupOrphanBlob(url: string | null | undefined) {
  const token = process.env.BLOB_READ_WRITE_TOKEN?.trim()
  if (!url || !isVercelBlobUrl(url) || !token) return
  try {
    const privatePath = extractPrivateBlobPath(url)
    await del(privatePath || url, { token })
  } catch (err) {
    console.warn('Journal blob cleanup warning (non-fatal):', err)
  }
}

function toError(err: unknown, fallback: string): ActionResult {
  const message = err instanceof Error ? err.message : fallback
  if (message.includes('duplicate key') || message.includes('unique')) {
    return { ok: false, error: 'An entry with that slug already exists.' }
  }
  if (message.startsWith('Unauthorized')) {
    return { ok: false, error: 'Your admin session expired. Please sign in again.' }
  }
  return { ok: false, error: fallback }
}

const reorderSchema = z.object({ orderedIds: z.array(idSchema).min(1).max(500) })

/* -------------------------------------------------------------------------- */
/*  Photography                                                               */
/* -------------------------------------------------------------------------- */

export async function createJournalPhotoAction(raw: unknown): Promise<ActionResult<{ id: string }>> {
  const session = await requireAdmin()
  const parsed = journalPhotoInputSchema.safeParse(raw)
  if (!parsed.success) return formatZodError(parsed.error) as ActionResult<{ id: string }>

  try {
    const db = getDb()
    const [created] = await db
      .insert(schema.journalPhotos)
      .values({ ...parsed.data, updatedAt: new Date() })
      .returning({ id: schema.journalPhotos.id })

    await recordAudit({
      entityType: 'journal_photo',
      entityId: created.id,
      action: 'create',
      summary: `Uploaded photo "${parsed.data.title}"`,
      actorEmail: session.user.email,
    })
    refreshJournalCache()
    return { ok: true, message: 'Photograph saved.', data: { id: created.id } }
  } catch (err) {
    return toError(err, 'Failed to save photograph.') as ActionResult<{ id: string }>
  }
}

export async function bulkCreateJournalPhotosAction(
  items: unknown[]
): Promise<ActionResult<{ count: number }>> {
  const session = await requireAdmin()
  const parsed = z.array(journalPhotoInputSchema).min(1).max(40).safeParse(items)
  if (!parsed.success) return formatZodError(parsed.error) as ActionResult<{ count: number }>

  try {
    const db = getDb()
    await db
      .insert(schema.journalPhotos)
      .values(parsed.data.map((item) => ({ ...item, updatedAt: new Date() })))

    await recordAudit({
      entityType: 'journal_photo',
      entityId: 'batch',
      action: 'create',
      summary: `Bulk uploaded ${parsed.data.length} photographs`,
      actorEmail: session.user.email,
    })
    refreshJournalCache()
    return {
      ok: true,
      message: `${parsed.data.length} photographs added.`,
      data: { count: parsed.data.length },
    }
  } catch (err) {
    return toError(err, 'Bulk upload save failed.') as ActionResult<{ count: number }>
  }
}

export async function updateJournalPhotoAction(id: string, raw: unknown): Promise<ActionResult> {
  const session = await requireAdmin()
  const idCheck = idSchema.safeParse(id)
  if (!idCheck.success) return { ok: false, error: 'Invalid photo ID.' }
  const parsed = journalPhotoInputSchema.safeParse(raw)
  if (!parsed.success) return formatZodError(parsed.error)

  try {
    const db = getDb()
    const [existing] = await db
      .select()
      .from(schema.journalPhotos)
      .where(eq(schema.journalPhotos.id, idCheck.data))
      .limit(1)
    if (!existing) return { ok: false, error: 'Photograph not found.' }

    await db
      .update(schema.journalPhotos)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(eq(schema.journalPhotos.id, idCheck.data))

    if (existing.imageUrl && existing.imageUrl !== parsed.data.imageUrl) {
      await cleanupOrphanBlob(existing.imageUrl)
    }

    await recordAudit({
      entityType: 'journal_photo',
      entityId: idCheck.data,
      action: 'update',
      summary: `Updated photo "${parsed.data.title}"`,
      actorEmail: session.user.email,
    })
    refreshJournalCache()
    return { ok: true, message: 'Photograph updated.' }
  } catch (err) {
    return toError(err, 'Failed to update photograph.')
  }
}

export async function deleteJournalPhotoAction(id: string): Promise<ActionResult> {
  const session = await requireAdmin()
  const idCheck = idSchema.safeParse(id)
  if (!idCheck.success) return { ok: false, error: 'Invalid photo ID.' }

  try {
    const db = getDb()
    const [removed] = await db
      .delete(schema.journalPhotos)
      .where(eq(schema.journalPhotos.id, idCheck.data))
      .returning()
    if (!removed) return { ok: false, error: 'Photograph not found.' }

    await cleanupOrphanBlob(removed.imageUrl)
    await recordAudit({
      entityType: 'journal_photo',
      entityId: idCheck.data,
      action: 'delete',
      summary: `Deleted photo "${removed.title}"`,
      actorEmail: session.user.email,
    })
    refreshJournalCache()
    return { ok: true, message: 'Photograph deleted.' }
  } catch (err) {
    return toError(err, 'Failed to delete photograph.')
  }
}

export async function toggleJournalPhotoPublishedAction(id: string, published: boolean): Promise<ActionResult> {
  const session = await requireAdmin()
  const idCheck = idSchema.safeParse(id)
  if (!idCheck.success) return { ok: false, error: 'Invalid photo ID.' }
  try {
    const db = getDb()
    await db
      .update(schema.journalPhotos)
      .set({ published, updatedAt: new Date() })
      .where(eq(schema.journalPhotos.id, idCheck.data))
    await recordAudit({
      entityType: 'journal_photo',
      entityId: idCheck.data,
      action: published ? 'publish' : 'unpublish',
      summary: `${published ? 'Published' : 'Unpublished'} photograph`,
      actorEmail: session.user.email,
    })
    refreshJournalCache()
    return { ok: true, message: published ? 'Photo published.' : 'Photo moved to draft.' }
  } catch (err) {
    return toError(err, 'Failed to update status.')
  }
}

export async function bulkSetJournalPhotosPublishedAction(
  ids: string[],
  published: boolean
): Promise<ActionResult<{ count: number }>> {
  const session = await requireAdmin()
  const parsed = z.object({ ids: z.array(idSchema).min(1).max(200), published: z.boolean() }).safeParse({
    ids,
    published,
  })
  if (!parsed.success) return formatZodError(parsed.error) as ActionResult<{ count: number }>

  try {
    const db = getDb()
    await db
      .update(schema.journalPhotos)
      .set({ published: parsed.data.published, updatedAt: new Date() })
      .where(inArray(schema.journalPhotos.id, parsed.data.ids))

    await recordAudit({
      entityType: 'journal_photo',
      entityId: 'batch',
      action: parsed.data.published ? 'publish' : 'unpublish',
      summary: `${parsed.data.published ? 'Published' : 'Unpublished'} ${parsed.data.ids.length} photographs`,
      actorEmail: session.user.email,
    })
    refreshJournalCache()
    return {
      ok: true,
      message: `${parsed.data.ids.length} photograph${parsed.data.ids.length === 1 ? '' : 's'} ${parsed.data.published ? 'published' : 'moved to draft'}.`,
      data: { count: parsed.data.ids.length },
    }
  } catch (err) {
    return toError(err, 'Failed to update photo status.') as ActionResult<{ count: number }>
  }
}

export async function reorderJournalPhotosAction(orderedIds: string[]): Promise<ActionResult> {
  const session = await requireAdmin()
  const parsed = reorderSchema.safeParse({ orderedIds })
  if (!parsed.success) return formatZodError(parsed.error)
  try {
    const db = getDb()
    await Promise.all(
      parsed.data.orderedIds.map((itemId, idx) =>
        db
          .update(schema.journalPhotos)
          .set({ displayOrder: idx, updatedAt: new Date() })
          .where(eq(schema.journalPhotos.id, itemId))
      )
    )
    await recordAudit({
      entityType: 'journal_photo',
      entityId: 'batch',
      action: 'reorder',
      summary: `Reordered ${parsed.data.orderedIds.length} photographs`,
      actorEmail: session.user.email,
    })
    refreshJournalCache()
    return { ok: true, message: 'Photo order updated.' }
  } catch (err) {
    return toError(err, 'Failed to reorder photos.')
  }
}

/* -------------------------------------------------------------------------- */
/*  Albums                                                                    */
/* -------------------------------------------------------------------------- */

export async function createJournalAlbumAction(raw: unknown): Promise<ActionResult<{ id: string }>> {
  const session = await requireAdmin()
  const parsed = journalAlbumInputSchema.safeParse(raw)
  if (!parsed.success) return formatZodError(parsed.error) as ActionResult<{ id: string }>

  try {
    const db = getDb()
    const [created] = await db
      .insert(schema.journalAlbums)
      .values({ ...parsed.data, updatedAt: new Date() })
      .returning({ id: schema.journalAlbums.id })
    await recordAudit({
      entityType: 'journal_album',
      entityId: created.id,
      action: 'create',
      summary: `Created album "${parsed.data.title}"`,
      actorEmail: session.user.email,
    })
    refreshJournalCache()
    return { ok: true, message: 'Album created.', data: { id: created.id } }
  } catch (err) {
    return toError(err, 'Failed to create album.') as ActionResult<{ id: string }>
  }
}

export async function updateJournalAlbumAction(id: string, raw: unknown): Promise<ActionResult> {
  const session = await requireAdmin()
  const idCheck = idSchema.safeParse(id)
  if (!idCheck.success) return { ok: false, error: 'Invalid album ID.' }
  const parsed = journalAlbumInputSchema.safeParse(raw)
  if (!parsed.success) return formatZodError(parsed.error)

  try {
    const db = getDb()
    const [existing] = await db
      .select()
      .from(schema.journalAlbums)
      .where(eq(schema.journalAlbums.id, idCheck.data))
      .limit(1)
    if (!existing) return { ok: false, error: 'Album not found.' }

    await db
      .update(schema.journalAlbums)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(eq(schema.journalAlbums.id, idCheck.data))

    await recordAudit({
      entityType: 'journal_album',
      entityId: idCheck.data,
      action: 'update',
      summary: `Updated album "${parsed.data.title}"`,
      actorEmail: session.user.email,
    })
    refreshJournalCache()
    return { ok: true, message: 'Album updated.' }
  } catch (err) {
    return toError(err, 'Failed to update album.')
  }
}

export async function deleteJournalAlbumAction(id: string): Promise<ActionResult> {
  const session = await requireAdmin()
  const idCheck = idSchema.safeParse(id)
  if (!idCheck.success) return { ok: false, error: 'Invalid album ID.' }
  try {
    const db = getDb()
    const [removed] = await db
      .delete(schema.journalAlbums)
      .where(eq(schema.journalAlbums.id, idCheck.data))
      .returning()
    if (!removed) return { ok: false, error: 'Album not found.' }
    await recordAudit({
      entityType: 'journal_album',
      entityId: idCheck.data,
      action: 'delete',
      summary: `Deleted album "${removed.title}"`,
      actorEmail: session.user.email,
    })
    refreshJournalCache()
    return { ok: true, message: 'Album deleted (photos preserved).' }
  } catch (err) {
    return toError(err, 'Failed to delete album.')
  }
}

export async function toggleJournalAlbumPublishedAction(id: string, published: boolean): Promise<ActionResult> {
  const session = await requireAdmin()
  const idCheck = idSchema.safeParse(id)
  if (!idCheck.success) return { ok: false, error: 'Invalid album ID.' }
  try {
    const db = getDb()
    await db
      .update(schema.journalAlbums)
      .set({ published, updatedAt: new Date() })
      .where(eq(schema.journalAlbums.id, idCheck.data))
    await recordAudit({
      entityType: 'journal_album',
      entityId: idCheck.data,
      action: published ? 'publish' : 'unpublish',
      summary: `${published ? 'Published' : 'Unpublished'} album`,
      actorEmail: session.user.email,
    })
    refreshJournalCache()
    return { ok: true, message: published ? 'Album published.' : 'Album set to draft.' }
  } catch (err) {
    return toError(err, 'Failed to update album status.')
  }
}

export async function setAlbumPhotosAction(
  albumId: string,
  orderedPhotoIds: string[]
): Promise<ActionResult> {
  const session = await requireAdmin()
  const idCheck = idSchema.safeParse(albumId)
  if (!idCheck.success) return { ok: false, error: 'Invalid album ID.' }
  const idsCheck = z.array(idSchema).max(200).safeParse(orderedPhotoIds)
  if (!idsCheck.success) return { ok: false, error: 'Invalid photo selection.' }

  try {
    const db = getDb()
    await db
      .delete(schema.journalAlbumPhotos)
      .where(eq(schema.journalAlbumPhotos.albumId, idCheck.data))

    if (idsCheck.data.length > 0) {
      await db.insert(schema.journalAlbumPhotos).values(
        idsCheck.data.map((photoId, idx) => ({
          albumId: idCheck.data,
          photoId,
          displayOrder: idx,
        }))
      )
    }

    await recordAudit({
      entityType: 'journal_album',
      entityId: idCheck.data,
      action: 'update',
      summary: `Updated album photo list (${idsCheck.data.length} photos)`,
      actorEmail: session.user.email,
    })
    refreshJournalCache()
    return { ok: true, message: 'Album photos saved.' }
  } catch (err) {
    return toError(err, 'Failed to update album photos.')
  }
}

/* -------------------------------------------------------------------------- */
/*  Travel Diaries                                                            */
/* -------------------------------------------------------------------------- */

export async function createJournalTravelAction(raw: unknown): Promise<ActionResult<{ id: string }>> {
  const session = await requireAdmin()
  const parsed = journalTravelInputSchema.safeParse(raw)
  if (!parsed.success) return formatZodError(parsed.error) as ActionResult<{ id: string }>

  try {
    const db = getDb()
    const [created] = await db
      .insert(schema.journalTravels)
      .values({ ...parsed.data, updatedAt: new Date() })
      .returning({ id: schema.journalTravels.id })
    await recordAudit({
      entityType: 'journal_travel',
      entityId: created.id,
      action: 'create',
      summary: `Created travel diary "${parsed.data.title}"`,
      actorEmail: session.user.email,
    })
    refreshJournalCache()
    return { ok: true, message: 'Travel diary created.', data: { id: created.id } }
  } catch (err) {
    return toError(err, 'Failed to create travel diary.') as ActionResult<{ id: string }>
  }
}

export async function updateJournalTravelAction(id: string, raw: unknown): Promise<ActionResult> {
  const session = await requireAdmin()
  const idCheck = idSchema.safeParse(id)
  if (!idCheck.success) return { ok: false, error: 'Invalid ID.' }
  const parsed = journalTravelInputSchema.safeParse(raw)
  if (!parsed.success) return formatZodError(parsed.error)

  try {
    const db = getDb()
    const [existing] = await db
      .select()
      .from(schema.journalTravels)
      .where(eq(schema.journalTravels.id, idCheck.data))
      .limit(1)
    if (!existing) return { ok: false, error: 'Travel diary not found.' }

    await db
      .update(schema.journalTravels)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(eq(schema.journalTravels.id, idCheck.data))

    if (existing.coverImage && existing.coverImage !== parsed.data.coverImage) {
      await cleanupOrphanBlob(existing.coverImage)
    }

    await recordAudit({
      entityType: 'journal_travel',
      entityId: idCheck.data,
      action: 'update',
      summary: `Updated travel diary "${parsed.data.title}"`,
      actorEmail: session.user.email,
    })
    refreshJournalCache()
    return { ok: true, message: 'Travel diary updated.' }
  } catch (err) {
    return toError(err, 'Failed to update travel diary.')
  }
}

export async function deleteJournalTravelAction(id: string): Promise<ActionResult> {
  const session = await requireAdmin()
  const idCheck = idSchema.safeParse(id)
  if (!idCheck.success) return { ok: false, error: 'Invalid ID.' }
  try {
    const db = getDb()
    const [removed] = await db
      .delete(schema.journalTravels)
      .where(eq(schema.journalTravels.id, idCheck.data))
      .returning()
    if (!removed) return { ok: false, error: 'Travel diary not found.' }

    await cleanupOrphanBlob(removed.coverImage)
    for (const g of removed.galleryImages ?? []) {
      await cleanupOrphanBlob(g.url)
    }

    await recordAudit({
      entityType: 'journal_travel',
      entityId: idCheck.data,
      action: 'delete',
      summary: `Deleted travel diary "${removed.title}"`,
      actorEmail: session.user.email,
    })
    refreshJournalCache()
    return { ok: true, message: 'Travel diary deleted.' }
  } catch (err) {
    return toError(err, 'Failed to delete travel diary.')
  }
}

export async function toggleJournalTravelPublishedAction(id: string, published: boolean): Promise<ActionResult> {
  const session = await requireAdmin()
  const idCheck = idSchema.safeParse(id)
  if (!idCheck.success) return { ok: false, error: 'Invalid ID.' }
  try {
    const db = getDb()
    await db
      .update(schema.journalTravels)
      .set({ published, updatedAt: new Date() })
      .where(eq(schema.journalTravels.id, idCheck.data))
    await recordAudit({
      entityType: 'journal_travel',
      entityId: idCheck.data,
      action: published ? 'publish' : 'unpublish',
      summary: `${published ? 'Published' : 'Unpublished'} travel diary`,
      actorEmail: session.user.email,
    })
    refreshJournalCache()
    return { ok: true, message: published ? 'Story published.' : 'Story moved to draft.' }
  } catch (err) {
    return toError(err, 'Failed to update status.')
  }
}

/* -------------------------------------------------------------------------- */
/*  Blogs & Thoughts                                                          */
/* -------------------------------------------------------------------------- */

export async function createJournalBlogAction(raw: unknown): Promise<ActionResult<{ id: string }>> {
  const session = await requireAdmin()
  const parsed = journalBlogInputSchema.safeParse(raw)
  if (!parsed.success) return formatZodError(parsed.error) as ActionResult<{ id: string }>

  try {
    const db = getDb()
    const readingTime = parsed.data.readingTime || estimateReadingTimeMinutes(parsed.data.content)
    const [created] = await db
      .insert(schema.journalBlogs)
      .values({ ...parsed.data, readingTime, updatedAt: new Date() })
      .returning({ id: schema.journalBlogs.id })
    await recordAudit({
      entityType: 'journal_blog',
      entityId: created.id,
      action: 'create',
      summary: `Created blog post "${parsed.data.title}"`,
      actorEmail: session.user.email,
    })
    refreshJournalCache()
    return { ok: true, message: 'Blog post created.', data: { id: created.id } }
  } catch (err) {
    return toError(err, 'Failed to create blog post.') as ActionResult<{ id: string }>
  }
}

export async function updateJournalBlogAction(id: string, raw: unknown): Promise<ActionResult> {
  const session = await requireAdmin()
  const idCheck = idSchema.safeParse(id)
  if (!idCheck.success) return { ok: false, error: 'Invalid ID.' }
  const parsed = journalBlogInputSchema.safeParse(raw)
  if (!parsed.success) return formatZodError(parsed.error)

  try {
    const db = getDb()
    const [existing] = await db
      .select()
      .from(schema.journalBlogs)
      .where(eq(schema.journalBlogs.id, idCheck.data))
      .limit(1)
    if (!existing) return { ok: false, error: 'Blog post not found.' }

    const readingTime = parsed.data.readingTime || estimateReadingTimeMinutes(parsed.data.content)
    await db
      .update(schema.journalBlogs)
      .set({ ...parsed.data, readingTime, updatedAt: new Date() })
      .where(eq(schema.journalBlogs.id, idCheck.data))

    if (existing.coverImage && existing.coverImage !== parsed.data.coverImage) {
      await cleanupOrphanBlob(existing.coverImage)
    }

    await recordAudit({
      entityType: 'journal_blog',
      entityId: idCheck.data,
      action: 'update',
      summary: `Updated blog post "${parsed.data.title}"`,
      actorEmail: session.user.email,
    })
    refreshJournalCache()
    return { ok: true, message: 'Blog post updated.' }
  } catch (err) {
    return toError(err, 'Failed to update blog post.')
  }
}

export async function deleteJournalBlogAction(id: string): Promise<ActionResult> {
  const session = await requireAdmin()
  const idCheck = idSchema.safeParse(id)
  if (!idCheck.success) return { ok: false, error: 'Invalid ID.' }
  try {
    const db = getDb()
    const [removed] = await db
      .delete(schema.journalBlogs)
      .where(eq(schema.journalBlogs.id, idCheck.data))
      .returning()
    if (!removed) return { ok: false, error: 'Blog post not found.' }

    await cleanupOrphanBlob(removed.coverImage)
    await recordAudit({
      entityType: 'journal_blog',
      entityId: idCheck.data,
      action: 'delete',
      summary: `Deleted blog post "${removed.title}"`,
      actorEmail: session.user.email,
    })
    refreshJournalCache()
    return { ok: true, message: 'Blog post deleted.' }
  } catch (err) {
    return toError(err, 'Failed to delete blog post.')
  }
}

export async function toggleJournalBlogPublishedAction(id: string, published: boolean): Promise<ActionResult> {
  const session = await requireAdmin()
  const idCheck = idSchema.safeParse(id)
  if (!idCheck.success) return { ok: false, error: 'Invalid ID.' }
  try {
    const db = getDb()
    await db
      .update(schema.journalBlogs)
      .set({ published, updatedAt: new Date() })
      .where(eq(schema.journalBlogs.id, idCheck.data))
    await recordAudit({
      entityType: 'journal_blog',
      entityId: idCheck.data,
      action: published ? 'publish' : 'unpublish',
      summary: `${published ? 'Published' : 'Unpublished'} blog post`,
      actorEmail: session.user.email,
    })
    refreshJournalCache()
    return { ok: true, message: published ? 'Post published.' : 'Post moved to draft.' }
  } catch (err) {
    return toError(err, 'Failed to update status.')
  }
}

/* -------------------------------------------------------------------------- */
/*  Life Lately                                                               */
/* -------------------------------------------------------------------------- */

export async function createJournalLifeAction(raw: unknown): Promise<ActionResult<{ id: string }>> {
  const session = await requireAdmin()
  const parsed = journalLifeInputSchema.safeParse(raw)
  if (!parsed.success) return formatZodError(parsed.error) as ActionResult<{ id: string }>

  try {
    const db = getDb()
    const [created] = await db
      .insert(schema.journalLifeEntries)
      .values({ ...parsed.data, updatedAt: new Date() })
      .returning({ id: schema.journalLifeEntries.id })
    await recordAudit({
      entityType: 'journal_life',
      entityId: created.id,
      action: 'create',
      summary: `Added life entry "${parsed.data.title}"`,
      actorEmail: session.user.email,
    })
    refreshJournalCache()
    return { ok: true, message: 'Life moment saved.', data: { id: created.id } }
  } catch (err) {
    return toError(err, 'Failed to save life moment.') as ActionResult<{ id: string }>
  }
}

export async function updateJournalLifeAction(id: string, raw: unknown): Promise<ActionResult> {
  const session = await requireAdmin()
  const idCheck = idSchema.safeParse(id)
  if (!idCheck.success) return { ok: false, error: 'Invalid ID.' }
  const parsed = journalLifeInputSchema.safeParse(raw)
  if (!parsed.success) return formatZodError(parsed.error)

  try {
    const db = getDb()
    const [existing] = await db
      .select()
      .from(schema.journalLifeEntries)
      .where(eq(schema.journalLifeEntries.id, idCheck.data))
      .limit(1)
    if (!existing) return { ok: false, error: 'Entry not found.' }

    await db
      .update(schema.journalLifeEntries)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(eq(schema.journalLifeEntries.id, idCheck.data))

    if (existing.imageUrl && existing.imageUrl !== parsed.data.imageUrl) {
      await cleanupOrphanBlob(existing.imageUrl)
    }

    await recordAudit({
      entityType: 'journal_life',
      entityId: idCheck.data,
      action: 'update',
      summary: `Updated life entry "${parsed.data.title}"`,
      actorEmail: session.user.email,
    })
    refreshJournalCache()
    return { ok: true, message: 'Life moment updated.' }
  } catch (err) {
    return toError(err, 'Failed to update life moment.')
  }
}

export async function deleteJournalLifeAction(id: string): Promise<ActionResult> {
  const session = await requireAdmin()
  const idCheck = idSchema.safeParse(id)
  if (!idCheck.success) return { ok: false, error: 'Invalid ID.' }
  try {
    const db = getDb()
    const [removed] = await db
      .delete(schema.journalLifeEntries)
      .where(eq(schema.journalLifeEntries.id, idCheck.data))
      .returning()
    if (!removed) return { ok: false, error: 'Entry not found.' }

    await cleanupOrphanBlob(removed.imageUrl)
    for (const g of removed.galleryImages ?? []) {
      await cleanupOrphanBlob(g)
    }

    await recordAudit({
      entityType: 'journal_life',
      entityId: idCheck.data,
      action: 'delete',
      summary: `Deleted life entry "${removed.title}"`,
      actorEmail: session.user.email,
    })
    refreshJournalCache()
    return { ok: true, message: 'Life moment deleted.' }
  } catch (err) {
    return toError(err, 'Failed to delete life moment.')
  }
}

export async function toggleJournalLifePublishedAction(id: string, published: boolean): Promise<ActionResult> {
  const session = await requireAdmin()
  const idCheck = idSchema.safeParse(id)
  if (!idCheck.success) return { ok: false, error: 'Invalid ID.' }
  try {
    const db = getDb()
    await db
      .update(schema.journalLifeEntries)
      .set({ published, updatedAt: new Date() })
      .where(eq(schema.journalLifeEntries.id, idCheck.data))
    await recordAudit({
      entityType: 'journal_life',
      entityId: idCheck.data,
      action: published ? 'publish' : 'unpublish',
      summary: `${published ? 'Published' : 'Unpublished'} life moment`,
      actorEmail: session.user.email,
    })
    refreshJournalCache()
    return { ok: true, message: published ? 'Entry published.' : 'Entry moved to draft.' }
  } catch (err) {
    return toError(err, 'Failed to update status.')
  }
}

/* -------------------------------------------------------------------------- */
/*  Yearly Recap Settings                                                     */
/* -------------------------------------------------------------------------- */

export async function saveJournalRecapSettingsAction(raw: unknown): Promise<ActionResult> {
  const session = await requireAdmin()
  const parsed = journalRecapSettingsSchema.safeParse(raw)
  if (!parsed.success) return formatZodError(parsed.error)

  try {
    const db = getDb()
    await db
      .insert(schema.journalRecapSettings)
      .values({ ...parsed.data, updatedAt: new Date() })
      .onConflictDoUpdate({
        target: schema.journalRecapSettings.year,
        set: { ...parsed.data, updatedAt: new Date() },
      })

    await recordAudit({
      entityType: 'journal_recap',
      entityId: String(parsed.data.year),
      action: 'update',
      summary: `Updated ${parsed.data.year} Yearly Recap settings`,
      actorEmail: session.user.email,
    })
    refreshJournalCache()
    return { ok: true, message: `${parsed.data.year} recap settings saved.` }
  } catch (err) {
    return toError(err, 'Failed to save recap settings.')
  }
}
