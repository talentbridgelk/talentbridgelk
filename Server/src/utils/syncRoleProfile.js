import Profile from '../models/Profile.js'
import Student from '../models/Student.js'
import Employer from '../models/Employer.js'
import Admin from '../models/Admin.js'

const VALID_ROLES = new Set(['student', 'employer', 'admin'])

/**
 * Keeps the separate role collections (`students`, `employers`, `admins`)
 * in sync with the master `profiles` collection without creating duplicate emails.
 */
export async function syncRoleCollection(profile) {
  if (!profile?.userId || !profile?.email) return null
  const role = VALID_ROLES.has(profile.role) ? profile.role : 'student'
  const email = profile.email.toLowerCase().trim()

  const base = {
    userId: profile.userId,
    email,
    name: profile.name || '',
    provider: profile.provider || 'email',
    isActive: profile.isActive !== false,
  }

  // Ensure no duplicate email exists in any of the other role collections
  const cleanupFilter = { $or: [{ userId: base.userId }, { email }] }

  if (role === 'student') {
    await Promise.all([
      Student.findOneAndUpdate(
        { $or: [{ userId: base.userId }, { email }] },
        {
          $set: {
            ...base,
            degree: profile.degree || '',
            university: profile.university || '',
            careerInterest: profile.careerInterest || '',
            weeklyHours: profile.weeklyHours || 5,
            levels: profile.levels || [],
            skills: Array.isArray(profile.skills) ? profile.skills : [],
            cvPath: profile.cvPath || '',
            cvUrl: profile.cvUrl || '',
            savedJobs: Array.isArray(profile.savedJobs) ? profile.savedJobs : [],
          },
        },
        { upsert: true }
      ),
      Employer.deleteMany(cleanupFilter),
      Admin.deleteMany(cleanupFilter),
    ])
  } else if (role === 'employer') {
    await Promise.all([
      Employer.findOneAndUpdate(
        { $or: [{ userId: base.userId }, { email }] },
        {
          $set: {
            ...base,
            companyName: profile.companyName || profile.name || '',
            industry: profile.industry || '',
            location: profile.location || '',
            registrationNo: profile.registrationNo || '',
            website: profile.website || '',
            isVerified: Boolean(profile.isVerified),
          },
        },
        { upsert: true }
      ),
      Student.deleteMany(cleanupFilter),
      Admin.deleteMany(cleanupFilter),
    ])
  } else {
    await Promise.all([
      Admin.findOneAndUpdate(
        { $or: [{ userId: base.userId }, { email }] },
        {
          $set: {
            ...base,
            department: profile.companyName || 'Platform Operations',
          },
        },
        { upsert: true }
      ),
      Student.deleteMany(cleanupFilter),
      Employer.deleteMany(cleanupFilter),
    ])
  }

  return role
}

/**
 * Fetches all users from Supabase Auth Admin API (when configured) and
 * upserts them into both `profiles` and their role-specific collection
 * (`students`, `employers`, or `admins`), deduplicating by email.
 */
export async function syncSupabaseUsersToMongo() {
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) {
    return { synced: 0, skipped: true }
  }

  const res = await fetch(`${url.replace(/\/+$/, '')}/auth/v1/admin/users?page=1&per_page=1000`, {
    headers: {
      Authorization: `Bearer ${key}`,
      apikey: key,
    },
  })

  if (!res.ok) {
    throw new Error(`Supabase user list failed (${res.status})`)
  }

  const payload = await res.json()
  const supaUsers = Array.isArray(payload?.users) ? payload.users : []
  let synced = 0

  for (const u of supaUsers) {
    if (!u?.id || !u?.email) continue
    const email = u.email.toLowerCase().trim()
    const appRole = u.app_metadata?.role
    const metaRole = u.user_metadata?.role
    const role = VALID_ROLES.has(appRole)
      ? appRole
      : VALID_ROLES.has(metaRole)
        ? metaRole
        : 'student'

    const name = u.user_metadata?.full_name || u.user_metadata?.name || ''
    const org = u.user_metadata?.organization || ''
    const provider = u.app_metadata?.provider || 'email'

    const profile = await Profile.findOneAndUpdate(
      { $or: [{ userId: u.id }, { email }] },
      {
        $set: {
          userId: u.id,
          email,
          role,
          ...(name ? { name } : {}),
          ...(role === 'employer' && org ? { companyName: org } : {}),
          ...(role === 'student' && org ? { university: org } : {}),
        },
        $setOnInsert: {
          isVerified: role !== 'employer',
          verificationStatus: role === 'employer' ? 'Pending' : 'Verified',
          isActive: true,
        },
      },
      { upsert: true, new: true }
    ).lean()

    await syncRoleCollection({ ...profile, provider })
    synced += 1
  }

  return { synced }
}
