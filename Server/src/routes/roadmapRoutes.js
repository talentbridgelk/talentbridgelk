import { Router } from 'express'
import mongoose from 'mongoose'
import Job from '../models/Job.js'
import Profile from '../models/Profile.js'
import { requireAuth } from '../middleware/authMiddleware.js'
import { deduplicateSkills, getLearningResource } from '../utils/learningResources.js'

const router = Router()

router.use(requireAuth)

// GET /api/roadmap/summary/all — Demand-ranked missing skills across all open jobs
// Declared before /:jobId so Express matches /summary/all correctly.
router.get('/summary/all', async (req, res, next) => {
  try {
    const [profile, openJobs] = await Promise.all([
      Profile.findOne({ userId: req.user.id }).lean(),
      Job.find({ isOpen: true }).lean(),
    ])

    const userSkillSet = new Set(deduplicateSkills(profile?.skills || []).keys())
    const demandMap = new Map()

    for (const job of openJobs) {
      const jobSkills = deduplicateSkills(job.skills || [])
      for (const [key, label] of jobSkills.entries()) {
        if (!userSkillSet.has(key)) {
          const entry = demandMap.get(key) || {
            skill: label,
            demandCount: 0,
            resource: getLearningResource(label),
          }
          entry.demandCount += 1
          demandMap.set(key, entry)
        }
      }
    }

    const missingSkills = [...demandMap.values()].sort(
      (a, b) => b.demandCount - a.demandCount || a.skill.localeCompare(b.skill)
    )

    return res.json({
      totalOpenJobs: openJobs.length,
      missingSkills,
    })
  } catch (err) {
    return next(err)
  }
})

// GET /api/roadmap/:jobId — Skill match % and missing skills with learning links (U01–U08)
router.get('/:jobId', async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.jobId)) {
      return res.status(404).json({ message: 'Job not found.' })
    }

    const [job, profile] = await Promise.all([
      Job.findById(req.params.jobId).lean(),
      Profile.findOne({ userId: req.user.id }).lean(),
    ])

    if (!job) {
      return res.status(404).json({ message: 'Job not found.' })
    }

    const jobSkills = deduplicateSkills(job.skills || [])
    if (jobSkills.size === 0) {
      return res.json({
        jobId: job._id,
        jobTitle: job.title,
        matchPercentage: 100,
        matchedSkills: [],
        missingSkills: [],
      })
    }

    const userSkillSet = new Set(deduplicateSkills(profile?.skills || []).keys())
    const matchedSkills = []
    const missingSkills = []

    for (const [key, label] of jobSkills.entries()) {
      if (userSkillSet.has(key)) {
        matchedSkills.push(label)
      } else {
        missingSkills.push({
          skill: label,
          resource: getLearningResource(label),
        })
      }
    }

    const matchPercentage = Math.round((matchedSkills.length / jobSkills.size) * 100)

    return res.json({
      jobId: job._id,
      jobTitle: job.title,
      matchPercentage,
      matchedSkills,
      missingSkills,
    })
  } catch (err) {
    return next(err)
  }
})

export default router
