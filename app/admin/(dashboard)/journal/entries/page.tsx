import { getAllJournalEntriesAdmin } from '@/lib/journal-admin-queries'
import AllEntriesManager from '@/components/admin/journal/AllEntriesManager'

export const dynamic = 'force-dynamic'

export default async function AdminJournalEntriesPage() {
  const entries = await getAllJournalEntriesAdmin()
  return <AllEntriesManager initialEntries={entries} />
}
