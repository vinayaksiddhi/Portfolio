import { neon, neonConfig, type NeonQueryFunction } from '@neondatabase/serverless'
import { drizzle, type NeonHttpDatabase } from 'drizzle-orm/neon-http'
import * as schema from './schema'

type DbInstance = NeonHttpDatabase<typeof schema>

const MAX_RETRIES = 2
const RETRY_DELAYS_MS = [300, 800]

/**
 * Retry wrapper for Neon serverless HTTP queries to absorb transient
 * cold-start wakeups and dropped keep-alive sockets (`TypeError: fetch failed`).
 */
async function resilientNeonFetch(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<Response> {
  let lastError: unknown
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      return await fetch(input, { ...init, cache: 'no-store' })
    } catch (err) {
      lastError = err
      if (attempt < MAX_RETRIES) {
        await new Promise((resolve) => setTimeout(resolve, RETRY_DELAYS_MS[attempt] ?? 500))
      }
    }
  }
  throw lastError
}

neonConfig.fetchFunction = resilientNeonFetch

let cachedDb: DbInstance | null = null
let cachedUrl: string | undefined

export function isDatabaseConfigured(): boolean {
  const url = process.env.DATABASE_URL?.trim()
  return Boolean(url && (url.startsWith('postgres://') || url.startsWith('postgresql://')))
}

export function getDb(): DbInstance {
  const url = process.env.DATABASE_URL?.trim()
  if (!url) {
    throw new Error('DATABASE_URL is not configured. Add it to .env.local or Vercel environment variables.')
  }
  if (!cachedDb || cachedUrl !== url) {
    const sql: NeonQueryFunction<boolean, boolean> = neon(url)
    cachedDb = drizzle(sql, { schema })
    cachedUrl = url
  }
  return cachedDb
}

export { schema }
