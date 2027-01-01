import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { nextCookies } from 'better-auth/next-js'
import { getDb, isDatabaseConfigured, schema } from '@/db'

export function isAuthConfigured(): boolean {
  return Boolean(
    isDatabaseConfigured() &&
      process.env.BETTER_AUTH_SECRET?.trim() &&
      process.env.ADMIN_EMAIL?.trim()
  )
}

export function getAdminEmail(): string {
  return (process.env.ADMIN_EMAIL ?? '').trim().toLowerCase()
}

export function isAllowedAdminEmail(email: string | null | undefined): boolean {
  const allowlist = getAdminEmail()
  if (!allowlist || !email) return false
  return email.trim().toLowerCase() === allowlist
}

function createAuth() {
  const secret = process.env.BETTER_AUTH_SECRET?.trim()
  if (!secret) {
    throw new Error('BETTER_AUTH_SECRET is not configured.')
  }
  const baseURL =
    process.env.BETTER_AUTH_URL?.trim() ||
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    'http://localhost:3000'

  const trustedOrigins = Array.from(
    new Set(
      [
        baseURL,
        process.env.NEXT_PUBLIC_APP_URL?.trim(),
        process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
        'http://localhost:3000',
        'https://siddhivinayak-portfolio.vercel.app',
      ].filter((v): v is string => Boolean(v))
    )
  )

  return betterAuth({
    secret,
    baseURL,
    trustedOrigins,
    database: drizzleAdapter(getDb(), {
      provider: 'pg',
      schema: {
        user: schema.user,
        session: schema.session,
        account: schema.account,
        verification: schema.verification,
      },
    }),
    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
      minPasswordLength: 10,
      maxPasswordLength: 128,
      requireEmailVerification: false,
    },
    user: {
      additionalFields: {
        role: {
          type: 'string',
          required: false,
          defaultValue: 'user',
          input: false,
        },
      },
    },
    session: {
      expiresIn: 60 * 60 * 24 * 7, // 7 days
      updateAge: 60 * 60 * 24, // refresh daily
      cookieCache: {
        enabled: true,
        maxAge: 60 * 5,
      },
    },
    advanced: {
      useSecureCookies: process.env.NODE_ENV === 'production',
      defaultCookieAttributes: {
        httpOnly: true,
        sameSite: 'lax',
      },
    },
    rateLimit: {
      enabled: true,
      window: 60,
      max: 15,
    },
    plugins: [nextCookies()],
  })
}

type AuthInstance = ReturnType<typeof createAuth>
let cachedAuth: AuthInstance | null = null

export function getAuth(): AuthInstance {
  if (!cachedAuth) {
    cachedAuth = createAuth()
  }
  return cachedAuth
}
