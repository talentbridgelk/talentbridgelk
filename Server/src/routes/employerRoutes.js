import { getSkillMatchPercent } from '../utils/applicantMatch.js'
import { Router } from 'express'
import mongoose from 'mongoose'
import Job from '../models/Job.js'
import Application from '../models/Application.js'
import Profile from '../models/Profile.js'
import { requireAuth, requireRole } from '../middleware/authMiddleware.js'
import { createSignedCvUrl } from '../config/supabase.js'
import { sendEmail } from '../config/mailer.js'

const router = Router()

// Strict employer-route access & ownership enforcement (AT32)
router.use(requireAuth, requireRole('employer'))

// GET /api/employer/jobs — Own jobs only
router.get('/jobs', async (req, res, next) => {
  try {
    const jobs = await Job.find({ postedBy: req.user.id }).sort({ createdAt: -1 }).lean()
    return res.json(jobs)
  } catch (err) {
    return next(err)
  }
})

// POST /api/employer/jobs — Create a job (VERIFIED employers only; requires admin approval to publish)
router.post('/jobs', async (req, res, next) => {
  try {
    const employerProfile = await Profile.findOne({ userId: req.user.id }).lean()
    const isVerified =
      Boolean(employerProfile?.isVerified) ||
      employerProfile?.verificationStatus === 'Verified'

    if (!isVerified) {
      return res.status(403).json({
        message:
          'Your employer account must be verified by an administrator before you can post jobs.',
      })
    }

    const {
      title,
      company,
      location,
      type,
      stipend,
      duration,
      deadline,
      openings,
      description,
      responsibilities,
      skills, education, category, workMode,
    } = req.body

    if (!title || !company || !location) {
      return res.status(400).json({ message: 'title, company, and location are required.' })
    }

    const job = await Job.create({
      title,
      company,
      location,
      type,
      stipend,
      duration,
      deadline: deadline || null,
      openings,
      description,
      responsibilities: Array.isArray(responsibilities) ? responsibilities : [],
      category, workMode, education: Array.isArray(education) ? education : [],
      skills: Array.isArray(skills) ? skills : [],
      // All new job posts wait for admin review before appearing publicly
      isOpen: false,
      reviewStatus: 'Pending',
      moderationReason: '',
      postedBy: req.user.id,
    })

    return res.status(201).json(job)
  } catch (err) {
    return next(err)
  }
})

// PUT /api/employer/jobs/:id — Update own job only
router.put('/jobs/:id', async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: 'Job not found.' })
    }

    const job = await Job.findById(req.params.id)
    if (!job) {
      return res.status(404).json({ message: 'Job not found.' })
    }
    if (job.postedBy !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden: you do not own this job.' })
    }

    const allowedFields = [
      'title',
      'company',
      'location',
      'type',
      'stipend',
      'duration',
      'deadline',
      'openings',
      'description',
      'responsibilities',
      'skills', 'education', 'category', 'workMode',
      'isOpen',
    ]

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        job[field] = req.body[field]
      }
    }

    if (allowedFields.some(field => field !== 'isOpen' && job.isModified(field))) {
      job.reviewStatus = 'Pending'
      job.moderationReason = ''
    }
    if (job.reviewStatus !== 'Approved') job.isOpen = false
    await job.save()
    return res.json(job)
  } catch (err) {
    return next(err)
  }
})

// DELETE /api/employer/jobs/:id — Delete own job with cascading cleanup (AT27, AT30)
router.delete('/jobs/:id', async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: 'Job not found.' })
    }

    const job = await Job.findById(req.params.id)
    if (!job) {
      return res.status(404).json({ message: 'Job not found.' })
    }
    if (job.postedBy !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden: you do not own this job.' })
    }

    const [deletedApps] = await Promise.all([
      Application.deleteMany({ job: job._id }),
      Profile.updateMany({ savedJobs: job._id }, { $pull: { savedJobs: job._id } }),
      Job.deleteOne({ _id: job._id }),
    ])

    return res.json({
      message: 'Job deleted with cascading cleanup.',
      deletedApplications: deletedApps.deletedCount,
    })
  } catch (err) {
    return next(err)
  }
})

// GET /api/employer/jobs/:id/applicants — Applicants with short-lived signed CV URLs (AT10)
router.get('/jobs/:id/applicants', async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: 'Job not found.' })
    }

    const job = await Job.findById(req.params.id).lean()
    if (!job) {
      return res.status(404).json({ message: 'Job not found.' })
    }
    if (job.postedBy !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden: you do not own this job.' })
    }

    const applications = await Application.find({ job: job._id }).sort({ createdAt: -1 }).lean()
    const studentIds = [...new Set(applications.map((app) => app.studentId).filter(Boolean))]
    const profiles = await Profile.find({ userId: { $in: studentIds } }).lean()
    const profilesByUserId = new Map(profiles.map((profile) => [profile.userId, profile]))

    const requiredSkills = job.skills || []
    const result = applications.map((app) => {
      const profile = profilesByUserId.get(app.studentId)
      const candidateSkills = profile?.skills || []
      const skillMatch = getSkillMatchPercent(requiredSkills, candidateSkills)

      return {
        ...app,
        studentName: app.studentName || profile?.name || app.studentEmail,
        university: app.university || profile?.university || '',
        skillMatch,
        signedCvUrl: createSignedCvUrl(app._id, app.resumePath, 300),
      }
    })

    return res.json(result)
  } catch (err) {
    return next(err)
  }
})

// PATCH /api/employer/applications/:id/status — Shortlist or reject an applicant
router.patch('/applications/:id/status', async (req, res, next) => {
  try {
    const { status } = req.body
    if (!['shortlisted', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Status must be "shortlisted" or "rejected".' })
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: 'Application not found.' })
    }

    const application = await Application.findById(req.params.id).populate('job')
    if (!application) {
      return res.status(404).json({ message: 'Application not found.' })
    }
    if (application.job?.postedBy !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden: you do not own this job.' })
    }

    application.status = status
    await application.save()

    sendEmail({
      to: application.studentEmail,
      subject: `Application update — ${application.job.title}`,
      text: `Your application status for ${application.job.title} at ${application.job.company} is now: ${status}.`,
    })

    return res.json(application)
  } catch (err) {
    return next(err)
  }
})

// GET /api/employer/jobs/:id/applicants/export — CSV export of applicants
router.get('/jobs/:id/applicants/export', async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: 'Job not found.' })
    }

    const job = await Job.findById(req.params.id).lean()
    if (!job) {
      return res.status(404).json({ message: 'Job not found.' })
    }
    if (job.postedBy !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden: you do not own this job.' })
    }

    const applications = await Application.find({ job: job._id }).sort({ createdAt: -1 }).lean()
    const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`

    const rows = [
      ['Application ID', 'Student ID', 'Student Email', 'Status', 'Resume Path', 'Applied At'].join(','),
      ...applications.map((a) =>
        [a._id, a.studentId, a.studentEmail, a.status, a.resumePath, a.createdAt?.toISOString()]
          .map(escapeCsv)
          .join(',')
      ),
    ]

    res.setHeader('Content-Type', 'text/csv; charset=utf-8')
    res.setHeader('Content-Disposition', `attachment; filename="applicants-${job._id}.csv"`)
    return res.send(rows.join('\n'))
  } catch (err) {
    return next(err)
  }
})

export default router
