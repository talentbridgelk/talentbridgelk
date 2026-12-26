import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  Briefcase,
  CheckCircle2,
  ClipboardList,
  Download,
  Eye,
  Lock,
  RotateCcw,
  Search,
  Shield,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { apiFetch } from "../../api.js";

const REASON_PRESETS = {
  removeJob: [
    "Duplicate listing",
    "Misleading compensation or terms",
    "Expired or filled position",
    "Violates platform guidelines",
  ],
  rejectEmployer: [
    "Unverified business registration",
    "Incomplete company profile",
    "Suspicious contact domain",
  ],
  suspendUser: [
    "Repeated policy violations",
    "Suspicious or automated activity",
    "User requested account suspension",
  ],
};
import {
  MAX_FILTER_LENGTH,
  buildAuditCsv,
  validateEmployerDecision,
  validateFilterQuery,
  validateJobAction,
  validateUserAction,
} from "./data/adminValidation.js";
import {
  EmployerReviewModal,
  ModerationActionModal,
} from "./components/ModerationModal.jsx";
import { useAuth } from "../auth/authState.js";

const TABS = [
  { id: "jobs", label: "Job Moderation" },
  { id: "employers", label: "Employer Verification" },
  { id: "applications", label: "Applications" },
  { id: "users", label: "Users" },
];

function getStatusBadgeClass(status) {
  switch (String(status || "").toLowerCase()) {
    case "active":
    case "verified":
    case "shortlisted":
      return "border-emerald-500/25 bg-emerald-500/10 text-[#60e2b5]";
    case "pending":
      return "border-amber-500/25 bg-amber-500/10 text-[#f7bc65]";
    case "removed":
    case "rejected":
    case "suspended":
      return "border-rose-500/25 bg-rose-950/60 text-rose-300";
    default:
      return "border-[#2c293e] bg-white/5 text-slate-300";
  }
}

function getRoleBadgeClass(role) {
  switch (role) {
    case "Admin":
      return "border-violet-500/35 bg-violet-500/20 text-[#bca4ff]";
    case "Employer":
      return "border-sky-500/25 bg-sky-500/10 text-sky-300";
    default:
      return "border-[#2c293e] bg-white/5 text-slate-300";
  }
}

function formatDateTime(isoString) {
  try {
    return new Intl.DateTimeFormat("en-LK", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
}

export default function Admin() {
  const { currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState("jobs");
  const [rawFilter, setRawFilter] = useState("");
  const [jobStatusFilter, setJobStatusFilter] = useState("All");
  const [employerStatusFilter, setEmployerStatusFilter] = useState("All");

  const [jobs, setJobs] = useState([]);
  const [employers, setEmployers] = useState([]);
  const [users, setUsers] = useState([]);
  const [applications, setApplications] = useState([]);
  const [auditLog, setAuditLog] = useState([]);

  const getAdminHeaders = () => ({
    "x-user-id": currentUser?.id || "usr-admin-1",
    "x-user-role": "admin",
    "x-user-email": currentUser?.email || "admin@talentbridgelk.lk",
  });

  useEffect(() => {
    const adminHeaders = getAdminHeaders();
    let active = true;

    Promise.all([
      apiFetch("/admin/jobs", { headers: adminHeaders }),
      apiFetch("/admin/users", { headers: adminHeaders }),
      apiFetch("/admin/applications", { headers: adminHeaders }),
    ])
      .then(([jobsData, usersData, appsData]) => {
        if (!active) return;

        const mappedJobs = (Array.isArray(jobsData) ? jobsData : []).map((j) => {
          const reviewStatus = j.reviewStatus || (j.isOpen ? "Approved" : "Pending");
          const status =
            reviewStatus === "Pending"
              ? "Pending"
              : reviewStatus === "Approved" && j.isOpen !== false
                ? "Active"
                : "Removed";
          return {
            id: j._id || j.id,
            title: j.title,
            employer: j.company,
            location: j.location || "Remote",
            workMode: j.workMode || "Hybrid",
            applicants: j.applicantCount ?? 0,
            reviewStatus,
            status,
            postedDate: j.createdAt ? j.createdAt.slice(0, 10) : "",
            moderationReason: j.moderationReason || "",
          };
        });

        const allProfiles = Array.isArray(usersData) ? usersData : [];
        const mappedEmployers = allProfiles
          .filter((u) => u.role === "employer")
          .map((e) => ({
            id: e.userId,
            name: e.companyName || e.name || e.email,
            email: e.email,
            location: e.location || "",
            industry: e.industry || "",
            registrationNo: e.registrationNo || "",
            website: e.website || "",
            submittedDate: e.createdAt ? e.createdAt.slice(0, 10) : "",
            status: e.verificationStatus
              ? e.verificationStatus
              : e.isVerified
                ? "Verified"
                : "Pending",
            decisionReason: e.decisionReason || "",
          }));

        const mappedUsers = allProfiles.map((u) => ({
          id: u.userId,
          name: u.name || u.companyName || u.email,
          email: u.email,
          affiliation: u.university || u.companyName || "—",
          role:
            u.role === "admin"
              ? "Admin"
              : u.role === "employer"
              ? "Employer"
              : "Student",
          status: u.isActive === false ? "Suspended" : "Active",
          joinedDate: u.createdAt ? u.createdAt.slice(0, 10) : "",
          suspensionReason: u.suspensionReason || "",
        }));

        const mappedApps = (Array.isArray(appsData) ? appsData : []).map((a) => ({
          id: a._id,
          studentName: a.studentName || a.studentEmail,
          studentEmail: a.studentEmail,
          university: a.university || "—",
          jobTitle: a.job?.title || "Deleted Job",
          company: a.job?.company || "—",
          location: a.job?.location || "Remote",
          status: a.status
            ? a.status.charAt(0).toUpperCase() + a.status.slice(1).toLowerCase()
            : "Pending",
          appliedDate: a.createdAt ? a.createdAt.slice(0, 10) : "",
        }));

        setJobs(mappedJobs);
        setEmployers(mappedEmployers);
        setUsers(mappedUsers);
        setApplications(mappedApps);
      })
      .catch((err) => {
        if (!active) return;
        toast.error(err.message || "Unable to load admin console data.");
      });

    return () => {
      active = false;
    };
  }, [currentUser]);

  const [actionModal, setActionModal] = useState(null);
  const [reviewEmployer, setReviewEmployer] = useState(null);

  const { query: filterQuery, warning: filterWarning } =
    validateFilterQuery(rawFilter);

  const stats = useMemo(() => {
    const activeJobsList = jobs.filter((job) => job.status === "Active");
    const totalApplications = applications.length;
    const pendingVerifications = employers.filter(
      (emp) => emp.status === "Pending",
    ).length;
    const pendingJobs = jobs.filter((job) => job.status === "Pending").length;

    return {
      totalUsers: users.length,
      activeJobs: activeJobsList.length,
      applications: totalApplications,
      pendingVerifications,
      pendingJobs,
    };
  }, [jobs, employers, users, applications]);

  const filteredApplications = useMemo(() => {
    const q = filterQuery.toLowerCase();
    return applications.filter((app) => {
      if (!q) return true;
      return (
        app.studentName.toLowerCase().includes(q) ||
        app.studentEmail.toLowerCase().includes(q) ||
        app.university.toLowerCase().includes(q) ||
        app.jobTitle.toLowerCase().includes(q) ||
        app.company.toLowerCase().includes(q) ||
        app.status.toLowerCase().includes(q)
      );
    });
  }, [applications, filterQuery]);

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      if (jobStatusFilter !== "All" && job.status !== jobStatusFilter) {
        return false;
      }
      if (!filterQuery) return true;
      return (
        job.title.toLowerCase().includes(filterQuery) ||
        job.employer.toLowerCase().includes(filterQuery) ||
        job.location.toLowerCase().includes(filterQuery) ||
        job.status.toLowerCase().includes(filterQuery)
      );
    });
  }, [jobs, jobStatusFilter, filterQuery]);

  const filteredEmployers = useMemo(() => {
    return employers.filter((employer) => {
      if (
        employerStatusFilter !== "All" &&
        employer.status !== employerStatusFilter
      ) {
        return false;
      }
      if (!filterQuery) return true;
      return (
        employer.name.toLowerCase().includes(filterQuery) ||
        employer.email.toLowerCase().includes(filterQuery) ||
        employer.location.toLowerCase().includes(filterQuery) ||
        employer.industry.toLowerCase().includes(filterQuery) ||
        employer.status.toLowerCase().includes(filterQuery)
      );
    });
  }, [employers, employerStatusFilter, filterQuery]);

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      if (!filterQuery) return true;
      return (
        user.name.toLowerCase().includes(filterQuery) ||
        user.email.toLowerCase().includes(filterQuery) ||
        user.role.toLowerCase().includes(filterQuery) ||
        user.affiliation.toLowerCase().includes(filterQuery) ||
        user.status.toLowerCase().includes(filterQuery)
      );
    });
  }, [users, filterQuery]);

  function appendAuditEntry(action, target, reason) {
    const entry = {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toISOString(),
      adminEmail: currentUser?.email || "admin@talentbridgelk.lk",
      action,
      target,
      reason,
    };
    setAuditLog((prev) => [entry, ...prev]);
  }

  function handleExportAuditLog() {
    if (auditLog.length === 0) {
      toast.error("No audit log entries are available to export.");
      return;
    }

    try {
      const csvContent = buildAuditCsv(auditLog);
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const dateStamp = new Date().toISOString().slice(0, 10);

      link.setAttribute("href", url);
      link.setAttribute("download", `talentbridgelk-audit-log-${dateStamp}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast.success(`Exported ${auditLog.length} audit log records as CSV.`);
    } catch {
      toast.error("Unable to export audit log right now. Please try again.");
    }
  }

  function openRemoveJobModal(job) {
    if (job.status === "Removed") {
      toast.error("This listing has already been removed.");
      return;
    }

    setActionModal({
      key: `remove-job-${job.id}-${Date.now()}`,
      type: "removeJob",
      record: job,
      title: job.status === "Pending" ? "Reject job listing" : "Remove job listing",
      description:
        "This hides the vacancy from student search results until approved/restored.",
      targetName: job.title,
      targetMeta: `${job.employer} • ${job.location} • ${job.applicants} applicants`,
      confirmLabel: job.status === "Pending" ? "Confirm rejection" : "Confirm removal",
      presets: REASON_PRESETS.removeJob,
    });
  }

  async function handleRestoreJob(job) {
    const isApproving = job.status === "Pending";

    try {
      await apiFetch(`/admin/jobs/${job.id}/status`, {
        method: "PATCH",
        headers: getAdminHeaders(),
        body: { isOpen: true, reviewStatus: "Approved", moderationReason: "" },
      });
      setJobs((prev) =>
        prev.map((item) =>
          item.id === job.id
            ? {
                ...item,
                status: "Active",
                reviewStatus: "Approved",
                moderationReason: "",
              }
            : item,
        ),
      );
      appendAuditEntry(
        isApproving ? "Job Approved & Published" : "Job Restored",
        `${job.title} (${job.employer})`,
        isApproving
          ? "Listing approved by administrator and published live."
          : "Listing reviewed and restored to active job listings.",
      );
      toast.success(
        isApproving
          ? `Approved and published "${job.title}".`
          : `Restored "${job.title}".`,
      );
    } catch (err) {
      toast.error(err.message || "Failed to update job listing.");
    }
  }

  async function handleVerifyEmployer(employer) {
    const error = validateEmployerDecision({ action: "verify", employer });
    if (error) {
      toast.error(error);
      return;
    }

    try {
      await apiFetch(`/admin/users/${encodeURIComponent(employer.id)}/verify`, {
        method: "PATCH",
        headers: getAdminHeaders(),
        body: {
          isVerified: true,
          verificationStatus: "Verified",
          decisionReason: "",
        },
      });
      setEmployers((prev) =>
        prev.map((item) =>
          item.id === employer.id
            ? { ...item, status: "Verified", decisionReason: "" }
            : item,
        ),
      );
      appendAuditEntry(
        "Employer Verified",
        employer.name,
        `Organization verified (${employer.registrationNo || "N/A"}).`,
      );
      toast.success(`${employer.name} has been verified.`);
    } catch (err) {
      toast.error(err.message || "Failed to verify employer.");
    }
  }

  function openRejectEmployerModal(employer) {
    if (employer.status === "Rejected") {
      toast.error("This employer organization has already been rejected.");
      return;
    }

    setActionModal({
      key: `reject-employer-${employer.id}-${Date.now()}`,
      type: "rejectEmployer",
      record: employer,
      title: "Reject employer verification",
      description:
        "Record why this organization could not be verified on TalentBridge LK.",
      targetName: employer.name,
      targetMeta: `${employer.email} • ${employer.location} • Reg. ${employer.registrationNo}`,
      confirmLabel: "Confirm rejection",
      presets: REASON_PRESETS.rejectEmployer,
    });
  }

  function openSuspendUserModal(user) {
    if (user.isCurrentAdmin || user.role === "Admin") {
      toast.error(
        "Administrator accounts are protected and cannot be suspended here.",
      );
      return;
    }
    if (user.status === "Suspended") {
      toast.error("This user account is already suspended.");
      return;
    }

    setActionModal({
      key: `suspend-user-${user.id}-${Date.now()}`,
      type: "suspendUser",
      record: user,
      title: "Suspend user account",
      description:
        "Suspended accounts cannot apply for internships or post listings until reactivated.",
      targetName: user.name,
      targetMeta: `${user.email} • ${user.role} • ${user.affiliation}`,
      confirmLabel: "Confirm suspension",
      presets: REASON_PRESETS.suspendUser,
    });
  }

  async function handleReactivateUser(user) {
    const error = validateUserAction({ action: "reactivate", user });
    if (error) {
      toast.error(error);
      return;
    }

    try {
      await apiFetch(`/admin/users/${encodeURIComponent(user.id)}/active`, {
        method: "PATCH",
        headers: getAdminHeaders(),
        body: { isActive: true, suspensionReason: "" },
      });
      setUsers((prev) =>
        prev.map((item) =>
          item.id === user.id
            ? { ...item, status: "Active", suspensionReason: "" }
            : item,
        ),
      );
      appendAuditEntry(
        "User Reactivated",
        user.name,
        "Account reviewed and reactivated by administrator.",
      );
      toast.success(`Reactivated ${user.name}.`);
    } catch (err) {
      toast.error(err.message || "Failed to reactivate user.");
    }
  }

  async function handleConfirmModalAction(reason) {
    if (!actionModal) return;
    const { type, record } = actionModal;

    try {
      if (type === "removeJob") {
        await apiFetch(`/admin/jobs/${record.id}/status`, {
          method: "PATCH",
          headers: getAdminHeaders(),
          body: { isOpen: false, reviewStatus: "Rejected", moderationReason: reason },
        });
        setJobs((prev) =>
          prev.map((item) =>
            item.id === record.id
              ? {
                  ...item,
                  status: "Removed",
                  reviewStatus: "Rejected",
                  moderationReason: reason,
                }
              : item,
          ),
        );
        appendAuditEntry(
          record.status === "Pending" ? "Job Rejected" : "Job Removed",
          `${record.title} (${record.employer})`,
          reason,
        );
        toast.success(
          record.status === "Pending"
            ? `Rejected "${record.title}".`
            : `Removed "${record.title}".`,
        );
      } else if (type === "rejectEmployer") {
        const error = validateEmployerDecision({
          action: "reject",
          employer: record,
          reason,
        });
        if (error) {
          toast.error(error);
          return;
        }

        await apiFetch(`/admin/users/${encodeURIComponent(record.id)}/verify`, {
          method: "PATCH",
          headers: getAdminHeaders(),
          body: {
            isVerified: false,
            verificationStatus: "Rejected",
            decisionReason: reason,
          },
        });
        setEmployers((prev) =>
          prev.map((item) =>
            item.id === record.id
              ? { ...item, status: "Rejected", decisionReason: reason }
              : item,
          ),
        );
        appendAuditEntry("Employer Rejected", record.name, reason);
        toast.success(`Rejected verification for ${record.name}.`);
      } else if (type === "suspendUser") {
        const error = validateUserAction({
          action: "suspend",
          user: record,
          reason,
        });
        if (error) {
          toast.error(error);
          return;
        }

        await apiFetch(`/admin/users/${encodeURIComponent(record.id)}/active`, {
          method: "PATCH",
          headers: getAdminHeaders(),
          body: { isActive: false, suspensionReason: reason },
        });
        setUsers((prev) =>
          prev.map((item) =>
            item.id === record.id
              ? { ...item, status: "Suspended", suspensionReason: reason }
              : item,
          ),
        );
        appendAuditEntry("User Suspended", record.name, reason);
        toast.success(`Suspended ${record.name}.`);
      }
      setActionModal(null);
    } catch (err) {
      toast.error(err.message || "Failed to save change to database.");
    }
  }

  const latestAudit = auditLog[0] || null;

  return (
    <main className="relative min-h-[calc(100vh-73px)] w-full overflow-x-hidden bg-[#0d0c15] px-4 py-8 text-slate-100 sm:px-6 sm:py-10 lg:px-10 [font-family:ui-sans-serif,system-ui,sans-serif]">
      {/* Subtle violet top glow matching TalentBridge LK theme */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-violet-950/35 to-transparent"
      />

      <div className="relative mx-auto max-w-7xl space-y-7">
        {/* Page Header */}
        <section className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[#faf9ff] sm:text-4xl">
              Platform administration
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-[#b1afc5] sm:text-[15px]">
              Verify employer organizations, moderate active job listings, and
              monitor system activity.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:pt-1">
            <span className="inline-flex items-center gap-2 rounded-xl border border-violet-500/30 bg-[#161522] px-3.5 py-2.5 text-sm font-medium text-[#bca4ff]">
              <Shield size={16} className="text-violet-400" />
              Administrator
            </span>

            <button
              type="button"
              onClick={handleExportAuditLog}
              className="inline-flex items-center gap-2 rounded-xl border border-[#2c293e] bg-[#161522] px-4 py-2.5 text-sm font-medium text-slate-100 transition hover:border-violet-500/50 hover:bg-[#221c35] focus-visible:outline-2 focus-visible:outline-violet-400"
            >
              <Download size={16} />
              Export audit log
              <span className="rounded-md bg-white/5 px-1.5 py-0.5 text-xs text-slate-400 tabular-nums">
                {auditLog.length}
              </span>
            </button>
          </div>
        </section>

        {/* KPI Cards */}
        <section
          aria-label="Platform statistics"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {/* Total users */}
          <button
            type="button"
            onClick={() => setActiveTab("users")}
            className="flex items-center justify-between rounded-2xl border border-[#2c293e] bg-[#161522] p-5 text-left transition hover:border-violet-500/50 focus-visible:outline-2 focus-visible:outline-violet-400"
          >
            <div>
              <p className="text-xs font-medium text-[#b1afc5]">Total users</p>
              <p className="mt-1.5 text-3xl font-bold text-[#faf9ff] tabular-nums">
                {stats.totalUsers}
              </p>
            </div>
            <span className="grid size-12 place-items-center rounded-xl border border-violet-500/30 bg-violet-500/15 text-[#bca4ff]">
              <Users size={21} />
            </span>
          </button>

          {/* Active jobs */}
          <button
            type="button"
            onClick={() => {
              setActiveTab("jobs");
              setJobStatusFilter("Active");
            }}
            className="flex items-center justify-between rounded-2xl border border-[#2c293e] bg-[#161522] p-5 text-left transition hover:border-violet-500/50 focus-visible:outline-2 focus-visible:outline-violet-400"
          >
            <div>
              <p className="text-xs font-medium text-[#b1afc5]">Active jobs</p>
              <p className="mt-1.5 text-3xl font-bold text-[#faf9ff] tabular-nums">
                {stats.activeJobs}
              </p>
            </div>
            <span className="grid size-12 place-items-center rounded-xl border border-[#2c293e] bg-white/5 text-slate-300">
              <Briefcase size={21} />
            </span>
          </button>

          {/* Applications */}
          <button
            type="button"
            onClick={() => setActiveTab("applications")}
            className="flex items-center justify-between rounded-2xl border border-[#2c293e] bg-[#161522] p-5 text-left transition hover:border-violet-500/40 focus-visible:outline-2 focus-visible:outline-violet-400"
          >
            <div>
              <p className="text-xs font-medium text-[#b1afc5]">Applications</p>
              <p className="mt-1.5 text-3xl font-bold text-[#bca4ff] tabular-nums">
                {stats.applications}
              </p>
            </div>
            <span className="grid size-12 place-items-center rounded-xl border border-violet-500/30 bg-violet-500/15 text-[#bca4ff]">
              <ClipboardList size={21} />
            </span>
          </button>

          {/* Pending job postings */}
          <button
            type="button"
            onClick={() => {
              setActiveTab("jobs");
              setJobStatusFilter("Pending");
            }}
            className="flex items-center justify-between rounded-2xl border border-[#2c293e] bg-[#161522] p-5 text-left transition hover:border-amber-500/40 focus-visible:outline-2 focus-visible:outline-amber-400"
          >
            <div>
              <p className="text-xs font-medium text-[#b1afc5]">
                Pending job postings
              </p>
              <p className="mt-1.5 text-3xl font-bold text-[#f7bc65] tabular-nums">
                {stats.pendingJobs}
              </p>
            </div>
            <span className="grid size-12 place-items-center rounded-xl border border-amber-500/30 bg-amber-500/10 text-[#f7bc65]">
              <ShieldCheck size={21} />
            </span>
          </button>
        </section>

        {/* Tabs & Search Controls */}
        <section className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="tablist"
            aria-label="Admin console sections"
            className="inline-flex w-full flex-wrap gap-1 rounded-2xl border border-[#2c293e] bg-[#161522] p-1.5 sm:w-auto"
          >
            {TABS.map((tab) => {
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`tab-${tab.id}`}
                  role="tab"
                  type="button"
                  aria-selected={isSelected}
                  aria-controls={`panel-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition focus-visible:outline-2 focus-visible:outline-violet-400 sm:flex-none ${
                    isSelected
                      ? "bg-[#7c3aed] text-white shadow-sm shadow-violet-900/50"
                      : "text-[#b1afc5] hover:bg-white/5 hover:text-white"
                  }`}
                >
                  {tab.label}
                  {tab.id === "jobs" && stats.pendingJobs > 0 && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold tabular-nums ${
                        isSelected
                          ? "bg-white/20 text-white"
                          : "bg-amber-500/15 text-[#f7bc65]"
                      }`}
                    >
                      {stats.pendingJobs}
                    </span>
                  )}
                  {tab.id === "employers" && stats.pendingVerifications > 0 && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold tabular-nums ${
                        isSelected
                          ? "bg-white/20 text-white"
                          : "bg-amber-500/15 text-[#f7bc65]"
                      }`}
                    >
                      {stats.pendingVerifications}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="w-full lg:w-80">
            <div className="relative">
              <Search
                size={16}
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={rawFilter}
                maxLength={MAX_FILTER_LENGTH + 1}
                onChange={(event) => setRawFilter(event.target.value)}
                placeholder="Filter records..."
                aria-label="Filter table records"
                className="w-full rounded-xl border border-[#2c293e] bg-[#161522] py-2.5 pr-9 pl-10 text-sm text-white outline-none placeholder:text-slate-500 transition focus:border-violet-500 focus-visible:ring-2 focus-visible:ring-violet-500/40"
              />
              {rawFilter && (
                <button
                  type="button"
                  onClick={() => setRawFilter("")}
                  aria-label="Clear filter"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:bg-white/5 hover:text-white"
                >
                  <X size={15} />
                </button>
              )}
            </div>
            {filterWarning && (
              <p role="alert" className="mt-1 text-xs text-amber-300">
                {filterWarning}
              </p>
            )}
          </div>
        </section>

        {/* Active Tab Panel */}
        <section
          id={`panel-${activeTab}`}
          role="tabpanel"
          aria-labelledby={`tab-${activeTab}`}
          className="overflow-hidden rounded-2xl border border-[#2c293e] bg-[#161522]"
        >
          {/* Secondary status filter bar for Jobs & Employers */}
          {activeTab === "jobs" && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2c293e] px-5 py-3.5">
              <p className="text-xs font-medium text-[#b1afc5]">
                Showing{" "}
                <span className="font-semibold text-white tabular-nums">
                  {filteredJobs.length}
                </span>{" "}
                listing{filteredJobs.length === 1 ? "" : "s"}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {["Pending", "Active", "Removed", "All"].map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setJobStatusFilter(status)}
                    className={`rounded-lg border px-3 py-1 text-xs font-medium transition focus-visible:outline-2 focus-visible:outline-violet-400 ${
                      jobStatusFilter === status
                        ? "border-violet-500/50 bg-violet-500/20 text-[#e0d3ff]"
                        : "border-[#2c293e] bg-[#0d0c15] text-slate-400 hover:text-white"
                    }`}
                  >
                    {status}
                    {status === "Pending" &&
                      jobs.filter((j) => j.status === "Pending").length > 0 && (
                        <span className="ml-1.5 rounded-full bg-amber-500/20 px-1.5 py-0.5 text-[10px] text-amber-300">
                          {jobs.filter((j) => j.status === "Pending").length}
                        </span>
                      )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeTab === "employers" && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2c293e] px-5 py-3.5">
              <p className="text-xs font-medium text-[#b1afc5]">
                Showing{" "}
                <span className="font-semibold text-white tabular-nums">
                  {filteredEmployers.length}
                </span>{" "}
                organization{filteredEmployers.length === 1 ? "" : "s"}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {["All", "Pending", "Verified", "Rejected"].map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setEmployerStatusFilter(status)}
                    className={`rounded-lg border px-3 py-1 text-xs font-medium transition focus-visible:outline-2 focus-visible:outline-violet-400 ${
                      employerStatusFilter === status
                        ? "border-violet-500/50 bg-violet-500/20 text-[#e0d3ff]"
                        : "border-[#2c293e] bg-[#0d0c15] text-slate-400 hover:text-white"
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* JOB MODERATION TABLE */}
          {activeTab === "jobs" && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="border-b border-[#2c293e] bg-[#13121e] text-xs font-medium text-slate-400">
                  <tr>
                    <th scope="col" className="px-6 py-4">
                      Job Title
                    </th>
                    <th scope="col" className="px-6 py-4">
                      Employer
                    </th>
                    <th scope="col" className="px-6 py-4">
                      Location
                    </th>
                    <th scope="col" className="px-6 py-4">
                      Applicants
                    </th>
                    {jobStatusFilter !== "Active" && (
                      <th scope="col" className="px-6 py-4">
                        Status
                      </th>
                    )}
                    <th scope="col" className="px-6 py-4 text-right">
                      Moderation
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2c293e]">
                  {filteredJobs.length === 0 ? (
                    <tr>
                      <td
                        colSpan={jobStatusFilter !== "Active" ? 6 : 5}
                        className="px-6 py-12 text-center"
                      >
                        <p className="text-sm text-[#b1afc5]">
                          No job listings match your current filter.
                        </p>
                        {(rawFilter || jobStatusFilter !== "Active") && (
                          <button
                            type="button"
                            onClick={() => {
                              setRawFilter("");
                              setJobStatusFilter("Active");
                            }}
                            className="mt-3 rounded-lg border border-violet-500/40 bg-violet-500/15 px-3.5 py-1.5 text-xs font-medium text-[#bca4ff] transition hover:bg-violet-500/25"
                          >
                            Reset filters
                          </button>
                        )}
                      </td>
                    </tr>
                  ) : (
                    filteredJobs.map((job) => (
                      <tr
                        key={job.id}
                        className="transition-colors hover:bg-white/[0.02]"
                      >
                        <td className="px-6 py-4">
                          <p className="font-semibold text-[#faf9ff]">
                            {job.title}
                          </p>
                          {job.moderationReason && (
                            <p className="mt-1 text-xs text-rose-300/90">
                              Reason: {job.moderationReason}
                            </p>
                          )}
                        </td>
                        <td className="px-6 py-4 text-[#b1afc5]">
                          {job.employer}
                        </td>
                        <td className="px-6 py-4 text-[#b1afc5]">
                          {job.location}
                        </td>
                        <td className="px-6 py-4 font-semibold text-white tabular-nums">
                          {job.applicants}
                        </td>
                        {jobStatusFilter !== "Active" && (
                          <td className="px-6 py-4">
                            <span
                              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${getStatusBadgeClass(
                                job.status,
                              )}`}
                            >
                              {job.status}
                            </span>
                          </td>
                        )}
                        <td className="px-6 py-4 text-right">
                          {job.status === "Pending" ? (
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleRestoreJob(job)}
                                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-[#60e2b5] transition hover:bg-emerald-500/20 focus-visible:outline-2 focus-visible:outline-emerald-400"
                              >
                                <CheckCircle2 size={13} />
                                Approve &amp; Publish
                              </button>
                              <button
                                type="button"
                                onClick={() => openRemoveJobModal(job)}
                                className="inline-flex items-center justify-center rounded-lg border border-rose-500/25 bg-rose-950/60 px-3 py-1.5 text-xs font-semibold text-rose-300 transition hover:bg-rose-900/70 focus-visible:outline-2 focus-visible:outline-rose-400"
                              >
                                Reject
                              </button>
                            </div>
                          ) : job.status === "Active" ? (
                            <button
                              type="button"
                              onClick={() => openRemoveJobModal(job)}
                              className="inline-flex items-center justify-center rounded-lg border border-rose-500/25 bg-rose-950/60 px-3.5 py-1.5 text-xs font-semibold text-rose-300 transition hover:border-rose-500/45 hover:bg-rose-900/70 focus-visible:outline-2 focus-visible:outline-rose-400"
                            >
                              Remove listing
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleRestoreJob(job)}
                              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-semibold text-[#60e2b5] transition hover:bg-emerald-500/20 focus-visible:outline-2 focus-visible:outline-emerald-400"
                            >
                              <RotateCcw size={13} />
                              Restore listing
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* EMPLOYER VERIFICATION TABLE */}
          {activeTab === "employers" && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="border-b border-[#2c293e] bg-[#13121e] text-xs font-medium text-slate-400">
                  <tr>
                    <th scope="col" className="px-6 py-4">
                      Organization
                    </th>
                    <th scope="col" className="px-6 py-4">
                      Contact Email
                    </th>
                    <th scope="col" className="px-6 py-4">
                      Location
                    </th>
                    <th scope="col" className="px-6 py-4">
                      Status
                    </th>
                    <th scope="col" className="px-6 py-4 text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2c293e]">
                  {filteredEmployers.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center">
                        <p className="text-sm text-[#b1afc5]">
                          No employer organizations match your current filter.
                        </p>
                        {(rawFilter || employerStatusFilter !== "All") && (
                          <button
                            type="button"
                            onClick={() => {
                              setRawFilter("");
                              setEmployerStatusFilter("All");
                            }}
                            className="mt-3 rounded-lg border border-violet-500/40 bg-violet-500/15 px-3.5 py-1.5 text-xs font-medium text-[#bca4ff] transition hover:bg-violet-500/25"
                          >
                            Reset filters
                          </button>
                        )}
                      </td>
                    </tr>
                  ) : (
                    filteredEmployers.map((employer) => (
                      <tr
                        key={employer.id}
                        className="transition-colors hover:bg-white/[0.02]"
                      >
                        <td className="px-6 py-4">
                          <p className="font-semibold text-[#faf9ff]">
                            {employer.name}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-400">
                            {employer.industry} • {employer.registrationNo}
                          </p>
                        </td>
                        <td className="px-6 py-4 text-[#b1afc5]">
                          {employer.email}
                        </td>
                        <td className="px-6 py-4 text-[#b1afc5]">
                          {employer.location}
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${getStatusBadgeClass(
                              employer.status,
                            )}`}
                          >
                            {employer.status}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setReviewEmployer(employer)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-[#2c293e] bg-[#0d0c15] px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-violet-500/40 hover:text-white focus-visible:outline-2 focus-visible:outline-violet-400"
                            >
                              <Eye size={13} />
                              Review
                            </button>

                            {employer.status !== "Verified" && (
                              <button
                                type="button"
                                onClick={() => handleVerifyEmployer(employer)}
                                className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-[#60e2b5] transition hover:bg-emerald-500/20 focus-visible:outline-2 focus-visible:outline-emerald-400"
                              >
                                <CheckCircle2 size={13} />
                                Verify
                              </button>
                            )}

                            {employer.status !== "Rejected" && (
                              <button
                                type="button"
                                onClick={() => openRejectEmployerModal(employer)}
                                className="rounded-lg border border-rose-500/25 bg-rose-950/60 px-3 py-1.5 text-xs font-semibold text-rose-300 transition hover:border-rose-500/45 hover:bg-rose-900/70 focus-visible:outline-2 focus-visible:outline-rose-400"
                              >
                                Reject
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* USERS TABLE */}
          {activeTab === "applications" && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="border-b border-[#2c293e] bg-[#12111d] text-xs font-semibold text-[#b1afc5]">
                  <tr>
                    <th className="px-6 py-3.5">Student</th>
                    <th className="px-6 py-3.5">University</th>
                    <th className="px-6 py-3.5">Job Role</th>
                    <th className="px-6 py-3.5">Company</th>
                    <th className="px-6 py-3.5">Status</th>
                    <th className="px-6 py-3.5 text-right">Applied</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2c293e]">
                  {filteredApplications.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-6 py-10 text-center text-sm text-[#b1afc5]"
                      >
                        No applications found.
                      </td>
                    </tr>
                  ) : (
                    filteredApplications.map((app) => (
                      <tr key={app.id} className="hover:bg-white/[0.02]">
                        <td className="px-6 py-4">
                          <p className="font-semibold text-white">
                            {app.studentName}
                          </p>
                          <p className="text-xs text-[#b1afc5]">
                            {app.studentEmail}
                          </p>
                        </td>
                        <td className="px-6 py-4 text-[#b1afc5]">
                          {app.university}
                        </td>
                        <td className="px-6 py-4 font-medium text-white">
                          {app.jobTitle}
                        </td>
                        <td className="px-6 py-4 text-[#b1afc5]">
                          {app.company}
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${getStatusBadgeClass(
                              app.status,
                            )}`}
                          >
                            {app.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right text-xs text-[#b1afc5]">
                          {app.appliedDate || "—"}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === "users" && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-sm">
                <thead className="border-b border-[#2c293e] bg-[#13121e] text-xs font-medium text-slate-400">
                  <tr>
                    <th scope="col" className="px-6 py-4">
                      Name
                    </th>
                    <th scope="col" className="px-6 py-4">
                      Email
                    </th>
                    <th scope="col" className="px-6 py-4">
                      Role
                    </th>
                    <th scope="col" className="px-6 py-4">
                      Affiliation
                    </th>
                    <th scope="col" className="px-6 py-4">
                      Status
                    </th>
                    <th scope="col" className="px-6 py-4 text-right">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2c293e]">
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center">
                        <p className="text-sm text-[#b1afc5]">
                          No user accounts match your current filter.
                        </p>
                        {rawFilter && (
                          <button
                            type="button"
                            onClick={() => setRawFilter("")}
                            className="mt-3 rounded-lg border border-violet-500/40 bg-violet-500/15 px-3.5 py-1.5 text-xs font-medium text-[#bca4ff] transition hover:bg-violet-500/25"
                          >
                            Clear filter
                          </button>
                        )}
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((user) => (
                      <tr
                        key={user.id}
                        className="transition-colors hover:bg-white/[0.02]"
                      >
                        <td className="px-6 py-4">
                          <p className="font-semibold text-[#faf9ff]">
                            {user.name}
                          </p>
                          {user.suspensionReason && (
                            <p className="mt-1 text-xs text-rose-300/90">
                              Reason: {user.suspensionReason}
                            </p>
                          )}
                        </td>
                        <td className="px-6 py-4 text-[#b1afc5]">
                          {user.email}
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${getRoleBadgeClass(
                              user.role,
                            )}`}
                          >
                            {user.role}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-[#b1afc5]">
                          {user.affiliation}
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${getStatusBadgeClass(
                              user.status,
                            )}`}
                          >
                            {user.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          {user.isCurrentAdmin || user.role === "Admin" ? (
                            <span className="inline-flex items-center gap-1 rounded-lg border border-[#2c293e] bg-[#0d0c15] px-3 py-1.5 text-xs font-medium text-slate-400">
                              <Lock size={12} />
                              Protected
                            </span>
                          ) : user.status === "Active" ? (
                            <button
                              type="button"
                              onClick={() => openSuspendUserModal(user)}
                              className="rounded-lg border border-rose-500/25 bg-rose-950/60 px-3.5 py-1.5 text-xs font-semibold text-rose-300 transition hover:border-rose-500/45 hover:bg-rose-900/70 focus-visible:outline-2 focus-visible:outline-rose-400"
                            >
                              Suspend
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleReactivateUser(user)}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-semibold text-[#60e2b5] transition hover:bg-emerald-500/20 focus-visible:outline-2 focus-visible:outline-emerald-400"
                            >
                              <RotateCcw size={13} />
                              Reactivate
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Latest Audit Activity Strip */}
        <section
          aria-label="Latest audit activity"
          className="flex flex-col gap-2 rounded-2xl border border-[#2c293e] bg-[#161522]/80 px-5 py-3.5 text-xs text-[#b1afc5] sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="min-w-0 truncate">
            {latestAudit ? (
              <>
                <span className="font-semibold text-[#bca4ff]">
                  Latest action:
                </span>{" "}
                {latestAudit.action} —{" "}
                <span className="text-white">{latestAudit.target}</span> (
                {formatDateTime(latestAudit.timestamp)})
              </>
            ) : (
              "No audit events recorded yet."
            )}
          </p>
          <p className="shrink-0 text-slate-500">
            Connected to MongoDB Atlas • Live data
          </p>
        </section>
      </div>

      {/* Validated Reason / Confirmation Modal */}
      {actionModal && (
        <ModerationActionModal
          key={actionModal.key}
          isOpen
          title={actionModal.title}
          description={actionModal.description}
          targetName={actionModal.targetName}
          targetMeta={actionModal.targetMeta}
          confirmLabel={actionModal.confirmLabel}
          presets={actionModal.presets}
          onCancel={() => setActionModal(null)}
          onConfirm={handleConfirmModalAction}
        />
      )}

      {/* Employer Verification Review Modal */}
      <EmployerReviewModal
        employer={reviewEmployer}
        onClose={() => setReviewEmployer(null)}
        onVerify={handleVerifyEmployer}
        onOpenReject={openRejectEmployerModal}
      />
    </main>
  );
}
