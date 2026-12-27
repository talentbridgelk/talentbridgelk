import { Router } from 'express'
import dns from 'dns'
import mongoose from 'mongoose'
import Profile from '../models/Profile.js'
import Job from '../models/Job.js'
import { requireAuth } from '../middleware/authMiddleware.js'
import { syncRoleCollection } from '../utils/syncRoleProfile.js'

const router = Router()
const MAX_CV_BYTES = 2 * 1024 * 1024 // 2MB

const BLOCKED_DOMAINS = new Set([
  'example.com',
  'example.org',
  'test.com',
  'mailinator.com',
  'tempmail.com',
  '10minutemail.com',
  'guerrillamail.com',
  'yopmail.com',
  'trashmail.com',
  'fakeinbox.com',
])

const STRICT_EMAIL_RE = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/

function validateEmailSyntax(raw) {
  const email = String(raw || '').trim().toLowerCase()
  if (!email || !STRICT_EMAIL_RE.test(email)) {
    return { valid: false, message: 'Please enter a valid email address.' }
  }

  const [local, domain] = email.split('@')
  if (!local || !domain) {
    return { valid: false, message: 'Please enter a valid email address.' }
  }

  if (BLOCKED_DOMAINS.has(domain)) {
    return { valid: false, message: 'Please use a real personal or company email address.' }
  }

  if (domain === 'gmail.com') {
    const cleanLocal = local.split('+')[0]
    if (
      cleanLocal.length < 6 ||
      cleanLocal.length > 30 ||
      !/^[a-z0-9.]+$/.test(cleanLocal) ||
      cleanLocal.startsWith('.') ||
      cleanLocal.endsWith('.') ||
      cleanLocal.includes('..')
    ) {
      return {
        valid: false,
        message: 'Invalid Gmail address format (6–30 characters, no consecutive or edge dots).',
      }
    }
  }

  return { valid: true, email, domain }
}

// POST /api/profile/validate-email — Public check for valid email, MX records, and duplicate account
router.post('/validate-email', async (req, res, next) => {
  try {
    const check = validateEmailSyntax(req.body?.email)
    if (!check.valid) {
      return res.status(400).json({ valid: false, message: check.message })
    }

    // 1. Check domain MX records (skip only if DNS unavailable)
    try {
      const mx = await dns.promises.resolveMx(check.domain)
      if (!mx || mx.length === 0) {
        return res.status(400).json({
          valid: false,
          message: `The email domain "${check.domain}" cannot receive emails.`,
        })
      }
    } catch (dnsErr) {
      if (dnsErr?.code === 'ENOTFOUND' || dnsErr?.code === 'ENODATA') {
        return res.status(400).json({
          valid: false,
          message: `The email domain "${check.domain}" does not exist or cannot receive emails.`,
        })
      }
    }

    // 2. Check duplicate email in MongoDB
    const existingProfile = await Profile.findOne({ email: check.email }).lean()
    if (existingProfile) {
      return res.status(409).json({
        valid: false,
        duplicate: true,
        message: `An account with ${check.email} already exists as ${existingProfile.role}. Please log in instead.`,
      })
    }

    // 3. Check duplicate email in Supabase Auth (when configured)
    const supaUrl = process.env.SUPABASE_URL
    const supaKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    if (supaUrl && supaKey) {
      const supaRes = await fetch(
        `${supaUrl.replace(/\/+$/, '')}/auth/v1/admin/users?page=1&per_page=1000`,
        { headers: { Authorization: `Bearer ${supaKey}`, apikey: supaKey } }
      ).catch(() => null)
      if (supaRes?.ok) {
        const data = await supaRes.json()
        const duplicateSupa = (data?.users || []).find(
          (u) => u?.email?.toLowerCase().trim() === check.email
        )
        if (duplicateSupa) {
          return res.status(409).json({
            valid: false,
            duplicate: true,
            message: `An account with ${check.email} already exists. Please log in instead.`,
          })
        }
      }
    }

    return res.json({ valid: true, email: check.email })
  } catch (err) {
    return next(err)
  }
})

router.use(requireAuth)

// GET /api/profile/me — Return (or describe) current user's profile
router.get('/me', async (req, res, next) => {
  try {
    const profile = await Profile.findOne({ userId: req.user.id }).lean()
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found.' })
    }
    return res.json(profile)
  } catch (err) {
    return next(err)
  }
})

// POST /api/profile/sync — Sync authenticated user into `profiles` AND separate role collection (`students` / `employers` / `admins`)
router.post('/sync', async (req, res, next) => {
  try {
    const { name, organization, provider } = req.body || {}
    const email = String(req.user.email || '').toLowerCase().trim()
    const role = ['student', 'employer', 'admin'].includes(req.user.role)
      ? req.user.role
      : 'student'

    const updates = {
      userId: req.user.id,
      email,
      ...(role !== 'student' && name ? { name: String(name).trim() } : {}),
      ...(role === 'employer' && organization ? { companyName: String(organization).trim() } : {}),

    }

    const profile = await Profile.findOneAndUpdate(
      { $or: [{ userId: req.user.id }, { email }] },
      {
        $set: updates,
        $setOnInsert: {
          role,
          ...(role === 'student' ? {name:String(name || '').trim(),university:String(organization || '').trim()} : {}),
          isVerified: role !== 'employer',
          verificationStatus: role === 'employer' ? 'Pending' : 'Verified',
          isActive: true,
        },
      },
      { new: true, upsert: true }
    ).lean()

    await syncRoleCollection({ ...profile, provider: provider || 'email' })
    return res.json(profile)
  } catch (err) {
    return next(err)
  }
})

// PUT /api/profile/me — Create or update current user's profile
router.put('/me', async (req, res, next) => {
  try {
    const { name, companyName, degree, university, skills, email } = req.body

    const updates = {
      email: email || req.user.email,
    }
    if (name !== undefined) updates.name = String(name).trim()
    if (companyName !== undefined) updates.companyName = String(companyName).trim()
    if (degree !== undefined) updates.degree = String(degree).trim()
    if (university !== undefined) updates.university = String(university).trim()
    if (Array.isArray(skills)) {
      updates.skills = [...new Set(skills.map((s) => String(s).trim()).filter(Boolean))]
    }

    const profile = await Profile.findOneAndUpdate(
      { userId: req.user.id },
      {
        $set: updates,
        $setOnInsert: {
          userId: req.user.id,
          role: req.user.role || 'student',
        },
      },
      { new: true, upsert: true, runValidators: true }
    ).lean()

    await syncRoleCollection(profile)
    return res.json(profile)
  } catch (err) {
    return next(err)
  }
})

// GET /api/profile/saved — List saved job bookmarks
router.get('/saved', async (req, res, next) => {
  try {
    const profile = await Profile.findOne({ userId: req.user.id })
      .populate({path:'savedJobs',match:{reviewStatus:'Approved'}})
      .lean()
    return res.json(profile?.savedJobs || [])
  } catch (err) {
    return next(err)
  }
})

// POST /api/profile/saved/:jobId — Save (bookmark) a job
router.post('/saved/:jobId', async (req, res, next) => {
  try {
    const { jobId } = req.params
    if (!mongoose.Types.ObjectId.isValid(jobId)) {
      return res.status(404).json({ message: 'Job not found.' })
    }

    const job = await Job.findOne({_id:jobId, reviewStatus:'Approved', isOpen:true}).lean()
    if (!job) {
      return res.status(404).json({ message: 'Job not found.' })
    }

    const profile = await Profile.findOneAndUpdate(
      { userId: req.user.id },
      {
        $addToSet: { savedJobs: jobId },
        $setOnInsert: {
          userId: req.user.id,
          email: req.user.email,
          role: req.user.role || 'student',
        },
      },
      { new: true, upsert: true }
    ).lean()

    return res.json({ savedJobs: profile.savedJobs })
  } catch (err) {
    return next(err)
  }
})

// DELETE /api/profile/saved/:jobId — Unsave a job bookmark
router.delete('/saved/:jobId', async (req, res, next) => {
  try {
    const { jobId } = req.params
    const profile = await Profile.findOneAndUpdate(
      { userId: req.user.id },
      { $pull: { savedJobs: jobId } },
      { new: true }
    ).lean()

    return res.json({ savedJobs: profile?.savedJobs || [] })
  } catch (err) {
    return next(err)
  }
})

// POST /api/profile/cv — Validate PDF metadata (<= 2MB) and save private cvPath
// Note: Once Supabase Storage is added, pair this with a signed upload URL to the private `cvs` bucket.
router.post('/cv', async (req, res, next) => {
  try {
    const { fileName, fileType, fileSize } = req.body

    if (!fileName || typeof fileName !== 'string') {
      return res.status(400).json({ message: 'fileName is required.' })
    }

    const isPdfExt = fileName.toLowerCase().endsWith('.pdf')
    const isPdfMime = !fileType || fileType === 'application/pdf'
    if (!isPdfExt || !isPdfMime) {
      return res.status(400).json({ message: 'Only PDF files are allowed.' })
    }

    const sizeNum = Number(fileSize)
    if (!Number.isFinite(sizeNum) || sizeNum <= 0 || sizeNum > MAX_CV_BYTES) {
      return res.status(400).json({ message: 'CV file must be between 1 byte and 2MB.' })
    }

    const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, '_')
    const cvPath = `${req.user.id}/${Date.now()}-${safeName}`

    const profile = await Profile.findOneAndUpdate(
      { userId: req.user.id },
      {
        $set: { cvPath },
        $setOnInsert: {
          userId: req.user.id,
          email: req.user.email,
          role: req.user.role || 'student',
        },
      },
      { new: true, upsert: true }
    ).lean()

    return res.status(201).json({
      message: 'CV metadata validated and private path stored. (Supabase Storage upload pending.)',
      cvPath: profile.cvPath,
    })
  } catch (err) {
    return next(err)
  }
})

export default router
