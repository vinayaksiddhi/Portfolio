import { getAllProjectsAdmin } from '@/lib/admin-queries'
import ProjectsManager from '@/components/admin/ProjectsManager'

export const dynamic = 'force-dynamic'

export default async function AdminProjectsPage() {
  const rows = await getAllProjectsAdmin()
  return <ProjectsManager initialItems={rows} />
}
