import { getCv } from './cvDocument.js'
import { useEffect, useRef, useState } from 'react'
import { apiFetch } from '../../api.js'
import toast from 'react-hot-toast'

const control = 'rounded-lg border border-white/15 bg-[#201d31] px-3 py-2 text-sm text-white'
const action = 'rounded-lg border border-violet-400/30 px-3 py-2 text-sm text-violet-200 hover:bg-violet-500/20 disabled:opacity-50'
const date = value => value ? new Date(value).toLocaleDateString() : 'Unknown'

function Review({ preview, retry, person, headers, close, update, download }) {
  const dialog = useRef(null)
  const [pdf, setPdf] = useState('')
  const [failure, setFailure] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [reason, setReason] = useState('')
  const [changing, setChanging] = useState(person.status === 'Pending')
  useEffect(() => { dialog.current.showModal() }, [])
  useEffect(() => {
    if (!preview) return
    let active = true
    let url
    setPdf('')
    setFailure('')
    preview.then(({blob, message}) => {
      if (!active) return
      if (message) return setFailure(message)
      url = URL.createObjectURL(blob)
      setPdf(url)
    }).catch(() => { if (active) setFailure('Cannot display this PDF here. Try downloading it.') })
    return () => {
      active = false
      if (url) URL.revokeObjectURL(url)
    }
  }, [preview])

  async function decide(status) {
    if (status === 'rejected' && reason.trim().length < 5) return setError('Enter a reason of at least 5 characters.')
    if (!window.confirm((status === 'rejected' ? 'Reject ' : 'Shortlist ') + person.name + ' for ' + person.jobTitle + '? The student will see this decision.')) return
    setBusy(true)
    try {
      const result = await apiFetch('/employer/applications/' + person.id + '/status', {
        method:'PATCH', headers, body: JSON.stringify({ status, reason, previous:person.status.toLowerCase(), version:person.updatedAt }),
      })
      update(person.id, result)
      toast.success('Decision saved')
      close()
    } catch (error) { setError(error.message) }
    finally { setBusy(false) }
  }
  return <dialog ref={dialog} onCancel={close} aria-label="Application review"
    className="m-auto max-h-[90vh] w-[94vw] max-w-4xl overflow-y-auto rounded-2xl border border-white/15 bg-[#161522] p-5 text-sm text-white backdrop:bg-black/75">
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0 break-words"><h2 className="text-xl font-bold">{person.name}</h2>
        <p className="my-2 text-violet-300">{person.jobTitle} · {person.status} · {date(person.createdAt)}</p>
        <p>{person.studentEmail} · {person.university}</p>
      </div>
      <button className={action} onClick={close}>Close</button>
    </div>
    <div className="my-4 grid gap-3 sm:grid-cols-2">
      <div className="rounded-xl bg-emerald-500/10 p-3"><strong>Matched · {person.match}</strong><p>{person.matchedSkills?.join(' · ') || 'None'}</p></div>
      <div className="rounded-xl bg-amber-500/10 p-3"><strong>Missing skills</strong><p>{person.missingSkills?.join(' · ') || 'None'}</p></div>
    </div>
    {person.rejectionReason && <p className="mb-3 break-words text-rose-300">{person.rejectionReason}</p>}
    {error && <p role="alert" className="mb-2 text-rose-300">{error}</p>}
    {!changing ? <button className={action} onClick={() => setChanging(true)}>{person.status === 'Rejected' ? 'Reconsider' : 'Change decision'}</button> :
      <fieldset disabled={busy} className="flex flex-wrap gap-3">
        {person.status !== 'Rejected' && <label className="w-full">Reason shared with student if rejected
          <textarea maxLength={500} value={reason} onChange={e=>setReason(e.target.value)} className={control+' mt-1 block w-full'} placeholder="Explain the decision in 5–500 characters" />
        </label>}
        {person.status !== 'Shortlisted' && <button className={action} onClick={()=>decide('shortlisted')}>Shortlist</button>}
        {person.status !== 'Rejected' && <button className="rounded-lg bg-rose-900 px-4 py-2" onClick={()=>decide('rejected')}>Reject</button>}
      </fieldset>}
    <div className="mt-5 border-t border-white/10 pt-4">
      {!person.hasCv ? 'No attached PDF' : failure ? <div className="space-y-3">
        <p role="alert" className="text-amber-200">{failure}</p>
        <button className={action} onClick={retry}>Retry preview</button>
        <button className="ml-3 text-violet-300" onClick={()=>download(person.id)}>Download CV</button>
      </div> : !pdf ? 'Loading CV…' :
        <><a href={pdf} target="_blank" rel="noopener noreferrer" className="mr-4 text-violet-300 underline">Open PDF</a><a href={pdf} download={'CV-'+person.id+'.pdf'} className="text-violet-300 underline">Download CV</a>
          <iframe className="mt-3 h-[58vh] w-full rounded-xl" title="CV preview" src={pdf} /></>}
    </div>
  </dialog>
}

export default function Applicants({ people, jobs, job, choose, headers, update, download, exportRows }) {
  const [query, search] = useState('')
  const [status, filter] = useState('')
  const [sort, order] = useState('Newest')
  const [selected, select] = useState(null)
  const person = people.find(p=>p.id===selected?.id)
  function openReview(candidate) {
    // Start once per user click. StrictMode may replay preview effects.
    const preview = candidate.hasCv
      ? getCv(candidate.id, headers.Authorization).then(
          blob => ({ blob }),
          error => ({ message: error.message || 'CV unavailable.' }),
        )
      : null
    select({ id: candidate.id, preview })
  }
  const rows = people.filter(p=>(!job || p.job===job) && (!status || status===p.status) &&
    [p.name,p.studentEmail,p.university,p.jobTitle].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a,b)=> sort==='Best match' ? (b.skillMatch??-1)-(a.skillMatch??-1) :
      sort==='Name' ? a.name.localeCompare(b.name) : new Date(b.createdAt)-new Date(a.createdAt))
  return <section className="rounded-xl border border-white/10 bg-[#151522] p-4 sm:p-6">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="text-lg font-semibold">Applicants · {rows.length}</h2>
      <button disabled={!rows.length} className={action} onClick={()=>exportRows(rows)}>Export filtered CSV</button>
    </div>
    <div className="my-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <input aria-label="Search candidates" className={control} placeholder="Search candidates, universities…" value={query} onChange={e=>search(e.target.value)} />
      <select aria-label="Vacancy" className={control} value={job} onChange={e=>choose(e.target.value)}>
        <option value="">All vacancies</option>{jobs.map(j=><option key={j.id} value={j.id}>{j.title} · {j.location}</option>)}
      </select>
      <select aria-label="Status" className={control} value={status} onChange={e=>filter(e.target.value)}>
        <option value="">All decisions</option><option>Pending</option><option>Shortlisted</option><option>Rejected</option>
      </select>
      <select aria-label="Sort applicants" className={control} value={sort} onChange={e=>order(e.target.value)}>
        <option>Newest</option><option>Best match</option><option>Name</option>
      </select>
    </div>
    {!rows.length && <p className="py-6 text-center text-slate-400">No applicants in this view.</p>}
    {rows.map(p=><article key={p.id} className="grid items-center gap-4 border-t border-white/10 py-4 text-sm sm:grid-cols-2 lg:grid-cols-[2fr_2fr_1fr_auto]">
      <div className="break-words"><strong>{p.name}</strong><p className="text-slate-400">{p.university}</p></div>
      <div>{p.jobTitle}<p className="text-slate-400">Applied {date(p.createdAt)} · {p.match} match</p></div>
      <span className={p.status==='Pending'?'text-amber-300':p.status==='Rejected'?'text-rose-300':'text-emerald-300'}>{p.status}</span>
      <div className="flex flex-wrap items-center gap-3">
        {p.hasCv && <button className="text-violet-300" onClick={()=>download(p.id)}>Download CV</button>}
        <button className={action} onClick={()=>openReview(p)}>Review applicant</button>
      </div>
    </article>)}
    {person && <Review key={person.id} preview={selected.preview} retry={()=>openReview(person)} download={download} person={person} headers={headers} update={update} close={()=>select(null)} />}
  </section>
}
