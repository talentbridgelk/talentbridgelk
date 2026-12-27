import {key,unique,splitRequirements} from '../jobs/data/skillMatch.js'

export function guideUrl(value) {
  try {
    const u = new URL(value)
    return u.protocol === 'https:' && !u.username && !u.password ? u.href : null
  } catch { return null }
}

export function buildPlan({jobs,tracks,skills,resources,role}) {
  const known = new Set(skills.map(key))
  const counts = new Map()
  for (const job of jobs) {
    if (job.isOpen === false || (job.reviewStatus && job.reviewStatus !== 'Approved')) continue
    for (const skill of splitRequirements(job.skills).skills) {
      const id = key(skill)
      const row = counts.get(id) || {skill,count:0}
      row.count++
      counts.set(id,row)
    }
  }
  const paths = tracks.map(track=>{
    const nodes = track.stages.flatMap(stage=>stage.skills)
    const names = unique(nodes.map(n=>n.name))
    const overlap = names.filter(n=>counts.has(key(n)))
    return {track,nodes,overlap:overlap.length,known:names.filter(n=>known.has(key(n))).length}
  }).sort((a,b)=>b.overlap-a.overlap || b.known-a.known)
  const suggested = paths[0]?.overlap ? paths[0].track : null
  const nodes = [...(suggested||role).stages.flatMap(s=>s.skills),...paths.flatMap(p=>p.nodes)]
  const steps = [...counts.values()].filter(x=>!known.has(key(x.skill))).map(row=>{
    const id = key(row.skill)
    const position = nodes.findIndex(n=>key(n.name)===id)
    const node = nodes[position]
    const guide = resources.find(r=>key(r?.skill)===id && guideUrl(r.url))
    const resource = resourceFor(row.skill,guide?.url || node?.url)
    return {...row,position:position<0?Infinity:position,
      task:node?.task || guide?.title || 'Build a small example using '+row.skill+' and document how you tested it.',
      hours:node?.hours || guide?.estimatedHours, ...resource}
  }).sort((a,b)=>b.count-a.count || a.position-b.position || a.skill.localeCompare(b.skill))
  return {steps,suggested}
}

export function weeklyPlan(steps,hours) {
  const budget = Math.min(40, Math.max(1, Number(hours)||5))
  let elapsed = 0
  return steps.map(step=>{
    const start = Math.floor(elapsed/budget)+1
    const estimate = Number(step.hours)
    const duration = estimate>0 && Number.isFinite(estimate) ? estimate : 2
    elapsed += duration
    const end = Math.ceil(elapsed/budget)
    return {...step, duration, week:start===end?'Week '+start:'Weeks '+start+'–'+end}
  })
}

export function focusJobs(jobs,interest) {
  const text=key(interest)
  if(!text)return jobs
  return jobs.filter(j=>[j.title,j.category,j.company,...(j.skills||[])].some(v=>key(v).includes(text)))
}


const guides = new Map([
  ['aws','https://aws.amazon.com/getting-started/'],
  ['redis','https://redis.io/docs/latest/develop/get-started/'],
  ['rest api','https://learn.microsoft.com/en-us/azure/architecture/best-practices/api-design'],
  ['tailwind css','https://tailwindcss.com/docs/installation']
])

export function resourceFor(skill, supplied) {
  const url = guideUrl(supplied) || guides.get(key(skill))
  return {direct: Boolean(url), url: url ||
    'https://www.google.com/search?q='+encodeURIComponent(skill+' beginner tutorial official documentation')}
}

export function overviewParts(...values) {
  const seen = new Set()
  const parts = values.map(v=>String(v??'').trim()).filter(text=>{
    const normalized=text.toLowerCase().replace(/\s+/g,' ')
    if(!text || seen.has(normalized)) return false
    seen.add(normalized)
    return true
  })
  return parts.length ? parts : ['No role summary provided.']
}

// Proficiency guides practice without changing the employer's binary match score.
export function practicePlan(matched, levels=[], tracks=[]) {
  const nodes=tracks.flatMap(t=>t.stages.flatMap(s=>s.skills))
  return matched.flatMap(skill=>{
    const level=levels.find(l=>key(l.skill)===key(skill))?.level
    if(!level)return []
    const node=nodes.find(n=>key(n.name)===key(skill))
    const task=level==='Learning' ? node?.task || 'Follow the guide and build a small example.'
      : level==='Advanced' ? 'Review a project using '+skill+' and document one trade-off.'
      : 'Use '+skill+' in a portfolio feature and test an edge case.'
    return [{skill,level,task,...resourceFor(skill,node?.url)}]
  }).sort((a,b)=>['Learning','Comfortable','Advanced'].indexOf(a.level)-['Learning','Comfortable','Advanced'].indexOf(b.level))
}
