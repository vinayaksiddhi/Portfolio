import { asc, desc, count, eq } from 'drizzle-orm'
import { getDb, schema } from '@/db'
import { requireAdmin } from './auth-guard'

export async function getAdminOverview() {
  await requireAdmin()
  const db = getDb()

  const [
    [projectsTotal],
    [projectsPublished],
    [projectsFeatured],
    [skillsTotal],
    [expTotal],
    [hackTotal],
    [achTotal],
    [certTotal],
    [beyondTotal],
    [socialTotal],
    recentLogs,
  ] = await Promise.all([
    db.select({ value: count() }).from(schema.projects),
    db.select({ value: count() }).from(schema.projects).where(eq(schema.projects.published, true)),
    db.select({ value: count() }).from(schema.projects).where(eq(schema.projects.featured, true)),
    db.select({ value: count() }).from(schema.skills),
    db.select({ value: count() }).from(schema.experience),
    db.select({ value: count() }).from(schema.hackathons),
    db.select({ value: count() }).from(schema.achievements),
    db.select({ value: count() }).from(schema.certifications),
    db.select({ value: count() }).from(schema.beyondItems),
    db.select({ value: count() }).from(schema.socialLinks),
    db.select().from(schema.auditLogs).orderBy(desc(schema.auditLogs.createdAt)).limit(12),
  ])

  return {
    stats: {
      projectsTotal: projectsTotal.value,
      projectsPublished: projectsPublished.value,
      projectsDrafts: projectsTotal.value - projectsPublished.value,
      projectsFeatured: projectsFeatured.value,
      skillsTotal: skillsTotal.value,
      expTotal: expTotal.value,
      hackTotal: hackTotal.value,
      achTotal: achTotal.value,
      certTotal: certTotal.value,
      beyondTotal: beyondTotal.value,
      socialTotal: socialTotal.value,
    },
    recentLogs: recentLogs.map((log) => ({
      ...log,
      createdAt: log.createdAt.toISOString(),
    })),
  }
}

export async function getAllProjectsAdmin() {
  await requireAdmin()
  const db = getDb()
  const rows = await db
    .select()
    .from(schema.projects)
    .orderBy(asc(schema.projects.displayOrder), asc(schema.projects.createdAt))
  return rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString(), updatedAt: r.updatedAt.toISOString() }))
}

export async function getAllSkillsAdmin() {
  await requireAdmin()
  const db = getDb()
  const rows = await db
    .select()
    .from(schema.skills)
    .orderBy(asc(schema.skills.displayOrder), asc(schema.skills.createdAt))
  return rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString(), updatedAt: r.updatedAt.toISOString() }))
}

export async function getAllExperienceAdmin() {
  await requireAdmin()
  const db = getDb()
  const rows = await db
    .select()
    .from(schema.experience)
    .orderBy(asc(schema.experience.displayOrder), asc(schema.experience.createdAt))
  return rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString(), updatedAt: r.updatedAt.toISOString() }))
}

export async function getAllHackathonsAdmin() {
  await requireAdmin()
  const db = getDb()
  const rows = await db
    .select()
    .from(schema.hackathons)
    .orderBy(asc(schema.hackathons.displayOrder), asc(schema.hackathons.createdAt))
  return rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString(), updatedAt: r.updatedAt.toISOString() }))
}

export async function getAllAchievementsAdmin() {
  await requireAdmin()
  const db = getDb()
  const rows = await db
    .select()
    .from(schema.achievements)
    .orderBy(asc(schema.achievements.displayOrder), asc(schema.achievements.createdAt))
  return rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString(), updatedAt: r.updatedAt.toISOString() }))
}

export async function getAllCertificationsAdmin() {
  await requireAdmin()
  const db = getDb()
  const rows = await db
    .select()
    .from(schema.certifications)
    .orderBy(asc(schema.certifications.displayOrder), asc(schema.certifications.createdAt))
  return rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString(), updatedAt: r.updatedAt.toISOString() }))
}

export async function getAllBeyondAdmin() {
  await requireAdmin()
  const db = getDb()
  const rows = await db
    .select()
    .from(schema.beyondItems)
    .orderBy(asc(schema.beyondItems.displayOrder), asc(schema.beyondItems.createdAt))
  return rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString(), updatedAt: r.updatedAt.toISOString() }))
}

export async function getProfileAndSocialsAdmin() {
  await requireAdmin()
  const db = getDb()
  const [profileRows, socialRows] = await Promise.all([
    db.select().from(schema.profile).where(eq(schema.profile.id, 'primary')).limit(1),
    db
      .select()
      .from(schema.socialLinks)
      .orderBy(asc(schema.socialLinks.displayOrder), asc(schema.socialLinks.createdAt)),
  ])
  return {
    profile: profileRows[0]
      ? { ...profileRows[0], updatedAt: profileRows[0].updatedAt.toISOString() }
      : null,
    socials: socialRows.map((s) => ({
      ...s,
      createdAt: s.createdAt.toISOString(),
      updatedAt: s.updatedAt.toISOString(),
    })),
  }
}
