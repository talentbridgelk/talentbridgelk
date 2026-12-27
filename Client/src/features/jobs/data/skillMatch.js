const names = new Map(Object.entries({
  js:'javascript',ts:'typescript',reactjs:'react','react.js':'react',
  nodejs:'node.js','mongo db':'mongodb',tailwindcss:'tailwind css',
  'git & github':'git','rest apis':'rest api','powerbi':'power bi'
}))
export function key(value) {
  const k = String(value ?? '').toLowerCase().trim().replace(/\s+/g,' ')
  return names.get(k) || k
}
export function unique(list=[]) {
  const map = new Map()
  for (const s of list || []) if (typeof s==='string' && key(s) && !map.has(key(s))) map.set(key(s),s.trim())
  return [...map.values()]
}
export function splitRequirements(values) {
  const skills = [], education = []
  for (const item of unique(Array.isArray(values) ? values : [])) {
    if (/^(?:no|none|n\/?a|not specified|no skills required|-)$/i.test(item)) continue
    if (/\b(?:degrees?|diplomas?|bachelor|master['’]?s|ph\.?d|b\.?sc|m\.?sc|hnd|undergraduate|postgraduate)\b/i.test(item)) {
      education.push(item)
    } else {
      skills.push(item)
    }
  }
  return {skills, education}
}
export function getMissingSkills(required,owned=[]) {
  const have = new Set(owned.map(key))
  return splitRequirements(required).skills.filter(s=>!have.has(key(s)))
}
export function getSkillMatchPercent(required,owned=[]) {
  const all=splitRequirements(required).skills
  return all.length ? Math.round(100*(all.length-getMissingSkills(all,owned).length)/all.length) : null
}
export function rank(jobs,owned) {
  return jobs.filter(j=>j.isOpen!==false).map(j=>({...j,score:getSkillMatchPercent(j.skills,owned),gaps:getMissingSkills(j.skills,owned)}))
    .sort((a,b)=>(b.score??-1)-(a.score??-1)||a.gaps.length-b.gaps.length)
}
export function priorities(jobs) {
  const map=new Map()
  for(const job of jobs) for(const skill of unique(job.gaps)) {
    const item=map.get(key(skill)) || {skill,count:0}
    item.count++
    map.set(key(skill),item)
  }
  return [...map.values()].sort((a,b)=>b.count-a.count||a.skill.localeCompare(b.skill))
}

export function bestPath(paths,owned) {
  if(!owned?.length)return null
  const known=new Set(owned.map(key))
  let best=null, high=0
  for(const path of paths) {
    const skills=unique(path.stages.flatMap(stage=>stage.skills.map(s=>s.name)))
    const score=skills.filter(s=>known.has(key(s))).length/(skills.length||1)
    if(score>high){best=path;high=score}
  }
  return best
}
