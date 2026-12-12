import type { Context, MiddlewareHandler } from 'hono'
import { getConnInfo } from '@hono/node-server/conninfo'

// Small in-memory fixed-window rate limiter. The app runs as a single Node
// process on Railway, so per-process memory is enough; it resets on restart.

interface Bucket {
  count: number
  resetAt: number
}

// Railway's edge proxy sets X-Real-IP / X-Forwarded-For to the real client.
// Fall back to the socket address when running locally.
export const getClientIp = (c: Context): string => {
  const realIp = c.req.header('x-real-ip')?.trim()
  if (realIp) return realIp
  const forwarded = c.req.header('x-forwarded-for')?.split(',')[0]?.trim()
  if (forwarded) return forwarded
  try {
    return getConnInfo(c).remote.address || 'unknown'
  } catch {
    return 'unknown'
  }
}

interface RateLimitOptions {
  /** Window length in milliseconds. */
  windowMs: number
  /** Max requests per client per window. */
  max: number
  /** Message returned with the 429. */
  message: string
}

export const rateLimit = ({ windowMs, max, message }: RateLimitOptions): MiddlewareHandler => {
  const buckets = new Map<string, Bucket>()

  // Drop expired buckets now and then so the map cannot grow without bound.
  const sweep = setInterval(() => {
    const now = Date.now()
    for (const [key, bucket] of buckets) {
      if (bucket.resetAt <= now) buckets.delete(key)
    }
  }, Math.min(windowMs, 60_000))
  sweep.unref?.()

  return async (c, next) => {
    const now = Date.now()
    const key = getClientIp(c)
    let bucket = buckets.get(key)
    if (!bucket || bucket.resetAt <= now) {
      bucket = { count: 0, resetAt: now + windowMs }
      buckets.set(key, bucket)
    }
    bucket.count++

    const remaining = Math.max(0, max - bucket.count)
    c.header('RateLimit-Limit', String(max))
    c.header('RateLimit-Remaining', String(remaining))
    c.header('RateLimit-Reset', String(Math.ceil((bucket.resetAt - now) / 1000)))

    if (bucket.count > max) {
      c.header('Retry-After', String(Math.ceil((bucket.resetAt - now) / 1000)))
      return c.json({ success: false, error: message, message }, 429)
    }

    await next()
  }
}
