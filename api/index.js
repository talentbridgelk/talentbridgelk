import dotenv from 'dotenv'
import mongoose from 'mongoose'
import app from '../Server/src/app.js'
import { initStudy } from '../Server/src/config/studyEnv.js'

dotenv.config()

let studyReady = false
function ensureStudy() {
  if (studyReady) return
  try {
    initStudy()
    studyReady = true
  } catch (err) {
    console.warn(`[vercel-api] studyEnv warning: ${err.message}`)
  }
}

async function ensureDb() {
  if (mongoose.connection.readyState === 1) return
  const uri = process.env.MONGO_URI
  if (!uri) {
    console.warn('[vercel-api] MONGO_URI is not set.')
    return
  }

  if (!globalThis.__tblkMongoPromise) {
    globalThis.__tblkMongoPromise = mongoose
      .connect(uri, { bufferCommands: false })
      .catch((err) => {
        globalThis.__tblkMongoPromise = null
        throw err
      })
  }

  await globalThis.__tblkMongoPromise
}

export default async function handler(req, res) {
  ensureStudy()

  if (req.url?.startsWith('/api/health')) {
    let connectError = null
    if (process.env.MONGO_URI) {
      try {
        await ensureDb()
      } catch (err) {
        connectError = err.message
      }
    }

    return res.json({
      status: 'ok',
      service: 'talentbridgelk-server',
      authMode: process.env.AUTH_MODE || 'dev',
      database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
      connectError,
      envConfigured: {
        MONGO_URI: Boolean(process.env.MONGO_URI),
        CLIENT_URL: Boolean(process.env.CLIENT_URL),
        SUPABASE_URL: Boolean(process.env.SUPABASE_URL),
        SUPABASE_SERVICE_ROLE_KEY: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY),
        STUDY_SUPABASE_URL: Boolean(process.env.STUDY_SUPABASE_URL),
        STUDY_PUBLIC_KEY: Boolean(process.env.STUDY_PUBLIC_KEY),
      },
      timestamp: new Date().toISOString(),
    })
  }

  if (!process.env.MONGO_URI) {
    return res.status(503).json({
      message:
        'MONGO_URI is missing in Vercel Production environment variables. Add it under Settings -> Environment Variables (check Production) and redeploy.',
    })
  }

  try {
    await ensureDb()
  } catch (err) {
    console.error(`[vercel-api] MongoDB connection error: ${err.message}`)
    return res.status(503).json({
      message:
        'Database connection failed. Check MONGO_URI and MongoDB Atlas Network Access (allow 0.0.0.0/0).',
    })
  }

  return app(req, res)
}
