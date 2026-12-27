import { getSkillMatchPercent } from "../jobs/data/skillMatch.js";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../../api.js";
import { useAuth } from "../auth/authState.js";

export default function UndergraduateDashboard() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState("Applications");
  const [applications, setApplications] = useState([]);
  const [savedJobs, setSavedJobs] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const authHeaders = useMemo(
    () => ({
      "x-user-id": currentUser?.id || "",
      "x-user-email": currentUser?.email || "",
      "x-user-role": "student",
      ...(currentUser?.accessToken ? { Authorization: `Bearer ${currentUser.accessToken}` } : {}),
    }),
    [currentUser],
  );

  useEffect(() => {
    if (!currentUser?.id) {
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    setError("");

    Promise.all([
      apiFetch("/applications/me", { headers: authHeaders }),
      apiFetch("/profile/saved", { headers: authHeaders }),
      apiFetch("/profile/me", { headers: authHeaders }).catch(() => null),
    ])
      .then(([applicationData, savedData, profileData]) => {
        if (!active) return;
        const normalizedApplications = applicationData.map((application) => {
          const job = application.job || {};
          const candidateSkills = profileData?.skills || [];
          const requiredSkills = job.skills || [];
          const skillMatch = getSkillMatchPercent(requiredSkills, candidateSkills);
          const status =
            application.status?.toLowerCase() === "shortlisted"
              ? "Shortlisted"
              : application.status?.toLowerCase() === "rejected"
                ? "Rejected"
                : "Pending";

          return {
            id: application._id || application.id,
            jobId: job._id || job.id,
            opportunity: job.title || "Unknown opportunity",
            company: job.company || "Unknown company",
            location: job.location || "Location not specified",
            skillMatch: !profileData || skillMatch === null ? "N/A" : `${skillMatch}%`,
            appliedDate: application.createdAt
              ? new Date(application.createdAt).toLocaleDateString()
              : "Unknown",
            status,
          };
        });

        setApplications(normalizedApplications);
        setSavedJobs(
          savedData.map((job) => ({
            ...job,
            id: job._id || job.id,
          })),
        );
        setProfile(profileData);
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || "Unable to load dashboard data.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [currentUser?.id, authHeaders]);

  return (
    <div className="min-h-screen bg-[#0b0b14] text-white">
      <main className="mx-auto w-full max-w-[1440px] px-6 py-8 lg:px-8">
        {/* Dashboard Header */}
        <section className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Welcome back, {profile?.name || currentUser?.name || "Student"}
            </h1>

            <p className="mt-2 text-sm text-gray-400">
              Track your internship applications, saved roles, and demand-ranked
              missing skills.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button onClick={()=>navigate("/roadmap?edit=1")} className="rounded-xl border border-white/10 bg-[#171725] px-5 py-3 text-sm font-medium text-white transition hover:bg-white/10">
              ✎ Edit profile & skills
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
          <div className="mb-6 rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}
        {loading && (
          <div className="mb-6 text-sm text-gray-400">Loading database records...</div>
        )}

        {/* Dashboard Statistics */}
        <section className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: "Applications sent",
              value: applications.length,
              icon: "send",
              color: "purple",
            },
            {
              label: "Shortlisted",
              value: applications.filter((application) => application.status === "Shortlisted").length,
              icon: "circle-check",
              color: "green",
            },
            {
              label: "Saved opportunities",
              value: savedJobs.length,
              icon: "bookmark",
              color: "gray",
            },
            {
              label: "Profile skills",
              value: profile?.skills?.length || 0,
              icon: "zap",
              color: "purple",
            },
          ].map((stat) => (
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
                {stat.value}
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
                <thead className="bg-white/[0.03] text-xs text-gray-400">
                  <tr>
                    <th className="px-6 py-4">Opportunity</th>
                    <th className="px-6 py-4">Company</th>
                    <th className="px-6 py-4">Skill Match</th>
                    <th className="px-6 py-4">Applied</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-white/10">
                  {applications.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="px-6 py-10 text-center text-gray-400">
                        You have not submitted any applications yet.
                      </td>
                    </tr>
                  ) : applications.map((application) => (
                    <tr
                      key={application.id}
                      className="transition hover:bg-white/[0.02]"
                    >
                      <td className="px-6 py-5 font-medium text-white">
                        {application.opportunity}
                      </td>

                      <td className="px-6 py-5 text-gray-400">
                        {application.company} · {application.location}
                      </td>

                      <td className="px-6 py-5 font-semibold text-purple-300">
                        {application.skillMatch}
                      </td>

                      <td className="px-6 py-5 text-gray-400">
                        {application.appliedDate}
                      </td>

                      <td className="px-6 py-5">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            application.status === "Shortlisted"
                              ? "bg-emerald-500/10 text-emerald-400"
                              : application.status === "Rejected"
                                ? "bg-red-500/10 text-red-400"
                                : "bg-amber-500/10 text-amber-400"
                          }`}
                        >
                          {application.status}
                        </span>
                      </td>

                      <td className="px-6 py-5 text-right">
                        <button
                          type="button"
                          disabled={!application.jobId}
                          onClick={() => application.jobId && navigate(`/jobs/${application.jobId}`)}
                          className="font-medium text-purple-400 transition hover:text-purple-300"
                        >
                          View job
                        </button>
                        <button
                          type="button"
                          disabled={!application.jobId}
                          onClick={() => navigate(`/jobs/${application.jobId}/apply`)}
                          className="ml-3 font-medium text-purple-300 hover:text-white"
                        >
                          Manage application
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
              {savedJobs.length === 0 ? (
                <div className="p-6 text-center text-sm text-gray-400">
                  No saved opportunities yet.
                </div>
              ) : savedJobs.map((job) => (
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

                  <button
                    type="button"
                    onClick={() => navigate(`/jobs/${job.id}`)}
                    className="w-fit rounded-lg border border-purple-500/30 px-4 py-2 text-sm font-medium text-purple-400 transition hover:bg-purple-500/10"
                  >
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
                Your Skill Development · {profile?.skills?.length ?? 0} skills
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-400">
                <button className="text-violet-300" onClick={()=>navigate("/roadmap")}>Open personalized roadmap →</button><br/>Identify missing
                skills and focus on the technologies employers are looking for.
              </p>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
