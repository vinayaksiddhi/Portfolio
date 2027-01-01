import { eq, sql } from 'drizzle-orm'
import { getDb, isDatabaseConfigured, schema } from '@/db'

const memoryStore = new Map<string, { count: number; resetAt: number }>()

export interface RateLimitResult {
  allowed: boolean
  remaining: number
  retryAfterSeconds: number
}

/**
 * Sliding-window rate limiter backed by Neon PostgreSQL when configured,
 * with an in-memory fallback for local environments without a database.
 */
export async function checkRateLimit(
  key: string,
  limit = 10,
  windowMs = 15 * 60 * 1000
): Promise<RateLimitResult> {
  const now = Date.now()
  const resetDate = new Date(now + windowMs)

  if (isDatabaseConfigured()) {
    try {
      const db = getDb()
      const existing = await db
        .select()
        .from(schema.rateLimits)
        .where(eq(schema.rateLimits.key, key))
        .limit(1)

      if (!existing.length || existing[0].resetAt.getTime() <= now) {
        await db
          .insert(schema.rateLimits)
          .values({ key, count: 1, resetAt: resetDate })
          .onConflictDoUpdate({
            target: schema.rateLimits.key,
            set: { count: 1, resetAt: resetDate },
          })
        return { allowed: true, remaining: limit - 1, retryAfterSeconds: Math.ceil(windowMs / 1000) }
      }

      const row = existing[0]
      if (row.count >= limit) {
        return {
          allowed: false,
          remaining: 0,
          retryAfterSeconds: Math.max(1, Math.ceil((row.resetAt.getTime() - now) / 1000)),
        }
      }

      await db
        .update(schema.rateLimits)
        .set({ count: sql`${schema.rateLimits.count} + 1` })
        .where(eq(schema.rateLimits.key, key))

      return {
        allowed: true,
        remaining: Math.max(0, limit - (row.count + 1)),
        retryAfterSeconds: Math.max(1, Math.ceil((row.resetAt.getTime() - now) / 1000)),
      }
    } catch {
      // Fall through to memory store if rate_limits table isn't migrated yet
    }
  }

  const entry = memoryStore.get(key)
  if (!entry || entry.resetAt <= now) {
    memoryStore.set(key, { count: 1, resetAt: now + windowMs })
    return { allowed: true, remaining: limit - 1, retryAfterSeconds: Math.ceil(windowMs / 1000) }
  }

  if (entry.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    }
  }

  entry.count += 1
  return {
    allowed: true,
    remaining: Math.max(0, limit - entry.count),
    retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
  }
}

export function getRequestIp(headersList: Headers): string {
  const forwarded = headersList.get('x-forwarded-for')
  if (forwarded) return forwarded.split(',')[0].trim()
  return headersList.get('x-real-ip') ?? 'unknown'
}
