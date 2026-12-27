import { Router, raw } from 'express'
import mongoose from 'mongoose'
import Application from '../models/Application.js'
import Job from '../models/Job.js'
import Profile from '../models/Profile.js'
import { requireAuth, requireRole } from '../middleware/authMiddleware.js'

import { sendEmail } from '../config/mailer.js'

const router = Router()

// Always verify the actual session for documents, including in dev mode.
async function verifiedSession(req, res, next) {
  res.set('Cache-Control', 'private, no-store')
  const authorization = req.get('authorization')
  if (!/^Bearer \S+$/.test(authorization || '')) return res.status(401).json({message:'Sign in again.'})
  const url = process.env.STUDY_SUPABASE_URL?.replace(/\/+$/, '')
  const apikey = process.env.STUDY_PUBLIC_KEY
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

const parsePdf = raw({type:'application/pdf',limit:2*1024*1024,inflate:false})
function readPdf(req,res,next) {
  parsePdf(req,res,err=>{
    if (err) return res.status(err.status===413?413:400).json({message:'Upload a PDF up to 2 MB.'})
    const pdf=req.body
    if (!Buffer.isBuffer(pdf) || !pdf.subarray(0,5).equals(Buffer.from('%PDF-')) ||
        !pdf.subarray(-2048).includes('%%EOF')) {
      return res.status(400).json({message:'Choose a valid PDF file.'})
    }
    next()
  })
}

router.post('/', verifiedSession, requireRole('student'), readPdf, async (req, res, next) => {
  try {
    const { jobId } = req.query
    if (!jobId || !mongoose.Types.ObjectId.isValid(jobId)) {
      return res.status(404).json({ message: 'Job not found or closed.' })
    }

    const profile = req.cvProfile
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
      cvPdf: req.body, hasCv: true,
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

    return res.status(201).json({_id:application._id,status:application.status})
  } catch (err) {
    if (err?.code === 11000) {
      return res.status(409).json({ message: 'You have already applied for this job.' })
    }
    return next(err)
  }
})

// GET /api/applications/me — Current student's applications without PDF bytes
router.get('/me', requireAuth, requireRole('student'), async (req, res, next) => {
  try {
    const applications = await Application.find({ studentId: req.user.id })
      .populate('job')
      .sort({ createdAt: -1 })
      .lean()

    const result = applications.map((app) => ({
      ...app,
      hasCv: Boolean(app.hasCv),
    }))

    return res.json(result)
  } catch (err) {
    return next(err)
  }
})

router.get('/:id/cv', verifiedSession, async (req,res,next)=>{
  try {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) return res.sendStatus(404)
    const application = await Application.findById(req.params.id).populate('job','postedBy').lean()
    if (!application?.hasCv) return res.status(404).json({message:'No uploaded PDF for this application.'})
    const student = req.user.role === 'student' && req.user.id === application.studentId
    const owner = req.user.role === 'employer' && req.user.id === application.job?.postedBy
    if (!student && !owner) return res.status(403).json({message:'Access denied.'})
    const document = await Application.findById(application._id).select('+cvPdf')
    if (!document?.cvPdf?.length) return res.sendStatus(404)
    res.set('Content-Disposition','attachment; filename="CV-'+application._id+'.pdf"')
    res.set('X-Content-Type-Options','nosniff')
    return res.type('application/pdf').send(Buffer.from(document.cvPdf))
  } catch(err) { next(err) }
})

router.get('/mine/:jobId', verifiedSession, requireRole('student'), async (req, res, next) => {
  try {
    const job = req.params.jobId
    if (!mongoose.isObjectIdOrHexString(job)) return res.sendStatus(404)
    const record = await Application.findOne({ job, studentId: req.user.id })
      .select('_id status hasCv createdAt').lean()
    res.json(record)
  } catch (error) { next(error) }
})

function pendingStudentApplication(req) {
  return {
    _id: req.params.id,
    studentId: req.user.id,
    status: { $in: ['pending', 'Pending'] },
  }
}

router.put('/:id/cv', verifiedSession, requireRole('student'), readPdf, async (req, res, next) => {
  try {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) return res.sendStatus(404)
    const result = await Application.updateOne(pendingStudentApplication(req), {
      $set: { cvPdf: req.body, hasCv: true, resumePath: '', resumeLink: '' },
    })
    if (!result.matchedCount) return res.status(409).json({ message: 'Application unavailable or no longer pending.' })
    res.sendStatus(204)
  } catch (error) { next(error) }
})

router.delete('/:id', verifiedSession, requireRole('student'), async (req, res, next) => {
  try {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) return res.sendStatus(404)
    const result = await Application.deleteOne(pendingStudentApplication(req))
    if (!result.deletedCount) return res.status(409).json({ message: 'Application unavailable or no longer pending.' })
    res.sendStatus(204)
  } catch (error) { next(error) }
})

export default router
