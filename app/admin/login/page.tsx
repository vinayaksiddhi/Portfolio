import { Suspense } from 'react'
import { redirect } from 'next/navigation'
import { getAdminSession } from '@/lib/auth-guard'
import { isAuthConfigured } from '@/lib/auth'
import { isDatabaseConfigured } from '@/db'
import LoginForm from '@/components/admin/LoginForm'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Admin Sign In — Siddhi Vinayak',
  robots: { index: false, follow: false },
}

export default async function AdminLoginPage() {
  const session = await getAdminSession()
  if (session) {
    redirect('/admin')
  }

  const missingEnvVars: string[] = []
  if (!isDatabaseConfigured()) missingEnvVars.push('DATABASE_URL')
  if (!process.env.BETTER_AUTH_SECRET?.trim()) missingEnvVars.push('BETTER_AUTH_SECRET')
  if (!process.env.ADMIN_EMAIL?.trim()) missingEnvVars.push('ADMIN_EMAIL')

  return (
    <Suspense fallback={<div className="min-h-screen bg-paper" />}>
      <LoginForm
        authConfigured={isAuthConfigured()}
        missingEnvVars={missingEnvVars}
      />
    </Suspense>
  )
}
