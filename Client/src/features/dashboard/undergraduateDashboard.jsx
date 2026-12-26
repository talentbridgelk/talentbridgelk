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
      </main>
    </div>
  );
}
