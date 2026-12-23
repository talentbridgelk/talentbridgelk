<<<<<<< Updated upstream

import { useEffect, useId, useState } from "react";
=======
import { useEffect, useId, useMemo, useState } from "react";
import { Link } from "react-router-dom";
>>>>>>> Stashed changes
import {
  ArrowRight,
  Building2,
  ChevronDown,
  CircleHelp,
  GraduationCap,
  LifeBuoy,
  Mail,
<<<<<<< Updated upstream
} from "lucide-react";

/* -------------------------------------------------- */
/* FAQ CONTENT                                        */
/* -------------------------------------------------- */

=======
  Search,
  SearchX,
} from "lucide-react";

/* Answers reflect the prototype behaviour described in the project report
   (PDF CVs up to 2 MB, rule-based skill match, demand-ranked roadmap,
   pending / shortlisted / rejected statuses). */
>>>>>>> Stashed changes
const FAQS = {
  students: [
    {
      q: "How do I create a student account?",
      a: "Choose Get started, register with your email and select the student role. After signing in, open My Profile to add your degree, university and skills.",
    },
    {
      q: "How do I apply for an internship?",
      a: "Open a vacancy from the Jobs & Interns page and select Apply. You must be signed in and have a CV uploaded. You can only apply to each vacancy once.",
    },
    {
      q: "What CV format can I upload?",
      a: "Upload a PDF of up to 2 MB from your profile. Other file types and larger files are rejected with an error message.",
    },
    {
      q: "How can I track my applications?",
      a: "Your dashboard lists every application with its current status: pending, shortlisted or rejected. Statuses update when the employer reviews you.",
    },
    {
      q: "How does the Career Roadmap work?",
      a: "We compare the skills on your profile with the skills a vacancy requires, then list what is missing with a learning link. The roadmap ranks missing skills by how many open jobs need them. It is rule-based, not a trained AI model.",
    },
    {
      q: "Can I save jobs for later?",
      a: "Yes. Bookmark any vacancy and revisit it from your saved jobs page.",
    },
  ],
  employers: [
    {
      q: "How do I register as an employer?",
      a: "Register with your company email and select the employer role. You will then see the Employer Dashboard where you can post and manage vacancies.",
    },
    {
      q: "How do I post a vacancy?",
      a: "Open the Post a job tab, enter the title, company, location, type, stipend and required skills (comma separated), then submit. Listed skills power the student skill match.",
    },
    {
      q: "How do I review applicants?",
      a: "Open the Applicants tab to see candidates for your own vacancies, view their CVs, and mark each one as shortlisted or rejected.",
    },
    {
      q: "Can I see applicants for other employers' jobs?",
      a: "No. Access is restricted so each employer only sees applications for jobs they posted.",
    },
    {
      q: "Can I remove a vacancy?",
      a: "Yes, you can delete a vacancy you posted. Administrators can also remove listings that break platform rules.",
    },
  ],
};

/* -------------------------------------------------- */
/* FAQ TABS                                           */
/* -------------------------------------------------- */

const TABS = [
  {
    id: "students",
    label: "Students / Interns",
    icon: GraduationCap,
    blurb: "Accounts, applications and your career roadmap.",
  },
  {
    id: "employers",
    label: "Employers",
    icon: Building2,
    blurb: "Posting jobs and reviewing applicants.",
  },
];

<<<<<<< Updated upstream
/* -------------------------------------------------- */
/* ACCORDION ITEM                                     */
/* -------------------------------------------------- */

function AccordionItem({ q, a, open, onToggle }) {
  const uid = useId();
  const panelId = `${uid}-panel`;
  const btnId = `${uid}-button`;

  return (
    <article
      className={`group overflow-hidden rounded-xl sm:rounded-2xl border transition-all duration-300 ${
        open
          ? "border-violet-500/60 bg-[#1c192b] shadow-lg shadow-violet-950/10"
          : "border-white/10 bg-[#161522] hover:border-violet-500/30"
=======
const DOTTED_BG =
  "bg-[radial-gradient(rgba(255,255,255,0.07)_1px,transparent_1px)] [background-size:18px_18px]";

/* Mountain illustration in the same style as the Roadmap header */
function HeroIllustration() {
  return (
    <svg
      viewBox="0 0 440 190"
      aria-hidden="true"
      className="pointer-events-none h-auto w-full max-w-md select-none"
    >
      <defs>
        <linearGradient id="faq-mt-a" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7c3aed" stopOpacity="0.55" />
          <stop offset="1" stopColor="#7c3aed" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="faq-mt-b" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a78bfa" stopOpacity="0.45" />
          <stop offset="1" stopColor="#7c3aed" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M20 185 L120 85 L170 130 L250 40 L350 140 L420 100 L440 185 Z" fill="url(#faq-mt-a)" />
      <path d="M90 185 L200 95 L270 150 L330 85 L430 185 Z" fill="url(#faq-mt-b)" />
      <path
        d="M30 165 C 90 140, 130 175, 170 150 S 230 110, 250 70"
        fill="none"
        stroke="#e9d5ff"
        strokeWidth="1.6"
        strokeDasharray="4 5"
        strokeLinecap="round"
      />
      <circle cx="70" cy="158" r="5" fill="#0d0c15" stroke="#a78bfa" strokeWidth="2" />
      <circle cx="170" cy="150" r="5" fill="#0d0c15" stroke="#a78bfa" strokeWidth="2" />
      <circle cx="250" cy="48" r="16" fill="#7c3aed" />
      <text
        x="250"
        y="54"
        textAnchor="middle"
        fontSize="18"
        fontWeight="700"
        fill="#fff"
        fontFamily="inherit"
      >
        ?
      </text>
      <g stroke="#a78bfa" strokeWidth="1.5" strokeLinecap="round">
        <path d="M330 30 v8 M326 34 h8" />
        <path d="M385 55 v8 M381 59 h8" />
        <path d="M60 60 v6 M57 63 h6" />
      </g>
    </svg>
  );
}

/* --------------------------- Accordion item --------------------------- */
function AccordionItem({ index, q, a, open, onToggle }) {
  const uid = useId();
  const panelId = `${uid}-panel`;
  const btnId = `${uid}-btn`;

  return (
    <div
      className={`rounded-2xl border bg-[#12101c] transition-colors ${
        open
          ? "border-[#7c3aed]/60 shadow-lg shadow-[#7c3aed]/10"
          : "border-white/10 hover:border-white/20"
>>>>>>> Stashed changes
      }`}
    >
      <h3>
        <button
          id={btnId}
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
<<<<<<< Updated upstream
          className="flex w-full min-h-[60px] sm:min-h-[68px] items-center justify-between gap-3 sm:gap-5 px-4 py-4 sm:px-6 sm:py-5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-violet-400"
        >
          <span className="min-w-0 flex-1 text-sm sm:text-base font-semibold leading-relaxed text-white break-words">
            {q}
          </span>

          <span
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
              open
                ? "rotate-180 bg-violet-500/20 text-violet-300"
                : "bg-white/5 text-slate-400 group-hover:text-violet-300"
            }`}
          >
            <ChevronDown size={18} aria-hidden="true" />
          </span>
        </button>
      </h3>

=======
          className="flex w-full items-center gap-3 rounded-2xl px-4 py-4 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 sm:px-5"
        >
          <span
            className={`grid size-8 shrink-0 place-items-center rounded-lg text-xs font-semibold transition-colors ${
              open ? "bg-[#7c3aed] text-white" : "bg-[#7c3aed]/20 text-violet-300"
            }`}
          >
            {String(index + 1).padStart(2, "0")}
          </span>
          <span className="flex-1 text-sm font-semibold text-white sm:text-base">{q}</span>
          <ChevronDown
            size={18}
            aria-hidden="true"
            className={`shrink-0 text-violet-400 transition-transform duration-300 ${
              open ? "rotate-180" : ""
            }`}
          />
        </button>
      </h3>
>>>>>>> Stashed changes
      <div
        id={panelId}
        role="region"
        aria-labelledby={btnId}
<<<<<<< Updated upstream
        aria-hidden={!open}
        className={`grid transition-all duration-300 ease-in-out motion-reduce:transition-none ${
          open
            ? "grid-rows-[1fr] opacity-100"
            : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <p className="border-t border-white/5 px-4 py-4 sm:px-6 sm:py-5 text-sm leading-7 text-slate-300 break-words">
=======
        className={`grid transition-all duration-300 ease-in-out ${
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <p className="px-4 pb-5 pl-[3.75rem] text-sm leading-relaxed text-slate-300 sm:px-5 sm:pl-[4.25rem]">
>>>>>>> Stashed changes
            {a}
          </p>
        </div>
      </div>
<<<<<<< Updated upstream
    </article>
  );
}

/* -------------------------------------------------- */
/* MAIN FAQ PAGE                                      */
/* -------------------------------------------------- */

export default function FAQ() {
  const [tab, setTab] = useState("students");
  const [openIndex, setOpenIndex] = useState(0);
=======
    </div>
  );
}

/* ------------------------------ Page ------------------------------ */
export default function Faq() {
  const [tab, setTab] = useState("students");
  const [openKey, setOpenKey] = useState("students-0");
  const [query, setQuery] = useState("");
>>>>>>> Stashed changes

  useEffect(() => {
    document.title = "FAQ | TalentBridgeLK";
  }, []);

<<<<<<< Updated upstream
  const switchTab = (id) => {
    setTab(id);
    setOpenIndex(0);
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#0d0c15] px-4 py-10 text-white sm:px-6 sm:py-14 lg:px-8 lg:py-16">

      {/* Background decoration */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-violet-600/10 blur-[100px]"
      />

      <div className="relative mx-auto w-full max-w-4xl">

        {/* HEADER */}
        <header className="mx-auto max-w-2xl text-center">

          <span className="inline-flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/10 px-4 py-2 text-xs sm:text-sm font-medium text-violet-300">
            <LifeBuoy size={15} />
            Help Center
          </span>

          <h1 className="mt-5 text-3xl font-bold leading-tight tracking-tight sm:text-4xl md:text-5xl">
            Frequently asked
            <span className="block text-violet-400">
              questions
            </span>
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-slate-400 sm:text-base">
            Find answers to common questions about accounts,
            applications, career roadmaps and posting jobs.
          </p>

        </header>

        {/* CATEGORY TABS */}
        <div className="mx-auto mt-8 w-full max-w-xl sm:mt-10">

          <div
            role="tablist"
            aria-label="FAQ categories"
            className="grid grid-cols-1 gap-2 rounded-2xl border border-white/10 bg-[#161522] p-2 sm:grid-cols-2"
          >

            {TABS.map(({ id, label, icon: Icon }) => {
              const active = tab === id;

              return (
                <button
                  key={id}
                  id={`tab-${id}`}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  aria-controls="faq-panel"
                  onClick={() => switchTab(id)}
                  className={`flex min-h-12 items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
                    active
                      ? "bg-violet-600 text-white shadow-lg shadow-violet-900/30"
                      : "text-slate-400 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Icon size={19} />
                  <span>{label}</span>
                </button>
              );
            })}

          </div>

        </div>

        {/* FAQ CONTENT */}
        <section
          id="faq-panel"
          role="tabpanel"
          aria-labelledby={`tab-${tab}`}
          className="mt-7 space-y-3 sm:mt-9 sm:space-y-4"
        >

          {FAQS[tab].map((item, i) => (
            <AccordionItem
              key={`${tab}-${i}`}
              q={item.q}
              a={item.a}
              open={openIndex === i}
              onToggle={() =>
                setOpenIndex(openIndex === i ? -1 : i)
              }
            />
          ))}

        </section>

        {/* SUPPORT CTA */}
        <aside className="relative mt-12 overflow-hidden rounded-2xl border border-violet-500/30 bg-gradient-to-br from-[#21183b] via-[#191529] to-[#161522] px-5 py-8 text-center sm:mt-16 sm:px-10 sm:py-10">

          {/* Decorative background */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-violet-500/10 blur-3xl"
          />

          <div className="relative">

            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-400/20 bg-violet-500/15 text-violet-300">
              <LifeBuoy size={28} />
            </div>

            <h2 className="mt-5 text-xl font-bold sm:text-2xl">
              Still have questions?
            </h2>

            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-slate-300 sm:text-base">
              Can't find what you need? Our team is happy
              to help students and employers.
            </p>

            <a
              href="mailto:support@talentbridge.lk"
              className="mt-6 inline-flex min-h-12 w-full max-w-xs items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-1 hover:bg-violet-500 hover:shadow-lg hover:shadow-violet-900/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#191529] sm:w-auto"
            >
              <Mail size={17} />
              Contact support
            </a>

          </div>

        </aside>

        {/* FOOTER */}
        <footer className="mt-8 pb-2 text-center">
          <p className="text-xs text-slate-500 sm:text-sm">
            © {new Date().getFullYear()} TalentBridgeLK.
            All rights reserved.
          </p>
        </footer>

=======
  const activeTab = TABS.find((t) => t.id === tab);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FAQS[tab]
      .map((item, i) => ({ ...item, key: `${tab}-${i}` }))
      .filter((item) => !q || item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q));
  }, [tab, query]);

  const popular = FAQS[tab][0];

  const switchTab = (id) => {
    setTab(id);
    setQuery("");
    setOpenKey(`${id}-0`);
  };

  return (
    <main className="min-h-screen bg-[#0b0913] px-4 pb-16 pt-10 text-white sm:px-6">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <header className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
          <div className="max-w-xl">
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
              Help <span className="text-violet-400">Center</span>
            </h1>
            <p className="mt-3 text-slate-300">
              Quick answers about accounts, applications, roadmaps and posting jobs.
            </p>
          </div>
          <div className="hidden w-full max-w-sm justify-end md:flex lg:max-w-md">
            <HeroIllustration />
          </div>
        </header>

        {/* Category tabs */}
        <div
          role="tablist"
          aria-label="FAQ categories"
          className="mt-8 grid grid-cols-1 gap-2 rounded-2xl border border-white/10 bg-[#12101c] p-2 sm:grid-cols-2"
        >
          {TABS.map(({ id, label, icon: Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => switchTab(id)}
                className={`flex items-center justify-center gap-2.5 rounded-xl px-4 py-3.5 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
                  active
                    ? "bg-[#7c3aed] text-white shadow-lg shadow-[#7c3aed]/25"
                    : "text-slate-300 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon size={17} aria-hidden="true" /> {label}
              </button>
            );
          })}
        </div>
        <p className="mt-3 px-1 text-sm text-slate-400">{activeTab.blurb}</p>

        {/* Main grid */}
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_22rem]">
          {/* Questions card */}
          <section
            role="tabpanel"
            aria-label={activeTab.label}
            className="overflow-hidden rounded-3xl border border-white/10 bg-[#0f0d18]"
          >
            <div className="flex flex-col gap-3 border-b border-white/10 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
              <h2 className="flex items-center gap-2.5 text-lg font-semibold">
                <CircleHelp size={20} className="text-violet-300" aria-hidden="true" />
                Common questions
              </h2>
              <span className="text-sm text-slate-400" aria-live="polite">
                {items.length} question{items.length === 1 ? "" : "s"}
              </span>
            </div>

            <div className={`${DOTTED_BG} space-y-3 p-4 sm:p-6`}>
              <div className="relative">
                <Search
                  size={17}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search questions..."
                  aria-label="Search questions"
                  className="w-full rounded-xl border border-white/10 bg-[#12101c] py-2.5 pl-10 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-[#7c3aed] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7c3aed]/40"
                />
              </div>

              {items.length > 0 ? (
                items.map((item, i) => (
                  <AccordionItem
                    key={item.key}
                    index={i}
                    q={item.q}
                    a={item.a}
                    open={openKey === item.key}
                    onToggle={() => setOpenKey(openKey === item.key ? "" : item.key)}
                  />
                ))
              ) : (
                <div className="flex flex-col items-center rounded-2xl border border-dashed border-white/10 bg-[#12101c]/70 px-6 py-12 text-center">
                  <SearchX size={32} className="text-slate-500" aria-hidden="true" />
                  <p className="mt-3 font-semibold">No matching questions</p>
                  <p className="mt-1 text-sm text-slate-400">
                    Try different keywords or contact support below.
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* Side column */}
          <aside className="space-y-6">
            <div className="rounded-3xl border border-white/10 bg-[#0f0d18] p-6">
              <h2 className="text-lg font-semibold">Quick links</h2>

              <div className="mt-5 flex items-center gap-4">
                <div className="grid size-16 shrink-0 place-items-center rounded-full border-4 border-white/10 text-sm font-bold text-violet-300">
                  {FAQS[tab].length}
                </div>
                <div>
                  <p className="font-semibold">
                    {FAQS[tab].length} answers in {activeTab.label}
                  </p>
                  <p className="text-sm text-slate-400">Open any question to read more.</p>
                </div>
              </div>

              <div className="my-5 border-t border-white/10" />

              <p className="text-xs font-semibold uppercase tracking-widest text-violet-300">
                Most asked
              </p>
              <p className="mt-2 text-lg font-bold leading-snug">{popular.q}</p>

              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setOpenKey(`${tab}-0`);
                }}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#7c3aed] px-4 py-3 text-sm font-semibold transition hover:bg-violet-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-300"
              >
                Read answer <ArrowRight size={16} aria-hidden="true" />
              </button>

              <Link
                to="/jobs"
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm font-medium text-slate-200 transition hover:border-[#7c3aed]/60 hover:text-white"
              >
                Browse Jobs &amp; Interns
              </Link>
            </div>

            {/* Support CTA */}
            <div className="rounded-3xl border border-[#7c3aed]/40 bg-gradient-to-br from-[#7c3aed]/25 via-[#12101c] to-[#0f0d18] p-6">
              <LifeBuoy size={26} className="text-violet-300" aria-hidden="true" />
              <h2 className="mt-3 text-lg font-semibold">Still have questions?</h2>
              <p className="mt-1 text-sm text-slate-300">
                Can't find what you need? Our team is happy to help students and employers.
              </p>
              {/* TODO: replace with the team's real support address */}
              <a
                href="mailto:support@talentbridge.lk"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#7c3aed] px-5 py-2.5 text-sm font-semibold transition hover:bg-violet-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-300"
              >
                <Mail size={16} aria-hidden="true" /> Contact support
              </a>
            </div>
          </aside>
        </div>
>>>>>>> Stashed changes
      </div>
    </main>
  );
}