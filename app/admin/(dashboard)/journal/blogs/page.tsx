import { getAllJournalBlogsAdmin } from '@/lib/journal-admin-queries'
import BlogsManager from '@/components/admin/journal/BlogsManager'

export const dynamic = 'force-dynamic'

export default async function AdminJournalBlogsPage() {
  const rows = await getAllJournalBlogsAdmin()
  return <BlogsManager initialItems={rows} />
}
