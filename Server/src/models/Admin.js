import mongoose from 'mongoose'

const adminSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, unique: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    name: { type: String, trim: true, default: '' },
    department: { type: String, trim: true, default: 'Platform Operations' },
    provider: { type: String, trim: true, default: 'email' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'admins' }
)

export default mongoose.model('Admin', adminSchema)
