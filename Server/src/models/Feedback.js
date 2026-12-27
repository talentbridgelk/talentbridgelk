import mongoose from 'mongoose'

const feedbackSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    role: {
      type: String,
      enum: ['Student', 'Employer', 'Graduate'],
      default: 'Student',
    },
    universityOrCompany: { type: String, trim: true, default: '' },
    rating: { type: Number, required: true, min: 1, max: 5 },
    message: { type: String, required: true, trim: true },
    isFeatured: { type: Boolean, default: true },
  },
  { timestamps: true }
)

export default mongoose.model('Feedback', feedbackSchema)
