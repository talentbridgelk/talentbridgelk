import { verifiedSession } from '../middleware/verifiedSession.js'
import { decisionChange } from '../utils/decision.js'
import { getSkillMatchPercent, getMissingSkills, splitRequirements } from '../utils/applicantMatch.js'
import { Router } from 'express'
import mongoose from 'mongoose'
import Student from '../models/Student.js'
import Job from '../models/Job.js'
import Application from '../models/Application.js'
import Profile from '../models/Profile.js'
import { requireRole } from '../middleware/authMiddleware.js'

import { sendEmail } from '../config/mailer.js'

const router = Router()

// Strict employer-route access & ownership enforcement (AT32)
router.use(verifiedSession, requireRole('employer'))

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

    if (!req.body || typeof req.body !== 'object') return res.sendStatus(400)
    if ('isOpen' in req.body && typeof req.body.isOpen !== 'boolean') return res.sendStatus(400)
    if (req.body?.isOpen === true && (job.reviewStatus !== 'Approved' ||
        !(req.cvProfile.isVerified || req.cvProfile.verificationStatus === 'Verified'))) {
      return res.status(403).json({ message: 'Reopening requires an approved job and verified employer.' })
    }
    const originalReview = job.reviewStatus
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
    const fields = Object.fromEntries([...allowedFields, 'reviewStatus', 'moderationReason']
      .filter(field => job.isModified(field)).map(field => [field, job[field]]))
    if (!Object.keys(fields).length) return res.json(job)
    const saved = await Job.findOneAndUpdate(
      { _id: job._id, postedBy: req.user.id, reviewStatus: originalReview, updatedAt: job.updatedAt },
      { $set: fields }, { new: true, runValidators: true }
    )
    if (!saved) return res.status(409).json({ message: 'Listing changed. Refresh and retry.' })
    return res.json(saved)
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

    if (job.isOpen || await Application.exists({ job: job._id })) {
      return res.status(409).json({ message: 'Close the job first. Jobs with applications must be retained.' })
    }
    const deleted = await Job.deleteOne({ _id: job._id, isOpen: false, postedBy: req.user.id })
    if (!deleted.deletedCount) return res.status(409).json({ message: 'Listing changed. Refresh and retry.' })
    await Promise.all([
      Student.updateMany({ savedJobs: job._id }, { $pull: { savedJobs: job._id } }),
      Profile.updateMany({ savedJobs: job._id }, { $pull: { savedJobs: job._id } }),

    ])

    return res.json({
      message: 'Job deleted with cascading cleanup.',
      deletedApplications: 0,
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
      const missingSkills = getMissingSkills(requiredSkills, candidateSkills)
      const skillMatch = getSkillMatchPercent(requiredSkills, candidateSkills)

      return {
        ...app,
        studentName: app.studentName || profile?.name || app.studentEmail,
        university: app.university || profile?.university || '',
        skillMatch,
        missingSkills,
        matchedSkills: splitRequirements(requiredSkills).skills.filter(skill => !missingSkills.includes(skill)),
        hasCv: Boolean(app.hasCv),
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

    if (application.updatedAt && req.body.version !== application.updatedAt.toISOString()) {
      return res.status(409).json({ message: 'Application changed. Refresh and check the latest CV.' })
    }
    const change = decisionChange(application.status, req.body)
    if (change.error || change.conflict) {
      return res.status(change.conflict ? 409 : 400).json({ message: change.conflict || change.error })
    }
    const updated = await Application.findOneAndUpdate(
      { _id: application._id, job: application.job._id, status: application.status, updatedAt: application.updatedAt },
      { $set: { status, rejectionReason: change.reason }, $push: { decisions: change.event } },
      { new: true, runValidators: true }
    )
    if (!updated) return res.status(409).json({ message: 'Application changed. Refresh and retry.' })

    sendEmail({
      to: application.studentEmail,
      subject: `Application update — ${application.job.title}`,
      text: `Your application status for ${application.job.title} at ${application.job.company} is now: ${status}.`,
    })

    return res.json(updated)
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
