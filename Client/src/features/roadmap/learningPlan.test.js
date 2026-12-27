import test from 'node:test'
import assert from 'node:assert/strict'
import {buildPlan} from './learningPlan.js'
import {roadmaps} from './roadmapData.js'
const plan=(skills, jobs, resources=[])=>buildPlan({skills,jobs,resources,tracks:roadmaps,role:roadmaps[0]})
test('Different profiles get different lessons for the same role',()=>{
  const jobs=[{skills:['JS','JavaScript','CSS','Degree of software engineering']}]
  assert.deepEqual(plan(['JS'],jobs).steps.map(s=>s.skill),['CSS'])
  assert.equal(plan(['CSS'],jobs).steps[0].count,1)
  assert.equal(plan(['CSS','JavaScript'],jobs).steps.length,0)
  assert.equal(plan([],jobs).suggested.id,'frontend')
})
test('Out-of-catalogue skills have encoded search links and no false career label',()=>{
  const p=plan([],[{skills:['C++']}],[{skill:'C++',url:'javascript:alert(1)'}])
  assert.equal(p.suggested,null)
  assert.match(p.steps[0].url,/C%2B%2B/)
  assert.equal(p.steps[0].direct,false)
})
test('Demand, resource mapping and availability',()=>{
  const jobs=[{skills:['HTML','Rust']},{skills:['Rust']},{isOpen:false,skills:['C']},{reviewStatus:'Pending',skills:['SQL']}]
  const p=plan([],jobs,[{skill:'rust',url:'https://doc.rust-lang.org/book/'}])
  assert.equal(p.steps.length,2)
  assert.equal(p.steps[0].count,2)
  assert.equal(p.steps[0].url,'https://doc.rust-lang.org/book/')
  assert.ok(p.steps[1].direct)
  assert.equal(plan([],[]).suggested,null)
})

import {weeklyPlan,focusJobs} from './learningPlan.js'
test('Study schedule respects time budgets and unknown estimates',()=>{
  const steps=weeklyPlan([{hours:6},{hours:4},{}],5)
  assert.deepEqual(steps.map(s=>s.week),['Weeks 1–2','Week 2','Week 3'])
  assert.equal(steps[2].duration,2)
})
test('Interest can be a title, a category or a skill alias',()=>{
  const jobs=[{title:'Data Analyst'},{category:'Web',skills:['JS']}]
  assert.equal(focusJobs(jobs,'JavaScript')[0],jobs[1])
  assert.equal(focusJobs(jobs,'data')[0],jobs[0])
  assert.equal(focusJobs(jobs,'unrelated').length,0)
})

import {overviewParts,practicePlan,resourceFor} from './learningPlan.js'
test('Role overview preserves distinct content only',()=>{
  assert.deepEqual(overviewParts('', 'Build APIs'),['Build APIs'])
  assert.deepEqual(overviewParts('Build APIs',' build  APIs '),['Build APIs'])
  assert.deepEqual(overviewParts('Intro','More'),['Intro','More'])
})
test('Extra guides work for aliases and reject unsafe overrides',()=>{
  for(const skill of ['AWS','Redis','REST APIs','TailwindCSS']){
    const r=resourceFor(skill,'javascript:bad')
    assert.ok(r.direct && r.url.startsWith('https://'))
  }
  assert.equal(resourceFor('unknown').direct,false)
})
test('Practice prioritizes learning and uses different exercises by level',()=>{
  const rows=practicePlan(['JS','CSS','React'],[{skill:'JavaScript',level:'Advanced'},
    {skill:'CSS',level:'Comfortable'},{skill:'React',level:'Learning'}],roadmaps)
  assert.deepEqual(rows.map(r=>r.skill),['React','CSS','JS'])
  assert.equal(new Set(rows.map(r=>r.task)).size,3)
})
