import Profile from '../models/Profile.js'

/**
 * Auth middleware (Supabase-ready).
 *
 * Currently running without Supabase (`AUTH_MODE=dev` by default).
 * In dev mode, pass:
 *   x-user-id:    <user-uuid-or-id>
 *   x-user-email: <optional email>
 *   x-user-role:  <optional student | employer | admin fallback when no Profile exists>
 *
 * If a MongoDB Profile exists for `userId`, its `role` and `isActive` status
 * always take precedence.
 *
 * TODO (Supabase integration): When `AUTH_MODE=supabase`, verify the Bearer JWT
 * via `supabase.auth.getUser(token)` instead of reading dev headers.
 */
export async function requireAuth(req, res, next) {
  try {
    const authMode = (process.env.AUTH_MODE || 'dev').toLowerCase()

    let userId = null
    let email = ''
    let fallbackRole = 'student'

    if (authMode === 'supabase') {
      const authHeader = req.headers.authorization || ''
      if (!authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Missing or invalid Authorization Bearer token' })
      }
      // Placeholder until @supabase/supabase-js is added
      return res.status(501).json({
        message: 'Supabase auth mode is not yet connected. Set AUTH_MODE=dev for local development.',
      })
    } else {
      userId = req.headers['x-user-id'] ? String(req.headers['x-user-id']).trim() : ''
      email = req.headers['x-user-email'] ? String(req.headers['x-user-email']).trim() : ''
      const headerRole = req.headers['x-user-role']
        ? String(req.headers['x-user-role']).trim().toLowerCase()
        : ''
      if (['student', 'employer', 'admin'].includes(headerRole)) {
        fallbackRole = headerRole
      }
    }

    if (!userId) {
      return res.status(401).json({
        message: 'Authentication required. In dev mode, send the x-user-id header.',
      })
    }

    let profile = null
    try {
      profile = await Profile.findOne({ userId }).lean()
    } catch {
      // Allow dev health/testing even if DB isn't connected yet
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
