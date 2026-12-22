import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import toast from "react-hot-toast";
import {
  Search,
  Map,
  ClipboardList,
  UserPlus,
  FileText,
  Rocket,
  ArrowRight,
} from "lucide-react";

const TRENDING = [
  "DevOps Engineer",
  "Data Analyst",
  "Machine Learning",
  "Frontend Developer",
];

const FEATURES = [
  {
    icon: Search,
    title: "Smart search",
    text: "Filter internships and jobs by type, location and skills.",
  },
  {
    icon: Map,
    title: "Career roadmap",
    text: "See which skills you are missing and where to learn them.",
  },
  {
    icon: ClipboardList,
    title: "Track applications",
    text: "Follow every application from pending to shortlisted.",
  },
];

const STEPS = [
  {
    icon: UserPlus,
    title: "Create your profile",
    text: "Add your skills and upload your CV.",
  },
  {
    icon: Search,
    title: "Find opportunities",
    text: "Search internships and entry-level jobs.",
  },
  {
    icon: FileText,
    title: "Apply in one click",
    text: "Your CV is sent to the employer instantly.",
  },
  {
    icon: Rocket,
    title: "Grow your skills",
    text: "Follow your roadmap to qualify for your dream role.",
  },
];

export default function Home() {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  const goToJobs = (term) => {
    const q = term.trim();
    navigate(q ? `/jobs?search=${encodeURIComponent(q)}` : "/jobs");
  };

  const handleSearch = () => {
    if (!query.trim()) {
      toast.error("Type a job title or skill to search.");
      return;
    }
    goToJobs(query);
  };

  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-gray-950 text-left text-gray-100">
      {/* Hero */}
      <section className="bg-gradient-to-b from-violet-950/60 to-gray-950 px-4 pt-16 pb-12 text-center sm:px-6 sm:pt-20 sm:pb-16">
        <span className="inline-block rounded-full border border-violet-500/40 bg-violet-500/10 px-3 py-1 text-xs text-violet-300">
          For Sri Lankan students and graduates
        </span>
        <h1 className="mt-6 text-3xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
          Meet Talentbridge <span className="text-violet-500">LK</span>
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-gray-400">
          Search for better internships and jobs, and learn exactly what you
          need to qualify.
        </p>

        <div className="mx-auto mt-8 flex max-w-xl flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            placeholder="Find any job or intern you want"
            aria-label="Search jobs"
            className="flex-1 rounded-lg border border-gray-800 bg-gray-900 px-4 py-3 text-sm outline-none placeholder:text-gray-500 focus:border-violet-500 focus-visible:ring-2 focus-visible:ring-violet-500/50"
          />
          <button
            onClick={handleSearch}
            className="flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-violet-500 focus-visible:ring-2 focus-visible:ring-violet-300"
          >
            <Search size={16} /> Search
          </button>
        </div>
      </section>

      {/* Trending */}
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <h2 className="mb-4 text-sm font-semibold text-gray-300">
          Trending internships / jobs
        </h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {TRENDING.map((role) => (
            <button
              key={role}
              onClick={() => goToJobs(role)}
              className="rounded-lg border border-gray-800 bg-gray-900 px-4 py-3 text-sm text-gray-200 transition hover:border-violet-500 hover:text-white focus-visible:ring-2 focus-visible:ring-violet-500/50"
            >
              {role}
            </button>
          ))}
        </div>
      </section>

      {/* Why TalentBridge */}
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <h2 className="mb-6 text-center text-2xl font-bold">
          Why TalentBridge?
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <div
              key={title}
              className="rounded-xl border border-gray-800 bg-gray-900 p-5"
            >
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-violet-500/15 text-violet-400">
                <Icon size={18} />
              </div>
              <h3 className="font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-gray-400">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <h2 className="mb-6 text-center text-2xl font-bold">How it works</h2>
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <li
              key={title}
              className="rounded-xl border border-gray-800 bg-gray-900 p-5 text-center"
            >
              <Icon className="mx-auto mb-3 text-violet-400" size={22} />
              <h3 className="text-sm font-semibold">
                {i + 1}. {title}
              </h3>
              <p className="mt-1 text-xs text-gray-400">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Call to action */}
      <section className="px-4 pt-6 pb-16 sm:px-6 sm:pb-20">
        <div className="mx-auto max-w-2xl rounded-2xl bg-gradient-to-r from-violet-700 to-violet-500 px-6 py-10 sm:px-12 sm:py-12 text-center">
          <h2 className="text-2xl font-bold text-white">
            Ready to start your career journey?
          </h2>
          <p className="mt-2 text-sm text-violet-100">
            Create a free account and find your first opportunity today.
          </p>
          <Link
            to="/login"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-gray-950 px-5 py-3 text-sm font-medium text-white transition hover:bg-gray-900 focus-visible:ring-2 focus-visible:ring-white"
          >
            Get started <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </main>
  );
}
