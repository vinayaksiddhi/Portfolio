import dotenv from 'dotenv'
dotenv.config({ path: '.env.local' })
dotenv.config()
import { getDb, schema } from './index'
import { DEFAULT_PROFILE, DEFAULT_SOCIALS } from './defaults'
import { count } from 'drizzle-orm'

async function seed() {
  const db = getDb()
  console.log('Ensuring baseline profile and social links (idempotent)...')

  // 1. Profile singleton
  await db
    .insert(schema.profile)
    .values({
      id: 'primary',
      ...DEFAULT_PROFILE,
      updatedAt: new Date(),
    })
    .onConflictDoNothing({ target: schema.profile.id })

  // 2. Social Links
  for (let i = 0; i < DEFAULT_SOCIALS.length; i++) {
    const s = DEFAULT_SOCIALS[i]
    await db
      .insert(schema.socialLinks)
      .values({
        displayCode: s.displayCode,
        title: s.title,
        handle: s.handle,
        url: s.url,
        category: 'Social',
        displayOrder: i,
        published: true,
      })
      .onConflictDoNothing({ target: schema.socialLinks.title })
  }

  // Verification counts (content modules are now managed via /admin in Neon)
  const [
    [profileCount],
    [socialCount],
    [projectCount],
    [skillCount],
    [expCount],
    [hackCount],
    [achCount],
    [certCount],
    [beyondCount],
  ] = await Promise.all([
    db.select({ value: count() }).from(schema.profile),
    db.select({ value: count() }).from(schema.socialLinks),
    db.select({ value: count() }).from(schema.projects),
    db.select({ value: count() }).from(schema.skills),
    db.select({ value: count() }).from(schema.experience),
    db.select({ value: count() }).from(schema.hackathons),
    db.select({ value: count() }).from(schema.achievements),
    db.select({ value: count() }).from(schema.certifications),
    db.select({ value: count() }).from(schema.beyondItems),
  ])

  console.table({
    profile: profileCount.value,
    social_links: socialCount.value,
    projects: projectCount.value,
    skills: skillCount.value,
    experience: expCount.value,
    hackathons: hackCount.value,
    achievements: achCount.value,
    certifications: certCount.value,
    beyond_items: beyondCount.value,
  })
  console.log('Seed check completed cleanly.')
}

seed().catch((err) => {
  console.error('Seed failed:', err)
  process.exit(1)
})
