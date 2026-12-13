import crypto from 'crypto'
import type { Context } from 'hono'

// Admin sessions are stateless signed tokens: `<expiresAtMs>.<nonce>.<hmac>`.
// The HMAC key is derived from SESSION_SECRET *and* ADMIN_PASSWORD, so
// rotating either one immediately invalidates every issued token.

const SESSION_TTL_MS = 12 * 60 * 60 * 1000 // 12 hours

let fallbackSecret: string | null = null

export const getSessionSecret = (): string => {
  const configured = process.env.SESSION_SECRET
  if (configured && configured.length >= 32) return configured

  // No (or too short) secret configured: use a random per-process secret.
  // Tokens then stop working on every restart, which is safe but annoying,
  // so warn loudly once.
  if (!fallbackSecret) {
    fallbackSecret = crypto.randomBytes(32).toString('hex')
    console.warn(
      'SESSION_SECRET is missing or shorter than 32 characters; using a random ' +
        'per-process secret. Admin sessions will end on every restart.'
    )
  }
  return fallbackSecret
}

const getSigningKey = (): Buffer | null => {
  const password = process.env.ADMIN_PASSWORD
  if (!password) return null
  return crypto
    .createHmac('sha256', getSessionSecret())
    .update(`admin-session:${password}`)
    .digest()
}

const sign = (key: Buffer, payload: string): string =>
  crypto.createHmac('sha256', key).update(payload).digest('base64url')

const safeEqual = (a: string, b: string): boolean => {
  // Compare fixed-length digests so neither content nor length leaks via timing.
  const ha = crypto.createHash('sha256').update(a).digest()
  const hb = crypto.createHash('sha256').update(b).digest()
  return crypto.timingSafeEqual(ha, hb)
}

/** Constant-time check of a login attempt against ADMIN_PASSWORD. */
export const verifyAdminPassword = (candidate: unknown): boolean => {
  const password = process.env.ADMIN_PASSWORD
  if (!password || typeof candidate !== 'string') return false
  return safeEqual(candidate, password)
}

export const issueSessionToken = (): { token: string; expiresAt: number } => {
  const key = getSigningKey()
  if (!key) throw new Error('ADMIN_PASSWORD is not configured')
  const expiresAt = Date.now() + SESSION_TTL_MS
  const nonce = crypto.randomBytes(16).toString('base64url')
  const payload = `${expiresAt}.${nonce}`
  return { token: `${payload}.${sign(key, payload)}`, expiresAt }
}

export const verifySessionToken = (token: string): boolean => {
  const key = getSigningKey()
  if (!key) return false

  const parts = token.split('.')
  if (parts.length !== 3) return false
  const [expiresAtRaw, nonce, signature] = parts

  if (!/^\d+$/.test(expiresAtRaw) || !nonce) return false
  const expected = sign(key, `${expiresAtRaw}.${nonce}`)
  if (!safeEqual(signature, expected)) return false

  return Number(expiresAtRaw) > Date.now()
}

/** True when the request carries a valid, unexpired admin session token. */
export const isAuthorized = (c: Context): boolean => {
  const header = c.req.header('authorization')
  if (!header || !header.startsWith('Bearer ')) return false
  return verifySessionToken(header.slice(7).trim())
}
