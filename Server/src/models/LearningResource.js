import mongoose from 'mongoose'

const learningResourceSchema = new mongoose.Schema(
  {
    skill: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    title: { type: String, required: true, trim: true },
    provider: { type: String, trim: true, default: '' },
    url: { type: String, required: true, trim: true },
    level: {
      type: String,
      enum: ['Beginner', 'Intermediate'],
      default: 'Beginner',
    },
    estimatedHours: { type: Number, default: 6, min: 1 },
  },
  { timestamps: true }
)

export default mongoose.model('LearningResource', learningResourceSchema)
