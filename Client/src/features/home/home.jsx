import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search,
  Map,
  ClipboardList,
  UserPlus,
  Rocket,
  FileText,
  ArrowRight,
} from "lucide-react";

const TRENDING = ["DevOps Engineer", "Data Analyst", "Machine Learning", "Frontend Developer"];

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
  { icon: UserPlus, title: "1. Create your profile", text: "Add your skills and upload your CV." },
  { icon: Search, title: "2. Find opportunities", text: "Search internships and entry-level jobs." },
  { icon: FileText, title: "3. Apply in one click", text: "Your CV is sent to the employer instantly." },
  { icon: Rocket, title: "4. Grow your skills", text: "Follow your roadmap to qualify for dream roles." },
];

export default function Home() {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    document.title = "TalentBridgeLK | Internships & entry-level jobs in Sri Lanka";
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/jobs?q=${encodeURIComponent(q)}` : "/jobs");
  };

  return (
    <main className="min-h-screen bg-[#0d0c15] text-white">
      {/* Hero */}
      <section className="mx-auto max-w-4xl px-4 pb-12 pt-16 text-center sm:px-6 sm:pt-24">
        <span className="inline-block rounded-full border border-[#7c3aed]/40 bg-[#7c3aed]/15 px-3 py-1 text-xs text-violet-300">
          For Sri Lankan students &amp; graduates
        </span>
        <h1 className="mt-5 text-4xl font-bold sm:text-6xl">
          Meet Talentbridge <span className="text-violet-400">LK</span>
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-slate-400">
          Search for better internships and jobs, and learn exactly what you need to qualify.
        </p>

        <form onSubmit={handleSearch} className="mx-auto mt-8 flex max-w-xl gap-2">
          <div className="relative flex-1">
            <Search
              size={18}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
              aria-hidden
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Find any job or intern you want"
              aria-label="Search jobs"
              className="w-full rounded-xl border border-white/10 bg-[#161522] py-3 pl-10 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-[#7c3aed] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="flex items-center gap-2 rounded-xl bg-[#7c3aed] px-5 py-3 text-sm font-medium transition hover:bg-violet-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-300"
          >
            <Search size={16} aria-hidden /> Search
          </button>
        </form>
        <p className="mt-2 text-xs text-slate-500">Try: React internship</p>
      </section>

      {/* Trending */}
      <section className="mx-auto max-w-5xl px-4 sm:px-6" aria-labelledby="trending-heading">
        <h2 id="trending-heading" className="text-sm font-semibold text-slate-300">
          Trending internships / jobs
        </h2>
        <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
          {TRENDING.map((role) => (
            <Link
              key={role}
              to={`/jobs?q=${encodeURIComponent(role)}`}
              className="rounded-xl border border-white/10 bg-[#161522] px-4 py-3 text-center text-sm text-slate-200 transition hover:border-[#7c3aed]/60 hover:text-white"
            >
              {role}
            </Link>
          ))}
        </div>
      </section>

      {/* Why TalentBridge */}
      <section className="mx-auto mt-16 max-w-5xl px-4 sm:px-6" aria-labelledby="why-heading">
        <h2 id="why-heading" className="text-center text-2xl font-bold">
          Why TalentBridge?
        </h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-2xl border border-white/10 bg-[#161522] p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#7c3aed]/15 text-violet-300">
                <Icon size={18} aria-hidden />
              </div>
              <h3 className="mt-3 font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-slate-400">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto mt-16 max-w-5xl px-4 sm:px-6" aria-labelledby="how-heading">
        <h2 id="how-heading" className="text-center text-2xl font-bold">
          How it works
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-2xl border border-white/10 bg-[#161522] p-5 text-center">
              <Icon size={22} className="mx-auto text-violet-300" aria-hidden />
              <h3 className="mt-3 text-sm font-semibold">{title}</h3>
              <p className="mt-1 text-xs text-slate-400">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto mt-16 max-w-3xl px-4 pb-20 sm:px-6">
        <div className="rounded-3xl bg-gradient-to-r from-[#6d28d9] to-[#8b5cf6] p-8 text-center sm:p-12">
          <h2 className="text-2xl font-bold sm:text-3xl">Ready to start your career journey?</h2>
          <p className="mt-2 text-sm text-violet-100">
            Create a free account and find your first opportunity today.
          </p>
          <Link
            to="/jobs"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#0d0c15] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-black"
          >
            Get started <ArrowRight size={16} aria-hidden />
          </Link>
        </div>
      </section>
    </main>
  );
}