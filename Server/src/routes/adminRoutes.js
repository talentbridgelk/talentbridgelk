import { Router } from 'express'
import mongoose from 'mongoose'
import Profile from '../models/Profile.js'
import Student from '../models/Student.js'
import Employer from '../models/Employer.js'
import Admin from '../models/Admin.js'
import Job from '../models/Job.js'
import Application from '../models/Application.js'
import { requireAuth, requireRole } from '../middleware/authMiddleware.js'
import { syncRoleCollection, syncSupabaseUsersToMongo } from '../utils/syncRoleProfile.js'
import { sendEmail } from '../config/mailer.js'

const router = Router()

router.use(requireAuth, requireRole('admin'))

// GET /api/admin/stats — High-level platform stats from MongoDB
router.get('/stats', async (_req, res, next) => {
  try {
    const [
      totalUsers,
      students,
      employers,
      admins,
      pendingVerifications,
      pendingJobs,
      totalJobs,
      openJobs,
      totalApplications,
    ] = await Promise.all([
      Profile.countDocuments(),
      Student.countDocuments(),
      Employer.countDocuments(),
      Admin.countDocuments(),
      Employer.countDocuments({ isVerified: false, verificationStatus: { $ne: 'Rejected' } }),
      Job.countDocuments({ reviewStatus: 'Pending' }),
      Job.countDocuments(),
      Job.countDocuments({ isOpen: true, reviewStatus: 'Approved' }),
      Application.countDocuments(),
    ])

    return res.json({
      totalUsers,
      students,
      employers,
      admins,
      pendingVerifications,
      pendingJobs,
      totalJobs,
      openJobs,
      totalApplications,
    })
  } catch (err) {
    return next(err)
  }
})

// POST /api/admin/sync-users — Explicitly sync Supabase Auth users into MongoDB
router.post('/sync-users', async (_req, res, next) => {
  try {
    const result = await syncSupabaseUsersToMongo()
    return res.json({ message: 'Users synced successfully.', ...result })
  } catch (err) {
    return next(err)
  }
})

let lastBackgroundSyncAt = 0
const SYNC_COOLDOWN_MS = 60 * 1000

// GET /api/admin/users — Returns MongoDB users immediately; syncs Supabase in the background
router.get('/users', async (req, res, next) => {
  try {
    const users = await Profile.find().sort({ createdAt: -1 }).lean()

    const now = Date.now()
    if (req.query.sync !== 'false' && now - lastBackgroundSyncAt > SYNC_COOLDOWN_MS) {
      lastBackgroundSyncAt = now
      syncSupabaseUsersToMongo().catch((syncErr) => {
        console.warn(`[admin] Background Supabase user sync warning: ${syncErr.message}`)
      })
    }

    return res.json(users)
  } catch (err) {
    return next(err)
  }
})

// GET /api/admin/applications — All applications populated with job details
router.get('/applications', async (_req, res, next) => {
  try {
    const applications = await Application.find()
      .populate('job', 'title company location workMode type isOpen')
      .sort({ createdAt: -1 })
      .lean()

    return res.json(applications)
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

// PATCH /api/admin/jobs/:id/status — Approve/publish, reject, remove, or restore a job listing
router.patch('/jobs/:id/status', async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: 'Job not found.' })
    }

    const requestedReview = req.body.reviewStatus
    const isOpen =
      requestedReview === 'Approved'
        ? true
        : requestedReview === 'Rejected' || requestedReview === 'Pending'
          ? false
          : Boolean(req.body.isOpen)

    const reviewStatus = ['Pending', 'Approved', 'Rejected'].includes(requestedReview)
      ? requestedReview
      : isOpen
        ? 'Approved'
        : 'Rejected'

    const moderationReason = String(req.body.moderationReason || '').trim()

    const job = await Job.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          isOpen,
          reviewStatus,
          moderationReason: isOpen ? '' : moderationReason,
        },
      },
      { new: true }
    ).lean()

    if (!job) {
      return res.status(404).json({ message: 'Job not found.' })
    }

    // Best-effort email notification to employer about approval/rejection
    Profile.findOne({ userId: job.postedBy })
      .lean()
      .then((employer) => {
        if (!employer?.email) return
        if (reviewStatus === 'Approved' && isOpen) {
          sendEmail({
            to: employer.email,
            subject: `Job Approved & Published — ${job.title}`,
            text: `Great news! Your job posting "${job.title}" at ${job.company} has been approved by an administrator and is now live on TalentBridgeLK Jobs & Interns.`,
          })
        } else if (reviewStatus === 'Rejected') {
          sendEmail({
            to: employer.email,
            subject: `Job Posting Rejected — ${job.title}`,
            text: `Your job posting "${job.title}" at ${job.company} was not approved.${moderationReason ? ` Reason: ${moderationReason}` : ''}`,
          })
        }
      })
      .catch(() => {})

    return res.json(job)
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
      Student.updateMany({ savedJobs: job._id }, { $pull: { savedJobs: job._id } }),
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

// PATCH /api/admin/users/:userId/verify — Verify, reject, or mark an employer pending
router.patch('/users/:userId/verify', async (req, res, next) => {
  try {
    const isVerified = req.body.isVerified !== undefined ? Boolean(req.body.isVerified) : true
    const verificationStatus = ['Pending', 'Verified', 'Rejected'].includes(
      req.body.verificationStatus
    )
      ? req.body.verificationStatus
      : isVerified
        ? 'Verified'
        : 'Rejected'
    const decisionReason = String(req.body.decisionReason || '').trim()

    const profile = await Profile.findOneAndUpdate(
      { userId: req.params.userId },
      {
        $set: {
          isVerified: verificationStatus === 'Verified',
          verificationStatus,
          decisionReason: verificationStatus === 'Verified' ? '' : decisionReason,
        },
      },
      { new: true }
    ).lean()

    if (!profile) {
      return res.status(404).json({ message: 'User profile not found.' })
    }

    await syncRoleCollection(profile)
    return res.json(profile)
  } catch (err) {
    return next(err)
  }
})

// PATCH /api/admin/users/:userId/active — Activate or suspend a user
router.patch('/users/:userId/active', async (req, res, next) => {
  try {
    const isActive = req.body.isActive !== undefined ? Boolean(req.body.isActive) : false
    const suspensionReason = String(req.body.suspensionReason || '').trim()

    const profile = await Profile.findOneAndUpdate(
      { userId: req.params.userId },
      {
        $set: {
          isActive,
          suspensionReason: isActive ? '' : suspensionReason,
        },
      },
      { new: true }
    ).lean()

    if (!profile) {
      return res.status(404).json({ message: 'User profile not found.' })
    }

    await syncRoleCollection(profile)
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
