import { useState } from "react";
import { dashboardStats, applications, savedJobs } from "./dashboardData";

export default function UndergraduateDashboard() {
  const [activeTab, setActiveTab] = useState("Applications");

  return (
    <div className="min-h-screen bg-[#0b0b14] text-white">
      <main className="mx-auto w-full max-w-[1440px] px-6 py-8 lg:px-8">
        {/* Dashboard Header */}
        <section className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Welcome back, Kasun
            </h1>

            <p className="mt-2 text-sm text-gray-400">
              Track your internship applications, saved roles, and demand-ranked
              missing skills.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button className="rounded-xl border border-white/10 bg-[#171725] px-5 py-3 text-sm font-medium text-white transition hover:bg-white/10">
              ✎ Edit skills & CV
            </button>

            <button className="rounded-xl bg-purple-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-purple-700">
              ⌕ Browse jobs
            </button>
          </div>
        </section>

        {/* Dashboard Statistics */}
        <section className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {dashboardStats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-white/10 bg-[#141421] p-6"
            >
              <div className="mb-4 flex items-center justify-between">
                <p className="text-sm font-medium text-gray-400">
                  {stat.label}
                </p>

                <span className="text-lg text-purple-400">
                  {stat.icon === "send" && "➤"}
                  {stat.icon === "circle-check" && "✓"}
                  {stat.icon === "bookmark" && "▣"}
                  {stat.icon === "zap" && "ϟ"}
                </span>
              </div>

              <h2 className="text-3xl font-bold text-white">{stat.value}</h2>
            </div>
          ))}
        </section>

        {/* Dashboard Tabs */}
        <section className="mb-6">
          <div className="inline-flex flex-wrap items-center gap-1 rounded-2xl border border-white/10 bg-[#141421] p-1">
            {[
              { label: "Applications", count: applications.length },
              { label: "Saved Jobs", count: savedJobs.length },
              { label: "Demand Roadmap", count: null },
            ].map((tab) => (
              <button
                key={tab.label}
                onClick={() => setActiveTab(tab.label)}
                className={`rounded-xl px-5 py-3 text-sm font-medium transition ${
                  activeTab === tab.label
                    ? "bg-purple-600 text-white shadow-lg shadow-purple-900/20"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                {tab.label}
                {tab.count !== null && ` (${tab.count})`}
              </button>
            ))}
          </div>
        </section>

        {/* Applications Section */}
        {activeTab === "Applications" && (
          <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#141421]">
            <div className="border-b border-white/10 p-6">
              <h2 className="text-lg font-semibold text-white">
                My Applications
              </h2>
              <p className="mt-1 text-sm text-gray-400">
                Track the progress of your submitted applications.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-white/[0.03] text-xs uppercase tracking-wider text-gray-400">
                  <tr>
                    <th className="px-6 py-4">Opportunity</th>
                    <th className="px-6 py-4">Skill Match</th>
                    <th className="px-6 py-4">Applied Date</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-white/10">
                  {applications.map((application) => (
                    <tr
                      key={application.id}
                      className="transition hover:bg-white/[0.02]"
                    >
                      <td className="px-6 py-5">
                        <p className="font-medium text-white">
                          {application.opportunity}
                        </p>
                        <p className="mt-1 text-xs text-gray-400">
                          {application.company} · {application.location}
                        </p>
                      </td>

                      <td className="px-6 py-5 text-gray-300">
                        {application.skillMatch}
                      </td>

                      <td className="px-6 py-5 text-gray-400">
                        {application.appliedDate}
                      </td>

                      <td className="px-6 py-5">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            application.status === "Shortlisted"
                              ? "bg-green-500/10 text-green-400"
                              : application.status === "Rejected"
                                ? "bg-red-500/10 text-red-400"
                                : "bg-yellow-500/10 text-yellow-400"
                          }`}
                        >
                          {application.status}
                        </span>
                      </td>

                      <td className="px-6 py-5">
                        <button className="font-medium text-purple-400 transition hover:text-purple-300">
                          {application.action}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Saved Jobs Section */}
        {activeTab === "Saved Jobs" && (
          <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#141421]">
            <div className="border-b border-white/10 p-6">
              <h2 className="text-lg font-semibold text-white">
                Saved Opportunities
              </h2>
              <p className="mt-1 text-sm text-gray-400">
                Opportunities you've saved for later.
              </p>
            </div>

            <div className="divide-y divide-white/10">
              {savedJobs.map((job) => (
                <div
                  key={job.id}
                  className="flex flex-col justify-between gap-4 p-6 transition hover:bg-white/[0.02] sm:flex-row sm:items-center"
                >
                  <div>
                    <h3 className="font-semibold text-white">{job.title}</h3>

                    <p className="mt-1 text-sm text-gray-400">
                      {job.company} · {job.location}
                    </p>
                  </div>

                  <button className="w-fit rounded-lg border border-purple-500/30 px-4 py-2 text-sm font-medium text-purple-400 transition hover:bg-purple-500/10">
                    View Opportunity
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Demand Roadmap Section */}
        {activeTab === "Demand Roadmap" && (
          <section className="rounded-2xl border border-white/10 bg-[#141421] p-6">
            <h2 className="text-lg font-semibold text-white">Demand Roadmap</h2>

            <p className="mt-2 text-sm text-gray-400">
              Improve your skills based on the current demand for your target
              career opportunities.
            </p>

            <div className="mt-6 rounded-xl border border-purple-500/20 bg-purple-500/5 p-5">
              <h3 className="font-medium text-purple-300">
                Your Skill Development
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-400">
                Your personalized demand roadmap will help you identify missing
                skills and focus on the technologies employers are looking for.
              </p>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
