import { Router } from 'express'
import Faq from '../models/Faq.js'

const router = Router()

// GET /api/faqs — List FAQs from MongoDB (optionally filtered by category)
router.get('/', async (req, res, next) => {
  try {
    const filter = {}
    if (req.query.category && String(req.query.category).trim()) {
      const cat = String(req.query.category).trim()
      filter.category = new RegExp(`^${cat.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i')
    }

    const faqs = await Faq.find(filter).sort({ order: 1, createdAt: 1 }).lean()
    return res.json(faqs)
  } catch (err) {
    return next(err)
  }
})

export default router
