import type { ReactNode } from 'react'
import { requireAdminPage } from '@/lib/auth-guard'
import AdminShell from '@/components/admin/AdminShell'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Studio CMS — Siddhi Vinayak',
  robots: { index: false, follow: false },
}

export default async function AdminDashboardLayout({ children }: { children: ReactNode }) {
  const session = await requireAdminPage()

  return (
    <AdminShell adminEmail={session.user.email} adminName={session.user.name}>
      {children}
    </AdminShell>
  )
}
