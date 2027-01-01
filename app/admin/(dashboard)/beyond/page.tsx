import { getAllBeyondAdmin } from '@/lib/admin-queries'
import {
  createBeyondItemAction,
  updateBeyondItemAction,
  deleteBeyondItemAction,
  toggleBeyondPublishedAction,
  reorderBeyondAction,
} from '@/actions/admin'
import CollectionManager from '@/components/admin/CollectionManager'

export const dynamic = 'force-dynamic'

export default async function AdminBeyondPage() {
  const rows = await getAllBeyondAdmin()
  return (
    <CollectionManager
      moduleLabel="Module 07 · Field Notes"
      title="Beyond Code"
      subtitle="Interests and hobbies stamped on the Beyond Code desk collage."
      singularName="Interest"
      primaryField="title"
      secondaryField="description"
      badgeField="category"
      initialItems={rows}
      defaults={{ title: '', description: '', category: 'Interest', imageUrl: '', featured: false }}
      fields={[
        { name: 'title', label: 'Interest / Hobby *', type: 'text', required: true, placeholder: 'Photography' },
        { name: 'category', label: 'Category', type: 'text', placeholder: 'Interest' },
        { name: 'description', label: 'Optional Note', type: 'textarea' },
        { name: 'imageUrl', label: 'Optional Image', type: 'image', folder: 'beyond' },
        { name: 'featured', label: 'Featured', type: 'checkbox' },
      ]}
      onCreate={createBeyondItemAction}
      onUpdate={updateBeyondItemAction}
      onDelete={deleteBeyondItemAction}
      onTogglePublished={toggleBeyondPublishedAction}
      onReorder={reorderBeyondAction}
    />
  )
}
