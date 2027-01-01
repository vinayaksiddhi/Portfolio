import { getAllJournalTravelsAdmin } from '@/lib/journal-admin-queries'
import TravelsManager from '@/components/admin/journal/TravelsManager'

export const dynamic = 'force-dynamic'

export default async function AdminJournalTravelPage() {
  const rows = await getAllJournalTravelsAdmin()
  return <TravelsManager initialItems={rows} />
}
