import mongoose from 'mongoose'

const roadmapSkillSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true },
    glyph: { type: String, default: 'code' },
    color: { type: String, default: 'blue' },
    hours: { type: Number, default: 6 },
    why: { type: String, default: '' },
    task: { type: String, default: '' },
    url: { type: String, default: '' },
    optional: { type: Boolean, default: false },
  },
  { _id: false }
)

const roadmapStageSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    skills: { type: [roadmapSkillSchema], default: [] },
  },
  { _id: false }
)

const careerRoadmapSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    icon: { type: String, default: 'code' },
    goal: { type: String, default: '' },
    project: { type: String, default: '' },
    stages: { type: [roadmapStageSchema], default: [] },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
)

export default mongoose.model('CareerRoadmap', careerRoadmapSchema)
