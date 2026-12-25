import { Router } from 'express'
import mongoose from 'mongoose'
import Profile from '../models/Profile.js'
import Job from '../models/Job.js'
import Application from '../models/Application.js'
import { requireAuth, requireRole } from '../middleware/authMiddleware.js'

const router = Router()

router.use(requireAuth, requireRole('admin'))

// GET /api/admin/stats — High-level platform stats from MongoDB
router.get('/stats', async (_req, res, next) => {
  try {
    const [totalUsers, students, employers, pendingVerifications, totalJobs, openJobs, totalApplications] =
      await Promise.all([
        Profile.countDocuments(),
        Profile.countDocuments({ role: 'student' }),
        Profile.countDocuments({ role: 'employer' }),
        Profile.countDocuments({ role: 'employer', isVerified: false }),
        Job.countDocuments(),
        Job.countDocuments({ isOpen: true }),
        Application.countDocuments(),
      ])

    return res.json({
      totalUsers,
      students,
      employers,
      pendingVerifications,
      totalJobs,
      openJobs,
      totalApplications,
    })
  } catch (err) {
    return next(err)
  }
})

// GET /api/admin/users
router.get('/users', async (_req, res, next) => {
  try {
    const users = await Profile.find().sort({ createdAt: -1 }).lean()
    return res.json(users)
  } catch (err) {
    return next(err)
  }
})

// GET /api/admin/jobs — Includes live applicant count per job
router.get('/jobs', async (_req, res, next) => {
  try {
    const [jobs, appCounts] = await Promise.all([
      Job.find().sort({ createdAt: -1 }).lean(),
      Application.aggregate([{ $group: { _id: '$job', count: { $sum: 1 } } }]),
    ])

    const countMap = new Map(appCounts.map((c) => [String(c._id), c.count]))
    const enriched = jobs.map((job) => ({
      ...job,
      applicantCount: countMap.get(String(job._id)) || 0,
    }))

    return res.json(enriched)
  } catch (err) {
    return next(err)
  }
})

// DELETE /api/admin/jobs/:id — Delete any job with cascading cleanup (AT27, AT30)
router.delete('/jobs/:id', async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: 'Job not found.' })
    }

    const job = await Job.findById(req.params.id)
    if (!job) {
      return res.status(404).json({ message: 'Job not found.' })
    }

    const [deletedApps] = await Promise.all([
      Application.deleteMany({ job: job._id }),
      Profile.updateMany({ savedJobs: job._id }, { $pull: { savedJobs: job._id } }),
      Job.deleteOne({ _id: job._id }),
    ])

    return res.json({
      message: 'Job deleted by admin with cascading cleanup.',
      deletedApplications: deletedApps.deletedCount,
    })
  } catch (err) {
    return next(err)
  }
})

// PATCH /api/admin/users/:userId/verify — Verify or unverify an employer
router.patch('/users/:userId/verify', async (req, res, next) => {
  try {
    const isVerified = req.body.isVerified !== undefined ? Boolean(req.body.isVerified) : true
    const profile = await Profile.findOneAndUpdate(
      { userId: req.params.userId },
      { $set: { isVerified } },
      { new: true }
    ).lean()

    if (!profile) {
      return res.status(404).json({ message: 'User profile not found.' })
    }

    return res.json(profile)
  } catch (err) {
    return next(err)
  }
})

// PATCH /api/admin/users/:userId/active — Activate or deactivate a user
router.patch('/users/:userId/active', async (req, res, next) => {
  try {
    const isActive = req.body.isActive !== undefined ? Boolean(req.body.isActive) : false
    const profile = await Profile.findOneAndUpdate(
      { userId: req.params.userId },
      { $set: { isActive } },
      { new: true }
    ).lean()

    if (!profile) {
      return res.status(404).json({ message: 'User profile not found.' })
    }

    return res.json(profile)
  } catch (err) {
    return next(err)
  }
})

// GET /api/admin/audit-export — CSV audit export of jobs and application counts
router.get('/audit-export', async (_req, res, next) => {
  try {
    const [jobs, appCounts] = await Promise.all([
      Job.find().sort({ createdAt: -1 }).lean(),
      Application.aggregate([{ $group: { _id: '$job', count: { $sum: 1 } } }]),
    ])

    const countMap = new Map(appCounts.map((c) => [String(c._id), c.count]))
    const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`

    const rows = [
      ['Job ID', 'Title', 'Company', 'Posted By', 'Is Open', 'Applications', 'Created At'].join(','),
      ...jobs.map((j) =>
        [
          j._id,
          j.title,
          j.company,
          j.postedBy,
          j.isOpen,
          countMap.get(String(j._id)) || 0,
          j.createdAt?.toISOString(),
        ]
          .map(escapeCsv)
          .join(',')
      ),
    ]

    res.setHeader('Content-Type', 'text/csv; charset=utf-8')
    res.setHeader('Content-Disposition', 'attachment; filename="talentbridgelk-audit.csv"')
    return res.send(rows.join('\n'))
  } catch (err) {
    return next(err)
  }
})

export default router
