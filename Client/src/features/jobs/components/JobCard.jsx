import { Bookmark } from 'lucide-react'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'

export default function JobCard({ job, matchPercent, study }) {
  const saved = !!study?.data?.saved?.some(item=>item._id===job.id)
  return (
    <article className="tb-job-card flex min-w-0 flex-col gap-4 rounded-2xl border border-white/10 bg-[#161522] p-5">
      <div className="flex flex-wrap items-start gap-3">
        <span aria-hidden="true" className="tb-company-mark grid size-12 shrink-0 place-items-center rounded-xl bg-violet-500/15 font-bold text-violet-200">
          {job.company.slice(0, 1)}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="tb-job-title">{job.title}</h3>
          <p className="mt-1 text-sm text-slate-400">{job.company}</p>
        </div>
        {study?.data && <button aria-label={(saved?'Unsave ':'Save ')+job.title} aria-pressed={saved}
          disabled={study.busy} className="rounded-lg p-2 text-violet-300 hover:bg-violet-500/20"
          onClick={async()=>{
            if(await study.write('/saved/'+job.id,{saved:!saved})) toast.success(saved?'Bookmark removed':'Job saved')
          }}><Bookmark size={20} fill={saved?'currentColor':'none'} /></button>}
      </div>
      <div className="flex flex-wrap gap-2">
        <span className="tb-jobs-badge tb-jobs-badge-accent">{job.type}</span>
        <span className="tb-jobs-badge">{job.workMode}</span>
        {Number.isFinite(matchPercent) && (
          <span className="tb-jobs-badge tb-jobs-badge-match">
            {matchPercent}% skill match
          </span>
        )}
      </div>
      <div className="space-y-2 text-sm text-slate-300">
        <p><span className="text-slate-400">Location:</span> {job.location || 'Not specified'}</p>
        <p><span className="text-slate-400">Category:</span> {job.category}</p>
        <p className="font-medium text-violet-200">{job.stipend}</p>
      </div>
      <div>
        <p className="mb-2 text-xs font-medium text-slate-400">Required skills</p>
        <ul className="m-0 flex list-none flex-wrap gap-2 p-0" aria-label="Required skills">
          {(job.skills || []).map((skill) => (
            <li key={skill} className="rounded-md bg-white/5 px-2.5 py-1 text-xs text-slate-300">{skill}</li>
          ))}
        </ul>
      </div>
      <div className="mt-auto border-t border-white/10 pt-4">
        <Link
          to={`/jobs/${job.id}`}
          className="tb-jobs-primary block w-full rounded-xl bg-[#7c3aed] px-4 py-3 text-center text-sm font-semibold text-white"
        >
          View details <span aria-hidden="true">→</span>
        </Link>
      </div>
    </article>
  )
}
