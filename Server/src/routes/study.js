import Student from '../models/Student.js'
import { Router } from 'express'
import mongoose from 'mongoose'
import Profile from '../models/Profile.js'
import Job from '../models/Job.js'
import Application from '../models/Application.js'
import { loadTracks } from '../utils/catalog.js'

const router = Router()
const Progress = mongoose.model('StudyProgress', new mongoose.Schema({
  _id: String, completed: [String], target: String
}, { timestamps: true }))

router.use(async (req,res,next) => {
  res.set('Cache-Control','private, no-store')
  const url = (process.env.STUDY_SUPABASE_URL || process.env.SUPABASE_URL)?.replace(/\/+$/, '')
  const apikey =
    process.env.STUDY_PUBLIC_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url?.startsWith('https://') || !apikey) return res.status(503).json({message:'Configure the server study URL and public key.'})
  const authorization = req.get('authorization')
  if (!/^Bearer \S+$/.test(authorization || '')) return res.status(401).json({message:'Sign in again.'})
  try {
    const r = await fetch(url + '/auth/v1/user', {headers:{apikey, authorization}, redirect:'error', signal:AbortSignal.timeout(9000)})
    if (!r.ok) {
      console.warn('[study] Supabase user verification HTTP', r.status)
      if (r.status === 429) return res.status(429).json({message:'Too many sign-in checks. Wait a minute and retry.'})
      if (r.status >= 500) return res.status(503).json({message:'Sign-in service unavailable. Please retry later.'})
      if (r.status === 401) return res.status(401).json({message:'Student session rejected. Sign in again.'})
      return res.status(403).json({message:'Student verification declined. Check the account and project settings.'})
    }
    const u = await r.json()
    if (!u.id || !u.email) return res.sendStatus(401)
    const profile = await Profile.findOne({userId:u.id}).lean()
    const role = profile?.role || u.app_metadata?.role || u.user_metadata?.role
    if (profile?.isActive === false || (role && role !== 'student')) return res.status(403).json({message:'Active student profile required.'})
    req.student = {id:u.id, email:u.email, profile, meta:u.user_metadata || {}}
    next()
  } catch { res.status(503).json({message:'Cannot verify your student account. Please retry.'}) }
})

router.get('/', async (req,res) => {
  const {id,email,profile:p,meta} = req.student
  const [state,applications,saved] = await Promise.all([
    Progress.findById(id).lean(),
    Application.find({studentId:id},'job status createdAt').populate('job','title company location skills').sort('-createdAt').lean(),
    Job.find({reviewStatus:'Approved',_id:{$in:p?.savedJobs || []}},'title company location isOpen skills').lean()
  ])
  res.json({name:p?.name || meta.full_name || meta.name || '',email,university:p?.university || meta.organization || '',
    levels:p?.levels||[],weeklyHours:p?.weeklyHours||5,careerInterest:p?.careerInterest||'',degree:p?.degree || '',skills:p?.skills || [], target:state?.target || '',completed:state?.completed || [],applications,saved})
})

router.put('/',async (req,res)=>{
  const {id,email}=req.student
  const {name,university,degree,skills}=req.body || {}
  const valid=s=>typeof s==='string' && s.length<=150
  if (![name,university,degree].every(valid)||!Array.isArray(skills)||skills.length>50||skills.some(s=>!valid(s)||s.length>100))
    return res.status(400).json({message:'Use up to 50 skills, max 100 characters each.'})
  const previous=req.student.profile
  const {careerInterest=previous?.careerInterest??'',weeklyHours=previous?.weeklyHours??5,
    levels=(previous?.levels||[]).filter(item=>skills.includes(item.skill))}=req.body
  if(!valid(careerInterest)||careerInterest.length>120||!Number.isInteger(weeklyHours)||weeklyHours<1||weeklyHours>40||
    !Array.isArray(levels)||levels.length>50||levels.some(x=>!skills.includes(x?.skill)||!['Learning','Comfortable','Advanced'].includes(x.level)))
    return res.status(400).json({message:'Check career interest, skill levels and weekly hours.'})
  const fields={name:name.trim(),university:university.trim(),degree:degree.trim(),skills,email,
    careerInterest:careerInterest.trim(),weeklyHours,levels:levels.map(({skill,level})=>({skill,level}))}
  await Profile.updateOne({userId:id},{$set:fields,$setOnInsert:{role:'student'}},{upsert:true,runValidators:true})
  await Student.updateOne({userId:id},{$set:fields},{upsert:true,runValidators:true})
  res.json({ok:true})
})

router.put('/track',async(req,res)=>{
  const {track,done}=req.body || {}
  if(track==='' && done===undefined){
    await Progress.updateOne({_id:req.student.id},{$unset:{target:1}})
    return res.json({ok:true})
  }
  const path=typeof track==='string' && (await loadTracks()).find(item => item.id === track)
  if(!path) return res.status(400).json({message:'Unknown learning path.'})
  const ids=path.stages.flatMap(s=>s.skills.map(k=>k.id))
  const owner=req.student.id
  if(done===undefined) await Progress.updateOne({_id:owner},{$set:{target:track}},{upsert:true})
  else {
    if(!Array.isArray(done)||done.length>ids.length||done.some(k=>!ids.includes(k))) return res.sendStatus(400)
    const prefix=encodeURIComponent(track)+':'
    const keys=ids.map(k=>prefix+k)
    await Progress.collection.updateOne({_id:owner},[{$set:{completed:{$setUnion:[
      {$setDifference:[{$ifNull:['$completed',[]]},{$literal:keys}]},{$literal:done.map(k=>prefix+k)}
    ]},updatedAt:'$$NOW'}}],{upsert:true})
  }
  res.json({ok:true})
})

router.put('/saved/:id',async(req,res)=>{
  const job=req.params.id
  if(!mongoose.isObjectIdOrHexString(job)||typeof req.body?.saved!=='boolean') return res.sendStatus(400)
  if(req.body.saved && !await Job.exists({_id:job,isOpen:true,reviewStatus:'Approved'})) return res.sendStatus(404)
  const {id,email}=req.student
  await Profile.updateOne({userId:id},{[req.body.saved?'$addToSet':'$pull']:{savedJobs:job},$setOnInsert:{role:'student',email}},{upsert:true})
  await Student.updateOne({userId:id},{[req.body.saved?'$addToSet':'$pull']:{savedJobs:job}})
  res.json({ok:true})
})
export default router
