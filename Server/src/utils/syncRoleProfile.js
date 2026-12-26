import Profile from '../models/Profile.js'
import Student from '../models/Student.js'
import Employer from '../models/Employer.js'
import Admin from '../models/Admin.js'

const VALID_ROLES = new Set(['student', 'employer', 'admin'])

/**
 * Keeps the separate role collections (`students`, `employers`, `admins`)
 * in sync with the master `profiles` collection.
 */
export async function syncRoleCollection(profile) {
  if (!profile?.userId || !profile?.email) return null
  const role = VALID_ROLES.has(profile.role) ? profile.role : 'student'

  const base = {
    userId: profile.userId,
    email: profile.email.toLowerCase().trim(),
    name: profile.name || '',
    provider: profile.provider || 'email',
    isActive: profile.isActive !== false,
  }

  if (role === 'student') {
    await Promise.all([
      Student.updateOne(
        { userId: base.userId },
        {
          $set: {
            ...base,
            degree: profile.degree || '',
            university: profile.university || '',
            skills: Array.isArray(profile.skills) ? profile.skills : [],
            cvPath: profile.cvPath || '',
            cvUrl: profile.cvUrl || '',
            savedJobs: Array.isArray(profile.savedJobs) ? profile.savedJobs : [],
          },
        },
        { upsert: true }
      ),
      Employer.deleteOne({ userId: base.userId }),
      Admin.deleteOne({ userId: base.userId }),
    ])
  } else if (role === 'employer') {
    await Promise.all([
      Employer.updateOne(
        { userId: base.userId },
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
      Student.deleteOne({ userId: base.userId }),
      Admin.deleteOne({ userId: base.userId }),
    ])
  } else {
    await Promise.all([
      Admin.updateOne(
        { userId: base.userId },
        {
          $set: {
            ...base,
            department: profile.companyName || 'Platform Operations',
          },
        },
        { upsert: true }
      ),
      Student.deleteOne({ userId: base.userId }),
      Employer.deleteOne({ userId: base.userId }),
    ])
  }

  return role
}

/**
 * Fetches all users from Supabase Auth Admin API (when configured) and
 * upserts them into both `profiles` and their role-specific collection
 * (`students`, `employers`, or `admins`).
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

    const existingByEmail = await Profile.findOne({ email: u.email.toLowerCase().trim() })
    const targetUserId = existingByEmail && existingByEmail.userId !== u.id ? u.id : u.id

    const profile = await Profile.findOneAndUpdate(
      { userId: targetUserId },
      {
        $set: {
          email: u.email.toLowerCase().trim(),
          role,
          ...(name ? { name } : {}),
          ...(role === 'employer' && org ? { companyName: org } : {}),
          ...(role === 'student' && org ? { university: org } : {}),
        },
        $setOnInsert: {
          userId: targetUserId,
          isVerified: role !== 'employer',
          isActive: true,
        },
      },
      { upsert: true, new: true }
    ).lean()

    await syncRoleCollection({ ...profile, provider })
    synced += 1
  }

  // Also ensure any existing seeded/local profiles are mirrored to role collections
  const allProfiles = await Profile.find().lean()
  for (const p of allProfiles) {
    await syncRoleCollection(p)
  }

  return { synced, totalProfiles: allProfiles.length }
}
