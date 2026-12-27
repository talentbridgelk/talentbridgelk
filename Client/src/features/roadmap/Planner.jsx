import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { apiFetch } from '../../api.js'
import { key,unique,rank,splitRequirements } from '../jobs/data/skillMatch.js'
import { buildPlan, practicePlan, weeklyPlan, focusJobs } from './learningPlan.js'
import './planner.css'

function Editor({study,choices,close}) {
  const [form,set]=useState(study.data)
  const [text,type]=useState('')
  const pending=unique([...form.skills,...text.split(/[,\n]/)])
  const invalid=pending.length>50 || pending.some(skill=>skill.length>100)
  const add=()=>{if(!invalid){set({...form,skills:pending});type('')}}
  const levelFor=skill=>form.levels?.find(l=>key(l.skill)===key(skill))?.level||'Comfortable'
  return <form onSubmit={async e=>{
    e.preventDefault()
    if(invalid || study.busy)return
    const levels=pending.map(skill=>({skill,level:levelFor(skill)}))
    if(await study.write('',{...pick(form),weeklyHours:Number(form.weeklyHours),skills:pending,levels}))close()
  }}>
    <fieldset disabled={study.busy}>
    <div className="pl-grid">{['name','university','degree'].map(k=><label key={k}>{k}
      <input value={form[k]} maxLength={150} onChange={e=>set({...form,[k]:e.target.value})}/></label>)}</div>
    <div className="pl-cols"><label>Career interest
      <input placeholder="e.g. Data Analyst or Python" maxLength={120} value={form.careerInterest||''} onChange={e=>set({...form,careerInterest:e.target.value})}/></label>
      <label>Hours per week<input type="number" min="1" max="40" required value={form.weeklyHours??5} onChange={e=>set({...form,weeklyHours:e.target.value})}/></label></div>
    <label htmlFor="pl-new">Skills · separate with commas</label>
    <div className="pl-line"><input id="pl-new" placeholder="React, Git, SQL" list="pl-options" value={text} onChange={e=>type(e.target.value)}
      onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();add()}}}/>
      <datalist id="pl-options">{choices.map(s=><option key={s} value={s}/>)}</datalist>
      <button type="button" disabled={invalid} onClick={add}>+ Add</button></div>
    <p>Only add skills you can use. Levels are self-assessments. All listed skills count towards matches.</p>
    <div className="pl-levels">{form.skills.map(s=><div key={s}><strong>{s}</strong>
      <select aria-label={'Level for '+s} value={levelFor(s)} onChange={e=>set({...form,levels:[...(form.levels||[]).filter(l=>key(l.skill)!==key(s)),{skill:s,level:e.target.value}]})}>
        {['Learning','Comfortable','Advanced'].map(l=><option key={l}>{l}</option>)}</select>
      <button type="button" aria-label={'Remove '+s} onClick={()=>set({...form,skills:form.skills.filter(x=>x!==s)})}>×</button></div>)}</div>
    {invalid && <p role="alert">Use up to 50 skills, each at most 100 characters.</p>}
    <div className="pl-line"><button disabled={invalid} className="pl-fill">Save profile</button>
    <button type="button" onClick={close}>Cancel</button></div>
    </fieldset>
  </form>
}
export default function Planner({study,tracks,role,select,recommend}) {
  const p=study.data
  const [params,change]=useSearchParams()
  const job=params.get('job')
  const [editing,edit]=useState(params.has('edit')||!p.skills.length)
  const [allOpen,showAll]=useState(false)
  const [category,filter]=useState('')
  const [source,load]=useState(null)
  const [attempt,retry]=useState(0)
  useEffect(()=>{
    let active=true
    Promise.all([apiFetch('/jobs'),apiFetch('/roadmap/resources').catch(()=>null)]).then(([jobs,resources])=>{
      if(active)load({jobs,resources:resources||[],offline:!resources})
    }).catch(()=>{if(active)load({failed:true})})
    return ()=>{active=false}
  },[attempt])
  const jobs=source?.jobs||[]
  const nodes=tracks.flatMap(t=>t.stages.flatMap(s=>s.skills))
  const ranked=rank(jobs,p.skills)
  const selected=ranked.find(j=>j._id===job)
  const scope=job ? ranked.filter(j=>j._id===job) : category ? ranked.filter(j=>j.category===category) : focusJobs(ranked,allOpen?'':p.careerInterest)
  const {steps:needs,suggested}=buildPlan({jobs:scope,tracks,skills:p.skills,resources:source?.resources||[],role})
  const recommendationId = (job || category || (!allOpen && p.careerInterest)) ? suggested?.id : undefined
  useEffect(()=>{
    recommend({owner:p.email,id:recommendationId})
  },[recommend,p.email,recommendationId])
  const all=splitRequirements(scope.flatMap(j=>j.skills)).skills
  const have=all.filter(s=>p.skills.some(x=>key(x)===key(s)))
  const coverage=all.length ? Math.round(100*have.length/all.length)+'%' : 'N/A'
  const learned=tracks.flatMap(t=>t.stages.flatMap(s=>s.skills.filter(x=>p.completed.includes(encodeURIComponent(t.id)+':'+x.id)).map(x=>x.name)))
  const ready=unique(learned).filter(s=>!p.skills.some(x=>key(x)===key(s)))
  const choices=unique([...nodes.map(x=>x.name),...splitRequirements(jobs.flatMap(j=>j.skills)).skills])
  const practice=practicePlan(have,p.levels,tracks)
  const schedule=weeklyPlan(needs,p.weeklyHours)
  const completeness=[p.name,p.degree,p.university,p.careerInterest,p.skills.length].filter(Boolean).length*20
  return <section className="pl">
    <div className="pl-line"><div style={{flex:1}}><small>MY CAREER PLAN</small>
    <h2>{p.name || 'Student'} · {p.skills.length} profile skills</h2>
    <span>Profile completeness · {completeness}%</span>
    <progress className="pl-complete" value={completeness} max="100"/></div>
    <button onClick={()=>edit(!editing)}>{editing?'Close editor':'Edit profile'}</button>
    <Link to="/dashboard">Dashboard ↗</Link></div>
    {!editing && !!ready.length && <div className="pl-line"><span>Completed lessons · add to profile?</span>{ready.map(skill=>
      <button key={skill} disabled={study.busy || p.skills.length>=50} onClick={()=>study.write('',{...pick(p),skills:unique([...p.skills,skill])})}>+ {skill}</button>)}</div>}
    {editing && <Editor study={study} choices={choices} close={()=>edit(false)}/>}
    <div className="pl-line"><span>Viewing · {role.name} · Saved target · {tracks.find(t=>t.id===p.target)?.name||'Not set'}</span>
      {p.target && <button disabled={study.busy} onClick={()=>{select(null);study.write('/track',{track:''})}}>Clear saved target</button>}
      {role.id!==p.target&&<button disabled={study.busy} onClick={()=>study.write('/track',{track:role.id})}>Set {role.name} as target</button>}</div>
    {!job && !category && p.careerInterest && <div className="pl-line"><span>{allOpen?'All interests':'Interest · '+p.careerInterest}</span>
      <button onClick={()=>showAll(!allOpen)}>{allOpen?'Use my interest':'Show all jobs'}</button></div>}
    <div className="pl-line">
      <label htmlFor="pl-target-job">Plan for a job</label>
      <select id="pl-target-job" value={job||''} onChange={e=>change(e.target.value?{job:e.target.value}:{})}>
        <option value="">All openings</option>
        {job && !selected && <option value={job}>Listing unavailable</option>}
        {ranked.map(j=><option key={j._id} value={j._id}>{j.title} · {j.company} · {j.score===null?'No skills listed':j.score+'%'}</option>)}
      </select>
      <button onClick={()=>{load(null);retry(n=>n+1)}}>Refresh jobs</button>
    </div>
    {source?.offline && <p role="status">Using built-in guides and search links while the resource library is unavailable.</p>}
    {!source ? <p role="status">Finding open opportunities…</p> : source.failed ?
      <button onClick={()=>retry(n=>n+1)}>Retry job demand</button> : <>
    <div className="pl-line">{job?<><h3>{selected?.title||'This job is no longer available'}</h3>
      <button onClick={()=>change({})}>All careers</button></>:
      <select aria-label="Demand by job category" value={category} onChange={e=>filter(e.target.value)}>
      <option value="">All job categories</option>{[...new Set(jobs.map(j=>j.category).filter(Boolean))].map(c=><option key={c}>{c}</option>)}</select>}</div>
    <div className="pl-grid">{[[coverage,job?'Job match':'Market skill coverage'],[have.length+' / '+all.length,'Skills covered'],[needs.length,'Skills to learn']].map(([n,label])=>
      <div key={label}><strong>{n}</strong>{label}</div>)}</div>
    <p>{scope.length} open listings · Counts unique requirements across the selection. Only saved profile skills affect your match.</p>
    {!!have.length&&<p>Matched · {have.join(' · ')}</p>}
    <div className="pl-cols pl-results"><div><h3>Learning priorities</h3>
    {!needs.length&&<p>{all.length?'All listed requirements covered.':'No requirements to compare.'}</p>}
    {suggested && <p>Most skill overlap with {selected ? selected.title : "these openings"} · {suggested.name}</p>}
    {suggested && suggested.id!==role.id && <button onClick={()=>select(suggested.id)}>Explore {suggested.name} milestones →</button>}
    {!!needs.length && <p>Ordered by demand, then learning path. Start with {needs[0].skill}.</p>}
    {!!needs.length && <p>Saved budget · {p.weeklyHours} h/week · {schedule.at(-1).week} ends the plan. Unlisted durations use a 2-hour starter exercise.</p>}
    {schedule.map(({skill,count,task,duration,week,url,direct},index)=>{
      return <details key={skill} open={index===0}><summary><span className="pl-week">{week}</span> {skill} <span className="pl-count"> · {count} {count===1?'job':'jobs'}</span></summary>
        <p>{task}</p>
        <p>Practice · {duration} h</p>
        <div className="pl-line"><a href={url} target="_blank" rel="noreferrer">{direct?'Study guide':'Search resources'} ↗</a>
        <button disabled={study.busy || editing || p.skills.length>=50} onClick={()=>{if(window.confirm('Add '+skill+' to your profile as a skill you know?')) study.write('',{...pick(p),skills:unique([...p.skills,skill])})}}>I know this +</button></div></details>
    })}</div><div><h3>Best matches</h3>
    {scope.filter(j=>j.score>0).slice(0,5).map(j=><div className="pl-job" key={j._id}><Link to={'/jobs/'+j._id}>{j.title} ↗</Link>
      <p>{j.company} · {j.score}% match</p><button onClick={()=>change({job:j._id})}>See skill gaps →</button></div>)}
    {!scope.some(j=>j.score>0)&&<p>{!scope.length ? 'No published openings in this selection.' : !all.length ? 'No technical skills listed for these openings.' : 'Add relevant profile skills or explore other jobs.'}</p>}
    <Link to="/jobs">Explore jobs →</Link>
    {!!practice.length && <section><h3>Practice your matched skills</h3>
      <p>Optional exercises based on your levels. These do not change your match or weekly schedule.</p>
      {practice.map(item=><details key={item.skill}>
        <summary>{item.skill} · {item.level}</summary>
        <p>{item.task}</p>
        <a href={item.url} target="_blank" rel="noreferrer">{item.direct?'Study guide':'Search resources'} ↗</a>
      </details>)}
    </section>}</div></div></>}
  </section>
}
function pick({name,degree,university,weeklyHours,careerInterest,levels}){return {name,degree,university,weeklyHours,careerInterest,levels}}
