import { useAuth } from '../auth/authState.js'
import { useApplication } from './useApplication.js'
import { guideUrl, resourceFor, overviewParts } from '../roadmap/learningPlan.js'
import { useStudy } from '../roadmap/useStudy.js'
import { useEffect, useState } from 'react'
import {
  ArrowLeft,
  ArrowUpRight,
  ExternalLink,
  MapPin,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { Link, useParams } from 'react-router-dom'
import { apiFetch } from '../../api.js'
import { splitRequirements, key as skillKey, getMissingSkills, getSkillMatchPercent } from './data/skillMatch.js'

function readSavedJobs(key) {
  try {
    const saved = JSON.parse(window.localStorage.getItem(key))
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

function formatDate(value) {
  if (!value) return 'Not specified'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Not specified'

  return new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date)
}

export default function JobDetails() {
  const { id } = useParams()
  const application = useApplication(id)
  const [job, setJob] = useState(null)
  const [resourceMap, setResourceMap] = useState(() => Object.create(null))
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const {isEmployer} = useAuth()
  const study = useStudy()
  const userEmail = study.data?.email
  const userSkills = study.data?.skills || []
  const missingSkills = job ? getMissingSkills(job.skills, userSkills) : []
  const matchPercent = job
    ? getSkillMatchPercent(job.skills, userSkills)
    : 0
  const savedJobsKey = `tblk.savedJobs.v1.${userEmail || 'guest'}`
  const [localSaved, setIsSaved] = useState(
    () => job ? readSavedJobs(savedJobsKey).includes(job.id) : false,
  )

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    setJob(null)

    Promise.all([
      apiFetch(`/jobs/${id}`),
      apiFetch('/roadmap/resources').catch(() => []),
    ])
      .then(([data, resources]) => {
        if (!active) return
        setJob({
          ...data,
          id: data._id || data.id || id,
          paragraphs: overviewParts(data.overview, data.description),
          skills: splitRequirements(data.skills).skills,
          education: [...new Set([...(data.education || []), ...splitRequirements(data.skills).education])],
        })
        const map = Object.create(null)
        if (Array.isArray(resources)) {
          for (const r of resources) {
            if (r?.skill && guideUrl(r.url)) map[skillKey(r.skill)] = r.url
          }
        }
        setResourceMap(map)
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || 'Unable to load this job.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [id])

  useEffect(() => {
    if (job) setIsSaved(readSavedJobs(savedJobsKey).includes(job.id))
  }, [job, savedJobsKey])

  if (loading) {
    return (
      <main className="min-h-screen bg-[#0d0c15] px-4 py-12 text-center text-slate-300">
        Loading job details...
      </main>
    )
  }

  if (error || !job) {
    return (
      <main className="min-h-screen bg-[#0d0c15] px-4 py-12 text-center text-slate-300">
        <p role="alert">{error || 'Job not found.'}</p>
        <Link className="mt-5 inline-flex items-center gap-2 text-violet-300" to="/jobs">
          <ArrowLeft size={16} aria-hidden="true" />
          Back to Jobs &amp; Interns
        </Link>
      </main>
    )
  }

  const isSaved = study.data ? study.data.saved.some(j=>j._id===job.id) : localSaved
  async function toggleSaved() {
    if(study.loading || study.error) return toast.error(study.error || 'Please wait')
    if(study.data) {
      if(await study.write('/saved/'+job.id,{saved:!isSaved})) toast.success(isSaved?'Bookmark removed':'Job saved')
      return
    }
    const savedJobs = readSavedJobs(savedJobsKey)
    const nextSavedJobs = isSaved
      ? savedJobs.filter((savedId) => savedId !== job.id)
      : [...new Set([...savedJobs, job.id])]

    try {
      window.localStorage.setItem(savedJobsKey, JSON.stringify(nextSavedJobs))
      setIsSaved(!isSaved)
      toast.success(isSaved ? 'Job removed from saved jobs.' : 'Job saved.')
    } catch {
      toast.error('This job could not be saved in your browser.')
    }
  }

  return (
    <main className="min-h-screen bg-[#0d0c15] px-4 py-8 text-left text-slate-100 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <Link className="inline-flex items-center gap-2 text-sm font-semibold text-violet-300 hover:text-white" to="/jobs">
          <ArrowLeft size={17} aria-hidden="true" />
          Back to Jobs &amp; Interns
        </Link>

        <header className="mt-5 rounded-3xl border border-violet-400/20 bg-[#181425] p-5 sm:p-8">
          <div className="flex flex-wrap items-start gap-4">
            <span aria-hidden="true" className="grid size-14 shrink-0 place-items-center rounded-2xl bg-violet-500/15 text-xl font-bold text-violet-200">
              {job.company?.slice(0, 1) || 'C'}
            </span>
            <div className="min-w-0 flex-1">
              <div className="mb-3 flex flex-wrap gap-2">
                {[job.type, job.workMode, job.category].filter(Boolean).map((tag) => (
                  <span key={tag} className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">
                    {tag}
                  </span>
                ))}
                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">
                  Posted {formatDate(job.postedAt || job.createdAt)}
                </span>
              </div>
              <h1 className="m-0 text-3xl font-bold tracking-tight text-white sm:text-4xl">{job.title}</h1>
              <p className="mt-2 text-slate-300">{job.company}</p>
              <div className="mt-4 flex flex-wrap gap-5 text-sm text-slate-300">
                <span className="inline-flex items-center gap-2">
                  <MapPin size={16} aria-hidden="true" />
                  {job.location || 'Location not specified'}
                </span>
                <span className="font-semibold text-violet-200">
                  {job.stipend || 'Compensation not specified'}
                </span>
              </div>
            </div>
          </div>
          {!isEmployer && <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              disabled={study.busy || (!job.isOpen && !isSaved)}
              aria-pressed={isSaved}
              onClick={toggleSaved}
              className="rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm font-semibold text-white hover:border-violet-400"
            >
              {isSaved ? 'Saved' : 'Save job'}
            </button>
            {!job.isOpen && !application.record ? <span className="p-3 text-amber-300">Closed</span> : <Link
              to={`/jobs/${job.id}/apply`}
              className="inline-flex items-center gap-2 rounded-xl bg-[#7c3aed] px-4 py-3 text-sm font-semibold text-white hover:bg-[#6d28d9]"
            >
              {application.loading ? 'Checking application…' : application.error ? 'Check application' :
                application.record ? 'Already applied · ' + application.record.status : 'Apply with CV'}
              <ArrowUpRight size={17} aria-hidden="true" />
            </Link>}
          </div>}
        </header>

        <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(300px,.9fr)]">
          <div className="grid gap-5">
            <section className="rounded-2xl border border-white/10 bg-[#161522] p-5 sm:p-6">
              <h2 className="m-0 text-lg font-bold text-white">Role overview</h2>
              {job.paragraphs.map(text => <p key={text} className="mt-3 whitespace-pre-line text-sm leading-6 text-slate-300">{text}</p>)}
              <dl className="mt-5 grid gap-3 sm:grid-cols-3">
                {[
                  ['Duration', job.duration || 'Not specified'],
                  ['Application deadline', formatDate(job.deadline || job.applicationDeadline)],
                  ['Openings', `${job.openings || 1} position${job.openings === 1 ? '' : 's'}`],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-xl bg-white/5 p-3">
                    <dt className="text-xs text-slate-400">{label}</dt>
                    <dd className="mb-0 mt-1 text-sm text-slate-200">{value}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <section className="rounded-2xl border border-white/10 bg-[#161522] p-5 sm:p-6">
              <h2 className="m-0 text-lg font-bold text-white">Key responsibilities</h2>
              {job.responsibilities?.length ? (
                <ul className="mt-4 grid gap-3 pl-5 text-sm leading-6 text-slate-300 marker:text-violet-400">
                  {job.responsibilities.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-slate-400">Responsibilities have not been specified.</p>
              )}
            </section>
          </div>

          {isEmployer ? <aside className="rounded-xl bg-[#161522] p-5"><h2>Required skills</h2>
            <p className="my-4 text-violet-300">{job.skills.join(' · ')}</p>
            <Link to="/employer">Employer Portal →</Link></aside> : <aside className="grid gap-5">
            <section className="rounded-2xl border border-white/10 bg-[#161522] p-5 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <h2 className="m-0 text-lg font-bold text-white">Your Skill Match</h2>
                <span className="rounded-full border border-violet-400/40 bg-violet-500/15 px-3 py-1 text-sm font-bold text-violet-200">
                  {userSkills.length && matchPercent!==null ? matchPercent+"%" : "N/A"}
                </span>
              </div>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-label="Skill match" aria-valuemin="0" aria-valuemax="100" aria-valuenow={matchPercent}>
                <span className="block h-full rounded-full bg-violet-500" style={{ width: (matchPercent ?? 0)+"%" }} />
              </div>
              <p className="mt-3 text-sm text-slate-400">
                {!job.skills.length ? 'No technical skills listed.' : userSkills.length
                  ? `You have ${job.skills.length - missingSkills.length} of ${job.skills.length} required skills.`
                  : 'Add skills to your student profile to see your personal match.'}
              </p>
              <Link className="block mt-4 text-violet-300" to={study.data ? '/roadmap?job='+id : '/login'}>{study.data?'Personalized roadmap →':'Student sign in →'}</Link>
              {job.education.length > 0 && <section className="mt-5">
                <h3 className="text-sm font-semibold">Education requirements</h3>
                <ul className="text-sm text-slate-300">{job.education.map(item => <li key={item}>{item}</li>)}</ul>
                <p className="text-xs text-slate-400">Excluded from the technical skill match.</p>
              </section>}
              <h3 className="mb-2 mt-5 text-sm font-semibold text-slate-200">Missing skills &amp; learning resources</h3>
              {missingSkills.length ? (
                <ul className="m-0 grid list-none gap-2 p-0">
                  {missingSkills.map((skill) => (
                    <li key={skill}>
                      <a
                        className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#0d0c15] p-3 text-sm text-violet-200 hover:border-violet-400"
                        href={resourceFor(skill,resourceMap[skillKey(skill)]).url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <span>{skill}</span>
                        <ExternalLink size={15} aria-hidden="true" />
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-emerald-300">{job.skills.length?'You match all required skills.':'No technical requirements to compare.'}</p>
              )}
              <div className="mt-5 border-t border-white/10 pt-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Required skills</p>
                <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
                  {job.skills.map((skill) => (
                    <li key={skill} className="rounded-md bg-white/5 px-2.5 py-1 text-xs text-slate-300">{skill}</li>
                  ))}
                </ul>
              </div>
            </section>
            <section className="rounded-2xl border border-white/10 bg-[#161522] p-5 sm:p-6">
              <h2 className="m-0 text-base font-bold text-white">CV attachment</h2>
              <p className="mb-0 mt-2 text-sm text-slate-400">
                {application.record ? 'Open your application to manage your CV.' : 'Attach a PDF up to 2 MB when applying.'}
              </p>
            </section>
          </aside>}
        </div>
      </div>
    </main>
  )
}
