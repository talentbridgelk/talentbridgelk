import mongoose from 'mongoose'

const applicationSchema = new mongoose.Schema(
  {
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
    },
    studentId: { type: String, required: true, trim: true },
    studentEmail: { type: String, required: true, trim: true, lowercase: true },
    resumePath: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['pending', 'shortlisted', 'rejected'],
      default: 'pending',
    },
  },
  { timestamps: true }
)

// Prevent duplicate applications for the same job by the same student
applicationSchema.index({ job: 1, studentId: 1 }, { unique: true })

export default mongoose.model('Application', applicationSchema)
