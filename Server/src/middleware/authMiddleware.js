import Profile from '../models/Profile.js'

const VALID_ROLES = new Set(['student', 'employer', 'admin'])

async function verifySupabaseBearer(authorization) {
  const supabaseUrl = process.env.SUPABASE_URL?.replace(/\/+$/, '')
  const apikey =
    process.env.SUPABASE_ANON_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.STUDY_PUBLIC_KEY

  if (!supabaseUrl || !apikey) {
    return null
  }

  const res = await fetch(`${supabaseUrl}/auth/v1/user`, {
    headers: {
      Authorization: authorization,
      apikey,
    },
    signal: AbortSignal.timeout(9000),
  })

  if (!res.ok) {
    const err = new Error('Invalid or expired Supabase session token.')
    err.statusCode = 401
    throw err
  }

  const user = await res.json()
  if (!user?.id || !user?.email) {
    const err = new Error('Invalid Supabase user payload.')
    err.statusCode = 401
    throw err
  }

  const appRole = user.app_metadata?.role
  const metaRole = user.user_metadata?.role
  const role = VALID_ROLES.has(appRole)
    ? appRole
    : VALID_ROLES.has(metaRole)
      ? metaRole
      : 'student'

  return {
    id: user.id,
    email: user.email.toLowerCase().trim(),
    role,
    provider: user.app_metadata?.provider || 'email',
  }
}

/**
 * Auth middleware supporting Supabase JWT Bearer verification and dev-mode headers.
 * - When `Authorization: Bearer <token>` is provided and Supabase env vars exist,
 *   the token is verified directly against Supabase Auth.
 * - In `AUTH_MODE=supabase`, a valid Bearer token is strictly required.
 * - In `AUTH_MODE=dev` without a Bearer token, falls back to `x-user-id` / `x-user-role`.
 */
export async function requireAuth(req, res, next) {
  try {
    const authMode = (process.env.AUTH_MODE || 'dev').toLowerCase()
    const authHeader = req.headers.authorization || ''
    const hasBearer = authHeader.startsWith('Bearer ') && authHeader.length > 10

    let userId = null
    let email = ''
    let fallbackRole = 'student'

    if (hasBearer) {
      const verified = await verifySupabaseBearer(authHeader)
      if (verified) {
        userId = verified.id
        email = verified.email
        fallbackRole = verified.role
      }
    }

    if (!userId) {
      if (authMode === 'supabase') {
        return res.status(401).json({ message: 'Missing or invalid Authorization Bearer token.' })
      }

      userId = req.headers['x-user-id'] ? String(req.headers['x-user-id']).trim() : ''
      email = req.headers['x-user-email'] ? String(req.headers['x-user-email']).trim() : ''
      const headerRole = req.headers['x-user-role']
        ? String(req.headers['x-user-role']).trim().toLowerCase()
        : ''
      if (VALID_ROLES.has(headerRole)) {
        fallbackRole = headerRole
      }
    }

    if (!userId) {
      return res.status(401).json({
        message: 'Authentication required. Sign in or provide a valid Bearer token.',
      })
    }

    let profile = null
    try {
      profile = await Profile.findOne({ userId }).lean()
    } catch {
      profile = null
    }

    if (profile && profile.isActive === false) {
      return res.status(403).json({ message: 'Account is deactivated.' })
    }

    req.user = {
      id: userId,
      email: profile?.email || email || `${userId}@example.local`,
      role: profile?.role || fallbackRole,
      profile,
    }

    return next()
  } catch (err) {
    if (err?.statusCode === 401) {
      return res.status(401).json({ message: err.message })
    }
    return next(err)
  }
}

export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required.' })
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Forbidden. Requires role: ${allowedRoles.join(' or ')}.`,
      })
    }
    return next()
  }
}
