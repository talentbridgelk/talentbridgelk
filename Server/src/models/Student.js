import mongoose from 'mongoose'

const normalizeSkills = (skills = []) =>
  [...new Set(skills.map((s) => String(s).trim()).filter(Boolean))]

const studentSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, unique: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    name: { type: String, trim: true, default: '' },
    careerInterest: {type:String, default:'', maxlength:120},
    weeklyHours: {type:Number,default:5,min:1,max:40},
    levels: [{_id:false,skill:String,level:{type:String,enum:['Learning','Comfortable','Advanced']}}],
    degree: { type: String, trim: true, default: '' },
    university: { type: String, trim: true, default: '' },
    skills: { type: [String], default: [], set: normalizeSkills },
    cvPath: { type: String, trim: true, default: '' },
    cvUrl: { type: String, trim: true, default: '' },
    savedJobs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Job' }],
    provider: { type: String, trim: true, default: 'email' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'students' }
)

export default mongoose.model('Student', studentSchema)
