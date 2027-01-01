import { getAllJournalAlbumsAdmin, getAllJournalPhotosAdmin } from '@/lib/journal-admin-queries'
import AlbumsManager from '@/components/admin/journal/AlbumsManager'

export const dynamic = 'force-dynamic'

export default async function AdminJournalAlbumsPage() {
  const [albums, photos] = await Promise.all([
    getAllJournalAlbumsAdmin(),
    getAllJournalPhotosAdmin(),
  ])
  return <AlbumsManager initialAlbums={albums} allPhotos={photos} />
}
