import mongoose from 'mongoose'

const normalizeSkills = (skills = []) =>
  [...new Set(skills.map((s) => String(s).trim()).filter(Boolean))]

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    location: { type: String, trim: true, default: '' },
    category: { type: String, trim: true, default: '' },
    type: {
      type: String,
      enum: ['Internship', 'Full-time', 'Part-time', 'Contract', 'Full-time Job', 'Remote', 'Hybrid'],
      default: 'Internship',
    },
    workMode: {
      type: String,
      enum: ['Hybrid', 'Remote', 'On-site'],
      default: 'Hybrid',
    },
    stipend: { type: mongoose.Schema.Types.Mixed, default: '' },
    duration: { type: String, trim: true, default: '' },
    deadline: { type: Date, default: null },
    openings: { type: Number, default: 1, min: 1 },
    overview: { type: String, default: '' },
    description: { type: String, default: '' },
    education: {type:[String],default:[],set:normalizeSkills},
    responsibilities: { type: [String], default: [] },
    skills: {
      type: [String],
      default: [],
      set: normalizeSkills,
    },
    isOpen: { type: Boolean, default: false },
    reviewStatus: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected'],
      default: 'Pending',
    },
    moderationReason: { type: String, trim: true, default: '' },
    // Owner's userId (UUID from Supabase Auth later, or dev header for now)
    postedBy: { type: String, required: true, trim: true },
  },
  { timestamps: true }
)

export default mongoose.model('Job', jobSchema)
