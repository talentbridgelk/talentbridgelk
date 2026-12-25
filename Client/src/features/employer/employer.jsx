export default function EmployerDashboard() {
  return (
    <div className="min-h-screen bg-[#0b0b14] text-white px-5">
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
      {/* Recent Applications */}
      <section className="overflow-hidden rounded-xl border border-white/10 bg-[#151522]">
        <div className="flex flex-col justify-between gap-3 border-b border-white/10 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Recent Applications
            </h2>
            <p className="mt-1 text-sm text-gray-400">
              Review the latest candidates who applied for your vacancies.
            </p>
          </div>

          <button
            type="button"
            className="text-sm font-semibold text-violet-400 transition hover:text-violet-300"
          >
            View All Applications →
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="bg-white/[0.03] text-xs uppercase tracking-wider text-gray-400">
              <tr>
                <th className="px-5 py-4 font-medium">Candidate</th>
                <th className="px-5 py-4 font-medium">Position</th>
                <th className="px-5 py-4 font-medium">Applied Date</th>
                <th className="px-5 py-4 font-medium">Status</th>
                <th className="px-5 py-4 text-right font-medium">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/5">
              {[
                {
                  name: "Kasun Perera",
                  email: "kasun@example.com",
                  position: "Frontend Developer",
                  date: "24 Dec 2026",
                  status: "Shortlisted",
                },
                {
                  name: "Nethmi Fernando",
                  email: "nethmi@example.com",
                  position: "UI/UX Designer",
                  date: "23 Dec 2026",
                  status: "Pending",
                },
                {
                  name: "Tharindu Silva",
                  email: "tharindu@example.com",
                  position: "Backend Developer",
                  date: "22 Dec 2026",
                  status: "Reviewed",
                },
                {
                  name: "Amaya Jayawardena",
                  email: "amaya@example.com",
                  position: "Frontend Developer",
                  date: "21 Dec 2026",
                  status: "Pending",
                },
              ].map((application) => (
                <tr
                  key={application.email}
                  className="transition-colors hover:bg-white/[0.02]"
                >
                  <td className="px-5 py-4">
                    <p className="font-medium text-white">{application.name}</p>
                    <p className="mt-1 text-xs text-gray-500">
                      {application.email}
                    </p>
                  </td>

                  <td className="px-5 py-4 text-gray-300">
                    {application.position}
                  </td>

                  <td className="px-5 py-4 text-gray-400">
                    {application.date}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        application.status === "Shortlisted"
                          ? "bg-emerald-500/10 text-emerald-400"
                          : application.status === "Reviewed"
                            ? "bg-blue-500/10 text-blue-400"
                            : "bg-amber-500/10 text-amber-400"
                      }`}
                    >
                      {application.status}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-right">
                    <button
                      type="button"
                      className="font-medium text-violet-400 transition hover:text-violet-300"
                    >
                      View CV
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
