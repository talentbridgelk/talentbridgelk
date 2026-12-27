import { Router } from 'express'
import mongoose from 'mongoose'
import Job from '../models/Job.js'
import Profile from '../models/Profile.js'
import LearningResource from '../models/LearningResource.js'
import { loadTracks, guides } from '../utils/catalog.js'
import { requireAuth } from '../middleware/authMiddleware.js'
import { deduplicateSkills, normalizeSkill } from '../utils/learningResources.js'

const router = Router()

// GET /api/roadmap/tracks — Public career roadmap tracks from MongoDB
router.get('/tracks', async (_req, res, next) => {
  try {
    const tracks = await loadTracks()
    return res.json(tracks)
  } catch (err) {
    return next(err)
  }
})

// GET /api/roadmap/resources — Public learning resources from MongoDB
router.get('/resources', async (_req, res, next) => {
  try {
    const resources = await LearningResource.find().sort({ skill: 1 }).lean()
    return res.json(resources.length ? resources : guides(await loadTracks()))
  } catch (err) {
    return next(err)
  }
})

// Protected skill-match endpoints below
router.use(requireAuth)

// GET /api/roadmap/summary/all — Demand-ranked missing skills across all open jobs
// Queries Job, Profile, and LearningResource collections from MongoDB.
router.get('/summary/all', async (req, res, next) => {
  try {
    const [profile, openJobs, resources] = await Promise.all([
      Profile.findOne({ userId: req.user.id }).lean(),
      Job.find({ isOpen: true, reviewStatus: 'Approved' }).lean(),
      LearningResource.find().lean(),
    ])

    const resourceMap = new Map(resources.map((r) => [normalizeSkill(r.skill), r]))
    const userSkillSet = new Set(deduplicateSkills(profile?.skills || []).keys())
    const demandMap = new Map()

    for (const job of openJobs) {
      const jobSkills = deduplicateSkills(job.skills || [])
      for (const [key, label] of jobSkills.entries()) {
        if (!userSkillSet.has(key)) {
          const matchedResource = resourceMap.get(key) || null
          const entry = demandMap.get(key) || {
            skill: label,
            demandCount: 0,
            resource: matchedResource,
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

// GET /api/roadmap/:jobId — Skill match % and missing skills with MongoDB learning resources
router.get('/:jobId', async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.jobId)) {
      return res.status(404).json({ message: 'Job not found.' })
    }

    const [job, profile, resources] = await Promise.all([
      Job.findOne({ _id: req.params.jobId, reviewStatus: 'Approved' }).lean(),
      Profile.findOne({ userId: req.user.id }).lean(),
      LearningResource.find().lean(),
    ])

    if (!job) {
      return res.status(404).json({ message: 'Job not found.' })
    }

    const jobSkills = deduplicateSkills(job.skills || [])
    if (jobSkills.size === 0) {
      return res.json({
        jobId: job._id,
        jobTitle: job.title,
        matchPercentage: null,
        matchedSkills: [],
        missingSkills: [],
      })
    }

    const resourceMap = new Map(resources.map((r) => [normalizeSkill(r.skill), r]))
    const userSkillSet = new Set(deduplicateSkills(profile?.skills || []).keys())
    const matchedSkills = []
    const missingSkills = []

    for (const [key, label] of jobSkills.entries()) {
      if (userSkillSet.has(key)) {
        matchedSkills.push(label)
      } else {
        missingSkills.push({
          skill: label,
          resource: resourceMap.get(key) || null,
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
