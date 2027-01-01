import { getAllSkillsAdmin } from '@/lib/admin-queries'
import {
  createSkillAction,
  updateSkillAction,
  deleteSkillAction,
  toggleSkillPublishedAction,
  reorderSkillsAction,
} from '@/actions/admin'
import CollectionManager from '@/components/admin/CollectionManager'

export const dynamic = 'force-dynamic'

export default async function AdminSkillsPage() {
  const rows = await getAllSkillsAdmin()
  return (
    <CollectionManager
      moduleLabel="Module 02 · Capability Matrix"
      title="Skills"
      subtitle="Grouped into Engineering, Design, and Operations on the public portfolio."
      singularName="Skill"
      primaryField="title"
      secondaryField="level"
      badgeField="category"
      initialItems={rows}
      defaults={{ title: '', level: '', description: '', category: 'Engineering', featured: false }}
      fields={[
        { name: 'title', label: 'Skill Name *', type: 'text', required: true, placeholder: 'Next.js' },
        { name: 'level', label: 'Level / Focus', type: 'text', placeholder: 'SSR · App Router' },
        {
          name: 'category',
          label: 'Discipline Group',
          type: 'select',
          options: ['Engineering', 'Design', 'Operations'],
        },
        { name: 'description', label: 'Optional Notes', type: 'textarea' },
        { name: 'featured', label: 'Featured Skill', type: 'checkbox' },
      ]}
      onCreate={createSkillAction}
      onUpdate={updateSkillAction}
      onDelete={deleteSkillAction}
      onTogglePublished={toggleSkillPublishedAction}
      onReorder={reorderSkillsAction}
    />
  )
}
