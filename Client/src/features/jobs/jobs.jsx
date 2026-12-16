import { useMemo, useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import {
  Search,
  MapPin,
  Banknote,
  Clock,
  X,
  Briefcase,
  GraduationCap,
  SearchX,
  RotateCcw,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/* Sample data (mirrors the vacancies shown in the final report, Fig 7)*/
/* Replace with GET /api/jobs once the backend is connected.           */
/* ------------------------------------------------------------------ */
const JOBS = [
  {
    id: 1,
    title: "React Intern",
    company: "Test Company",
    location: "Colombo",
    type: "Internship",
    category: "Frontend Developer",
    stipend: 50000,
    skills: ["React", "HTML", "JavaScript"],
    postedDaysAgo: 3,
    description:
      "Join our product team to build responsive interfaces with React. You will pair with senior engineers and ship real features within your first month.",
  },
  {
    id: 2,
    title: "DevOps Engineer",
    company: "XYZ",
    location: "Colombo",
    type: "Full-time Job",
    category: "DevOps Engineer",
    stipend: 120000,
    skills: ["Docker", "Linux", "CI/CD"],
    postedDaysAgo: 5,
    description:
      "Maintain build pipelines and container-based deployments. Experience with Docker and Linux administration is required.",
  },
  {
    id: 3,
    title: "Data Analyst Intern",
    company: "ABC Ltd",
    location: "Kandy",
    type: "Internship",
    category: "Data Analyst",
    stipend: 45000,
    skills: ["Python", "Excel", "SQL"],
    postedDaysAgo: 7,
    description:
      "Support the analytics team with data cleaning, dashboards and weekly reporting. Ideal for final-year students with a data interest.",
  },
  {
    id: 4,
    title: "Frontend Developer Intern",
    company: "AT Digital",
    location: "Colombo",
    type: "Internship",
    category: "Frontend Developer",
    stipend: 50000,
    skills: ["HTML", "CSS", "React"],
    postedDaysAgo: 2,
    description:
      "Turn Figma designs into accessible, responsive pages using Tailwind CSS and React.",
  },
  {
    id: 5,
    title: "Machine Learning Intern",
    company: "Lanka AI Labs",
    location: "Remote",
    type: "Internship",
    category: "Machine Learning",
    stipend: 60000,
    skills: ["Python", "scikit-learn", "Pandas"],
    postedDaysAgo: 9,
    description:
      "Help prototype and evaluate classical ML models on real datasets under the guidance of a research engineer.",
  },
  {
    id: 6,
    title: "Junior Data Analyst",
    company: "Ceylon Insights",
    location: "Galle",
    type: "Full-time Job",
    category: "Data Analyst",
    stipend: 95000,
    skills: ["SQL", "Power BI", "Excel"],
    postedDaysAgo: 12,
    description:
      "Own recurring business reports and ad-hoc analysis for client teams. Graduates welcome.",
  },
];

const TYPES = ["All types", "Internship", "Full-time Job"];
const CATEGORIES = [
  "All",
  "DevOps Engineer",
  "Data Analyst",
  "Machine Learning",
  "Frontend Developer",
];

const formatStipend = (n) => `Rs. ${n.toLocaleString("en-US")}`;
const postedLabel = (d) => (d === 0 ? "Posted today" : `Posted ${d} day${d === 1 ? "" : "s"} ago`);

/* ------------------------------ Card ------------------------------ */
function JobCard({ job, onOpen }) {
  const isIntern = job.type === "Internship";
  const initials = job.company
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <article className="group flex flex-col rounded-2xl border border-white/10 bg-[#161522] p-5 transition hover:-translate-y-0.5 hover:border-[#7c3aed]/60 hover:shadow-lg hover:shadow-[#7c3aed]/10">
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#7c3aed]/15 text-sm font-semibold text-violet-300">
          {initials}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-semibold text-white">{job.title}</h3>
          <p className="truncate text-sm text-slate-400">{job.company}</p>
        </div>
        <span
          className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
            isIntern
              ? "bg-[#7c3aed]/20 text-violet-300"
              : "bg-emerald-500/15 text-emerald-300"
          }`}
        >
          {isIntern ? "Internship" : "Full-time"}
        </span>
      </div>

      <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-slate-400">
        <li className="flex items-center gap-1.5">
          <MapPin size={14} aria-hidden /> {job.location}
        </li>
        <li className="flex items-center gap-1.5">
          <Banknote size={14} aria-hidden /> {formatStipend(job.stipend)}
        </li>
      </ul>

      <div className="mt-4 flex flex-wrap gap-2">
        {job.skills.map((s) => (
          <span
            key={s}
            className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-xs text-slate-300"
          >
            {s}
          </span>
        ))}
      </div>

      <div className="mt-auto flex items-center justify-between pt-5">
        <span className="flex items-center gap-1.5 text-xs text-slate-500">
          <Clock size={12} aria-hidden /> {postedLabel(job.postedDaysAgo)}
        </span>
        <button
          type="button"
          onClick={() => onOpen(job)}
          className="rounded-lg bg-[#7c3aed] px-3.5 py-1.5 text-sm font-medium text-white transition hover:bg-violet-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
        >
          Apply / View Details
        </button>
      </div>
    </article>
  );
}

/* ------------------------------ Modal ----------------------------- */
function JobModal({ job, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const handleApply = () => {
    // TODO: POST /api/applications { job: job.id } (requires signed-in student + CV)
    toast.success(`Application started for ${job.title}`);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={job.title}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#161522] p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-white">{job.title}</h2>
            <p className="text-sm text-slate-400">
              {job.company} · {job.location}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-slate-300">{job.description}</p>

        <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-xl bg-white/5 p-3">
            <dt className="text-xs text-slate-500">Type</dt>
            <dd className="text-slate-200">{job.type}</dd>
          </div>
          <div className="rounded-xl bg-white/5 p-3">
            <dt className="text-xs text-slate-500">Stipend / salary</dt>
            <dd className="text-slate-200">{formatStipend(job.stipend)}</dd>
          </div>
        </dl>

        <div className="mt-5">
          <p className="mb-2 text-xs uppercase tracking-wide text-slate-500">Required skills</p>
          <div className="flex flex-wrap gap-2">
            {job.skills.map((s) => (
              <span key={s} className="rounded-md bg-[#7c3aed]/15 px-2 py-1 text-xs text-violet-300">
                {s}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-white/10 px-4 py-2 text-sm text-slate-300 hover:bg-white/5"
          >
            Close
          </button>
          <button
            type="button"
            onClick={handleApply}
            className="rounded-lg bg-[#7c3aed] px-4 py-2 text-sm font-medium text-white hover:bg-violet-500"
          >
            Apply now
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------ Page ------------------------------ */
export default function Jobs() {
  // Query params let the home page's "Trending" chips link here: /jobs?q=DevOps
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState(params.get("q") ?? "");
  const [type, setType] = useState("All types");
  const [location, setLocation] = useState("All locations");
  const [category, setCategory] = useState("All");
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    document.title = "Jobs / Interns | TalentBridgeLK";
  }, []);

  useEffect(() => {
    const next = new URLSearchParams(params);
    if (query) next.set("q", query);
    else next.delete("q");
    setParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const locations = useMemo(
    () => ["All locations", ...new Set(JOBS.map((j) => j.location))],
    []
  );

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return JOBS.filter((j) => {
      const matchesQuery =
        !q ||
        j.title.toLowerCase().includes(q) ||
        j.company.toLowerCase().includes(q) ||
        j.skills.some((s) => s.toLowerCase().includes(q));
      return (
        matchesQuery &&
        (type === "All types" || j.type === type) &&
        (location === "All locations" || j.location === location) &&
        (category === "All" || j.category === category)
      );
    }).sort((a, b) => a.postedDaysAgo - b.postedDaysAgo);
  }, [query, type, location, category]);

  const reset = () => {
    setQuery("");
    setType("All types");
    setLocation("All locations");
    setCategory("All");
  };

  const selectCls =
    "rounded-xl border border-white/10 bg-[#161522] px-3 py-2.5 text-sm text-slate-200 focus:border-[#7c3aed] focus:outline-none";

  return (
    <main className="min-h-screen bg-[#0d0c15] px-4 py-10 text-white sm:px-6">
      <div className="mx-auto max-w-6xl">
        <header>
          <h1 className="text-3xl font-bold sm:text-4xl">
            Find your next <span className="text-violet-400">opportunity</span>
          </h1>
          <p className="mt-2 text-slate-400">Internships and entry-level jobs in Sri Lanka.</p>
        </header>

        {/* Search + filters */}
        <section aria-label="Search and filters" className="mt-8 space-y-4">
          <div className="flex flex-col gap-3 md:flex-row">
            <div className="relative flex-1">
              <Search
                size={18}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                aria-hidden
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Find any job or intern you want"
                aria-label="Search jobs"
                className="w-full rounded-xl border border-white/10 bg-[#161522] py-2.5 pl-10 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-[#7c3aed] focus:outline-none"
              />
            </div>
            <div className="flex gap-3">
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                aria-label="Opportunity type"
                className={selectCls}
              >
                {TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                aria-label="Location"
                className={selectCls}
              >
                {locations.map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Tech category">
            {CATEGORIES.map((c) => {
              const active = c === category;
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  aria-pressed={active}
                  className={`rounded-full border px-3.5 py-1.5 text-sm transition ${
                    active
                      ? "border-[#7c3aed] bg-[#7c3aed] text-white"
                      : "border-white/10 bg-[#161522] text-slate-300 hover:border-[#7c3aed]/60"
                  }`}
                >
                  {c}
                </button>
              );
            })}
          </div>
        </section>

        {/* Results */}
        <div className="mt-8 flex items-center justify-between text-sm text-slate-400" aria-live="polite">
          <span className="flex items-center gap-2">
            {type === "Full-time Job" ? <Briefcase size={14} /> : <GraduationCap size={14} />}
            {results.length} result{results.length === 1 ? "" : "s"}
          </span>
        </div>

        {results.length > 0 ? (
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((job) => (
              <JobCard key={job.id} job={job} onOpen={setSelected} />
            ))}
          </div>
        ) : (
          <div className="mt-10 flex flex-col items-center rounded-2xl border border-dashed border-white/10 bg-[#161522]/60 px-6 py-14 text-center">
            <SearchX size={36} className="text-slate-500" aria-hidden />
            <h2 className="mt-4 text-lg font-semibold">No matching opportunities</h2>
            <p className="mt-1 max-w-sm text-sm text-slate-400">
              Try a different keyword or clear some filters.
            </p>
            <button
              type="button"
              onClick={reset}
              className="mt-5 flex items-center gap-2 rounded-lg bg-[#7c3aed] px-4 py-2 text-sm font-medium hover:bg-violet-500"
            >
              <RotateCcw size={14} /> Reset filters
            </button>
          </div>
        )}
      </div>

      {selected && <JobModal job={selected} onClose={() => setSelected(null)} />}
    </main>
  );
}