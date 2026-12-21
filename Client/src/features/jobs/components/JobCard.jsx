import { useState } from 'react'

export default function JobCard({ job }) {
  const [expanded, setExpanded] = useState(false)
  return (
    <article className="tb-job-card flex min-w-0 flex-col gap-4 rounded-2xl border border-white/10 bg-[#161522] p-5">
      <div className="flex flex-wrap items-start gap-3">
        <span aria-hidden="true" className="tb-company-mark grid size-12 shrink-0 place-items-center rounded-xl bg-violet-500/15 font-bold text-violet-200">{job.company.slice(0, 1)}</span>
        <div className="min-w-0 flex-1">
          <h3 className="tb-job-title">{job.title}</h3>
          <p className="mt-1 text-sm text-slate-400">{job.company}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <span className="tb-jobs-badge tb-jobs-badge-accent">{job.type}</span>
        <span className="tb-jobs-badge">{job.workMode}</span>
      </div>
      <div className="space-y-2 text-sm text-slate-300">
        <p><span className="text-slate-400">Location:</span> {job.location || 'Not specified'}</p>
        <p><span className="text-slate-400">Category:</span> {job.category}</p>
        <p className="font-medium text-violet-200">{job.stipend}</p>
      </div>
      <div>
        <p className="mb-2 text-xs font-medium text-slate-400">Required skills</p>
        <ul className="m-0 flex list-none flex-wrap gap-2 p-0" aria-label="Required skills">
          {job.skills.map((skill) => <li key={skill} className="rounded-md bg-white/5 px-2.5 py-1 text-xs text-slate-300">{skill}</li>)}
        </ul>
      </div>
      <div className="mt-auto border-t border-white/10 pt-4">
        <div id={`details-${job.id}`} hidden={!expanded} className="mb-4 rounded-lg bg-[#0d0c15] p-3 text-sm leading-relaxed text-slate-300">
          <p>{job.description}</p>
          <p className="mt-2 text-xs text-slate-400">Sample vacancy. Applications are not enabled in this UI prototype.</p>
        </div>
        <button type="button" aria-expanded={expanded} aria-controls={`details-${job.id}`} onClick={() => setExpanded((value) => !value)} className="tb-jobs-primary w-full rounded-xl bg-[#7c3aed] px-4 py-3 text-sm font-semibold text-white">
          {expanded ? 'Hide details' : 'View details'} <span aria-hidden="true">{expanded ? '−' : '→'}</span>
        </button>
      </div>
    </article>
  )
}
