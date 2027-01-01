import { toNextJsHandler } from 'better-auth/next-js'
import { getAuth, isAllowedAdminEmail, isAuthConfigured } from '@/lib/auth'
import { checkRateLimit, getRequestIp } from '@/lib/rate-limit'

export const dynamic = 'force-dynamic'

function configErrorResponse() {
  return Response.json(
    {
      error:
        'Authentication is not configured yet. Set DATABASE_URL, BETTER_AUTH_SECRET, and ADMIN_EMAIL in environment variables.',
    },
    { status: 503 }
  )
}

export async function GET(request: Request) {
  if (!isAuthConfigured()) return configErrorResponse()
  const { GET: authGet } = toNextJsHandler(getAuth())
  return authGet(request)
}

export async function POST(request: Request) {
  if (!isAuthConfigured()) return configErrorResponse()

  const url = new URL(request.url)
  const path = url.pathname

  // Hard-block any sign-up endpoint in addition to disableSignUp: true
  if (path.includes('/sign-up')) {
    return Response.json(
      { error: 'Public registration is disabled for this portfolio.' },
      { status: 403 }
    )
  }

  // Rate limit sign-in attempts per IP
  if (path.includes('/sign-in')) {
    const ip = getRequestIp(request.headers)
    const limit = await checkRateLimit(`auth:signin:${ip}`, 10, 15 * 60 * 1000)
    if (!limit.allowed) {
      return Response.json(
        { error: 'Too many sign-in attempts. Please wait and try again.' },
        {
          status: 429,
          headers: { 'Retry-After': String(limit.retryAfterSeconds) },
        }
      )
    }

    // Check email against ADMIN_EMAIL allowlist before authenticating
    try {
      const cloned = request.clone()
      const body = (await cloned.json()) as { email?: string }
      if (body?.email && !isAllowedAdminEmail(body.email)) {
        return Response.json(
          { error: 'Invalid email or password.' },
          { status: 401 }
        )
      }
    } catch {
      // Allow Better Auth to return standard validation error
    }
  }

  const { POST: authPost } = toNextJsHandler(getAuth())
  return authPost(request)
}
