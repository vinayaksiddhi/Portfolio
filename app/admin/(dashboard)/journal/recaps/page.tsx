import { getJournalRecapsAdmin } from '@/lib/journal-admin-queries'
import RecapsManager from '@/components/admin/journal/RecapsManager'

export const dynamic = 'force-dynamic'

export default async function AdminJournalRecapsPage() {
  const data = await getJournalRecapsAdmin()
  return (
    <RecapsManager
      years={data.years}
      settings={data.settings}
      photos={data.photos}
      travels={data.travels}
      blogs={data.blogs}
      life={data.life}
    />
  )
}
