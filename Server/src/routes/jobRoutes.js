import { Router } from 'express'
import mongoose from 'mongoose'
import Job from '../models/Job.js'

const router = Router()

// GET /api/jobs — Public browsing, search (title), filters (type, location, skills)
router.get('/', async (req, res, next) => {
  try {
    const { search, type, location, skills, includeClosed } = req.query
    const filter = { reviewStatus: 'Approved' }

    if (includeClosed !== 'true') {
      filter.isOpen = true
    }

    if (search && String(search).trim()) {
      const term = String(search).trim()
      filter.$or = [
        { title: { $regex: term, $options: 'i' } },
        { company: { $regex: term, $options: 'i' } },
      ]
    }

    if (type && String(type).trim()) {
      filter.type = String(type).trim()
    }

    if (location && String(location).trim()) {
      filter.location = { $regex: String(location).trim(), $options: 'i' }
    }

    if (skills && String(skills).trim()) {
      const skillList = String(skills)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
      if (skillList.length > 0) {
        filter.skills = {
          $all: skillList.map((s) => new RegExp(`^${s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i')),
        }
      }
    }

    const jobs = await Job.find(filter).sort({ createdAt: -1 }).lean()
    res.json(jobs)
  } catch (err) {
    next(err)
  }
})

// GET /api/jobs/:id — Single job details
router.get('/:id', async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: 'Job not found.' })
    }

    const job = await Job.findOne({ _id: req.params.id, reviewStatus: 'Approved' }).lean()
    if (!job) {
      return res.status(404).json({ message: 'Job not found.' })
    }

    return res.json(job)
  } catch (err) {
    return next(err)
  }
})

export default router
