import { useEffect, useMemo, useState } from 'react'
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  BriefcaseBusiness,
  CalendarDays,
  Clock3,
  ExternalLink,
  FileText,
  MapPin,
  Users,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { Link, Navigate, useParams } from 'react-router-dom'
import { useAuth } from '../auth/authState.js'
import { readUserSkills } from '../auth/userSkills.js'
import { mockJobs } from './data/mockJobs.js'
import { getMissingSkills, getSkillMatchPercent } from './data/skillMatch.js'
import './jobDetails.css'

const SKILL_RESOURCES = {
  docker: {
    title: 'Docker Fundamentals',
    url: 'https://docs.docker.com/get-started/',
  },
  git: {
    title: 'Git Basics',
    url: 'https://git-scm.com/book/en/v2',
  },
  linux: {
    title: 'Linux Fundamentals',
    url: 'https://ubuntu.com/tutorials/command-line-for-beginners',
  },
  networking: {
    title: 'Networking Basics',
    url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview',
  },
  python: {
    title: 'Python Scripting',
    url: 'https://docs.python.org/3/tutorial/',
  },
}

function readSavedJobs(storageKey) {
  try {
    const saved = JSON.parse(window.localStorage.getItem(storageKey))
    return Array.isArray(saved)
      ? saved.filter((id) => typeof id === 'string')
      : []
  } catch {
    return []
  }
}

function formatPostedDate(date) {
  if (!date) return 'Date not specified'
  return new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(`${date}T00:00:00`))
}

export default function JobDetails() {
  const { id } = useParams()
  const { currentUser } = useAuth()
  const job = mockJobs.find((listing) => listing.id === id)
  const storageKey = `tblk.savedJobs.v1.${currentUser?.email?.toLowerCase() ?? 'guest'}`
  const userSkills = useMemo(
    () => readUserSkills(currentUser?.email),
    [currentUser?.email],
  )
  const missingSkills = job ? getMissingSkills(job.skills, userSkills) : []
  const matchPercent = job
    ? getSkillMatchPercent(job.skills, userSkills)
    : 0
  const [isSaved, setIsSaved] = useState(
    () => job ? readSavedJobs(storageKey).includes(job.id) : false,
  )

  useEffect(() => {
    setIsSaved(job ? readSavedJobs(storageKey).includes(job.id) : false)
  }, [job, storageKey])

  if (!job) return <Navigate to="/jobs" replace />

  function toggleSaved() {
    const savedJobs = readSavedJobs(storageKey)
    const nextSavedJobs = isSaved
      ? savedJobs.filter((savedId) => savedId !== job.id)
      : [...new Set([...savedJobs, job.id])]

    try {
      window.localStorage.setItem(storageKey, JSON.stringify(nextSavedJobs))
      setIsSaved(!isSaved)
      toast.success(isSaved ? 'Job removed from saved jobs.' : 'Job saved.')
    } catch {
      toast.error('This job could not be saved in your browser.')
    }
  }

  return (
    <main className="tb-job-details min-h-screen bg-[#0d0c15] px-4 py-8 text-left text-slate-100 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <Link className="jd-back-link" to="/jobs">
          <ArrowLeft size={17} aria-hidden="true" />
          Back to Jobs &amp; Interns
        </Link>

        <header className="jd-header mt-5 rounded-3xl border border-violet-400/20 p-5 sm:p-8">
          <div className="flex flex-wrap items-start gap-4">
            <span
              aria-hidden="true"
              className="grid size-14 shrink-0 place-items-center rounded-2xl bg-violet-500/15 text-xl font-bold text-violet-200"
            >
              {job.company.slice(0, 1)}
            </span>
            <div className="min-w-0 flex-1">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className="jd-pill jd-pill-accent">{job.type}</span>
                <span className="jd-pill">{job.workMode}</span>
                <span className="jd-pill">{job.category}</span>
                <span className="jd-pill">
                  Posted {formatPostedDate(job.postedAt)}
                </span>
              </div>
              <h1>{job.title}</h1>
              <p className="jd-company">{job.company}</p>
              <div className="jd-header-meta">
                <span><MapPin size={16} aria-hidden="true" />{job.location || 'Location not specified'}</span>
                <span>{job.stipend}</span>
              </div>
            </div>
          </div>

          <div className="jd-header-actions">
            <button
              type="button"
              aria-pressed={isSaved}
              onClick={toggleSaved}
              className="jd-button jd-button-secondary"
            >
              <Bookmark size={17} aria-hidden="true" />
              {isSaved ? 'Saved' : 'Save job'}
            </button>
            <button
              type="button"
              onClick={() => toast.success('Your CV is ready. Applications are not submitted in this demo.')}
              className="jd-button jd-button-primary"
            >
              Apply with CV
              <ArrowUpRight size={17} aria-hidden="true" />
            </button>
          </div>
        </header>

        <div className="jd-content-grid">
          <div className="jd-main-column">
            <section className="jd-panel">
              <h2>Role overview</h2>
              <p className="jd-overview">{job.description}</p>
              <div className="jd-facts">
                <div>
                  <Clock3 size={18} aria-hidden="true" />
                  <span><small>Duration</small>{job.duration ?? (job.type === 'Internship' ? '6 months' : 'Full-time')}</span>
                </div>
                <div>
                  <CalendarDays size={18} aria-hidden="true" />
                  <span><small>Application deadline</small>{job.applicationDeadline ?? 'January 15, 2027'}</span>
                </div>
                <div>
                  <Users size={18} aria-hidden="true" />
                  <span><small>Openings</small>{job.openings ?? 2} positions</span>
                </div>
              </div>
            </section>

            <section className="jd-panel">
              <h2>Key responsibilities</h2>
              <ul className="jd-responsibilities">
                {(job.responsibilities ?? [
                  `Contribute to projects related to ${job.category}.`,
                  'Collaborate with the team and share progress regularly.',
                  'Document your work and apply feedback from reviewers.',
                ]).map((responsibility) => (
                  <li key={responsibility}>{responsibility}</li>
                ))}
              </ul>
            </section>
          </div>

          <aside className="jd-side-column">
            <section className="jd-panel jd-match-panel" aria-labelledby="jd-match-title">
              <div className="jd-match-heading">
                <div>
                  <p className="jd-eyebrow">Your profile</p>
                  <h2 id="jd-match-title">Your Skill Match</h2>
                </div>
                <span className="jd-match-percent">{matchPercent}%</span>
              </div>
              <div
                className="jd-progress-track"
                role="progressbar"
                aria-label="Skill match"
                aria-valuemin="0"
                aria-valuemax="100"
                aria-valuenow={matchPercent}
              >
                <span style={{ width: `${matchPercent}%` }} />
              </div>
              <p className="jd-match-caption">
                {userSkills.length
                  ? `You have ${job.skills.length - missingSkills.length} of ${job.skills.length} required skills.`
                  : 'Add your skills during student registration to see your personal match.'}
              </p>

              <h3>Missing skills &amp; learning resources</h3>
              {missingSkills.length ? (
                <div className="jd-resource-list">
                  {missingSkills.map((skill) => {
                    const resource = SKILL_RESOURCES[skill.toLowerCase()] ?? {
                      title: `${skill} Fundamentals`,
                      url: `https://developer.mozilla.org/en-US/search?q=${encodeURIComponent(skill)}`,
                    }
                    return (
                      <a
                        className="jd-resource-card"
                        href={resource.url}
                        key={skill}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <span className="jd-resource-icon" aria-hidden="true">
                          <BriefcaseBusiness size={17} />
                        </span>
                        <span className="jd-resource-copy">
                          <strong>{resource.title}</strong>
                          <small>Explore learning resources</small>
                        </span>
                        <ExternalLink size={16} aria-hidden="true" />
                        <span className="sr-only">opens in a new tab</span>
                      </a>
                    )
                  })}
                </div>
              ) : (
                <p className="jd-all-skills">You match every required skill for this role.</p>
              )}
            </section>

            <section className="jd-panel jd-cv-panel">
              <div className="jd-cv-heading">
                <span className="jd-resource-icon" aria-hidden="true">
                  <FileText size={20} />
                </span>
                <div>
                  <p className="jd-eyebrow">Ready to submit</p>
                  <h2>CV attached</h2>
                </div>
              </div>
              <div className="jd-cv-file">
                <span>Student_CV.pdf</span>
                <small>1.8 MB · Sample CV</small>
              </div>
              <p className="jd-cv-note">This is a demo attachment. No application is sent.</p>
            </section>
          </aside>
        </div>
      </div>
    </main>
  )
}
