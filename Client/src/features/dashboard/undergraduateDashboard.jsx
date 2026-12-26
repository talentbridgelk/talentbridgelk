import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../../api.js";
import { useAuth } from "../auth/authState.js";

function getStatusBadgeClass(status) {
  const s = String(status || "").toLowerCase();
  if (s === "shortlisted") {
    return "border-emerald-500/30 bg-emerald-500/10 text-emerald-300";
  }
  if (s === "rejected") {
    return "border-rose-500/30 bg-rose-500/10 text-rose-300";
  }
  return "border-amber-500/30 bg-amber-500/10 text-amber-300";
}

export default function UndergraduateDashboard() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState("Applications");

  const [applications, setApplications] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);
  const [missingSkills, setMissingSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const userId = currentUser?.id;
    if (!userId) {
      setLoading(false);
      return undefined;
    }

    const headers = {
      "x-user-id": userId,
      "x-user-email": currentUser?.email || "",
      "x-user-role": "student",
    };

    let active = true;
    setLoading(true);
    setError("");

    Promise.all([
      apiFetch("/applications/me", { headers }),
      apiFetch("/profile/saved", { headers }),
      apiFetch("/roadmap/summary/all", { headers }),
    ])
      .then(([appsData, savedData, roadmapData]) => {
        if (!active) return;
        setApplications(Array.isArray(appsData) ? appsData : []);
        setSavedJobs(Array.isArray(savedData) ? savedData : []);
        setMissingSkills(
          Array.isArray(roadmapData?.missingSkills)
            ? roadmapData.missingSkills
            : [],
        );
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Unable to load dashboard data.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [currentUser]);

  const shortlistedCount = applications.filter(
    (app) => String(app.status || "").toLowerCase() === "shortlisted",
  ).length;

  const dashboardStats = [
    {
      label: "Total Applications",
      value: applications.length,
      icon: "send",
      color: "purple",
    },
    {
      label: "Shortlisted",
      value: shortlistedCount,
      icon: "circle-check",
      color: "green",
    },
    {
      label: "Saved Jobs",
      value: savedJobs.length,
      icon: "bookmark",
      color: "gray",
    },
    {
      label: "Missing Skills",
      value: missingSkills.length,
      icon: "zap",
      color: "purple",
    },
  ];

  const displayName =
    currentUser?.name?.split(" ")[0] ||
    currentUser?.email?.split("@")[0] ||
    "there";

  return (
    <div className="min-h-screen bg-[#0b0b14] text-white">
      <main className="mx-auto w-full max-w-[1440px] px-6 py-8 lg:px-8">
        {/* Dashboard Header */}
        <section className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Welcome back, {displayName}
            </h1>

            <p className="mt-2 text-sm text-gray-400">
              Track your internship applications, saved roles, and demand-ranked
              missing skills live from MongoDB.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => navigate("/roadmap")}
              className="rounded-xl border border-white/10 bg-[#171725] px-5 py-3 text-sm font-medium text-white transition hover:bg-white/10"
            >
              ✎ Explore Roadmap
            </button>

            <button
              onClick={() => navigate("/jobs")}
              className="rounded-xl bg-purple-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-purple-700"
            >
              ⌕ Browse jobs
            </button>
          </div>
        </section>

        {error && (
          <div className="mb-6 rounded-xl border border-rose-500/30 bg-rose-950/30 px-4 py-3 text-sm text-rose-200">
            {error}
          </div>
        )}

        {/* Dashboard Statistics */}
        <section className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {dashboardStats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-white/10 bg-[#141421] p-6"
            >
              <div className="mb-2 flex items-center justify-between">
                <p className="text-sm font-medium text-gray-400">
                  {stat.label}
                </p>

                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-xl text-xl ${
                    stat.color === "green"
                      ? "bg-emerald-500/10 text-emerald-400"
                      : stat.color === "gray"
                        ? "bg-white/5 text-gray-400"
                        : "bg-purple-500/10 text-purple-400"
                  }`}
                >
                  {stat.icon === "send" && "➤"}
                  {stat.icon === "circle-check" && "✓"}
                  {stat.icon === "bookmark" && "▣"}
                  {stat.icon === "zap" && "ϟ"}
                </span>
              </div>

              <h2
                className={`text-2xl font-bold ${
                  stat.color === "green"
                    ? "text-emerald-300"
                    : stat.color === "purple"
                      ? "text-purple-300"
                      : "text-white"
                }`}
              >
                {loading ? "…" : stat.value}
              </h2>
            </div>
          ))}
        </section>

        {/* Dashboard Tabs */}
        <section className="mb-6">
          <div className="inline-flex flex-wrap items-center gap-1 rounded-2xl border border-white/10 bg-[#141421] p-1">
            {[
              { label: "Applications", count: applications.length },
              { label: "Saved Jobs", count: savedJobs.length },
              { label: "Demand Roadmap", count: missingSkills.length },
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
                {tab.label} ({tab.count})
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
                <thead className="bg-white/[0.03] text-xs text-gray-400">
                  <tr>
                    <th className="px-6 py-4">Opportunity</th>
                    <th className="px-6 py-4">Company</th>
                    <th className="px-6 py-4">Applied</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-white/10">
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-10 text-center text-gray-400">
                        Loading applications...
                      </td>
                    </tr>
                  ) : applications.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-10 text-center text-gray-400">
                        You haven&apos;t applied to any opportunities yet.
                      </td>
                    </tr>
                  ) : (
                    applications.map((application) => (
                      <tr
                        key={application._id}
                        className="transition hover:bg-white/[0.02]"
                      >
                        <td className="px-6 py-5 font-medium text-white">
                          {application.job?.title || "Opportunity"}
                        </td>

                        <td className="px-6 py-5 text-gray-400">
                          {application.job?.company || "—"} ·{" "}
                          {application.job?.location || "Remote"}
                        </td>

                        <td className="px-6 py-5 text-gray-400">
                          {application.createdAt
                            ? application.createdAt.slice(0, 10)
                            : "—"}
                        </td>

                        <td className="px-6 py-5">
                          <span
                            className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${getStatusBadgeClass(
                              application.status,
                            )}`}
                          >
                            {application.status}
                          </span>
                        </td>

                        <td className="px-6 py-5 text-right">
                          {application.job?._id ? (
                            <button
                              onClick={() =>
                                navigate(`/jobs/${application.job._id}`)
                              }
                              className="font-medium text-purple-400 transition hover:text-purple-300"
                            >
                              View Job
                            </button>
                          ) : (
                            <span className="text-gray-500">—</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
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
                Opportunities you&apos;ve saved for later.
              </p>
            </div>

            <div className="divide-y divide-white/10">
              {savedJobs.length === 0 ? (
                <p className="p-8 text-center text-sm text-gray-400">
                  No saved jobs yet. Bookmark opportunities from Jobs &amp; Interns.
                </p>
              ) : (
                savedJobs.map((job) => (
                  <div
                    key={job._id || job.id}
                    className="flex flex-col justify-between gap-4 p-6 transition hover:bg-white/[0.02] sm:flex-row sm:items-center"
                  >
                    <div>
                      <h3 className="font-semibold text-white">{job.title}</h3>
                      <p className="mt-1 text-sm text-gray-400">
                        {job.company} · {job.location || "Remote"}
                      </p>
                    </div>

                    <button
                      onClick={() => navigate(`/jobs/${job._id || job.id}`)}
                      className="w-fit rounded-lg border border-purple-500/30 px-4 py-2 text-sm font-medium text-purple-400 transition hover:bg-purple-500/10"
                    >
                      View Opportunity
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>
        )}

        {/* Demand Roadmap Section */}
        {activeTab === "Demand Roadmap" && (
          <section className="rounded-2xl border border-white/10 bg-[#141421] p-6">
            <h2 className="text-lg font-semibold text-white">Demand Roadmap</h2>
            <p className="mt-2 text-sm text-gray-400">
              Missing skills ranked by how many open jobs currently require them.
            </p>

            {missingSkills.length === 0 ? (
              <div className="mt-6 rounded-xl border border-purple-500/20 bg-purple-500/5 p-5 text-sm text-gray-300">
                No skill gaps found across current open jobs!
              </div>
            ) : (
              <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {missingSkills.map((item) => (
                  <div
                    key={item.skill}
                    className="rounded-xl border border-white/10 bg-[#0d0c15] p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-semibold text-white">{item.skill}</h3>
                      <span className="rounded-full bg-purple-500/15 px-2.5 py-0.5 text-xs font-medium text-purple-300">
                        {item.demandCount} job{item.demandCount === 1 ? "" : "s"}
                      </span>
                    </div>
                    {item.resource?.url ? (
                      <a
                        href={item.resource.url}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-3 inline-block text-xs font-medium text-purple-400 hover:text-purple-300"
                      >
                        {item.resource.title || "Open learning resource"} ↗
                      </a>
                    ) : (
                      <p className="mt-3 text-xs text-gray-500">
                        Learning resource coming soon
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
