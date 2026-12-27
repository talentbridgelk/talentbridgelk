// Keep normalization consistent with the client skill matcher.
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
