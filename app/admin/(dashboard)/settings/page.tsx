import { requireAdminPage } from '@/lib/auth-guard'
import { isDatabaseConfigured } from '@/db'
import SettingsPanel from '@/components/admin/SettingsPanel'

export const dynamic = 'force-dynamic'

export default async function AdminSettingsPage() {
  const session = await requireAdminPage()

  const envChecks = [
    {
      key: 'DATABASE_URL',
      label: 'Neon PostgreSQL connection string',
      configured: isDatabaseConfigured(),
    },
    {
      key: 'BETTER_AUTH_SECRET',
      label: 'Session signing secret (min 32 random bytes)',
      configured: Boolean(process.env.BETTER_AUTH_SECRET?.trim()),
    },
    {
      key: 'BETTER_AUTH_URL',
      label: 'Canonical application URL for cookies & callbacks',
      configured: Boolean(process.env.BETTER_AUTH_URL?.trim()),
    },
    {
      key: 'ADMIN_EMAIL',
      label: 'Single authorized administrator email allowlist',
      configured: Boolean(process.env.ADMIN_EMAIL?.trim()),
    },
    {
      key: 'BLOB_READ_WRITE_TOKEN',
      label: 'Vercel Blob storage token for image uploads',
      configured: Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim()),
    },
  ]

  return <SettingsPanel adminEmail={session.user.email} envChecks={envChecks} />
}
