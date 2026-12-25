import crypto from 'crypto'

/**
 * Supabase Admin Client & Private CV Storage placeholder.
 *
 * Supabase is intentionally not connected yet. When you are ready to enable it:
 *   1. Install `@supabase/supabase-js` in `Server/`.
 *   2. Set `AUTH_MODE=supabase`, `SUPABASE_URL`, and `SUPABASE_SERVICE_ROLE_KEY` in `Server/.env`.
 *   3. Replace `createSignedCvUrl` with:
 *        supabase.storage.from('cvs').createSignedUrl(cvPath, expiresInSeconds)
 *   4. Verify tokens inside `authMiddleware.js` with `supabase.auth.getUser(token)`.
 */

export const isSupabaseConfigured = Boolean(
  process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
)

export const supabase = null

const getSigningSecret = () =>
  process.env.CV_SIGNING_SECRET || 'dev-only-cv-signing-secret-change-in-prod'

/**
 * Generates a short-lived signed token/URL for private CV access (AT10).
 * Never exposes permanent public storage URLs.
 */
export function createSignedCvUrl(applicationId, cvPath, expiresInSeconds = 300) {
  if (!cvPath) return null

  const expires = Math.floor(Date.now() / 1000) + expiresInSeconds
  const payload = `${applicationId}:${cvPath}:${expires}`
  const signature = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payload)
    .digest('hex')

  const params = new URLSearchParams({
    expires: String(expires),
    sig: signature,
  })

  return `/api/applications/${applicationId}/cv?${params.toString()}`
}

/**
 * Validates a short-lived signed CV token created by `createSignedCvUrl`.
 */
export function verifySignedCvToken(applicationId, cvPath, expires, sig) {
  if (!cvPath || !expires || !sig) return false
  const expNum = Number(expires)
  if (!Number.isFinite(expNum) || expNum < Math.floor(Date.now() / 1000)) {
    return false
  }

  const payload = `${applicationId}:${cvPath}:${expNum}`
  const expected = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payload)
    .digest('hex')

  const sigBuf = Buffer.from(sig, 'utf8')
  const expBuf = Buffer.from(expected, 'utf8')
  if (sigBuf.length !== expBuf.length) return false

  return crypto.timingSafeEqual(sigBuf, expBuf)
}
