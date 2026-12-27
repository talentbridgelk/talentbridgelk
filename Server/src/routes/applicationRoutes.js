import { Router } from 'express'
import mongoose from 'mongoose'
import Application from '../models/Application.js'
import Job from '../models/Job.js'
import Profile from '../models/Profile.js'
import { requireAuth, requireRole } from '../middleware/authMiddleware.js'
import { createSignedCvUrl, verifySignedCvToken } from '../config/supabase.js'
import { sendEmail } from '../config/mailer.js'

const router = Router()

// POST /api/applications — Student-only application guard (AT33)
router.post('/', requireAuth, requireRole('student'), async (req, res, next) => {
  try {
    const { jobId } = req.body
    if (!jobId || !mongoose.Types.ObjectId.isValid(jobId)) {
      return res.status(404).json({ message: 'Job not found or closed.' })
    }

    const profile = await Profile.findOne({ userId: req.user.id }).lean()
    if (!profile || !profile.cvPath) {
      return res.status(400).json({ message: 'Please upload a PDF CV to your profile before applying.' })
    }

    const job = await Job.findOne({ _id: jobId, isOpen: true, reviewStatus: 'Approved' }).lean()
    if (!job) {
      return res.status(404).json({ message: 'Job not found or no longer accepting applications.' })
    }

    const application = await Application.create({
      job: job._id,
      studentId: req.user.id,
      studentEmail: profile.email || req.user.email,
      studentName: profile.name || '',
      university: profile.university || '',
      resumePath: profile.cvPath,
      status: 'pending',
    })

    // Best-effort async email notifications (never block or fail the HTTP request)
    sendEmail({
      to: application.studentEmail,
      subject: `Application received — ${job.title} at ${job.company}`,
      text: `Hi ${profile.name || 'Student'}, your application for ${job.title} at ${job.company} has been received.`,
    })

    Profile.findOne({ userId: job.postedBy })
      .lean()
      .then((employer) => {
        if (employer?.email) {
          sendEmail({
            to: employer.email,
            subject: `New applicant for ${job.title}`,
            text: `${application.studentEmail} applied for ${job.title}.`,
          })
        }
      })
      .catch(() => {})

    return res.status(201).json(application)
  } catch (err) {
    if (err?.code === 11000) {
      return res.status(409).json({ message: 'You have already applied for this job.' })
    }
    return next(err)
  }
})

// GET /api/applications/me — Current student's applications with short-lived signed CV URLs
router.get('/me', requireAuth, requireRole('student'), async (req, res, next) => {
  try {
    const applications = await Application.find({ studentId: req.user.id })
      .populate('job')
      .sort({ createdAt: -1 })
      .lean()

    const result = applications.map((app) => ({
      ...app,
      signedCvUrl: createSignedCvUrl(app._id, app.resumePath, 300),
    }))

    return res.json(result)
  } catch (err) {
    return next(err)
  }
})

// GET /api/applications/:id/cv — Private CV access verification (AT10)
// Allows access via short-lived signed token OR authenticated owning student / owning employer / admin.
router.get('/:id/cv', async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: 'Application not found.' })
    }

    const application = await Application.findById(req.params.id).populate('job').lean()
    if (!application) {
      return res.status(404).json({ message: 'Application not found.' })
    }

    const { expires, sig } = req.query
    if (expires && sig) {
      const valid = verifySignedCvToken(application._id, application.resumePath, expires, sig)
      if (!valid) {
        return res.status(403).json({ message: 'Signed CV URL is invalid or expired.' })
      }
      return res.json({
        applicationId: application._id,
        cvPath: application.resumePath,
        expires: Number(expires),
        note: 'Supabase private bucket streaming will be served here once Supabase Storage is connected.',
      })
    }

    return requireAuth(req, res, () => {
      const isOwningStudent = application.studentId === req.user.id
      const isOwningEmployer = application.job?.postedBy === req.user.id
      const isAdmin = req.user.role === 'admin'

      if (!isOwningStudent && !isOwningEmployer && !isAdmin) {
        return res.status(403).json({ message: 'Forbidden: you do not have access to this CV.' })
      }

      return res.json({
        applicationId: application._id,
        cvPath: application.resumePath,
        note: 'Supabase private bucket streaming will be served here once Supabase Storage is connected.',
      })
    })
  } catch (err) {
    return next(err)
  }
})

export default router
