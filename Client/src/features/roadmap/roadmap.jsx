import { useStudy } from '../roadmap/useStudy.js'
import Planner from './Planner.jsx'
import {key as canonical,bestPath} from '../jobs/data/skillMatch.js'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { apiFetch } from '../../api.js'
import './roadmap.css'

const paths = {
  code: 'm7 7-5 5 5 5m10-10 5 5-5 5M14 3l-4 18',
  infinity: 'M12 12C8 5 2 5 2 12s6 7 10 0 10-7 10 0-6 7-10 0Z',
  bars: 'M4 20v-7h3v7zM11 20V4h3v16zM18 20V9h3v11z',
  chip: 'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
  check: 'm5 12 5 5L20 7',
  done: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0Zm-15 0 3.5 3.5L17 9',
  missing: 'M10.4 4a1.85 1.85 0 0 1 3.2 0l8.1 14A2 2 0 0 1 20 21H4a2 2 0 0 1-1.7-3zM12 10v4m0 3v.1',
  extra: 'M12 2c0 6-4 10-10 10 6 0 10 4 10 10 0-6 4-10 10-10-6 0-10-4-10-10Z',
  git: 'M12 2 2 12l10 10 10-10ZM8 6l8 8m-5-5v7m-1 0a1 1 0 1 0 2 0 1 1 0 1 0-2 0zm5-2a1 1 0 1 0 2 0 1 1 0 1 0-2 0Z',
  tree: 'M9 3h6v5H9zM2 16h6v5H2zm14 0h6v5h-6zm-4-8v4m-7 4v-4h14v4',
  braces: 'M9 3C3 3 10 12 3 12c7 0 0 9 6 9m6-18c6 0-1 9 6 9-7 0 0 9-6 9',
  person: 'M14 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM3 8l9 2 9-2m-9 2v4l-5 8m5-8 5 8',
  bolt: 'M14 2 4 14h7l-1 8 10-12h-7z',
  cloud: 'M7 19a5 5 0 0 1-1-10 7 7 0 0 1 13 2 4 4 0 0 1-1 8z',
  terminal: 'm4 5 7 7-7 7m9-1h7',
  box: 'M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5M12 12v10',
  table: 'M3 4h18v16H3zM3 9h18M3 15h18M10 9v11',
  db: 'M3 6a9 3 0 1 0 18 0 9 3 0 1 0-18 0Zm0 0v12a9 3 0 0 0 18 0V6M3 12a9 3 0 0 0 18 0',
  book: 'M12 6C9 4 5 4 2 5v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-3-1-7-1-10 1v14',
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  right: 'm9 6 6 6-6 6',
  external: 'M14 3h7v7m0-7L10 14m0-10H4v16h16v-6',
  close: 'M6 6l12 12M6 18 18 6',
  clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 2',
  edit: 'M4 17 17 4l3 3L7 20H4zM14 7l3 3',
  flag: 'M5 22V4c5-5 9 5 15 0v10c-6 5-10-5-15 0',
  map: 'm2 6 7-3 6 3 7-3v15l-7 3-6-3-7 3zM9 3v15m6-12v15',
}

function Icon({ name, size = 18 }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {name === 'atom' ? [0, 60, 120].map(angle =>
        <ellipse key={angle} cx="12" cy="12" rx="11" ry="4" transform={`rotate(${angle} 12 12)`} />
      ) : ['html', 'css'].includes(name) ? (
        <>
          <path d="M3 2h18l-2 18-7 2-7-2z" fill="currentColor" stroke="none" />
          <path stroke="#151321" d={name === 'html' ? 'M16 7H8l.5 5h7l-.5 4-3 1-3-1' : 'M8 7h8l-1 9-3 1-3-1m6-5H9'} />
        </>
      ) : paths[name] ? <path d={paths[name]} /> :
        <text x="12" y="17" fontSize="14" fontWeight="800" textAnchor="middle" stroke="none" fill="currentColor">{name}</text>}
    </svg>
  )
}

function Landscape() {
  return (
    <svg className="rm-art" viewBox="0 0 420 150" aria-hidden="true">
      <defs>
        <linearGradient id="rm-mist" x2="0" y2="1">
          <stop stopColor="#9663ff" stopOpacity=".65" />
          <stop offset="1" stopColor="#38188c" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="rm-glow">
          <stop stopColor="#9256ff" stopOpacity=".38" /><stop offset="1" stopColor="#6629d6" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="256" cy="86" rx="158" ry="87" fill="url(#rm-glow)" />
      <g fill="url(#rm-mist)" strokeLinejoin="round">
        <path d="M14 141 130 66l42 24 42-38 70 54 52-32 76 65Z" opacity=".53" />
        <path d="M35 140 155 79l37 16 83-62 118 107Z" />
        <path d="m275 33-30 53 17 3-45 48h174Z" fill="#21163f" opacity=".78" />
        <path d="m192 95-37-16 23 26-36 34h106Z" fill="#231649" />
        <path d="m66 143 72-36 44 8 59-30 51 25 34-9 76 42Z" />
      </g>
      <path d="M60 135Q140 100 173 115T240 93C244 68 198 105 220 79L275 33" fill="none" stroke="#e3d6ff" strokeDasharray="4 5" strokeWidth="2" />
      {[[108,118],[184,117],[239,86],[275,33]].map(([x,y]) =>
        <circle key={x} cx={x} cy={y} r="4" stroke="#c4acfa" strokeWidth="2" fill="#7c3aed" />)}
      <path d="M275 32V7" stroke="#ede9fe" strokeWidth="2" />
      <path d="M276 7q9-5 23 1l-6 6 6 6q-10-4-23 0Z" fill="#bd94ff" />
      <path d="M111 43h9m-4-5v10m222-8h12m-6-6v12m-173-24h6m-3-3v6" stroke="#ad8ff3" />
    </svg>
  )
}

function Status({ skill, done }) {
  const status = done ? 'done' : skill.optional ? 'extra' : 'missing'
  return (
    <span className={`rm-status rm-${status}`}>
      <Icon name={status} size={14} />
      {{ done: 'Completed', extra: 'Recommended', missing: 'Missing skill' }[status]}
    </span>
  )
}

function RoleTabs({ tracks, current, select }) {
  function move(event, index) {
    const last = tracks.length - 1
    const targets = { Home: 0, End: last, ArrowLeft: index ? index - 1 : last, ArrowRight: index === last ? 0 : index + 1 }
    if (!Object.hasOwn(targets, event.key)) return
    event.preventDefault()
    const next = tracks[targets[event.key]]
    select(next)
    document.getElementById('rm-' + next.id).focus()
  }
  return (
    <div role="tablist" aria-label="Career paths" className="rm-tabs grid grid-cols-2 gap-1 p-1.5 md:grid-cols-4">
      {tracks.map((role, index) => (
        <button type="button" role="tab" key={role.id} id={'rm-' + role.id}
          aria-controls="rm-panel" aria-selected={current === role} tabIndex={current === role ? 0 : -1}
          onClick={() => select(role)} onKeyDown={event => move(event, index)}>
          <Icon name={role.icon} size={20} />{role.name}
        </button>
      ))}
    </div>
  )
}

function SkillIcon({ skill }) {
  return <span aria-hidden="true" className={'rm-glyph rm-' + skill.color}><Icon name={skill.glyph} size={24} /></span>
}

function Drawer({ title, close, children }) {
  const dialog = useRef(null)
  useLayoutEffect(() => {
    const element = dialog.current
    const previous = document.body.style.overflow
    element.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      element.close()
      document.body.style.overflow = previous
    }
  }, [])

  return (
    <dialog ref={dialog} className="rm-drawer" aria-labelledby="rm-title"
      onCancel={event => { event.preventDefault(); close() }}
      onClick={event => { if (event.target === dialog.current) close() }}>
      <div className="min-h-full p-5 sm:p-8">
        <header className="mb-7 flex items-center justify-between gap-2">
          <span className="rm-label">{title}</span>
          <button type="button" className="rm-close" aria-label="Close panel" onClick={close}><Icon name="close" size={21} /></button>
        </header>
        {children}
      </div>
    </dialog>
  )
}

function SkillDetails({ skill, done, toggle, locked }) {
  return (
    <>
      <div className="flex items-center gap-3">
        <SkillIcon skill={skill} />
        <h2 id="rm-title">{skill.name}</h2>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-5 text-sm">
        <Status skill={skill} done={done} />
        <span className="inline-flex items-center gap-2"><Icon name="clock" size={16} />About {skill.hours} hours</span>
      </div>
      <h3>Why it matters</h3><p>{skill.why}</p>
      <h3>Try it yourself</h3><p>{skill.task}</p>
      {validResource(skill.url) ? <>
      <h3>Free learning resource</h3>
      <a href={skill.url} target="_blank" rel="noopener noreferrer" className="rm-resource">
        <Icon name="book" /><span>{new URL(skill.url).hostname.replace(/^www\./, '')}</span>
        <Icon name="external" size={16} /><span className="sr-only">opens in a new tab</span>
      </a>
      </> : <p>No learning link is available yet. Try the practice task above.</p>}
      <button type="button" className="rm-primary mt-8" disabled={locked} onClick={toggle}>
        <Icon name={done ? 'edit' : 'check'} />{locked ? 'Manage in profile' : done ? 'Mark as incomplete' : 'Mark as completed'}
      </button>
    </>
  )
}

function validResource(url) {
  try {
    return ['https:', 'http:'].includes(new URL(url).protocol)
  } catch {
    return false
  }
}

function readProgress(key) {
  try {
    const saved = JSON.parse(localStorage.getItem(key))
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

function RolePath({ role, progress, save, known = [] }) {
  const [panel, setPanel] = useState(null)
  const [draft, setDraft] = useState([])
  const skills = role.stages.flatMap(stage => stage.skills)
  const done = skills.filter(skill => progress.includes(skill.id))
  const remaining = skills.filter(skill => !done.includes(skill))
  const missing = remaining.filter(skill => !skill.optional)
  const next = missing[0] ?? remaining[0]
  const percent = skills.length ? Math.round(done.length / skills.length * 100) : 0
  const hoursLeft = remaining.reduce((sum, skill) => sum + Math.max(0, Number(skill.hours) || 0), 0)
  const close = () => setPanel(null)

  function edit() {
    setDraft(done.map(skill => skill.id))
    setPanel('edit')
  }

  function commit(ids) {
    if (known.some(id=>!ids.includes(id))) { close(); return }
    save(ids)
    close()
  }

  return (
    <div role="tabpanel" id="rm-panel" aria-labelledby={'rm-' + role.id} className="rm-layout">
      <section aria-label="Learning path" className="rm-board">
        <header className="rm-board-head flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2"><Icon name="map" size={20} />Learning path</h2>
          <span>{role.stages.length} milestones · {skills.length} skills</span>
        </header>
        <nav className="rm-overview" aria-label="Jump to milestone">
          {role.stages.map((stage, i) => {
            const total = stage.skills.length
            const count = stage.skills.filter(skill => done.includes(skill)).length
            const active = next && stage.skills.includes(next)
            return (
              <button key={i} type="button" aria-current={active ? 'step' : undefined}
                onClick={() => document.getElementById('rm-step-' + i)?.focus()}>
                <span>{String(i + 1).padStart(2, '0')} · {active ? 'Up next' : total && count === total ? 'Complete' : 'Milestone'}</span>
                <strong>{stage.title}</strong>
                <span>{count} of {total} skills</span>
                <progress aria-label={stage.title} value={count} max={total || 1} />
              </button>
            )
          })}
        </nav>
        {!skills.length && <p className="p-5">No skills have been added to this path yet.</p>}
        <ol className="rm-tree">
          {role.stages.map(({ title, skills: nodes }, i) => (
            <li key={title} className="rm-stage">
              <h3 tabIndex={-1} id={'rm-step-' + i}><span>{String(i + 1).padStart(2, '0')}</span>{title}</h3>
              <ul className="rm-branches">
                {nodes.map(skill => (
                  <li key={skill.id}>
                    <button type="button" className="rm-node bg-[#161522]" aria-haspopup="dialog"
                      onClick={() => setPanel(skill)}>
                      <SkillIcon skill={skill} />
                      <span className="min-w-0">
                        <strong>{skill.name}</strong><Status skill={skill} done={done.includes(skill)} />
                      </span>
                      <Icon name="right" size={16} />
                    </button>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </section>
      <aside aria-label="Study plan" className="rm-aside">
        <section className="rm-summary">
          <h2>Your progress</h2>
          <div className="rm-stats" role="status">
            <div className="rm-ring" style={{ '--progress': percent + '%' }}><strong>{percent}%</strong></div>
            <div>
              <strong>{done.length} of {skills.length} completed</strong>
              <span>{missing.length} missing · {remaining.length - missing.length} recommended</span>
            </div>
          </div>
          {remaining.length > 0 && <div className="rm-effort"><Icon name="clock" size={16} />Approx. {hoursLeft} hours left including recommended skills</div>}
          <button type="button" className="rm-edit" onClick={edit} aria-haspopup="dialog"><Icon name="edit" size={16} />Edit my skills</button>
          <div className="rm-next">
            {next ? (
              <>
                <div className="rm-label">Up next</div>
                <h3>{next.name}</h3>
                <p className="flex items-center gap-2"><Icon name="clock" size={15} />About {next.hours} hours</p>
                <button type="button" className="rm-primary" onClick={() => setPanel(next)} aria-haspopup="dialog">
                  {done.length ? 'Continue learning' : 'Start learning'}<Icon name="arrow" />
                </button>
              </>
            ) : skills.length > 0 && <p role="status">All skills completed! Put them to work in the portfolio project.</p>}
          </div>
        </section>
        <section className="rm-project">
          <h2 className="flex items-center gap-2"><Icon name="flag" />Portfolio project</h2>
          <p>{role.project}</p>
        </section>
      </aside>
      {panel && (
        <Drawer title={role.name} close={close}>
          {panel === 'edit' ? (
            <>
              <h2 id="rm-title">Edit my skills</h2>
              <p>Tick skills you already know. Unchecked core skills appear as missing. Recommended skills are optional.</p>
              {role.stages.map(stage => (
                <fieldset key={stage.title}>
                  <legend>{stage.title}</legend>
                  {stage.skills.map(skill => (
                    <label key={skill.id}>
                      <input type="checkbox" checked={draft.includes(skill.id)} disabled={known.includes(skill.id)}
                        onChange={event => setDraft(event.target.checked ? [...draft, skill.id] : draft.filter(id => id !== skill.id))} />
                      {skill.name}{skill.optional && <small>Optional</small>}
                    </label>
                  ))}
                </fieldset>
              ))}
              <button type="button" className="rm-primary mt-5" onClick={() => commit(draft)}>Save skills</button>
            </>
          ) : (
            <SkillDetails skill={panel} done={done.includes(panel)}
              locked={known.includes(panel.id)} toggle={() => commit(done.includes(panel) ? progress.filter(id => id !== panel.id) : [...progress, panel.id])} />
          )}
        </Drawer>
      )}
    </div>
  )
}

export default function Roadmap() {
  const study = useStudy()
  const [attempt, setAttempt] = useState(0)
  const [tracks, setTracks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [role, setRole] = useState(null)
  const [temporary, setTemporary] = useState(false)
  const [progress, setProgress] = useState({})

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    apiFetch('/roadmap/tracks')
      .then((data) => {
        if (!active) return
        const list = Array.isArray(data) ? data : []
        setTracks(list)
        if (list.length > 0) {
          let storedId = null
          try {
            storedId = sessionStorage.getItem('tblk.roadmap.role')
          } catch {
            storedId = null
          }
          const initial = list.find((item) => item.id === storedId) ?? list[0]
          setRole(initial)
          setProgress(
            Object.fromEntries(list.map((item) => [item.id, readProgress('tblk.roadmap.v1.' + item.id)]))
          )
        }
      })
      .catch((err) => {
        if (!active) return
        setError(err.message || 'Unable to load career roadmaps.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [attempt])

  const [chosen, choose] = useState(null)
  const [recommendation, recommend] = useState(null)
  const profile = study.data
  const manual = chosen?.owner === profile?.email && chosen?.id
  const suggested = recommendation?.owner === profile?.email && recommendation?.id
  const active = profile
    ? [manual, profile.target, suggested].map(id=>tracks.find(t=>t.id===id)).find(Boolean)
      || bestPath(tracks,profile.skills) || tracks[0]
    : role

  useEffect(() => {
    if (!active) return
    const previousTitle = document.title
    document.title = active.name + ' Roadmap | TalentBridgeLK'
    if (!profile) {
      try {
        sessionStorage.setItem('tblk.roadmap.role', active.id)
      } catch {
        // Browser storage is optional for guest navigation.
      }
    }
    return () => { document.title = previousTitle }
  }, [active, profile])

  const nodes = active?.stages.flatMap(s=>s.skills) || []
  const known = nodes.filter(s=>profile?.skills.some(v=>canonical(v)===canonical(s.name))).map(s=>s.id)
  const ids = profile ? nodes.filter(s=>known.includes(s.id)||profile.completed.includes(encodeURIComponent(active.id)+':'+s.id)).map(s=>s.id) : []
  function save(ids) {
    if (profile) { choose({owner:profile.email,id:active.id}); return study.write('/track',{track:active.id,done:ids.filter(id=>!known.includes(id)||profile.completed.includes(encodeURIComponent(active.id)+':'+id))}) }
    if (!role) return
    setProgress({ ...progress, [role.id]: ids })
    try {
      localStorage.setItem('tblk.roadmap.v1.' + role.id, JSON.stringify(ids))
    } catch {
      setTemporary(true)
    }
  }

  return (
    <main className="tb-roadmap min-h-screen bg-[#0d0c15] text-left text-slate-100">
      <div className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-10">
        <header className="rm-hero">
          <div>
            <h1>Career <span>Roadmap</span></h1>
            <p>{active ? active.goal : 'Explore structured learning paths aligned with real roles in Sri Lanka.'}</p>
          </div>
          <Landscape />
        </header>

        {loading ? (
          <div className="mt-6 rounded-2xl border border-white/10 bg-[#161522] px-6 py-14 text-center text-sm text-slate-300">
            Loading career roadmaps...
          </div>
        ) : error ? (
          <div className="mt-6 rounded-2xl border border-rose-500/30 bg-rose-950/30 px-6 py-14 text-center text-sm text-rose-200">
            <p role="alert">{error}</p>
            <button type="button" className="rm-retry" onClick={() => setAttempt(n => n + 1)}>Try again</button>
          </div>
        ) : tracks.length === 0 || !role ? (
          <div className="mt-6 rounded-2xl border border-dashed border-white/15 bg-[#161522] px-6 py-14 text-center text-sm text-slate-400">
            No career roadmaps available yet.
          </div>
        ) : (
          <>
            <RoleTabs tracks={tracks} current={active} select={t=>{profile ? choose({owner:profile.email,id:t.id}) : setRole(t)}} />
            {study.loading ? <p role="status">Loading your study plan…</p> : study.error ?
              <div className="pl" role="alert">{study.error} <button onClick={study.retry}>Retry</button></div> :
              profile ? <>
                <Planner key={profile.email} study={study} tracks={tracks} role={active} recommend={recommend} select={id=>choose(id ? {owner:profile.email,id} : null)}/>
                <p className="rm-note" role="status">{study.busy?'Saving…':'Your path includes profile skills and completed lessons. Edit profile to change matching.'}</p>
                <RolePath key={profile.email+active.id} role={active} progress={ids} known={known} save={save}/>
              </> : <>
            <p className="rm-note" role="status">{temporary
              ? 'Browser storage unavailable. New changes may be lost on refresh.'
              : 'Mark the skills you know to find your gaps. Progress is saved in this browser only.'}</p>
            <RolePath key={role.id} role={role} progress={progress[role.id] || []} save={save} />
            </>}
          </>
        )}
      </div>
    </main>
  )
}
