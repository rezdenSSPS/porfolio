import type { Context, MiddlewareHandler } from 'hono'
import { getConnInfo } from '@hono/node-server/conninfo'

// Small in-memory fixed-window rate limiter. The app runs as a single Node
// process on Railway, so per-process memory is enough; it resets on restart.

interface Bucket {
  count: number
  resetAt: number
}

// Which address identifies the client. Railway's edge overwrites X-Real-IP
// with the visitor's IP on every request through the public domain, so it is
// trusted only when running on Railway (RAILWAY_ENVIRONMENT_ID is set by the
// platform) or when TRUST_PROXY=true says another sanitising proxy is in front.
// X-Forwarded-For is never used: Railway does not guarantee its contents.
// Everywhere else the socket address is used, so a caller cannot pick a fresh
// rate-limit bucket by sending a made-up header.
const trustProxyHeader =
  process.env.TRUST_PROXY === 'true' ||
  (process.env.TRUST_PROXY !== 'false' && Boolean(process.env.RAILWAY_ENVIRONMENT_ID))

export const getClientIp = (c: Context): string => {
  if (trustProxyHeader) {
    const realIp = c.req.header('x-real-ip')?.trim()
    if (realIp) return realIp
  }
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
