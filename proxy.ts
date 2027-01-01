import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

/**
 * Optimistic redirect guard for /admin routes in Next.js 16.
 * IMPORTANT: Full session + ADMIN_EMAIL + role verification ALWAYS executes
 * server-side inside app/admin/(dashboard)/layout.tsx, every Server Action,
 * and every protected Route Handler.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (pathname === '/admin/login' || pathname.startsWith('/admin/login/')) {
    return NextResponse.next()
  }

  // Better Auth cookie names (standard & __Secure- prefix in production)
  const hasSessionCookie =
    request.cookies.has('better-auth.session_token') ||
    request.cookies.has('__Secure-better-auth.session_token')

  if (!hasSessionCookie) {
    const loginUrl = new URL('/admin/login', request.url)
    loginUrl.searchParams.set('next', pathname)
    return NextResponse.redirect(loginUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*'],
}
