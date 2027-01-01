import { getAllAchievementsAdmin } from '@/lib/admin-queries'
import {
  createAchievementAction,
  updateAchievementAction,
  deleteAchievementAction,
  toggleAchievementPublishedAction,
  reorderAchievementsAction,
} from '@/actions/admin'
import CollectionManager from '@/components/admin/CollectionManager'

export const dynamic = 'force-dynamic'

export default async function AdminAchievementsPage() {
  const rows = await getAllAchievementsAdmin()
  return (
    <CollectionManager
      moduleLabel="Module 05 · Milestones Log"
      title="Achievements"
      subtitle='When empty, the public site displays the editorial "Page Reserved" card.'
      singularName="Achievement"
      primaryField="title"
      secondaryField="recognition"
      badgeField="achievedDate"
      initialItems={rows}
      defaults={{
        title: '',
        recognition: '',
        description: '',
        achievedDate: '',
        linkUrl: '',
        imageUrl: '',
        category: 'Milestone',
        featured: false,
      }}
      fields={[
        { name: 'title', label: 'Title *', type: 'text', required: true },
        { name: 'recognition', label: 'Recognition / Award', type: 'text', placeholder: 'Finalist / Winner' },
        { name: 'achievedDate', label: 'Date', type: 'text', placeholder: 'Apr 2026' },
        { name: 'description', label: 'Description', type: 'textarea' },
        { name: 'linkUrl', label: 'Credential / Reference URL', type: 'url', placeholder: 'https://...' },
        { name: 'imageUrl', label: 'Certificate / Badge Image', type: 'image', folder: 'achievements' },
        { name: 'category', label: 'Category', type: 'text', placeholder: 'Milestone' },
        { name: 'featured', label: 'Featured', type: 'checkbox' },
      ]}
      onCreate={createAchievementAction}
      onUpdate={updateAchievementAction}
      onDelete={deleteAchievementAction}
      onTogglePublished={toggleAchievementPublishedAction}
      onReorder={reorderAchievementsAction}
    />
  )
}
