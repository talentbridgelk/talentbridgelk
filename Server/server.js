import { initStudy } from './src/config/studyEnv.js'
import dotenv from 'dotenv'
import app from './src/app.js'
import connectDB from './src/config/db.js'

dotenv.config()

try {
  initStudy()
  console.log('[study] Supabase configuration loaded.')
} catch (error) {
  console.error('[study] ' + error.message)
  process.exit(1)
}

const PORT = Number(process.env.PORT) || 5000

async function startServer() {
  try {
    await connectDB()
  } catch (err) {
    console.warn(`[server] Starting without active MongoDB connection: ${err.message}`)
  }

  app.listen(PORT, '0.0.0.0', () => {
    const authMode = process.env.AUTH_MODE || 'dev'
    console.log(`[server] TalentBridgeLK API running on http://localhost:${PORT} (AUTH_MODE=${authMode})`)
  })
}

startServer()
