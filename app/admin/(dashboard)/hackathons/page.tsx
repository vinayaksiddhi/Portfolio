import { getAllHackathonsAdmin } from '@/lib/admin-queries'
import {
  createHackathonAction,
  updateHackathonAction,
  deleteHackathonAction,
  toggleHackathonPublishedAction,
  reorderHackathonsAction,
} from '@/actions/admin'
import CollectionManager from '@/components/admin/CollectionManager'

export const dynamic = 'force-dynamic'

export default async function AdminHackathonsPage() {
  const rows = await getAllHackathonsAdmin()
  return (
    <CollectionManager
      moduleLabel="Module 04 · Sprint Logs"
      title="Hackathons"
      subtitle="Competitive builds and rapid hackathon prototypes."
      singularName="Hackathon"
      primaryField="title"
      secondaryField="projectName"
      badgeField="eventDate"
      initialItems={rows}
      defaults={{
        title: '',
        projectName: '',
        description: '',
        eventDate: '',
        linkUrl: '',
        category: 'Hackathon',
        featured: false,
      }}
      fields={[
        { name: 'title', label: 'Hackathon Name *', type: 'text', required: true, placeholder: 'OverClock' },
        { name: 'projectName', label: 'Project Built *', type: 'text', required: true, placeholder: 'API Forge' },
        { name: 'eventDate', label: 'Date *', type: 'text', required: true, placeholder: 'Dec 2025' },
        { name: 'description', label: 'Description *', type: 'textarea', required: true },
        { name: 'linkUrl', label: 'Repository / Project URL', type: 'url', placeholder: 'https://github.com/...' },
        { name: 'category', label: 'Category', type: 'text', placeholder: 'Hackathon' },
        { name: 'featured', label: 'Featured', type: 'checkbox' },
      ]}
      onCreate={createHackathonAction}
      onUpdate={updateHackathonAction}
      onDelete={deleteHackathonAction}
      onTogglePublished={toggleHackathonPublishedAction}
      onReorder={reorderHackathonsAction}
    />
  )
}
