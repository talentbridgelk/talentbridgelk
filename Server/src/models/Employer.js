import mongoose from 'mongoose'

const employerSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, unique: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    name: { type: String, trim: true, default: '' },
    companyName: { type: String, trim: true, default: '' },
    industry: { type: String, trim: true, default: '' },
    location: { type: String, trim: true, default: '' },
    registrationNo: { type: String, trim: true, default: '' },
    website: { type: String, trim: true, default: '' },
    provider: { type: String, trim: true, default: 'email' },
    isVerified: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'employers' }
)

export default mongoose.model('Employer', employerSchema)
