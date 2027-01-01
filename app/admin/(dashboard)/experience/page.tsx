import { getAllExperienceAdmin } from '@/lib/admin-queries'
import {
  createExperienceAction,
  updateExperienceAction,
  deleteExperienceAction,
  toggleExperiencePublishedAction,
  reorderExperienceAction,
} from '@/actions/admin'
import CollectionManager from '@/components/admin/CollectionManager'

export const dynamic = 'force-dynamic'

export default async function AdminExperiencePage() {
  const rows = await getAllExperienceAdmin()
  return (
    <CollectionManager
      moduleLabel="Module 03 · Roles & Leadership"
      title="Experience"
      subtitle="Displayed as an editorial dossier with numbered contributions."
      singularName="Experience"
      primaryField="title"
      secondaryField="organization"
      badgeField="duration"
      initialItems={rows}
      defaults={{
        title: '',
        organization: '',
        duration: '',
        description: '',
        contributions: '',
        skills: '',
        category: 'Leadership',
        featured: false,
      }}
      fields={[
        { name: 'title', label: 'Role Title *', type: 'text', required: true, placeholder: 'EVENT AND OPS' },
        { name: 'organization', label: 'Organization *', type: 'text', required: true, placeholder: 'IEEE CIS BMSIT&M' },
        { name: 'duration', label: 'Duration *', type: 'text', required: true, placeholder: 'JAN 2026 - Present' },
        { name: 'category', label: 'Category', type: 'text', placeholder: 'Leadership' },
        { name: 'description', label: 'Summary', type: 'textarea' },
        {
          name: 'contributions',
          label: 'Key Contributions (one per line)',
          type: 'lines',
          placeholder: 'Led event design and ops…',
        },
        {
          name: 'skills',
          label: 'Applied Skills (comma separated)',
          type: 'csv',
          placeholder: 'Communication, Leadership, Teamwork',
        },
        { name: 'featured', label: 'Featured Role', type: 'checkbox' },
      ]}
      onCreate={createExperienceAction}
      onUpdate={updateExperienceAction}
      onDelete={deleteExperienceAction}
      onTogglePublished={toggleExperiencePublishedAction}
      onReorder={reorderExperienceAction}
    />
  )
}
