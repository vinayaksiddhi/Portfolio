import { getAllJournalLifeAdmin } from '@/lib/journal-admin-queries'
import LifeManager from '@/components/admin/journal/LifeManager'

export const dynamic = 'force-dynamic'

export default async function AdminJournalLifePage() {
  const rows = await getAllJournalLifeAdmin()
  return <LifeManager initialItems={rows} />
}
