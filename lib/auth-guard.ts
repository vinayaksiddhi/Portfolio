import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { getAuth, isAllowedAdminEmail, isAuthConfigured } from './auth'

export interface AdminSession {
  user: {
    id: string
    email: string
    name: string
    role?: string | null
  }
  session: {
    id: string
    expiresAt: Date
  }
}

async function hasSessionCookie(): Promise<boolean> {
  try {
    const cookieStore = await cookies()
    return (
      cookieStore.has('better-auth.session_token') ||
      cookieStore.has('__Secure-better-auth.session_token')
    )
  } catch {
    return false
  }
}

export async function getAdminSession(): Promise<AdminSession | null> {
  if (!isAuthConfigured()) return null
  // Avoid hitting Neon when the visitor doesn't even hold a session cookie
  if (!(await hasSessionCookie())) return null

  try {
    const auth = getAuth()
    const res = await auth.api.getSession({
      headers: await headers(),
    })

    if (!res?.user || !res?.session) return null
    if (!isAllowedAdminEmail(res.user.email)) return null
    if ((res.user as { role?: string }).role !== 'admin') return null

    return {
      user: {
        id: res.user.id,
        email: res.user.email,
        name: res.user.name,
        role: (res.user as { role?: string }).role ?? 'admin',
      },
      session: {
        id: res.session.id,
        expiresAt: new Date(res.session.expiresAt),
      },
    }
  } catch {
    return null
  }
}

/** Use inside Server Components (redirects unauthorized visitors to /admin/login). */
export async function requireAdminPage(): Promise<AdminSession> {
  const session = await getAdminSession()
  if (!session) {
    redirect('/admin/login')
  }
  return session
}

/** Use inside every Server Action and protected Route Handler (throws 401/403). */
export async function requireAdmin(): Promise<AdminSession> {
  const session = await getAdminSession()
  if (!session) {
    throw new Error('Unauthorized: administrator authentication required.')
  }
  return session
}
