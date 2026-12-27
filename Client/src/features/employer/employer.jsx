import { useMemo, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { apiFetch, getApiUrl } from "../../api.js";
import { useAuth } from "../auth/authState.js";

export default function EmployerDashboard() {
  async function downloadCv(id) {
    try {
      if (!currentUser?.accessToken) throw new Error("Sign in again to download CVs.")
      const response = await fetch(getApiUrl('/applications/' + encodeURIComponent(id) + '/cv'), {
        headers: { Authorization: 'Bearer ' + currentUser.accessToken },
      })
      if (!response.ok || !response.headers.get("content-type")?.startsWith("application/pdf")) {
        const result = await response.json().catch(() => null)
        throw new Error(result?.message || "CV unavailable.")
      }
      const link = document.createElement("a")
      link.href = URL.createObjectURL(await response.blob())
      link.download = 'CV-' + id + '.pdf'
      document.body.appendChild(link)
      link.click()
      link.remove()
      setTimeout(() => URL.revokeObjectURL(link.href), 60000)
    } catch (error) {
      toast.error(error.message)
    }
  }

  const { currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState("Applicants");
  const [jobs, setJobs] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [employerProfile, setEmployerProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [publishing, setPublishing] = useState(false);
  const [jobForm, setJobForm] = useState({
    title: "",
    company: currentUser?.organization || "",
    type: "",
    location: "",
    description: "",
    requirements: "", technical: "", education: "", category: "", workMode: "Hybrid",
  });

  const isEmployerVerified =
    Boolean(employerProfile?.isVerified) ||
    employerProfile?.verificationStatus === "Verified";
  const verificationStatus = isEmployerVerified
    ? "Verified"
    : employerProfile?.verificationStatus || "Pending";

  const authHeaders = useMemo(() => ({
    "x-user-id": currentUser?.id || "",
    "x-user-email": currentUser?.email || "",
    "x-user-role": "employer",
    ...(currentUser?.accessToken ? { Authorization: `Bearer ${currentUser.accessToken}` } : {}),
  }), [currentUser]);

  useEffect(() => {
    if (!currentUser?.id) return;

    let active = true;
    setLoading(true);
    setError("");

    Promise.all([
      apiFetch("/employer/jobs", { headers: authHeaders }),
      apiFetch("/profile/me", { headers: authHeaders }).catch(() => null),
    ])
      .then(async ([ownedJobs, profileData]) => {
        if (!active) return;
        setEmployerProfile(profileData);

        const jobList = Array.isArray(ownedJobs) ? ownedJobs : [];
        const normalizedJobs = jobList.map((job) => {
          const reviewStatus = job.reviewStatus || "Pending";
          const status =
            reviewStatus === "Approved" && job.isOpen
              ? "Published"
              : reviewStatus === "Rejected"
                ? "Rejected"
                : "Pending Review";
          return {
            ...job,
            id: job._id || job.id,
            type: job.type || "Internship",
            applications: 0,
            reviewStatus,
            status,
          };
        });
        setJobs(normalizedJobs);

        const applicantGroups = await Promise.all(
          normalizedJobs.map(async (job) => {
            try {
              const applicants = await apiFetch(
                `/employer/jobs/${job.id}/applicants`,
                { headers: authHeaders },
              );
              return applicants.map((applicant) => ({
                ...applicant,
                id: applicant._id || applicant.id,
                name: applicant.studentName || applicant.studentEmail || "Unknown candidate",
                university: applicant.university || "Not provided",
                match: applicant.skillMatch == null ? "N/A" : `${applicant.skillMatch}%`,
                status:
                  applicant.status === "shortlisted"
                    ? "Shortlisted"
                    : applicant.status === "rejected"
                      ? "Rejected"
                      : "Pending",
                jobTitle: job.title,
              }));
            } catch {
              return [];
            }
          }),
        );

        if (!active) return;
        const allApplicants = applicantGroups.flat();
        setCandidates(allApplicants);
        setJobs((previousJobs) =>
          previousJobs.map((job) => ({
            ...job,
            applications: allApplicants.filter(
              (candidate) => String(candidate.job) === String(job.id),
            ).length,
          })),
        );
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || "Unable to load employer data.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [currentUser?.id, authHeaders]);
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

    if (!isEmployerVerified) {
      toast.error(
        "Your employer account must be verified by an admin before posting jobs.",
      );
      return;
    }

    if (
      !jobForm.title.trim() ||
      !jobForm.company.trim() ||
      !jobForm.type ||
      !jobForm.location.trim() ||
      !jobForm.description.trim() ||
      !jobForm.requirements.trim()
    ) {
      toast.error("Please complete all fields.");
      return;
    }

    setPublishing(true);
    setError("");

    try {
      const skills = jobForm.technical
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean);
      const created = await apiFetch("/employer/jobs", {
        method: "POST",
        headers: authHeaders,
        body: {
          title: jobForm.title,
          company: jobForm.company,
          location: jobForm.location,
          type: jobForm.type,
          description: jobForm.description,
          responsibilities: jobForm.requirements
            .split("\n")
            .map((item) => item.trim())
            .filter(Boolean),
          skills,
          category: jobForm.category.trim(),
          workMode: jobForm.workMode,
          education: jobForm.education.split(/[,\n]/).map(item=>item.trim()).filter(Boolean),
        },
      });

      setJobs((previousJobs) => [
        {
          ...created,
          id: created._id || created.id,
          type: created.type || jobForm.type,
          applications: 0,
          reviewStatus: "Pending",
          status: "Pending Review",
        },
        ...previousJobs,
      ]);
      setJobForm({
        title: "",
        company: currentUser?.organization || "",
        type: "",
        location: "",
        description: "",
        requirements: "", technical: "", education: "", category: "", workMode: "Hybrid",
      });
      toast.success(
        "Job submitted for admin review. You will see it as Published once approved.",
      );
      setActiveTab("My Listings");
    } catch (publishError) {
      setError(publishError.message || "Unable to publish the opportunity.");
      toast.error(publishError.message || "Unable to publish the opportunity.");
    } finally {
      setPublishing(false);
    }
  };

  const handleDeleteJob = async (job) => {
    const confirmed = window.confirm(
      `Delete "${job.title}"? This will also remove its applications.`,
    );
    if (!confirmed) return;

    try {
      await apiFetch(`/employer/jobs/${job.id}`, {
        method: "DELETE",
        headers: authHeaders,
      });
      setJobs((prev) => prev.filter((item) => item.id !== job.id));
      setCandidates((prev) =>
        prev.filter((candidate) => String(candidate.job) !== String(job.id)),
      );
      toast.success(`Deleted "${job.title}".`);
    } catch (deleteError) {
      toast.error(deleteError.message || "Failed to delete job posting.");
    }
  };
  const updateCandidateStatus = async (candidateId, status) => {
    const apiStatus = status === "Accepted" ? "shortlisted" : "rejected";
    try {
      await apiFetch(`/employer/applications/${candidateId}/status`, {
        method: "PATCH",
        headers: authHeaders,
        body: { status: apiStatus },
      });
      setCandidates((previousCandidates) =>
        previousCandidates.map((candidate) =>
          candidate.id === candidateId
            ? {
                ...candidate,
                status: status === "Accepted" ? "Shortlisted" : "Rejected",
              }
            : candidate,
        ),
      );
    } catch (updateError) {
      setError(updateError.message || "Unable to update applicant status.");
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
              {jobs.filter((job) => job.status === "Published").length}
            </h2>
            <p className="mt-2 text-xs text-emerald-400">
              {jobs.filter((job) => job.status === "Pending Review").length}{" "}
              pending review
            </p>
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
        {!loading && !isEmployerVerified && (
          <div
            role="alert"
            className={`mb-6 rounded-xl border px-5 py-4 text-sm ${
              verificationStatus === "Rejected"
                ? "border-rose-500/30 bg-rose-950/30 text-rose-200"
                : "border-amber-500/30 bg-amber-500/10 text-amber-200"
            }`}
          >
            {verificationStatus === "Rejected" ? (
              <>
                <strong className="font-semibold">
                  Employer verification rejected.
                </strong>{" "}
                {employerProfile?.decisionReason ||
                  "Please contact support for more details."}{" "}
                You cannot post new job opportunities until verified.
              </>
            ) : (
              <>
                <strong className="font-semibold">
                  Account pending admin verification.
                </strong>{" "}
                You can view your dashboard, but posting new job opportunities
                is disabled until an administrator verifies your organization.
              </>
            )}
          </div>
        )}
        {!loading &&
          isEmployerVerified &&
          jobs.some((j) => j.status === "Published") && (
            <div className="mb-6 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-5 py-3 text-sm text-emerald-200">
              ✓{" "}
              {jobs.filter((j) => j.status === "Published").length} job posting(s)
              approved and published live to students.
            </div>
          )}
        {error && (
          <div className="mb-6 rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}
        {loading && (
          <div className="mb-6 text-sm text-gray-400">Loading database records...</div>
        )}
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
                  {candidates.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="px-5 py-10 text-center text-gray-400">
                        No applicants have been received yet.
                      </td>
                    </tr>
                  ) : candidates.map((candidate) => (
                    <tr key={candidate.id} className="hover:bg-white/[0.02]">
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
                        {candidate.hasCv ? (
                          <button type="button" className="text-violet-400 hover:text-violet-300"
                            onClick={() => downloadCv(candidate.id)}>Download CV</button>
                        ) : (
                          <span className="text-gray-500">No CV</span>
                        )}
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
                    <th className="px-5 py-4">Review Status</th>
                    <th className="px-5 py-4 text-right">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-white/5">
                  {jobs.length === 0 ? (
                    <tr>
                      <td
                        colSpan="5"
                        className="px-5 py-10 text-center text-gray-400"
                      >
                        No job listings yet.
                      </td>
                    </tr>
                  ) : (
                    jobs.map((job) => (
                      <tr key={job.id} className="hover:bg-white/[0.02]">
                        <td className="px-5 py-4 font-medium text-white">
                          {job.title}
                          {job.status === "Rejected" && job.moderationReason && (
                            <p className="mt-1 text-xs font-normal text-rose-300">
                              Reason: {job.moderationReason}
                            </p>
                          )}
                        </td>

                        <td className="px-5 py-4 text-gray-400">{job.type}</td>

                        <td className="px-5 py-4 text-gray-300">
                          {job.applications}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-medium ${
                              job.status === "Published"
                                ? "bg-emerald-500/10 text-emerald-400"
                                : job.status === "Rejected"
                                  ? "bg-rose-500/10 text-rose-300"
                                  : "bg-amber-500/10 text-amber-300"
                            }`}
                          >
                            {job.status}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-right">
                          <button
                            type="button"
                            onClick={() => handleDeleteJob(job)}
                            className="rounded-md border border-rose-500/25 bg-rose-950/50 px-3 py-1.5 text-xs font-semibold text-rose-300 transition hover:bg-rose-900/60"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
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

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-300">
                  Company
                </label>
                <input
                  type="text"
                  value={jobForm.company}
                  onChange={(e) =>
                    setJobForm({ ...jobForm, company: e.target.value })
                  }
                  placeholder="Enter company name"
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
                  Responsibilities
                </label>
                <textarea
                  rows="4"
                  value={jobForm.requirements}
                  onChange={(e) =>
                    setJobForm({ ...jobForm, requirements: e.target.value })
                  }
                  placeholder="One responsibility per line"
                  className="w-full rounded-lg border border-white/10 bg-[#0b0b14] px-4 py-3 text-sm text-white outline-none focus:border-violet-500"
                />
              </div>

              {[
                ["technical","Technical skills","React, JavaScript, CSS"],
                ["education","Education (optional)","BSc in Computer Science"],
                ["category","Career category","Frontend Development"]
              ].map(([field,label,hint])=><label key={field} className="block text-sm text-gray-300">
                {label}
                <input value={jobForm[field]} onChange={e=>setJobForm({...jobForm,[field]:e.target.value})}
                  className="mt-2 w-full rounded-lg border border-white/10 bg-[#0b0b14] px-4 py-3" placeholder={hint}/>
              </label>)}
              <label className="block text-sm">Work mode
                <select className="ml-3 rounded-lg bg-[#0b0b14] p-3" value={jobForm.workMode}
                  onChange={e=>setJobForm({...jobForm,workMode:e.target.value})}>
                  {['Hybrid','Remote','On-site'].map(mode=><option key={mode}>{mode}</option>)}
                </select>
              </label>
              <button
                type="submit"
                disabled={publishing || !isEmployerVerified}
                className="rounded-lg bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {!isEmployerVerified
                  ? "Verification Required to Post"
                  : publishing
                    ? "Submitting for review..."
                    : "Submit for Admin Review"}
              </button>
            </form>
          </section>
        )}
      </main>
    </div>
  );
}
