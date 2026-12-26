import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { apiFetch } from "../../api.js";
import { useAuth } from "../auth/authState.js";

export default function EmployerDashboard() {
  const { currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState("Applicants");
  const [jobForm, setJobForm] = useState({
    title: "",
    type: "",
    location: "",
    description: "",
    requirements: "",
  });
  const [jobs, setJobs] = useState([]);
  const [candidates, setCandidates] = useState([]);

  const getEmployerHeaders = () => ({
    "x-user-id": currentUser?.id || "",
    "x-user-email": currentUser?.email || "",
    "x-user-role": "employer",
  });

  useEffect(() => {
    if (!currentUser?.id) return undefined;
    let active = true;
    const headers = getEmployerHeaders();

    apiFetch("/employer/jobs", { headers })
      .then(async (jobsData) => {
        if (!active) return;
        const jobList = Array.isArray(jobsData) ? jobsData : [];

        const applicantLists = await Promise.all(
          jobList.map((j) =>
            apiFetch(`/employer/jobs/${j._id}/applicants`, { headers }).catch(
              () => [],
            ),
          ),
        );
        if (!active) return;

        const mappedJobs = jobList.map((j, idx) => ({
          id: j._id,
          title: j.title,
          type: j.type || "Internship",
          applications: Array.isArray(applicantLists[idx])
            ? applicantLists[idx].length
            : 0,
          status: j.isOpen === false ? "Closed" : "Active",
        }));

        const mappedCandidates = applicantLists.flatMap((list, idx) =>
          (Array.isArray(list) ? list : []).map((app) => ({
            id: app._id,
            jobId: jobList[idx]?._id,
            jobTitle: jobList[idx]?.title || "",
            name: app.studentName || app.studentEmail,
            university: app.university || "—",
            match: "—",
            status: app.status
              ? app.status.charAt(0).toUpperCase() +
                app.status.slice(1).toLowerCase()
              : "Pending",
          })),
        );

        setJobs(mappedJobs);
        setCandidates(mappedCandidates);
      })
      .catch((err) => {
        if (!active) return;
        toast.error(err.message || "Unable to load employer dashboard data.");
      });

    return () => {
      active = false;
    };
  }, [currentUser]);

  const handleExportApplicants = () => {
    const headers = ["Candidate", "University", "Skill Match", "Status"];

    const rows = candidates.map((candidate) => [
      candidate.name,
      candidate.university,
      candidate.match,
      candidate.status,
    ]);

    const csvContent = [headers, ...rows]
      .map((row) =>
        row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(","),
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "applicants.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const handlePublishJob = async (e) => {
    e.preventDefault();

    if (
      !jobForm.title.trim() ||
      !jobForm.type ||
      !jobForm.location.trim() ||
      !jobForm.description.trim() ||
      !jobForm.requirements.trim()
    ) {
      toast.error("Please complete all fields.");
      return;
    }

    try {
      const created = await apiFetch("/employer/jobs", {
        method: "POST",
        headers: getEmployerHeaders(),
        body: {
          title: jobForm.title.trim(),
          company:
            currentUser?.organization ||
            currentUser?.name ||
            currentUser?.email ||
            "Employer",
          type: jobForm.type,
          location: jobForm.location.trim(),
          description: jobForm.description.trim(),
          skills: jobForm.requirements
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          isOpen: true,
        },
      });

      setJobs((previousJobs) => [
        {
          id: created._id,
          title: created.title,
          type: created.type,
          applications: 0,
          status: "Active",
        },
        ...previousJobs,
      ]);

      setJobForm({
        title: "",
        type: "",
        location: "",
        description: "",
        requirements: "",
      });

      toast.success("Job published to database!");
      setActiveTab("My Listings");
    } catch (err) {
      toast.error(err.message || "Failed to publish job.");
    }
  };

  const updateCandidateStatus = async (candidateId, newStatus) => {
    const apiStatus = String(newStatus || "").toLowerCase();
    try {
      if (apiStatus === "shortlisted" || apiStatus === "rejected") {
        await apiFetch(`/employer/applications/${candidateId}/status`, {
          method: "PATCH",
          headers: getEmployerHeaders(),
          body: { status: apiStatus },
        });
      }
      setCandidates((previousCandidates) =>
        previousCandidates.map((candidate) =>
          candidate.id === candidateId
            ? { ...candidate, status: newStatus }
            : candidate,
        ),
      );
      toast.success(`Applicant marked as ${newStatus}.`);
    } catch (err) {
      toast.error(err.message || "Failed to update applicant status.");
    }
  };
  return (
    <div className="min-h-screen bg-[#0b0b14] text-white ">
      <main className="mx-auto w-full max-w-[1440px] px-6 py-8 lg:px-8">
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
            onClick={() => setActiveTab("Post New Job")}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-violet-500"
          >
            <span className="text-lg">+</span>
            Post Opportunity
          </button>
        </section>
        {/* Dashboard Statistics */}
        <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-xl border border-white/10 bg-[#151522] p-5">
            <p className="text-sm font-medium text-gray-400">
              Active Vacancies
            </p>
            <h2 className="mt-3 text-3xl font-bold text-white">
              {jobs.filter((job) => job.status === "Active").length}
            </h2>
            <p className="mt-2 text-xs text-emerald-400">Currently published</p>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#151522] p-5">
            <p className="text-sm font-medium text-gray-400">
              Total Applications
            </p>
            <h2 className="mt-3 text-3xl font-bold text-white">
              {jobs.reduce((total, job) => total + job.applications, 0)}
            </h2>
            <p className="mt-2 text-xs text-gray-400">Applications received</p>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#151522] p-5">
            <p className="text-sm font-medium text-gray-400">
              Shortlisted Candidates
            </p>
            <h2 className="mt-3 text-3xl font-bold text-white">
              {
                candidates.filter(
                  (candidate) =>
                    candidate.status === "Accepted" ||
                    candidate.status === "Shortlisted",
                ).length
              }
            </h2>
            <p className="mt-2 text-xs text-violet-400">
              Selected for consideration
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#151522] p-5">
            <p className="text-sm font-medium text-gray-400">Pending Reviews</p>
            <h2 className="mt-3 text-3xl font-bold text-white">
              {
                candidates.filter((candidate) => candidate.status === "Pending")
                  .length
              }
            </h2>
            <p className="mt-2 text-xs text-amber-400">Awaiting your review</p>
          </div>
        </section>
        {/* Dashboard Tabs */}
        <div className="mb-6 flex items-center gap-6 border-b border-white/10">
          {["Applicants", "My Listings", "Post New Job"].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`border-b-2 px-1 pb-3 text-sm font-medium transition-colors ${
                activeTab === tab
                  ? "border-violet-500 text-violet-400"
                  : "border-transparent text-gray-400 hover:text-white"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        {/* Applicants Table */}
        {activeTab === "Applicants" && (
          <section className="overflow-hidden rounded-xl border border-white/10 bg-[#151522]">
            <div className="flex flex-col justify-between gap-4 border-b border-white/10 p-5 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-semibold text-white">Applicants</h2>
                <p className="mt-1 text-sm text-gray-400">
                  Review candidates who applied for your opportunities.
                </p>
              </div>

              <button
                type="button"
                onClick={handleExportApplicants}
                className="rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-gray-300 transition hover:bg-white/10 hover:text-white"
              >
                Export Applicant CSV
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-white/[0.03] text-xs uppercase tracking-wider text-gray-400">
                  <tr>
                    <th className="px-5 py-4">Candidate</th>
                    <th className="px-5 py-4">University</th>
                    <th className="px-5 py-4">Skill Match</th>
                    <th className="px-5 py-4">CV</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Decision</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-white/5">
                  {candidates.map((candidate) => (
                    <tr key={candidate.title} className="hover:bg-white/[0.02]">
                      <td className="px-5 py-4 font-medium text-white">
                        {candidate.name}
                      </td>

                      <td className="px-5 py-4 text-gray-400">
                        {candidate.university}
                      </td>

                      <td className="px-5 py-4 font-semibold text-violet-400">
                        {candidate.match}
                      </td>

                      <td className="px-5 py-4">
                        <button
                          type="button"
                          className="text-violet-400 hover:text-violet-300"
                        >
                          View CV
                        </button>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            candidate.status === "Accepted" ||
                            candidate.status === "Shortlisted"
                              ? "bg-emerald-500/10 text-emerald-400"
                              : candidate.status === "Rejected"
                                ? "bg-red-500/10 text-red-400"
                                : candidate.status === "Reviewed"
                                  ? "bg-blue-500/10 text-blue-400"
                                  : "bg-amber-500/10 text-amber-400"
                          }`}
                        >
                          {candidate.status}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              updateCandidateStatus(candidate.id, "Accepted")
                            }
                            className="rounded-md bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-400 hover:bg-emerald-500/20"
                          >
                            Accept
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              updateCandidateStatus(candidate.id, "Rejected")
                            }
                            className="rounded-md bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-400 hover:bg-red-500/20"
                          >
                            Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
        {/* My Listings */}
        {activeTab === "My Listings" && (
          <section className="overflow-hidden rounded-xl border border-white/10 bg-[#151522]">
            <div className="border-b border-white/10 p-5">
              <h2 className="text-lg font-semibold text-white">My Listings</h2>
              <p className="mt-1 text-sm text-gray-400">
                Manage your published job opportunities.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left text-sm">
                <thead className="bg-white/[0.03] text-xs uppercase tracking-wider text-gray-400">
                  <tr>
                    <th className="px-5 py-4">Job Title</th>
                    <th className="px-5 py-4">Employment Type</th>
                    <th className="px-5 py-4">Applications</th>
                    <th className="px-5 py-4">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-white/5">
                  {jobs.map((job) => (
                    <tr key={job.id} className="hover:bg-white/[0.02]">
                      <td className="px-5 py-4 font-medium text-white">
                        {job.title}
                      </td>

                      <td className="px-5 py-4 text-gray-400">{job.type}</td>

                      <td className="px-5 py-4 text-gray-300">
                        {job.applications}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            job.status === "Active"
                              ? "bg-emerald-500/10 text-emerald-400"
                              : "bg-gray-500/10 text-gray-400"
                          }`}
                        >
                          {job.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
        {/* Post New Job */}
        {activeTab === "Post New Job" && (
          <section className="rounded-xl border border-white/10 bg-[#151522] p-6">
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-white">
                Post New Opportunity
              </h2>
              <p className="mt-1 text-sm text-gray-400">
                Provide the details of your new job opportunity.
              </p>
            </div>

            <form className="space-y-5" onSubmit={handlePublishJob}>
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-300">
                  Job Title
                </label>
                <input
                  type="text"
                  value={jobForm.title}
                  onChange={(e) =>
                    setJobForm({ ...jobForm, title: e.target.value })
                  }
                  placeholder="Enter job title"
                  className="w-full rounded-lg border border-white/10 bg-[#0b0b14] px-4 py-3 text-sm text-white outline-none focus:border-violet-500"
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-300">
                    Employment Type
                  </label>
                  <select
                    value={jobForm.type}
                    onChange={(e) =>
                      setJobForm({ ...jobForm, type: e.target.value })
                    }
                    className="w-full rounded-lg border border-white/10 bg-[#0b0b14] px-4 py-3 text-sm text-white outline-none focus:border-violet-500"
                  >
                    <option value="">Select employment type</option>
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Internship">Internship</option>
                    <option value="Contract">Contract</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-300">
                    Location
                  </label>
                  <input
                    type="text"
                    value={jobForm.location}
                    onChange={(e) =>
                      setJobForm({ ...jobForm, location: e.target.value })
                    }
                    placeholder="Enter job location"
                    className="w-full rounded-lg border border-white/10 bg-[#0b0b14] px-4 py-3 text-sm text-white outline-none focus:border-violet-500"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-300">
                  Job Description
                </label>
                <textarea
                  rows="4"
                  value={jobForm.description}
                  onChange={(e) =>
                    setJobForm({ ...jobForm, description: e.target.value })
                  }
                  placeholder="Describe the job opportunity"
                  className="w-full rounded-lg border border-white/10 bg-[#0b0b14] px-4 py-3 text-sm text-white outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-300">
                  Requirements
                </label>
                <textarea
                  rows="4"
                  value={jobForm.requirements}
                  onChange={(e) =>
                    setJobForm({ ...jobForm, requirements: e.target.value })
                  }
                  placeholder="Enter job requirements"
                  className="w-full rounded-lg border border-white/10 bg-[#0b0b14] px-4 py-3 text-sm text-white outline-none focus:border-violet-500"
                />
              </div>

              <button
                type="submit"
                className="rounded-lg bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-violet-500"
              >
                Publish Opportunity
              </button>
            </form>
          </section>
        )}
      </main>
    </div>
  );
}
