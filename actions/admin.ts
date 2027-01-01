'use server'

import { revalidatePath, revalidateTag } from 'next/cache'
import { eq } from 'drizzle-orm'
import { del } from '@vercel/blob'
import { getDb, schema } from '@/db'
import { requireAdmin } from '@/lib/auth-guard'
import { recordAudit } from '@/lib/audit'
import { PORTFOLIO_CACHE_TAG } from '@/lib/portfolio-data'
import { extractPrivateBlobPath, isVercelBlobUrl } from '@/lib/url'
import {
  achievementInputSchema,
  beyondInputSchema,
  certificationInputSchema,
  experienceInputSchema,
  hackathonInputSchema,
  idSchema,
  profileInputSchema,
  projectInputSchema,
  skillInputSchema,
  socialLinkInputSchema,
} from '@/lib/validators'
import { z } from 'zod'

export type ActionResult<T = null> = {
  ok: boolean
  message?: string
  error?: string
  data?: T
  fieldErrors?: Record<string, string>
}

function formatZodError(error: z.ZodError): ActionResult {
  const fieldErrors: Record<string, string> = {}
  for (const issue of error.issues) {
    const key = issue.path.join('.') || 'form'
    if (!fieldErrors[key]) fieldErrors[key] = issue.message
  }
  return {
    ok: false,
    error: error.issues[0]?.message || 'Validation failed. Please check your inputs.',
    fieldErrors,
  }
}

function refreshPublicCache() {
  revalidateTag(PORTFOLIO_CACHE_TAG, 'max')
  revalidatePath('/')
  revalidatePath('/admin', 'layout')
}

async function cleanupOrphanBlob(url: string | null | undefined) {
  const token = process.env.BLOB_READ_WRITE_TOKEN?.trim()
  if (!url || !isVercelBlobUrl(url) || !token) return
  try {
    const privatePath = extractPrivateBlobPath(url)
    await del(privatePath || url, { token })
  } catch (err) {
    console.warn('Blob cleanup warning (non-fatal):', err)
  }
}

function toActionError(err: unknown, fallback: string): ActionResult {
  const message = err instanceof Error ? err.message : fallback
  if (message.includes('duplicate key') || message.includes('unique')) {
    return { ok: false, error: 'A record with that unique title or slug already exists.' }
  }
  if (message.startsWith('Unauthorized')) {
    return { ok: false, error: 'Your admin session expired. Please sign in again.' }
  }
  return { ok: false, error: fallback }
}

const reorderSchema = z.object({
  orderedIds: z.array(idSchema).min(1).max(200),
})

/* -------------------------------------------------------------------------- */
/*  Projects                                                                  */
/* -------------------------------------------------------------------------- */

export async function createProjectAction(raw: unknown): Promise<ActionResult<{ id: string }>> {
  const session = await requireAdmin()
  const parsed = projectInputSchema.safeParse(raw)
  if (!parsed.success) return formatZodError(parsed.error) as ActionResult<{ id: string }>

  try {
    const db = getDb()
    const [created] = await db
      .insert(schema.projects)
      .values({
        ...parsed.data,
        displayCode: String(parsed.data.displayOrder + 1).padStart(2, '0'),
        updatedAt: new Date(),
      })
      .returning({ id: schema.projects.id })

    await recordAudit({
      entityType: 'project',
      entityId: created.id,
      action: 'create',
      summary: `Created project "${parsed.data.title}"`,
      actorEmail: session.user.email,
    })
    refreshPublicCache()
    return { ok: true, message: 'Project created.', data: { id: created.id } }
  } catch (err) {
    return toActionError(err, 'Failed to create project.') as ActionResult<{ id: string }>
  }
}

export async function updateProjectAction(id: string, raw: unknown): Promise<ActionResult> {
  const session = await requireAdmin()
  const idCheck = idSchema.safeParse(id)
  if (!idCheck.success) return { ok: false, error: 'Invalid project ID.' }
  const parsed = projectInputSchema.safeParse(raw)
  if (!parsed.success) return formatZodError(parsed.error)

  try {
    const db = getDb()
    const [existing] = await db
      .select()
      .from(schema.projects)
      .where(eq(schema.projects.id, idCheck.data))
      .limit(1)
    if (!existing) return { ok: false, error: 'Project not found.' }

    await db
      .update(schema.projects)
      .set({
        ...parsed.data,
        displayCode: String(parsed.data.displayOrder + 1).padStart(2, '0'),
        updatedAt: new Date(),
      })
      .where(eq(schema.projects.id, idCheck.data))

    // Clean up replaced cover or removed gallery blobs
    if (existing.coverImage && existing.coverImage !== parsed.data.coverImage) {
      await cleanupOrphanBlob(existing.coverImage)
    }
    const keptGallery = new Set(parsed.data.galleryImages)
    for (const oldImg of existing.galleryImages ?? []) {
      if (!keptGallery.has(oldImg) && oldImg !== parsed.data.coverImage) {
        await cleanupOrphanBlob(oldImg)
      }
    }

    await recordAudit({
      entityType: 'project',
      entityId: idCheck.data,
      action: 'update',
      summary: `Updated project "${parsed.data.title}"`,
      actorEmail: session.user.email,
    })
    refreshPublicCache()
    return { ok: true, message: 'Project updated.' }
  } catch (err) {
    return toActionError(err, 'Failed to update project.')
  }
}

export async function deleteProjectAction(id: string): Promise<ActionResult> {
  const session = await requireAdmin()
  const idCheck = idSchema.safeParse(id)
  if (!idCheck.success) return { ok: false, error: 'Invalid project ID.' }

  try {
    const db = getDb()
    const [removed] = await db
      .delete(schema.projects)
      .where(eq(schema.projects.id, idCheck.data))
      .returning()
    if (!removed) return { ok: false, error: 'Project not found.' }

    await cleanupOrphanBlob(removed.coverImage)
    for (const g of removed.galleryImages ?? []) {
      await cleanupOrphanBlob(g)
    }

    await recordAudit({
      entityType: 'project',
      entityId: idCheck.data,
      action: 'delete',
      summary: `Deleted project "${removed.title}"`,
      actorEmail: session.user.email,
    })
    refreshPublicCache()
    return { ok: true, message: 'Project deleted.' }
  } catch (err) {
    return toActionError(err, 'Failed to delete project.')
  }
}

export async function toggleProjectPublishedAction(id: string, published: boolean): Promise<ActionResult> {
  const session = await requireAdmin()
  const idCheck = idSchema.safeParse(id)
  if (!idCheck.success) return { ok: false, error: 'Invalid project ID.' }

  try {
    const db = getDb()
    const [updated] = await db
      .update(schema.projects)
      .set({ published, updatedAt: new Date() })
      .where(eq(schema.projects.id, idCheck.data))
      .returning({ title: schema.projects.title })
    if (!updated) return { ok: false, error: 'Project not found.' }

    await recordAudit({
      entityType: 'project',
      entityId: idCheck.data,
      action: published ? 'publish' : 'unpublish',
      summary: `${published ? 'Published' : 'Unpublished'} project "${updated.title}"`,
      actorEmail: session.user.email,
    })
    refreshPublicCache()
    return { ok: true, message: published ? 'Project published.' : 'Project moved to draft.' }
  } catch (err) {
    return toActionError(err, 'Failed to update publish status.')
  }
}

export async function toggleProjectFeaturedAction(id: string, featured: boolean): Promise<ActionResult> {
  const session = await requireAdmin()
  const idCheck = idSchema.safeParse(id)
  if (!idCheck.success) return { ok: false, error: 'Invalid project ID.' }

  try {
    const db = getDb()
    const [updated] = await db
      .update(schema.projects)
      .set({ featured, updatedAt: new Date() })
      .where(eq(schema.projects.id, idCheck.data))
      .returning({ title: schema.projects.title })
    if (!updated) return { ok: false, error: 'Project not found.' }

    await recordAudit({
      entityType: 'project',
      entityId: idCheck.data,
      action: 'update',
      summary: `${featured ? 'Featured' : 'Unfeatured'} project "${updated.title}"`,
      actorEmail: session.user.email,
    })
    refreshPublicCache()
    return { ok: true, message: featured ? 'Marked as featured.' : 'Removed featured mark.' }
  } catch (err) {
    return toActionError(err, 'Failed to update featured status.')
  }
}

export async function reorderProjectsAction(orderedIds: string[]): Promise<ActionResult> {
  const session = await requireAdmin()
  const parsed = reorderSchema.safeParse({ orderedIds })
  if (!parsed.success) return formatZodError(parsed.error)

  try {
    const db = getDb()
    await Promise.all(
      parsed.data.orderedIds.map((itemId, idx) =>
        db
          .update(schema.projects)
          .set({
            displayOrder: idx,
            displayCode: String(idx + 1).padStart(2, '0'),
            updatedAt: new Date(),
          })
          .where(eq(schema.projects.id, itemId))
      )
    )
    await recordAudit({
      entityType: 'project',
      entityId: 'batch',
      action: 'reorder',
      summary: `Reordered ${parsed.data.orderedIds.length} projects`,
      actorEmail: session.user.email,
    })
    refreshPublicCache()
    return { ok: true, message: 'Project order saved.' }
  } catch (err) {
    return toActionError(err, 'Failed to reorder projects.')
  }
}

/* -------------------------------------------------------------------------- */
/*  Skills                                                                    */
/* -------------------------------------------------------------------------- */

export async function createSkillAction(raw: unknown): Promise<ActionResult> {
  const session = await requireAdmin()
  const parsed = skillInputSchema.safeParse(raw)
  if (!parsed.success) return formatZodError(parsed.error)

  try {
    const db = getDb()
    const [created] = await db
      .insert(schema.skills)
      .values({
        ...parsed.data,
        displayCode: String(parsed.data.displayOrder + 1).padStart(2, '0'),
        updatedAt: new Date(),
      })
      .returning({ id: schema.skills.id })

    await recordAudit({
      entityType: 'skill',
      entityId: created.id,
      action: 'create',
      summary: `Added skill "${parsed.data.title}"`,
      actorEmail: session.user.email,
    })
    refreshPublicCache()
    return { ok: true, message: 'Skill added.' }
  } catch (err) {
    return toActionError(err, 'Failed to create skill.')
  }
}

export async function updateSkillAction(id: string, raw: unknown): Promise<ActionResult> {
  const session = await requireAdmin()
  const idCheck = idSchema.safeParse(id)
  if (!idCheck.success) return { ok: false, error: 'Invalid skill ID.' }
  const parsed = skillInputSchema.safeParse(raw)
  if (!parsed.success) return formatZodError(parsed.error)

  try {
    const db = getDb()
    await db
      .update(schema.skills)
      .set({
        ...parsed.data,
        displayCode: String(parsed.data.displayOrder + 1).padStart(2, '0'),
        updatedAt: new Date(),
      })
      .where(eq(schema.skills.id, idCheck.data))

    await recordAudit({
      entityType: 'skill',
      entityId: idCheck.data,
      action: 'update',
      summary: `Updated skill "${parsed.data.title}"`,
      actorEmail: session.user.email,
    })
    refreshPublicCache()
    return { ok: true, message: 'Skill updated.' }
  } catch (err) {
    return toActionError(err, 'Failed to update skill.')
  }
}

export async function deleteSkillAction(id: string): Promise<ActionResult> {
  const session = await requireAdmin()
  const idCheck = idSchema.safeParse(id)
  if (!idCheck.success) return { ok: false, error: 'Invalid skill ID.' }

  try {
    const db = getDb()
    const [removed] = await db
      .delete(schema.skills)
      .where(eq(schema.skills.id, idCheck.data))
      .returning()
    if (!removed) return { ok: false, error: 'Skill not found.' }

    await recordAudit({
      entityType: 'skill',
      entityId: idCheck.data,
      action: 'delete',
      summary: `Deleted skill "${removed.title}"`,
      actorEmail: session.user.email,
    })
    refreshPublicCache()
    return { ok: true, message: 'Skill deleted.' }
  } catch (err) {
    return toActionError(err, 'Failed to delete skill.')
  }
}

export async function toggleSkillPublishedAction(id: string, published: boolean): Promise<ActionResult> {
  const session = await requireAdmin()
  const idCheck = idSchema.safeParse(id)
  if (!idCheck.success) return { ok: false, error: 'Invalid skill ID.' }

  try {
    const db = getDb()
    await db
      .update(schema.skills)
      .set({ published, updatedAt: new Date() })
      .where(eq(schema.skills.id, idCheck.data))
    await recordAudit({
      entityType: 'skill',
      entityId: idCheck.data,
      action: published ? 'publish' : 'unpublish',
      summary: `${published ? 'Published' : 'Unpublished'} skill`,
      actorEmail: session.user.email,
    })
    refreshPublicCache()
    return { ok: true, message: published ? 'Skill published.' : 'Skill hidden as draft.' }
  } catch (err) {
    return toActionError(err, 'Failed to toggle skill visibility.')
  }
}

export async function reorderSkillsAction(orderedIds: string[]): Promise<ActionResult> {
  const session = await requireAdmin()
  const parsed = reorderSchema.safeParse({ orderedIds })
  if (!parsed.success) return formatZodError(parsed.error)

  try {
    const db = getDb()
    await Promise.all(
      parsed.data.orderedIds.map((itemId, idx) =>
        db
          .update(schema.skills)
          .set({
            displayOrder: idx,
            displayCode: String(idx + 1).padStart(2, '0'),
            updatedAt: new Date(),
          })
          .where(eq(schema.skills.id, itemId))
      )
    )
    await recordAudit({
      entityType: 'skill',
      entityId: 'batch',
      action: 'reorder',
      summary: `Reordered ${parsed.data.orderedIds.length} skills`,
      actorEmail: session.user.email,
    })
    refreshPublicCache()
    return { ok: true, message: 'Skills reordered.' }
  } catch (err) {
    return toActionError(err, 'Failed to reorder skills.')
  }
}

/* -------------------------------------------------------------------------- */
/*  Experience                                                                */
/* -------------------------------------------------------------------------- */

export async function createExperienceAction(raw: unknown): Promise<ActionResult> {
  const session = await requireAdmin()
  const parsed = experienceInputSchema.safeParse(raw)
  if (!parsed.success) return formatZodError(parsed.error)

  try {
    const db = getDb()
    const [created] = await db
      .insert(schema.experience)
      .values({
        ...parsed.data,
        displayCode: String(parsed.data.displayOrder + 1).padStart(2, '0'),
        updatedAt: new Date(),
      })
      .returning({ id: schema.experience.id })

    await recordAudit({
      entityType: 'experience',
      entityId: created.id,
      action: 'create',
      summary: `Added experience "${parsed.data.title} — ${parsed.data.organization}"`,
      actorEmail: session.user.email,
    })
    refreshPublicCache()
    return { ok: true, message: 'Experience added.' }
  } catch (err) {
    return toActionError(err, 'Failed to create experience entry.')
  }
}

export async function updateExperienceAction(id: string, raw: unknown): Promise<ActionResult> {
  const session = await requireAdmin()
  const idCheck = idSchema.safeParse(id)
  if (!idCheck.success) return { ok: false, error: 'Invalid experience ID.' }
  const parsed = experienceInputSchema.safeParse(raw)
  if (!parsed.success) return formatZodError(parsed.error)

  try {
    const db = getDb()
    await db
      .update(schema.experience)
      .set({
        ...parsed.data,
        displayCode: String(parsed.data.displayOrder + 1).padStart(2, '0'),
        updatedAt: new Date(),
      })
      .where(eq(schema.experience.id, idCheck.data))

    await recordAudit({
      entityType: 'experience',
      entityId: idCheck.data,
      action: 'update',
      summary: `Updated experience "${parsed.data.title}"`,
      actorEmail: session.user.email,
    })
    refreshPublicCache()
    return { ok: true, message: 'Experience updated.' }
  } catch (err) {
    return toActionError(err, 'Failed to update experience entry.')
  }
}

export async function deleteExperienceAction(id: string): Promise<ActionResult> {
  const session = await requireAdmin()
  const idCheck = idSchema.safeParse(id)
  if (!idCheck.success) return { ok: false, error: 'Invalid experience ID.' }

  try {
    const db = getDb()
    const [removed] = await db
      .delete(schema.experience)
      .where(eq(schema.experience.id, idCheck.data))
      .returning()
    if (!removed) return { ok: false, error: 'Experience not found.' }

    await recordAudit({
      entityType: 'experience',
      entityId: idCheck.data,
      action: 'delete',
      summary: `Deleted experience "${removed.title}"`,
      actorEmail: session.user.email,
    })
    refreshPublicCache()
    return { ok: true, message: 'Experience deleted.' }
  } catch (err) {
    return toActionError(err, 'Failed to delete experience entry.')
  }
}

export async function toggleExperiencePublishedAction(id: string, published: boolean): Promise<ActionResult> {
  const session = await requireAdmin()
  const idCheck = idSchema.safeParse(id)
  if (!idCheck.success) return { ok: false, error: 'Invalid experience ID.' }

  try {
    const db = getDb()
    await db
      .update(schema.experience)
      .set({ published, updatedAt: new Date() })
      .where(eq(schema.experience.id, idCheck.data))
    await recordAudit({
      entityType: 'experience',
      entityId: idCheck.data,
      action: published ? 'publish' : 'unpublish',
      summary: `${published ? 'Published' : 'Unpublished'} experience entry`,
      actorEmail: session.user.email,
    })
    refreshPublicCache()
    return { ok: true, message: published ? 'Entry published.' : 'Entry set to draft.' }
  } catch (err) {
    return toActionError(err, 'Failed to update visibility.')
  }
}

export async function reorderExperienceAction(orderedIds: string[]): Promise<ActionResult> {
  const session = await requireAdmin()
  const parsed = reorderSchema.safeParse({ orderedIds })
  if (!parsed.success) return formatZodError(parsed.error)

  try {
    const db = getDb()
    await Promise.all(
      parsed.data.orderedIds.map((itemId, idx) =>
        db
          .update(schema.experience)
          .set({ displayOrder: idx, displayCode: String(idx + 1).padStart(2, '0'), updatedAt: new Date() })
          .where(eq(schema.experience.id, itemId))
      )
    )
    await recordAudit({
      entityType: 'experience',
      entityId: 'batch',
      action: 'reorder',
      summary: `Reordered ${parsed.data.orderedIds.length} experience entries`,
      actorEmail: session.user.email,
    })
    refreshPublicCache()
    return { ok: true, message: 'Experience order updated.' }
  } catch (err) {
    return toActionError(err, 'Failed to reorder experience.')
  }
}

/* -------------------------------------------------------------------------- */
/*  Hackathons                                                                */
/* -------------------------------------------------------------------------- */

export async function createHackathonAction(raw: unknown): Promise<ActionResult> {
  const session = await requireAdmin()
  const parsed = hackathonInputSchema.safeParse(raw)
  if (!parsed.success) return formatZodError(parsed.error)

  try {
    const db = getDb()
    const [created] = await db
      .insert(schema.hackathons)
      .values({
        ...parsed.data,
        displayCode: String(parsed.data.displayOrder + 1).padStart(2, '0'),
        updatedAt: new Date(),
      })
      .returning({ id: schema.hackathons.id })

    await recordAudit({
      entityType: 'hackathon',
      entityId: created.id,
      action: 'create',
      summary: `Added hackathon "${parsed.data.title}"`,
      actorEmail: session.user.email,
    })
    refreshPublicCache()
    return { ok: true, message: 'Hackathon added.' }
  } catch (err) {
    return toActionError(err, 'Failed to create hackathon.')
  }
}

export async function updateHackathonAction(id: string, raw: unknown): Promise<ActionResult> {
  const session = await requireAdmin()
  const idCheck = idSchema.safeParse(id)
  if (!idCheck.success) return { ok: false, error: 'Invalid hackathon ID.' }
  const parsed = hackathonInputSchema.safeParse(raw)
  if (!parsed.success) return formatZodError(parsed.error)

  try {
    const db = getDb()
    await db
      .update(schema.hackathons)
      .set({
        ...parsed.data,
        displayCode: String(parsed.data.displayOrder + 1).padStart(2, '0'),
        updatedAt: new Date(),
      })
      .where(eq(schema.hackathons.id, idCheck.data))

    await recordAudit({
      entityType: 'hackathon',
      entityId: idCheck.data,
      action: 'update',
      summary: `Updated hackathon "${parsed.data.title}"`,
      actorEmail: session.user.email,
    })
    refreshPublicCache()
    return { ok: true, message: 'Hackathon updated.' }
  } catch (err) {
    return toActionError(err, 'Failed to update hackathon.')
  }
}

export async function deleteHackathonAction(id: string): Promise<ActionResult> {
  const session = await requireAdmin()
  const idCheck = idSchema.safeParse(id)
  if (!idCheck.success) return { ok: false, error: 'Invalid hackathon ID.' }

  try {
    const db = getDb()
    const [removed] = await db
      .delete(schema.hackathons)
      .where(eq(schema.hackathons.id, idCheck.data))
      .returning()
    if (!removed) return { ok: false, error: 'Hackathon not found.' }

    await recordAudit({
      entityType: 'hackathon',
      entityId: idCheck.data,
      action: 'delete',
      summary: `Deleted hackathon "${removed.title}"`,
      actorEmail: session.user.email,
    })
    refreshPublicCache()
    return { ok: true, message: 'Hackathon deleted.' }
  } catch (err) {
    return toActionError(err, 'Failed to delete hackathon.')
  }
}

export async function toggleHackathonPublishedAction(id: string, published: boolean): Promise<ActionResult> {
  const session = await requireAdmin()
  const idCheck = idSchema.safeParse(id)
  if (!idCheck.success) return { ok: false, error: 'Invalid hackathon ID.' }

  try {
    const db = getDb()
    await db
      .update(schema.hackathons)
      .set({ published, updatedAt: new Date() })
      .where(eq(schema.hackathons.id, idCheck.data))
    await recordAudit({
      entityType: 'hackathon',
      entityId: idCheck.data,
      action: published ? 'publish' : 'unpublish',
      summary: `${published ? 'Published' : 'Unpublished'} hackathon`,
      actorEmail: session.user.email,
    })
    refreshPublicCache()
    return { ok: true, message: published ? 'Hackathon published.' : 'Hackathon set to draft.' }
  } catch (err) {
    return toActionError(err, 'Failed to update visibility.')
  }
}

export async function reorderHackathonsAction(orderedIds: string[]): Promise<ActionResult> {
  const session = await requireAdmin()
  const parsed = reorderSchema.safeParse({ orderedIds })
  if (!parsed.success) return formatZodError(parsed.error)

  try {
    const db = getDb()
    await Promise.all(
      parsed.data.orderedIds.map((itemId, idx) =>
        db
          .update(schema.hackathons)
          .set({ displayOrder: idx, displayCode: String(idx + 1).padStart(2, '0'), updatedAt: new Date() })
          .where(eq(schema.hackathons.id, itemId))
      )
    )
    await recordAudit({
      entityType: 'hackathon',
      entityId: 'batch',
      action: 'reorder',
      summary: `Reordered ${parsed.data.orderedIds.length} hackathons`,
      actorEmail: session.user.email,
    })
    refreshPublicCache()
    return { ok: true, message: 'Hackathon order updated.' }
  } catch (err) {
    return toActionError(err, 'Failed to reorder hackathons.')
  }
}

/* -------------------------------------------------------------------------- */
/*  Achievements                                                              */
/* -------------------------------------------------------------------------- */

export async function createAchievementAction(raw: unknown): Promise<ActionResult> {
  const session = await requireAdmin()
  const parsed = achievementInputSchema.safeParse(raw)
  if (!parsed.success) return formatZodError(parsed.error)

  try {
    const db = getDb()
    const [created] = await db
      .insert(schema.achievements)
      .values({
        ...parsed.data,
        displayCode: String(parsed.data.displayOrder + 1).padStart(2, '0'),
        updatedAt: new Date(),
      })
      .returning({ id: schema.achievements.id })

    await recordAudit({
      entityType: 'achievement',
      entityId: created.id,
      action: 'create',
      summary: `Added achievement "${parsed.data.title}"`,
      actorEmail: session.user.email,
    })
    refreshPublicCache()
    return { ok: true, message: 'Achievement added.' }
  } catch (err) {
    return toActionError(err, 'Failed to create achievement.')
  }
}

export async function updateAchievementAction(id: string, raw: unknown): Promise<ActionResult> {
  const session = await requireAdmin()
  const idCheck = idSchema.safeParse(id)
  if (!idCheck.success) return { ok: false, error: 'Invalid achievement ID.' }
  const parsed = achievementInputSchema.safeParse(raw)
  if (!parsed.success) return formatZodError(parsed.error)

  try {
    const db = getDb()
    const [existing] = await db
      .select()
      .from(schema.achievements)
      .where(eq(schema.achievements.id, idCheck.data))
      .limit(1)
    if (!existing) return { ok: false, error: 'Achievement not found.' }

    await db
      .update(schema.achievements)
      .set({
        ...parsed.data,
        displayCode: String(parsed.data.displayOrder + 1).padStart(2, '0'),
        updatedAt: new Date(),
      })
      .where(eq(schema.achievements.id, idCheck.data))

    if (existing.imageUrl && existing.imageUrl !== parsed.data.imageUrl) {
      await cleanupOrphanBlob(existing.imageUrl)
    }

    await recordAudit({
      entityType: 'achievement',
      entityId: idCheck.data,
      action: 'update',
      summary: `Updated achievement "${parsed.data.title}"`,
      actorEmail: session.user.email,
    })
    refreshPublicCache()
    return { ok: true, message: 'Achievement updated.' }
  } catch (err) {
    return toActionError(err, 'Failed to update achievement.')
  }
}

export async function deleteAchievementAction(id: string): Promise<ActionResult> {
  const session = await requireAdmin()
  const idCheck = idSchema.safeParse(id)
  if (!idCheck.success) return { ok: false, error: 'Invalid achievement ID.' }

  try {
    const db = getDb()
    const [removed] = await db
      .delete(schema.achievements)
      .where(eq(schema.achievements.id, idCheck.data))
      .returning()
    if (!removed) return { ok: false, error: 'Achievement not found.' }

    await cleanupOrphanBlob(removed.imageUrl)
    await recordAudit({
      entityType: 'achievement',
      entityId: idCheck.data,
      action: 'delete',
      summary: `Deleted achievement "${removed.title}"`,
      actorEmail: session.user.email,
    })
    refreshPublicCache()
    return { ok: true, message: 'Achievement deleted.' }
  } catch (err) {
    return toActionError(err, 'Failed to delete achievement.')
  }
}

export async function toggleAchievementPublishedAction(id: string, published: boolean): Promise<ActionResult> {
  const session = await requireAdmin()
  const idCheck = idSchema.safeParse(id)
  if (!idCheck.success) return { ok: false, error: 'Invalid achievement ID.' }

  try {
    const db = getDb()
    await db
      .update(schema.achievements)
      .set({ published, updatedAt: new Date() })
      .where(eq(schema.achievements.id, idCheck.data))
    await recordAudit({
      entityType: 'achievement',
      entityId: idCheck.data,
      action: published ? 'publish' : 'unpublish',
      summary: `${published ? 'Published' : 'Unpublished'} achievement`,
      actorEmail: session.user.email,
    })
    refreshPublicCache()
    return { ok: true, message: published ? 'Achievement published.' : 'Achievement set to draft.' }
  } catch (err) {
    return toActionError(err, 'Failed to update visibility.')
  }
}

export async function reorderAchievementsAction(orderedIds: string[]): Promise<ActionResult> {
  const session = await requireAdmin()
  const parsed = reorderSchema.safeParse({ orderedIds })
  if (!parsed.success) return formatZodError(parsed.error)

  try {
    const db = getDb()
    await Promise.all(
      parsed.data.orderedIds.map((itemId, idx) =>
        db
          .update(schema.achievements)
          .set({ displayOrder: idx, displayCode: String(idx + 1).padStart(2, '0'), updatedAt: new Date() })
          .where(eq(schema.achievements.id, itemId))
      )
    )
    await recordAudit({
      entityType: 'achievement',
      entityId: 'batch',
      action: 'reorder',
      summary: `Reordered ${parsed.data.orderedIds.length} achievements`,
      actorEmail: session.user.email,
    })
    refreshPublicCache()
    return { ok: true, message: 'Achievements reordered.' }
  } catch (err) {
    return toActionError(err, 'Failed to reorder achievements.')
  }
}

/* -------------------------------------------------------------------------- */
/*  Certifications                                                            */
/* -------------------------------------------------------------------------- */

export async function createCertificationAction(raw: unknown): Promise<ActionResult> {
  const session = await requireAdmin()
  const parsed = certificationInputSchema.safeParse(raw)
  if (!parsed.success) return formatZodError(parsed.error)

  try {
    const db = getDb()
    const [created] = await db
      .insert(schema.certifications)
      .values({
        ...parsed.data,
        displayCode: String(parsed.data.displayOrder + 1).padStart(2, '0'),
        updatedAt: new Date(),
      })
      .returning({ id: schema.certifications.id })

    await recordAudit({
      entityType: 'certification',
      entityId: created.id,
      action: 'create',
      summary: `Added certification "${parsed.data.title}"`,
      actorEmail: session.user.email,
    })
    refreshPublicCache()
    return { ok: true, message: 'Certification added.' }
  } catch (err) {
    return toActionError(err, 'Failed to create certification.')
  }
}

export async function updateCertificationAction(id: string, raw: unknown): Promise<ActionResult> {
  const session = await requireAdmin()
  const idCheck = idSchema.safeParse(id)
  if (!idCheck.success) return { ok: false, error: 'Invalid certification ID.' }
  const parsed = certificationInputSchema.safeParse(raw)
  if (!parsed.success) return formatZodError(parsed.error)

  try {
    const db = getDb()
    const [existing] = await db
      .select()
      .from(schema.certifications)
      .where(eq(schema.certifications.id, idCheck.data))
      .limit(1)
    if (!existing) return { ok: false, error: 'Certification not found.' }

    await db
      .update(schema.certifications)
      .set({
        ...parsed.data,
        displayCode: String(parsed.data.displayOrder + 1).padStart(2, '0'),
        updatedAt: new Date(),
      })
      .where(eq(schema.certifications.id, idCheck.data))

    if (existing.imageUrl && existing.imageUrl !== parsed.data.imageUrl) {
      await cleanupOrphanBlob(existing.imageUrl)
    }

    await recordAudit({
      entityType: 'certification',
      entityId: idCheck.data,
      action: 'update',
      summary: `Updated certification "${parsed.data.title}"`,
      actorEmail: session.user.email,
    })
    refreshPublicCache()
    return { ok: true, message: 'Certification updated.' }
  } catch (err) {
    return toActionError(err, 'Failed to update certification.')
  }
}

export async function deleteCertificationAction(id: string): Promise<ActionResult> {
  const session = await requireAdmin()
  const idCheck = idSchema.safeParse(id)
  if (!idCheck.success) return { ok: false, error: 'Invalid certification ID.' }

  try {
    const db = getDb()
    const [removed] = await db
      .delete(schema.certifications)
      .where(eq(schema.certifications.id, idCheck.data))
      .returning()
    if (!removed) return { ok: false, error: 'Certification not found.' }

    await cleanupOrphanBlob(removed.imageUrl)
    await recordAudit({
      entityType: 'certification',
      entityId: idCheck.data,
      action: 'delete',
      summary: `Deleted certification "${removed.title}"`,
      actorEmail: session.user.email,
    })
    refreshPublicCache()
    return { ok: true, message: 'Certification deleted.' }
  } catch (err) {
    return toActionError(err, 'Failed to delete certification.')
  }
}

export async function toggleCertificationPublishedAction(id: string, published: boolean): Promise<ActionResult> {
  const session = await requireAdmin()
  const idCheck = idSchema.safeParse(id)
  if (!idCheck.success) return { ok: false, error: 'Invalid certification ID.' }

  try {
    const db = getDb()
    await db
      .update(schema.certifications)
      .set({ published, updatedAt: new Date() })
      .where(eq(schema.certifications.id, idCheck.data))
    await recordAudit({
      entityType: 'certification',
      entityId: idCheck.data,
      action: published ? 'publish' : 'unpublish',
      summary: `${published ? 'Published' : 'Unpublished'} certification`,
      actorEmail: session.user.email,
    })
    refreshPublicCache()
    return { ok: true, message: published ? 'Certification published.' : 'Certification set to draft.' }
  } catch (err) {
    return toActionError(err, 'Failed to update visibility.')
  }
}

export async function reorderCertificationsAction(orderedIds: string[]): Promise<ActionResult> {
  const session = await requireAdmin()
  const parsed = reorderSchema.safeParse({ orderedIds })
  if (!parsed.success) return formatZodError(parsed.error)

  try {
    const db = getDb()
    await Promise.all(
      parsed.data.orderedIds.map((itemId, idx) =>
        db
          .update(schema.certifications)
          .set({ displayOrder: idx, displayCode: String(idx + 1).padStart(2, '0'), updatedAt: new Date() })
          .where(eq(schema.certifications.id, itemId))
      )
    )
    await recordAudit({
      entityType: 'certification',
      entityId: 'batch',
      action: 'reorder',
      summary: `Reordered ${parsed.data.orderedIds.length} certifications`,
      actorEmail: session.user.email,
    })
    refreshPublicCache()
    return { ok: true, message: 'Certifications reordered.' }
  } catch (err) {
    return toActionError(err, 'Failed to reorder certifications.')
  }
}

/* -------------------------------------------------------------------------- */
/*  Beyond Code / Interests                                                   */
/* -------------------------------------------------------------------------- */

export async function createBeyondItemAction(raw: unknown): Promise<ActionResult> {
  const session = await requireAdmin()
  const parsed = beyondInputSchema.safeParse(raw)
  if (!parsed.success) return formatZodError(parsed.error)

  try {
    const db = getDb()
    const [created] = await db
      .insert(schema.beyondItems)
      .values({
        ...parsed.data,
        displayCode: String(parsed.data.displayOrder + 1).padStart(2, '0'),
        updatedAt: new Date(),
      })
      .returning({ id: schema.beyondItems.id })

    await recordAudit({
      entityType: 'beyond',
      entityId: created.id,
      action: 'create',
      summary: `Added interest "${parsed.data.title}"`,
      actorEmail: session.user.email,
    })
    refreshPublicCache()
    return { ok: true, message: 'Interest added.' }
  } catch (err) {
    return toActionError(err, 'Failed to add interest.')
  }
}

export async function updateBeyondItemAction(id: string, raw: unknown): Promise<ActionResult> {
  const session = await requireAdmin()
  const idCheck = idSchema.safeParse(id)
  if (!idCheck.success) return { ok: false, error: 'Invalid item ID.' }
  const parsed = beyondInputSchema.safeParse(raw)
  if (!parsed.success) return formatZodError(parsed.error)

  try {
    const db = getDb()
    await db
      .update(schema.beyondItems)
      .set({
        ...parsed.data,
        displayCode: String(parsed.data.displayOrder + 1).padStart(2, '0'),
        updatedAt: new Date(),
      })
      .where(eq(schema.beyondItems.id, idCheck.data))

    await recordAudit({
      entityType: 'beyond',
      entityId: idCheck.data,
      action: 'update',
      summary: `Updated interest "${parsed.data.title}"`,
      actorEmail: session.user.email,
    })
    refreshPublicCache()
    return { ok: true, message: 'Interest updated.' }
  } catch (err) {
    return toActionError(err, 'Failed to update interest.')
  }
}

export async function deleteBeyondItemAction(id: string): Promise<ActionResult> {
  const session = await requireAdmin()
  const idCheck = idSchema.safeParse(id)
  if (!idCheck.success) return { ok: false, error: 'Invalid item ID.' }

  try {
    const db = getDb()
    const [removed] = await db
      .delete(schema.beyondItems)
      .where(eq(schema.beyondItems.id, idCheck.data))
      .returning()
    if (!removed) return { ok: false, error: 'Item not found.' }

    await cleanupOrphanBlob(removed.imageUrl)
    await recordAudit({
      entityType: 'beyond',
      entityId: idCheck.data,
      action: 'delete',
      summary: `Deleted interest "${removed.title}"`,
      actorEmail: session.user.email,
    })
    refreshPublicCache()
    return { ok: true, message: 'Interest deleted.' }
  } catch (err) {
    return toActionError(err, 'Failed to delete interest.')
  }
}

export async function toggleBeyondPublishedAction(id: string, published: boolean): Promise<ActionResult> {
  const session = await requireAdmin()
  const idCheck = idSchema.safeParse(id)
  if (!idCheck.success) return { ok: false, error: 'Invalid item ID.' }

  try {
    const db = getDb()
    await db
      .update(schema.beyondItems)
      .set({ published, updatedAt: new Date() })
      .where(eq(schema.beyondItems.id, idCheck.data))
    await recordAudit({
      entityType: 'beyond',
      entityId: idCheck.data,
      action: published ? 'publish' : 'unpublish',
      summary: `${published ? 'Published' : 'Unpublished'} interest`,
      actorEmail: session.user.email,
    })
    refreshPublicCache()
    return { ok: true, message: published ? 'Interest published.' : 'Interest hidden as draft.' }
  } catch (err) {
    return toActionError(err, 'Failed to update visibility.')
  }
}

export async function reorderBeyondAction(orderedIds: string[]): Promise<ActionResult> {
  const session = await requireAdmin()
  const parsed = reorderSchema.safeParse({ orderedIds })
  if (!parsed.success) return formatZodError(parsed.error)

  try {
    const db = getDb()
    await Promise.all(
      parsed.data.orderedIds.map((itemId, idx) =>
        db
          .update(schema.beyondItems)
          .set({ displayOrder: idx, displayCode: String(idx + 1).padStart(2, '0'), updatedAt: new Date() })
          .where(eq(schema.beyondItems.id, itemId))
      )
    )
    await recordAudit({
      entityType: 'beyond',
      entityId: 'batch',
      action: 'reorder',
      summary: `Reordered ${parsed.data.orderedIds.length} interests`,
      actorEmail: session.user.email,
    })
    refreshPublicCache()
    return { ok: true, message: 'Interest order updated.' }
  } catch (err) {
    return toActionError(err, 'Failed to reorder interests.')
  }
}

/* -------------------------------------------------------------------------- */
/*  Profile & Social Links                                                    */
/* -------------------------------------------------------------------------- */

export async function updateProfileAction(raw: unknown): Promise<ActionResult> {
  const session = await requireAdmin()
  const parsed = profileInputSchema.safeParse(raw)
  if (!parsed.success) return formatZodError(parsed.error)

  try {
    const db = getDb()
    await db
      .insert(schema.profile)
      .values({ id: 'primary', ...parsed.data, updatedAt: new Date() })
      .onConflictDoUpdate({
        target: schema.profile.id,
        set: { ...parsed.data, updatedAt: new Date() },
      })

    await recordAudit({
      entityType: 'profile',
      entityId: 'primary',
      action: 'update',
      summary: 'Updated profile & contact information',
      actorEmail: session.user.email,
    })
    refreshPublicCache()
    return { ok: true, message: 'Profile saved and published.' }
  } catch (err) {
    return toActionError(err, 'Failed to save profile.')
  }
}

export async function createSocialLinkAction(raw: unknown): Promise<ActionResult> {
  const session = await requireAdmin()
  const parsed = socialLinkInputSchema.safeParse(raw)
  if (!parsed.success) return formatZodError(parsed.error)

  try {
    const db = getDb()
    const [created] = await db
      .insert(schema.socialLinks)
      .values({
        ...parsed.data,
        displayCode: String(parsed.data.displayOrder + 1).padStart(2, '0'),
        updatedAt: new Date(),
      })
      .returning({ id: schema.socialLinks.id })

    await recordAudit({
      entityType: 'social',
      entityId: created.id,
      action: 'create',
      summary: `Added social link "${parsed.data.title}"`,
      actorEmail: session.user.email,
    })
    refreshPublicCache()
    return { ok: true, message: 'Social link added.' }
  } catch (err) {
    return toActionError(err, 'Failed to add social link.')
  }
}

export async function updateSocialLinkAction(id: string, raw: unknown): Promise<ActionResult> {
  const session = await requireAdmin()
  const idCheck = idSchema.safeParse(id)
  if (!idCheck.success) return { ok: false, error: 'Invalid link ID.' }
  const parsed = socialLinkInputSchema.safeParse(raw)
  if (!parsed.success) return formatZodError(parsed.error)

  try {
    const db = getDb()
    await db
      .update(schema.socialLinks)
      .set({
        ...parsed.data,
        displayCode: String(parsed.data.displayOrder + 1).padStart(2, '0'),
        updatedAt: new Date(),
      })
      .where(eq(schema.socialLinks.id, idCheck.data))

    await recordAudit({
      entityType: 'social',
      entityId: idCheck.data,
      action: 'update',
      summary: `Updated social link "${parsed.data.title}"`,
      actorEmail: session.user.email,
    })
    refreshPublicCache()
    return { ok: true, message: 'Social link updated.' }
  } catch (err) {
    return toActionError(err, 'Failed to update social link.')
  }
}

export async function deleteSocialLinkAction(id: string): Promise<ActionResult> {
  const session = await requireAdmin()
  const idCheck = idSchema.safeParse(id)
  if (!idCheck.success) return { ok: false, error: 'Invalid link ID.' }

  try {
    const db = getDb()
    const [removed] = await db
      .delete(schema.socialLinks)
      .where(eq(schema.socialLinks.id, idCheck.data))
      .returning()
    if (!removed) return { ok: false, error: 'Social link not found.' }

    await recordAudit({
      entityType: 'social',
      entityId: idCheck.data,
      action: 'delete',
      summary: `Deleted social link "${removed.title}"`,
      actorEmail: session.user.email,
    })
    refreshPublicCache()
    return { ok: true, message: 'Social link deleted.' }
  } catch (err) {
    return toActionError(err, 'Failed to delete social link.')
  }
}

export async function toggleSocialPublishedAction(id: string, published: boolean): Promise<ActionResult> {
  const session = await requireAdmin()
  const idCheck = idSchema.safeParse(id)
  if (!idCheck.success) return { ok: false, error: 'Invalid link ID.' }

  try {
    const db = getDb()
    await db
      .update(schema.socialLinks)
      .set({ published, updatedAt: new Date() })
      .where(eq(schema.socialLinks.id, idCheck.data))
    await recordAudit({
      entityType: 'social',
      entityId: idCheck.data,
      action: published ? 'publish' : 'unpublish',
      summary: `${published ? 'Published' : 'Unpublished'} social link`,
      actorEmail: session.user.email,
    })
    refreshPublicCache()
    return { ok: true, message: published ? 'Link published.' : 'Link hidden.' }
  } catch (err) {
    return toActionError(err, 'Failed to update visibility.')
  }
}

export async function reorderSocialLinksAction(orderedIds: string[]): Promise<ActionResult> {
  const session = await requireAdmin()
  const parsed = reorderSchema.safeParse({ orderedIds })
  if (!parsed.success) return formatZodError(parsed.error)

  try {
    const db = getDb()
    await Promise.all(
      parsed.data.orderedIds.map((itemId, idx) =>
        db
          .update(schema.socialLinks)
          .set({ displayOrder: idx, displayCode: String(idx + 1).padStart(2, '0'), updatedAt: new Date() })
          .where(eq(schema.socialLinks.id, itemId))
      )
    )
    await recordAudit({
      entityType: 'social',
      entityId: 'batch',
      action: 'reorder',
      summary: `Reordered ${parsed.data.orderedIds.length} social links`,
      actorEmail: session.user.email,
    })
    refreshPublicCache()
    return { ok: true, message: 'Social links reordered.' }
  } catch (err) {
    return toActionError(err, 'Failed to reorder social links.')
  }
}

/* -------------------------------------------------------------------------- */
/*  Manual Cache Revalidation                                                 */
/* -------------------------------------------------------------------------- */

export async function triggerRevalidateAction(): Promise<ActionResult> {
  const session = await requireAdmin()
  refreshPublicCache()
  await recordAudit({
    entityType: 'system',
    entityId: 'cache',
    action: 'revalidate',
    summary: 'Triggered manual portfolio cache revalidation',
    actorEmail: session.user.email,
  })
  return { ok: true, message: 'Public portfolio cache refreshed.' }
}
