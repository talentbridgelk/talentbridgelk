import { useState } from 'react'
import JobCard from './components/JobCard.jsx'
import JobFilters from './components/JobFilters.jsx'
import { mockJobs } from './data/mockJobs.js'
import { filterJobs, initialFilters } from './data/filterJobs.js'
import './jobs.css'

export default function Jobs() {
  const [filters, setFilters] = useState(initialFilters)
  const locations = [...new Set(mockJobs.map((job) => job.location))].sort()
  const categories = [...new Set(mockJobs.map((job) => job.category))].sort()
  const visibleJobs = filterJobs(mockJobs, filters)

  function updateFilter(key, value) {
    setFilters((previous) => ({ ...previous, [key]: value }))
  }

  return (
    <main className="tb-jobs min-h-screen bg-[#0d0c15] px-4 py-10 text-left text-slate-100 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 space-y-3">
          <p className="text-sm font-semibold uppercase tracking-widest text-violet-300">TalentBridgeLK / Jobs &amp; Interns</p>
          <h1 className="tb-jobs-heading">Find your next career opportunity</h1>
          <p className="max-w-2xl text-base text-slate-400">Discover internships and entry-level jobs, explore required skills and take the next step in your career.</p>
        </header>
        <JobFilters filters={filters} onChange={updateFilter} onReset={() => setFilters(initialFilters)} locations={locations} categories={categories} />
        <div className="my-6 flex flex-wrap items-center justify-between gap-3 text-sm">
          <p role="status" aria-live="polite" className="font-medium text-slate-200">{visibleJobs.length} {visibleJobs.length === 1 ? 'opportunity' : 'opportunities'} found</p>
          <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-slate-400">Demo listings · sample data</span>
        </div>
        {visibleJobs.length ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visibleJobs.map((job) => <JobCard key={job.id} job={job} />)}
          </div>
        ) : (
          <section className="rounded-2xl border border-dashed border-white/15 bg-[#161522] px-5 py-14 text-center">
            <h2 className="tb-job-title">No matching opportunities</h2>
            <p className="my-3 text-sm text-slate-400">Try a different keyword or clear your filters.</p>
            <button type="button" onClick={() => setFilters(initialFilters)} className="rounded-lg bg-[#7c3aed] px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700 focus-visible:ring-2 focus-visible:ring-violet-300">Clear filters</button>
          </section>
        )}
      </div>
    </main>
  )
}
