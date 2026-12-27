import mongoose from 'mongoose'

export default async function connectDB() {
  const uri = process.env.MONGO_URI
  if (!uri) {
    console.warn('[db] MONGO_URI is not set. Running without a database connection.')
    return null
  }

  const conn = await mongoose.connect(uri)
  console.log(`[db] MongoDB connected: ${conn.connection.host}`)
  return conn
}
