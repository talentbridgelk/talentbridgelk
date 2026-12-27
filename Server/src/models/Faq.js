import mongoose from 'mongoose'

const faqSchema = new mongoose.Schema(
  {
    question: { type: String, required: true, trim: true },
    answer: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['Students', 'Employers', 'General'],
      default: 'Students',
    },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
)

faqSchema.index({ category: 1, question: 1 }, { unique: true })

export default mongoose.model('Faq', faqSchema)
