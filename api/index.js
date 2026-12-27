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
  try {
    await ensureDb()
  } catch (err) {
    console.error(`[vercel-api] MongoDB connection error: ${err.message}`)
    return res.status(503).json({
      message: 'Database connection failed. Check MONGO_URI and Atlas Network Access (0.0.0.0/0).',
    })
  }

  return app(req, res)
}
