import { useState } from 'react'

export default function JobCard({ job }) {
  const [expanded, setExpanded] = useState(false)
  return (
    <article className="flex min-w-0 flex-col gap-4 rounded-2xl border border-white/10 bg-[#161522] p-5 transition-colors hover:border-violet-500/50">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span aria-hidden="true" className="grid size-11 place-items-center rounded-xl bg-violet-500/15 font-bold text-violet-300">{job.company.slice(0, 1)}</span>
        <span className="rounded-full border border-violet-400/25 bg-violet-500/10 px-3 py-1 text-xs font-medium text-violet-200">{job.type}</span>
      </div>
      <div>
        <h2 className="tb-job-title">{job.title}</h2>
        <p className="mt-1 text-sm text-slate-400">{job.company}</p>
      </div>
      <div className="space-y-1 text-sm text-slate-300">
        <p>{job.location} · {job.category}</p>
        <p className="font-medium text-violet-200">{job.stipend}</p>
      </div>
      <div className="flex flex-wrap gap-2" aria-label="Required skills">
        {job.skills.map((skill) => <span key={skill} className="rounded-md bg-white/5 px-2.5 py-1 text-xs text-slate-300">{skill}</span>)}
      </div>
      <div className="mt-auto">
        {expanded && (
          <div id={`details-${job.id}`} className="mb-4 rounded-lg bg-[#0d0c15] p-3 text-sm leading-relaxed text-slate-300">
            <p>{job.description}</p>
            <p className="mt-2 text-xs text-slate-400">Sample vacancy. Applications are not enabled in this UI prototype.</p>
          </div>
        )}
        <button type="button" aria-expanded={expanded} aria-controls={expanded ? `details-${job.id}` : undefined} onClick={() => setExpanded((value) => !value)} className="w-full rounded-xl bg-[#7c3aed] px-4 py-3 text-sm font-semibold text-white hover:bg-violet-700 focus-visible:ring-2 focus-visible:ring-violet-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#161522]">
          {expanded ? 'Hide details' : 'View Details'}
        </button>
      </div>
    </article>
  )
}
