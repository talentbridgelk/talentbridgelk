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
    </div>
  );
}
