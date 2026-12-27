import { useStudy } from '../roadmap/useStudy.js'

import { useEffect, useState } from 'react'
import JobCard from './components/JobCard.jsx'
import JobFilters from './components/JobFilters.jsx'
import searchIcon from './assets/search.svg'
import { apiFetch } from '../../api.js'
import { getSkillMatchPercent, rank } from './data/skillMatch.js'

import {
  filterJobs,
  getOptions,
  initialFilters,
  sortJobs,
  sortOptions,
} from './data/filterJobs.js'
import './jobs.css'

const filterLabels = {
  keyword: 'Keyword',
  type: 'Type',
  location: 'Location',
  category: 'Category',
  workMode: 'Work mode',
}

export default function Jobs() {
  const study = useStudy()
  const profile = study.data
  // Initialize filters using the URL search parameter
  const [filters, setFilters] = useState(() => {
    const searchParams = new URLSearchParams(window.location.search)

    return {
      ...initialFilters,
      keyword: searchParams.get('search')?.trim() ?? '',
    }
  })

  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [preference, setSort] = useState(null)
  const sort = profile?.skills?.length ? preference ?? 'match'
    : preference === 'match' ? 'default' : preference ?? 'default'

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    apiFetch('/jobs')
      .then((data) => {
        if (!active) return
        const normalized = Array.isArray(data)
          ? data.map((job) => ({
              ...job,
              id: job._id || job.id,
              description: job.description || job.overview || '',
            }))
          : []
        setJobs(normalized)
      })
      .catch((err) => {
        if (!active) return
        setError(err.message || 'Unable to load opportunities right now.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const locations = getOptions(jobs, 'location')
  const categories = getOptions(jobs, 'category')
  const workModes = getOptions(jobs, 'workMode')

  const visibleJobs = sort === 'match' && profile ? rank(filterJobs(jobs, filters),profile.skills) : sortJobs(
    filterJobs(jobs, filters),
    sort
  )

  const activeFilters = Object.entries(filters).filter(
    ([, value]) => value.trim()
  )

  const internshipCount = jobs.filter(
    (job) => job.type === 'Internship'
  ).length

  function updateFilter(key, value) {
    setFilters((previous) => ({
      ...previous,
      [key]: value,
    }))
  }

  function resetFilters() {
    setFilters({ ...initialFilters })
    setSort('default')
  }

  return (
    <main className="tb-jobs min-h-screen bg-[#0d0c15] px-4 py-8 text-left text-slate-100 sm:px-6 lg:px-10">
      <div className="tb-jobs-container mx-auto max-w-7xl">

        {/* Hero section */}
        <header className="tb-jobs-hero mb-6 rounded-3xl border border-violet-400/20 p-6 sm:p-9">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-violet-300">
            TalentBridgeLK / Jobs &amp; Interns
          </p>

          <h1 className="tb-jobs-heading">
            Find your next career opportunity.
          </h1>

          <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-300">
            Discover internships and entry-level jobs. Explore the
            skills you need and find opportunities that fit your goals.
          </p>

          {/* Keyword search */}
          <label className="mt-6 block max-w-3xl text-sm font-medium text-slate-200">
            <span className="mb-2 block">
              Search opportunities
            </span>

            <span className="relative block">
              <img
                src={searchIcon}
                alt=""
                className="tb-search-icon pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2"
              />

              <input
                type="search"
                value={filters.keyword}
                onChange={(e) =>
                  updateFilter('keyword', e.target.value)
                }
                placeholder="Job title, company or skill"
                className="tb-jobs-field w-full rounded-xl border border-white/10 bg-[#0d0c15] py-4 pl-12 pr-4 text-sm text-slate-100"
              />
            </span>
          </label>

          {/* Opportunity statistics */}
          <div className="mt-5 flex flex-wrap gap-2 text-xs text-slate-300">
            <span className="tb-jobs-badge">
              {jobs.length} live opportunities
            </span>

            <span className="tb-jobs-badge">
              {internshipCount} internships
            </span>

            <span className="tb-jobs-badge">
              {workModes.length} work modes
            </span>
          </div>
        </header>

        {/* Main jobs layout */}
        <div className="tb-jobs-layout">

          {/* Filter sidebar */}
          <JobFilters
            filters={filters}
            onChange={updateFilter}
            onReset={resetFilters}
            locations={locations}
            categories={categories}
            workModes={workModes}
          />

          {/* Search results */}
          <section
            aria-label="Search results"
            className="min-w-0"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="tb-jobs-section-title">
                  Explore opportunities
                </h2>

                <p
                  role="status"
                  aria-live="polite"
                  className="mt-1 text-sm text-slate-400"
                >
                  {loading
                    ? 'Loading opportunities...'
                    : `${visibleJobs.length} ${
                        visibleJobs.length === 1 ? 'opportunity' : 'opportunities'
                      } found`}
                </p>
              </div>

              {/* Sorting control */}
              <label className="flex flex-wrap items-center gap-2 text-sm text-slate-300">
                Sort by

                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="tb-jobs-field rounded-lg border border-white/10 bg-[#161522] px-3 py-2 text-sm text-slate-100"
                >
                  {!!profile?.skills.length && <option value="match">Best skill match</option>}
                  {sortOptions.map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* Active filter chips */}
            {activeFilters.length > 0 && (
              <div
                aria-label="Active filters"
                className="mb-4 flex flex-wrap gap-2"
              >
                {activeFilters.map(([key, value]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => updateFilter(key, '')}
                    aria-label={`Remove ${filterLabels[key]} filter: ${value}`}
                    className="tb-jobs-chip tb-jobs-badge tb-jobs-badge-accent"
                  >
                    {filterLabels[key]}: {value}{' '}
                    <span aria-hidden="true">×</span>
                  </button>
                ))}
              </div>
            )}

            {/* Job cards, loading, error, or empty state */}
            {loading ? (
              <div className="rounded-2xl border border-white/10 bg-[#161522] px-5 py-14 text-center text-sm text-slate-300">
                Loading opportunities from server...
              </div>
            ) : error ? (
              <div className="rounded-2xl border border-rose-500/30 bg-rose-950/30 px-5 py-14 text-center">
                <h3 className="tb-job-title text-rose-200">
                  Could not load opportunities
                </h3>
                <p className="my-3 text-sm text-rose-100/80">{error}</p>
              </div>
            ) : visibleJobs.length > 0 ? (
              <div className="tb-jobs-grid">
                {visibleJobs.map((job) => (
                  <JobCard
                    key={job.id}
                    job={job}
                    study={study}
                    matchPercent={profile?.skills.length ? getSkillMatchPercent(job.skills, profile.skills) : null}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-white/15 bg-[#161522] px-5 py-14 text-center">
                <h3 className="tb-job-title">
                  No matching opportunities
                </h3>

                <p className="my-3 text-sm text-slate-400">
                  Try a different keyword or clear your filters.
                </p>

                <button
                  type="button"
                  onClick={resetFilters}
                  className="tb-jobs-primary rounded-lg bg-[#7c3aed] px-4 py-2 text-sm font-semibold text-white"
                >
                  Clear filters
                </button>
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  )
}
