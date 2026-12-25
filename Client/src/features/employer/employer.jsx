export default function EmployerDashboard() {
  return (
    <div className="min-h-screen bg-[#0b0b14] text-white">
      <main className="mx-auto w-full max-w-[1440px] px-6 py-8 lg:px-8">
        {/* Dashboard Header */}
        {/* Dashboard Header */}
        <section className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Employer recruitment dashboard
            </h1>

            <p className="mt-2 text-sm text-gray-400">
              Manage your published vacancies, review candidate CVs, and update
              shortlist decisions.
            </p>
          </div>

          <button
            type="button"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-violet-500"
          >
            <span className="text-lg">+</span>
            Post Opportunity
          </button>
        </section>
      </main>
      {/* Dashboard Statistics */}
      <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-white/10 bg-[#151522] p-5">
          <p className="text-sm font-medium text-gray-400">Active Vacancies</p>
          <h2 className="mt-3 text-3xl font-bold text-white">08</h2>
          <p className="mt-2 text-xs text-emerald-400">Currently published</p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#151522] p-5">
          <p className="text-sm font-medium text-gray-400">
            Total Applications
          </p>
          <h2 className="mt-3 text-3xl font-bold text-white">124</h2>
          <p className="mt-2 text-xs text-gray-400">Applications received</p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#151522] p-5">
          <p className="text-sm font-medium text-gray-400">
            Shortlisted Candidates
          </p>
          <h2 className="mt-3 text-3xl font-bold text-white">32</h2>
          <p className="mt-2 text-xs text-violet-400">
            Selected for consideration
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#151522] p-5">
          <p className="text-sm font-medium text-gray-400">Pending Reviews</p>
          <h2 className="mt-3 text-3xl font-bold text-white">18</h2>
          <p className="mt-2 text-xs text-amber-400">Awaiting your review</p>
        </div>
      </section>
    </div>
  );
}
