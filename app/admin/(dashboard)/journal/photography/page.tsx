import { getAllJournalPhotosAdmin } from '@/lib/journal-admin-queries'
import PhotosManager from '@/components/admin/journal/PhotosManager'

export const dynamic = 'force-dynamic'

export default async function AdminJournalPhotographyPage() {
  const rows = await getAllJournalPhotosAdmin()
  return <PhotosManager initialItems={rows} />
}
