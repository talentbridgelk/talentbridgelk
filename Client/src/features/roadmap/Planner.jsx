import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { apiFetch } from '../../api.js'
import { key,unique,rank,priorities,splitRequirements } from '../jobs/data/skillMatch.js'
import './planner.css'

function Editor({study,choices,close}) {
  const [form,set]=useState(study.data)
  const [text,type]=useState('')
  const add=()=>{set({...form,skills:unique([...form.skills,...text.split(',')])});type('')}
  return <form onSubmit={async e=>{
    e.preventDefault()
    const {name,degree,university,skills}=form
    if(await study.write('',{name,degree,university,skills:unique([...skills,...text.split(',')])}))close()
  }}>
    <div className="pl-grid">{['name','university','degree'].map(k=><label key={k}>{k}
      <input value={form[k]} maxLength={150} onChange={e=>set({...form,[k]:e.target.value})}/></label>)}</div>
    <label>Skills · separate with commas</label>
    <div className="pl-line"><input aria-label="Add skills" placeholder="React, Git, SQL" list="pl-options" value={text} onChange={e=>type(e.target.value)}
      onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();add()}}}/>
      <datalist id="pl-options">{choices.map(s=><option key={s} value={s}/>)}</datalist>
      <button type="button" onClick={add}>+ Add</button></div>
    <div className="pl-line">{form.skills.map(s=><button type="button" key={s} aria-label={'Remove '+s}
      onClick={()=>set({...form,skills:form.skills.filter(x=>x!==s)})}>{s} ×</button>)}</div>
    <div className="pl-line"><button disabled={study.busy} className="pl-fill">Save profile</button>
    <button type="button" onClick={close}>Cancel</button></div>
  </form>
}

export default function Planner({study,tracks,role}) {
  const p=study.data
  const [params,change]=useSearchParams()
  const job=params.get('job')
  const [editing,edit]=useState(params.has('edit')||!p.skills.length)
  const [category,filter]=useState('')
  const [source,load]=useState(null)
  const [attempt,retry]=useState(0)
  useEffect(()=>{
    let active=true
    Promise.all([apiFetch('/jobs'),apiFetch('/roadmap/resources')]).then(([jobs,resources])=>{
      if(active)load({jobs,resources})
    }).catch(()=>{if(active)load({failed:true})})
    return ()=>{active=false}
  },[attempt])
  const jobs=source?.jobs||[]
  const nodes=tracks.flatMap(t=>t.stages.flatMap(s=>s.skills))
  const ranked=rank(jobs,p.skills)
  const selected=ranked.find(j=>j._id===job)
  const scope=job ? ranked.filter(j=>j._id===job) : ranked.filter(j=>!category||j.category===category)
  const needs=priorities(scope)
  const all=splitRequirements(scope.flatMap(j=>j.skills)).skills
  const have=all.filter(s=>p.skills.some(x=>key(x)===key(s)))
  const coverage=all.length ? Math.round(100*have.length/all.length)+'%' : 'N/A'
  const learned=tracks.flatMap(t=>t.stages.flatMap(s=>s.skills.filter(x=>p.completed.includes(encodeURIComponent(t.id)+':'+x.id)).map(x=>x.name)))
  const ready=unique(learned).filter(s=>!p.skills.some(x=>key(x)===key(s)))
  const choices=unique([...nodes.map(x=>x.name),...splitRequirements(jobs.flatMap(j=>j.skills)).skills])
  return <section className="pl">
    <div className="pl-line"><div style={{flex:1}}><small>MY CAREER PLAN</small>
    <h2>{p.name || 'Student'} · {p.skills.length} profile skills</h2></div>
    <button onClick={()=>edit(!editing)}>{editing?'Close editor':'Edit profile'}</button>
    <Link to="/dashboard">Dashboard ↗</Link></div>
    {!editing && !!ready.length && <div className="pl-line"><span>Completed lessons · add to profile?</span>{ready.map(skill=>
      <button key={skill} disabled={study.busy} onClick={()=>study.write('',{...pick(p),skills:unique([...p.skills,skill])})}>+ {skill}</button>)}</div>}
    {editing && <Editor study={study} choices={choices} close={()=>edit(false)}/>}
    <div className="pl-line"><span>Target · {tracks.find(t=>t.id===p.target)?.name||'Choose a track above'}</span>
      {role.id!==p.target&&<button disabled={study.busy} onClick={()=>study.write('/track',{track:role.id})}>Set {role.name} as target</button>}</div>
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
    <div className="pl-cols"><div><h3>Learning priorities</h3>
    {!needs.length&&<p>{all.length?'All listed requirements covered.':'No requirements to compare.'}</p>}
    {needs.map(({skill,count})=>{
      const node=nodes.find(x=>key(x.name)===key(skill))
      const r=source.resources.find(x=>key(x.skill)===key(skill))
      const url=[r?.url,node?.url].find(u=>/^https:\/\//i.test(u||''))
      return <details key={skill}><summary>{skill} · {count} {count===1?'job':'jobs'}</summary>
        <p>{node?.task||r?.title||'Practice this skill in a small portfolio project.'}</p>
        <div className="pl-line"><a href={url||'https://www.google.com/search?q='+encodeURIComponent(skill+' official documentation')} target="_blank" rel="noreferrer">{url?'Study guide':'Search resources'} ↗</a>
        <button disabled={study.busy || editing} onClick={()=>{if(window.confirm('Add '+skill+' to your profile as a skill you know?')) study.write('',{...pick(p),skills:unique([...p.skills,skill])})}}>I know this +</button></div></details>
    })}</div><div><h3>Best matches</h3>
    {scope.filter(j=>j.score>0).slice(0,5).map(j=><div className="pl-job" key={j._id}><Link to={'/jobs/'+j._id}>{j.title} ↗</Link>
      <p>{j.company} · {j.score}% match</p><button onClick={()=>change({job:j._id})}>See skill gaps →</button></div>)}
    {!scope.some(j=>j.score>0)&&<p>{!scope.length ? 'No published openings in this selection.' : !all.length ? 'No technical skills listed for these openings.' : 'Add relevant profile skills or explore other jobs.'}</p>}
    <Link to="/jobs">Explore jobs →</Link></div></div></>}
  </section>
}
function pick({name,degree,university}){return {name,degree,university}}
