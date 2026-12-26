import { Router } from 'express'
import mongoose from 'mongoose'
import Profile from '../models/Profile.js'
import Job from '../models/Job.js'
import { requireAuth } from '../middleware/authMiddleware.js'
import { syncRoleCollection } from '../utils/syncRoleProfile.js'

const router = Router()
const MAX_CV_BYTES = 2 * 1024 * 1024 // 2MB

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
    const role = ['student', 'employer', 'admin'].includes(req.user.role)
      ? req.user.role
      : 'student'

    const updates = {
      email: req.user.email,
      ...(name ? { name: String(name).trim() } : {}),
      ...(role === 'employer' && organization ? { companyName: String(organization).trim() } : {}),
      ...(role === 'student' && organization ? { university: String(organization).trim() } : {}),
    }

    const profile = await Profile.findOneAndUpdate(
      { userId: req.user.id },
      {
        $set: updates,
        $setOnInsert: {
          userId: req.user.id,
          role,
          isVerified: role !== 'employer',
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
      .populate('savedJobs')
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

    const job = await Job.findById(jobId).lean()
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
