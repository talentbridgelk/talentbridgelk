import study from './routes/study.js'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import mongoose from 'mongoose'

import jobRoutes from './routes/jobRoutes.js'
import profileRoutes from './routes/profileRoutes.js'
import applicationRoutes from './routes/applicationRoutes.js'
import employerRoutes from './routes/employerRoutes.js'
import adminRoutes from './routes/adminRoutes.js'
import roadmapRoutes from './routes/roadmapRoutes.js'
import feedbackRoutes from './routes/feedbackRoutes.js'
import faqRoutes from './routes/faqRoutes.js'
import { notFound, errorHandler } from './middleware/errorMiddleware.js'

const app = express()

app.use(helmet())
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
)
app.use(morgan('dev'))
app.use(express.json({ limit: '2mb' }))

app.get('/api/health', (_req, res) => {
  const readyStates = ['disconnected', 'connected', 'connecting', 'disconnecting']
  res.json({
    status: 'ok',
    service: 'talentbridgelk-server',
    authMode: process.env.AUTH_MODE || 'dev',
    supabaseEnabled: false,
    database: readyStates[mongoose.connection.readyState] || 'unknown',
    timestamp: new Date().toISOString(),
  })
})

app.use('/api/jobs', jobRoutes)
app.use('/api/profile', profileRoutes)
app.use('/api/applications', applicationRoutes)
app.use('/api/employer', employerRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/roadmap', roadmapRoutes)
app.use('/api/feedback', feedbackRoutes)
app.use('/api/faqs', faqRoutes)

app.use('/api/study', study)
app.use(notFound)
app.use(errorHandler)

export default app
