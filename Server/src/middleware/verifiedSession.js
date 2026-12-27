import Profile from '../models/Profile.js'

// Always verify the actual session for documents, including in dev mode.
export async function verifiedSession(req, res, next) {
  res.set('Cache-Control', 'private, no-store')
  const authorization = req.get('authorization')
  if (!/^Bearer \S+$/.test(authorization || '')) return res.status(401).json({message:'Sign in again.'})
  const url = (process.env.STUDY_SUPABASE_URL || process.env.SUPABASE_URL)?.replace(/\/+$/, '')
  const apikey =
    process.env.STUDY_PUBLIC_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url?.startsWith('https://') || !apikey) return res.status(503).json({message:'Study authentication is not configured.'})
  try {
    const response = await fetch(url + '/auth/v1/user', {
      headers:{authorization,apikey}, redirect:'error', signal:AbortSignal.timeout(9000)
    })
    if (!response.ok) {
      if (response.status === 429 || response.status >= 500) return res.status(503).json({message:'Please retry shortly.'})
      return res.status(401).json({message:'Sign in again.'})
    }
    const user = await response.json()
    if (!user.id || !user.email) return res.status(401).json({message:'Invalid session.'})
    const profile = await Profile.findOne({userId:user.id}).lean()
    if (!profile || profile.isActive === false) return res.status(403).json({message:'An active profile is required.'})
    req.user = {id:user.id,email:user.email,role:profile.role}
    req.cvProfile = profile
    next()
  } catch {
    return res.status(503).json({message:'Could not verify your session. Try again.'})
  }
}
