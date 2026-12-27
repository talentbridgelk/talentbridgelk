import mongoose from 'mongoose'

const normalizeSkills = (skills = []) =>
  [...new Set(skills.map((s) => String(s).trim()).filter(Boolean))]

const profileSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    role: {
      type: String,
      enum: ['student', 'employer', 'admin'],
      default: 'student',
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    name: { type: String, trim: true, default: '' },
    companyName: { type: String, trim: true, default: '' },
    industry: { type: String, trim: true, default: '' },
    location: { type: String, trim: true, default: '' },
    registrationNo: { type: String, trim: true, default: '' },
    website: { type: String, trim: true, default: '' },
    careerInterest: {type:String, default:'', maxlength:120},
    weeklyHours: {type:Number,default:5,min:1,max:40},
    levels: [{_id:false,skill:String,level:{type:String,enum:['Learning','Comfortable','Advanced']}}],
    degree: { type: String, trim: true, default: '' },
    university: { type: String, trim: true, default: '' },
    skills: {
      type: [String],
      default: [],
      set: normalizeSkills,
    },
    // Private storage path (e.g. "<userId>/<filename>.pdf") — never a public URL
    cvPath: { type: String, trim: true, default: '' },
    cvUrl: { type: String, trim: true, default: '' },
    isVerified: { type: Boolean, default: false },
    verificationStatus: {
      type: String,
      enum: ['Pending', 'Verified', 'Rejected'],
      default: 'Pending',
    },
    decisionReason: { type: String, trim: true, default: '' },
    isActive: { type: Boolean, default: true },
    suspensionReason: { type: String, trim: true, default: '' },
    savedJobs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Job' }],
  },
  { timestamps: true }
)

export default mongoose.model('Profile', profileSchema)
