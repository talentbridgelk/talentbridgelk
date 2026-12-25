import { Router } from 'express'
import Feedback from '../models/Feedback.js'

const router = Router()

// GET /api/feedback — List feedback / testimonials from MongoDB
router.get('/', async (req, res, next) => {
  try {
    const filter = {}
    if (req.query.featured === 'true') {
      filter.isFeatured = true
    }

    const items = await Feedback.find(filter).sort({ createdAt: -1 }).lean()
    return res.json(items)
  } catch (err) {
    return next(err)
  }
})

// POST /api/feedback — Submit new feedback to MongoDB
router.post('/', async (req, res, next) => {
  try {
    const { name, role, universityOrCompany, rating, message } = req.body

    if (!name || !String(name).trim()) {
      return res.status(400).json({ message: 'Name is required.' })
    }
    if (!message || !String(message).trim()) {
      return res.status(400).json({ message: 'Feedback message is required.' })
    }

    const ratingNum = Number(rating)
    if (!Number.isFinite(ratingNum) || ratingNum < 1 || ratingNum > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5.' })
    }

    const allowedRoles = ['Student', 'Employer', 'Graduate']
    const normalizedRole = allowedRoles.includes(role) ? role : 'Student'

    const created = await Feedback.create({
      name: String(name).trim(),
      role: normalizedRole,
      universityOrCompany: String(universityOrCompany || '').trim(),
      rating: Math.round(ratingNum),
      message: String(message).trim(),
      isFeatured: true,
    })

    return res.status(201).json(created)
  } catch (err) {
    return next(err)
  }
})

export default router
