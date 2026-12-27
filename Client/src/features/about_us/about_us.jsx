import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  Compass,
  Map,
  ShieldCheck,
  Sparkles,
  Sun,
  Users,
  Zap,
} from "lucide-react";
import { apiFetch } from "../../api.js";
import { useAuth } from "../auth/authState.js";

const TEAM = [
  {
    name: "R.R.N.K. Munasinghe",
    role: "Team Member",
    bio: "Dedicated to building innovative solutions that connect Sri Lankan IT undergraduates with the right career opportunities.",
    initials: "RM",
    avatarClass: "from-violet-600 to-purple-700",
  },
  {
    name: "S.D.I.M. Gunawardhana",
    role: "Team Member",
    bio: "Committed to crafting seamless user experiences and ensuring the platform delivers real value to every graduate who uses it.",
    initials: "SG",
    avatarClass: "from-purple-600 to-fuchsia-700",
  },
  {
    name: "M.R. Jayasinha",
    role: "Team Member",
    bio: "Focused on reliable backend systems and data pipelines that keep job listings accurate, timely, and accessible.",
    initials: "MJ",
    avatarClass: "from-indigo-600 to-violet-700",
  },
  {
    name: "K.A.S.S. Karunathilake",
    role: "Team Member",
    bio: "Works on curating quality internship and job content while maintaining strong relationships with Sri Lankan tech companies.",
    initials: "KK",
    avatarClass: "from-violet-500 to-indigo-700",
  },
  {
    name: "I.G.A.P. Lakthilina",
    role: "Team Member",
    bio: "Drives the vision of the platform forward, ensuring every feature aligns with the needs of Sri Lankan undergraduates.",
    initials: "IL",
    avatarClass: "from-purple-500 to-violet-800",
  },
  {
    name: "U.G.K.L. Senarathna",
    role: "Group Mentor",
    bio: "Guides the team with academic and technical mentorship to keep TalentBridge LK focused on real student outcomes.",
    initials: "GS",
    avatarClass: "from-violet-400 to-purple-700",
    isMentor: true,
  },
];

const VALUES = [
  {
    icon: Sun,
    title: "Transparency",
    desc: "Every listing is reviewed and approved before appearing to students. No spam, no ghost listings.",
  },
  {
    icon: Users,
    title: "Community First",
    desc: "Built for Sri Lankan undergraduates. Every feature is designed around the real challenges fresh graduates face.",
  },
  {
    icon: Zap,
    title: "Actionable Guidance",
    desc: "Roadmaps show you the exact skills to build at each step so you can apply with confidence, not guesswork.",
  },
  {
    icon: ShieldCheck,
    title: "Trust & Safety",
    desc: "CV uploads and application statuses stay protected inside the platform with role-based access control.",
  },
];

export default function AboutUs() {
  const { currentUser, isEmployer, isStudent } = useAuth();
  const [counts, setCounts] = useState({
    jobs: null,
    companies: null,
    roadmaps: null,
    loading: true,
  });

  useEffect(() => {
    document.title = "About Us | TalentBridgeLK";
  }, []);

  useEffect(() => {
    let active = true;

    async function loadStats() {
      const [jobsRes, tracksRes] = await Promise.allSettled([
        apiFetch("/jobs"),
        apiFetch("/roadmap/tracks"),
      ]);

      if (!active) return;

      const jobsList =
        jobsRes.status === "fulfilled" && Array.isArray(jobsRes.value)
          ? jobsRes.value
          : null;
      const tracksList =
        tracksRes.status === "fulfilled" && Array.isArray(tracksRes.value)
          ? tracksRes.value
          : null;

      const companyCount = jobsList
        ? new Set(
            jobsList
              .map((job) => job?.company?.trim().toLowerCase())
              .filter(Boolean)
          ).size
        : null;

      setCounts({
        jobs: jobsList ? jobsList.length : null,
        companies: companyCount,
        roadmaps: tracksList ? tracksList.length : null,
        loading: false,
      });
    }

    loadStats();
    return () => {
      active = false;
    };
  }, []);

  const stats = [
    {
      label: "Open Listings",
      value: counts.loading ? "…" : counts.jobs !== null ? String(counts.jobs) : "—",
      icon: Briefcase,
      to: "/jobs",
      hint: "Browse active roles",
    },
    {
      label: "Hiring Companies",
      value:
        counts.loading
          ? "…"
          : counts.companies !== null
            ? String(counts.companies)
            : "—",
      icon: Building2,
      to: "/jobs",
      hint: "View verified openings",
    },
    {
      label: "Career Roadmaps",
      value:
        counts.loading
          ? "…"
          : counts.roadmaps !== null
            ? String(counts.roadmaps)
            : "—",
      icon: Map,
      to: isEmployer ? "/employer" : "/roadmap",
      hint: isEmployer ? "Employer portal" : "Explore learning paths",
    },
    {
      label: "Founded",
      value: "2026",
      icon: Sparkles,
      to: null,
      hint: "Built in Sri Lanka",
    },
  ];

  const coverLinks = [
    { label: "Approved internship & entry-level job listings", to: "/jobs" },
    {
      label: "Step-by-step career roadmaps & study plans",
      to: isEmployer ? "/employer" : "/roadmap",
    },
    {
      label: "Skill gap matching against real job requirements",
      to: isEmployer ? "/employer" : "/roadmap",
    },
    {
      label: "Secure CV upload & live application tracking",
      to: isStudent ? "/dashboard" : isEmployer ? "/employer" : "/jobs",
    },
    {
      label: "Employer job posting & applicant review portal",
      to: isEmployer ? "/employer" : "/signup",
    },
    { label: "Help center & frequently asked questions", to: "/faq" },
  ];

  const primaryCta = isEmployer
    ? { label: "Go to Employer Portal", to: "/employer" }
    : { label: "Browse Jobs & Interns", to: "/jobs" };

  const secondaryCta = isEmployer
    ? { label: "Browse Jobs & Interns", to: "/jobs" }
    : currentUser
      ? { label: "Explore Roadmaps", to: "/roadmap" }
      : { label: "Create Free Account", to: "/signup" };

  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-[#0d0c15] text-left text-slate-100">
      {/* Hero */}
      <section className="bg-[radial-gradient(ellipse_at_top,#322047_0%,#181425_45%,#0d0c15_78%)] px-4 pt-16 pb-12 text-center sm:px-6 sm:pt-20 sm:pb-16">
        <div className="mx-auto max-w-3xl">
          <span className="inline-block rounded-full border border-violet-500/40 bg-violet-500/10 px-3.5 py-1 text-xs font-medium uppercase tracking-widest text-violet-300">
            About TalentBridge LK
          </span>
          <h1 className="mt-6 text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
            Bridging the gap between{" "}
            <span className="bg-gradient-to-r from-violet-400 to-purple-500 bg-clip-text text-transparent">
              talent &amp; opportunity
            </span>{" "}
            in Sri Lanka
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">
            TalentBridge LK was born out of frustration. Finding quality
            internships and entry-level tech jobs in Sri Lanka was scattered,
            unreliable, and overwhelming. We built the platform we wished
            existed as undergraduates.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-16 px-4 pb-20 sm:px-6 sm:space-y-20">
        {/* Live Stats Strip */}
        <section aria-label="Platform statistics">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {stats.map(({ label, value, icon: Icon, to, hint }) => {
              const cardClass =
                "group flex flex-col items-center justify-center rounded-xl border border-white/10 bg-[#161522] px-4 py-6 text-center transition-colors hover:border-violet-400/40 hover:bg-violet-500/[0.06] focus-visible:outline-2 focus-visible:outline-violet-400";

              const content = (
                <>
                  <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-violet-500/15 text-violet-400">
                    <Icon size={18} aria-hidden="true" />
                  </div>
                  <span className="text-3xl font-bold tracking-tight bg-gradient-to-r from-violet-400 to-purple-400 bg-clip-text text-transparent sm:text-4xl">
                    {value}
                  </span>
                  <span className="mt-1 text-sm font-medium text-slate-200">
                    {label}
                  </span>
                  <span className="mt-0.5 text-xs text-slate-500 group-hover:text-violet-300 transition-colors">
                    {hint}
                  </span>
                </>
              );

              return to ? (
                <Link key={label} to={to} className={cardClass}>
                  {content}
                </Link>
              ) : (
                <div key={label} className={cardClass}>
                  {content}
                </div>
              );
            })}
          </div>
        </section>

        {/* Mission & Coverage */}
        <section className="grid items-center gap-8 lg:grid-cols-[1.2fr_1fr] lg:gap-12">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-violet-400">
              Why we built this
            </span>
            <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
              Our Mission
            </h2>
            <p className="mt-4 text-sm leading-7 text-slate-400 sm:text-base">
              We want every Sri Lankan IT undergraduate to walk into their first
              internship or job interview fully prepared — knowing exactly what
              skills to build, which companies are hiring right now, and how to
              track every application in one place.
            </p>
            <p className="mt-4 text-sm leading-7 text-slate-400 sm:text-base">
              TalentBridge LK brings together approved listings from Sri Lankan
              tech employers, pairs them with interactive career roadmaps and
              free learning guides, and delivers a clean, distraction-free
              experience tailored for fresh graduates.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#161522] p-6 sm:p-7">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-500/15 text-violet-400">
                <Compass size={20} aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-semibold text-white">What we cover</h3>
                <p className="text-xs text-slate-500">Jump straight into a feature</p>
              </div>
            </div>
            <ul className="space-y-2">
              {coverLinks.map(({ label, to }) => (
                <li key={label}>
                  <Link
                    to={to}
                    className="group flex items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-sm text-slate-300 transition-colors hover:bg-violet-500/10 hover:text-white focus-visible:outline-2 focus-visible:outline-violet-400"
                  >
                    <span className="flex items-center gap-2.5">
                      <CheckCircle2
                        size={16}
                        aria-hidden="true"
                        className="shrink-0 text-violet-400"
                      />
                      {label}
                    </span>
                    <ArrowRight
                      size={14}
                      aria-hidden="true"
                      className="shrink-0 text-slate-600 transition-all group-hover:translate-x-0.5 group-hover:text-violet-400"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Values */}
        <section>
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-bold text-white sm:text-3xl">
              What we stand for
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Principles guiding every feature we ship
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="rounded-xl border border-white/10 bg-[#161522] p-5 transition-colors hover:border-violet-400/30 sm:p-6"
              >
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-violet-500/15 text-violet-400">
                  <Icon size={20} aria-hidden="true" />
                </div>
                <h3 className="font-semibold text-white">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Team */}
        <section>
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-bold text-white sm:text-3xl">
              Meet the team
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              The people building a better career future for Sri Lankan graduates
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {TEAM.map(({ name, role, bio, initials, avatarClass, isMentor }) => (
              <article
                key={name}
                className={`flex flex-col rounded-xl border bg-[#161522] p-6 transition-colors hover:border-violet-400/40 ${
                  isMentor ? "border-violet-500/30" : "border-white/10"
                }`}
              >
                <div className="mb-4 flex items-center gap-3.5">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${avatarClass} text-sm font-bold text-white ring-2 ring-violet-500/20`}
                  >
                    {initials}
                  </div>
                  <div className="min-w-0">
                    <h3 className="truncate text-[0.95rem] font-semibold text-white">
                      {name}
                    </h3>
                    <span
                      className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-medium ${
                        isMentor
                          ? "bg-violet-500/20 text-violet-300"
                          : "text-violet-400"
                      }`}
                    >
                      {role}
                    </span>
                  </div>
                </div>
                <p className="flex-1 text-sm leading-relaxed text-slate-400">
                  {bio}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* CTA — matches Home page CTA styling */}
        <section>
          <div className="mx-auto max-w-3xl rounded-2xl border border-violet-400/25 bg-gradient-to-r from-[#251b37] to-[#322047] px-6 py-10 text-center sm:px-12 sm:py-12">
            <h2 className="text-2xl font-bold text-white sm:text-3xl">
              Ready to find your next opportunity?
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-violet-100/80">
              Explore verified internships, entry-level roles, and guided career
              roadmaps from Sri Lankan tech teams — all in one place.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link
                to={primaryCta.to}
                className="inline-flex items-center gap-2 rounded-lg bg-[#7c3aed] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#6d28d9] focus-visible:outline-2 focus-visible:outline-white"
              >
                {primaryCta.label} <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link
                to={secondaryCta.to}
                className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#161522]/70 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:border-violet-300/40 hover:bg-[#161522] focus-visible:outline-2 focus-visible:outline-violet-300"
              >
                {secondaryCta.label}
              </Link>
              <Link
                to="/"
                className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-5 py-3 text-sm font-medium text-violet-100/80 transition hover:border-white/25 hover:text-white focus-visible:outline-2 focus-visible:outline-violet-300"
              >
                Back to Home
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
