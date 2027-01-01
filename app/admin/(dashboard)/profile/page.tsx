import { getProfileAndSocialsAdmin } from '@/lib/admin-queries'
import { DEFAULT_PROFILE } from '@/db/defaults'
import ProfileManager from '@/components/admin/ProfileManager'

export const dynamic = 'force-dynamic'

export default async function AdminProfilePage() {
  const { profile, socials } = await getProfileAndSocialsAdmin()

  return (
    <ProfileManager
      initialProfile={
        profile
          ? {
              firstName: profile.firstName,
              lastName: profile.lastName,
              tagline: profile.tagline,
              portfolioVersion: profile.portfolioVersion,
              availabilityLabel: profile.availabilityLabel,
              isAvailable: profile.isAvailable,
              heroStatement: profile.heroStatement,
              location: profile.location,
              coordinates: profile.coordinates,
              study: profile.study,
              college: profile.college,
              currentRole: profile.currentRole,
              bioPrimary: profile.bioPrimary,
              bioSecondary: profile.bioSecondary,
              marginNote: profile.marginNote,
              specs: Array.isArray(profile.specs) ? profile.specs : DEFAULT_PROFILE.specs,
              beyondQuote: profile.beyondQuote,
              beyondJourney: profile.beyondJourney,
              beyondExploring: profile.beyondExploring,
              email: profile.email,
              phone: profile.phone,
              cityLabel: profile.cityLabel,
            }
          : DEFAULT_PROFILE
      }
      initialSocials={socials}
    />
  )
}
