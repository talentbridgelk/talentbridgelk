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
    studentName: { type: String, trim: true, default: '' },
    university: { type: String, trim: true, default: '' },
    cvPdf: { type: Buffer, select: false },
    hasCv: { type: Boolean, default: false },
    resumePath: { type: String, trim: true, default: '' },
    resumeLink: { type: String, trim: true, default: '' },
    rejectionReason: { type: String, default: '' },
    decisions: [{ from: String, status: String, reason: String, at: Date }],
    status: {
      type: String,
      enum: ['Pending', 'Shortlisted', 'Rejected', 'pending', 'shortlisted', 'rejected'],
      default: 'Pending',
    },
  },
  { timestamps: true }
)

// Prevent duplicate applications for the same job by the same student
applicationSchema.index({ job: 1, studentId: 1 }, { unique: true })

export default mongoose.model('Application', applicationSchema)
