import { unstable_cache } from 'next/cache'
import { asc, eq } from 'drizzle-orm'
import { getDb, isDatabaseConfigured, schema } from '@/db'
import {
  DEFAULT_PROFILE,
  DEFAULT_SOCIALS,
  getFallbackPortfolioData,
  type PublicPortfolioPayload,
} from '@/db/defaults'

export const PORTFOLIO_CACHE_TAG = 'portfolio'

async function fetchPortfolioFromDatabase(): Promise<PublicPortfolioPayload> {
  const db = getDb()

  const [
    profileRows,
    socialRows,
    projectRows,
    skillRows,
    expRows,
    hackRows,
    achRows,
    certRows,
    beyondRows,
  ] = await Promise.all([
    db.select().from(schema.profile).where(eq(schema.profile.id, 'primary')).limit(1),
    db
      .select()
      .from(schema.socialLinks)
      .where(eq(schema.socialLinks.published, true))
      .orderBy(asc(schema.socialLinks.displayOrder), asc(schema.socialLinks.createdAt)),
    db
      .select()
      .from(schema.projects)
      .where(eq(schema.projects.published, true))
      .orderBy(asc(schema.projects.displayOrder), asc(schema.projects.createdAt)),
    db
      .select()
      .from(schema.skills)
      .where(eq(schema.skills.published, true))
      .orderBy(asc(schema.skills.displayOrder), asc(schema.skills.createdAt)),
    db
      .select()
      .from(schema.experience)
      .where(eq(schema.experience.published, true))
      .orderBy(asc(schema.experience.displayOrder), asc(schema.experience.createdAt)),
    db
      .select()
      .from(schema.hackathons)
      .where(eq(schema.hackathons.published, true))
      .orderBy(asc(schema.hackathons.displayOrder), asc(schema.hackathons.createdAt)),
    db
      .select()
      .from(schema.achievements)
      .where(eq(schema.achievements.published, true))
      .orderBy(asc(schema.achievements.displayOrder), asc(schema.achievements.createdAt)),
    db
      .select()
      .from(schema.certifications)
      .where(eq(schema.certifications.published, true))
      .orderBy(asc(schema.certifications.displayOrder), asc(schema.certifications.createdAt)),
    db
      .select()
      .from(schema.beyondItems)
      .where(eq(schema.beyondItems.published, true))
      .orderBy(asc(schema.beyondItems.displayOrder), asc(schema.beyondItems.createdAt)),
  ])

  const p = profileRows[0]

  return {
    source: 'database',
    profile: p
      ? {
          firstName: p.firstName,
          lastName: p.lastName,
          tagline: p.tagline,
          portfolioVersion: p.portfolioVersion,
          availabilityLabel: p.availabilityLabel,
          isAvailable: p.isAvailable,
          heroStatement: p.heroStatement,
          location: p.location,
          coordinates: p.coordinates,
          study: p.study,
          college: p.college,
          currentRole: p.currentRole,
          bioPrimary: p.bioPrimary,
          bioSecondary: p.bioSecondary,
          marginNote: p.marginNote,
          specs: Array.isArray(p.specs) && p.specs.length > 0 ? p.specs : DEFAULT_PROFILE.specs,
          beyondQuote: p.beyondQuote,
          beyondJourney: p.beyondJourney,
          beyondExploring: p.beyondExploring,
          email: p.email,
          phone: p.phone,
          cityLabel: p.cityLabel,
        }
      : DEFAULT_PROFILE,
    socials:
      socialRows.length > 0
        ? socialRows.map((s, idx) => ({
            id: s.id,
            displayCode: s.displayCode || String(idx + 1).padStart(2, '0'),
            title: s.title,
            handle: s.handle,
            url: s.url,
          }))
        : DEFAULT_SOCIALS,
    projects: projectRows.map((row, idx) => ({
      id: String(idx + 1).padStart(2, '0'),
      slug: row.slug,
      name: row.title,
      subtitle: row.subtitle,
      category: row.category,
      year: row.year,
      status: row.status,
      role: row.role,
      context: row.context,
      accent: row.accentColor,
      image: row.coverImage || null,
      galleryImages: Array.isArray(row.galleryImages) ? row.galleryImages : [],
      shortDesc: row.shortDescription,
      fullDesc: row.fullDescription,
      tech: Array.isArray(row.techStack) ? row.techStack : [],
      highlights: Array.isArray(row.highlights) ? row.highlights : [],
      github: row.githubUrl || null,
      live: row.liveUrl || null,
      note: row.note || null,
      featured: row.featured,
      displayOrder: row.displayOrder,
    })),
    skills: skillRows.map((row, idx) => ({
      id: row.id,
      code: row.displayCode || String(idx + 1).padStart(2, '0'),
      name: row.title,
      level: row.level,
      group: row.category,
      description: row.description,
    })),
    experience: expRows.map((row, idx) => ({
      id: row.displayCode || String(idx + 1).padStart(2, '0'),
      role: row.title,
      organization: row.organization,
      duration: row.duration,
      description: row.description,
      contributions: Array.isArray(row.contributions) ? row.contributions : [],
      skills: Array.isArray(row.skills) ? row.skills : [],
    })),
    hackathons: hackRows.map((row, idx) => ({
      id: row.displayCode || String(idx + 1).padStart(2, '0'),
      name: row.title,
      project: row.projectName,
      description: row.description,
      date: row.eventDate,
      link: row.linkUrl || null,
    })),
    achievements: achRows.map((row, idx) => ({
      id: row.displayCode || String(idx + 1).padStart(2, '0'),
      title: row.title,
      recognition: row.recognition,
      description: row.description,
      date: row.achievedDate,
      link: row.linkUrl || null,
      image: row.imageUrl || null,
    })),
    certifications: certRows.map((row, idx) => ({
      id: row.displayCode || String(idx + 1).padStart(2, '0'),
      title: row.title,
      issuer: row.issuer,
      date: row.issuedDate,
      description: row.description,
      image: row.imageUrl || null,
      link: row.credentialUrl || null,
    })),
    beyond: {
      about: p?.beyondQuote || DEFAULT_PROFILE.beyondQuote,
      hobbies: beyondRows.map((b) => b.title),
      journey: p?.beyondJourney || DEFAULT_PROFILE.beyondJourney,
      exploring: p?.beyondExploring || DEFAULT_PROFILE.beyondExploring,
    },
  }
}

const getCachedPortfolio = unstable_cache(
  async () => fetchPortfolioFromDatabase(),
  ['public-portfolio-v1'],
  { tags: [PORTFOLIO_CACHE_TAG], revalidate: 300 }
)

export async function getPublicPortfolioData(): Promise<PublicPortfolioPayload> {
  if (!isDatabaseConfigured()) {
    return getFallbackPortfolioData()
  }

  try {
    return await getCachedPortfolio()
  } catch (err) {
    console.warn('Database unavailable, serving static fallback portfolio data:', err)
    return getFallbackPortfolioData()
  }
}
