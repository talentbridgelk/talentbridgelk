
import { useEffect, useMemo, useState } from "react";
import {
  ChevronDown,
  GraduationCap,
  Building2,
  LifeBuoy,
  Mail,
  Search,
  X,
  ArrowUpRight,
  CircleHelp,
  Sparkles,
  MessageCircle,
} from "lucide-react";

const FAQS = {
  students: [
    {
      q: "How do I create a student account?",
      a: "Choose Get Started, register with your email and select the student role. After signing in, open My Profile to add your degree, university and skills.",
    },
    {
      q: "How do I apply for an internship?",
      a: "Open a vacancy from the Jobs / Interns page and select Apply. You must be signed in and have a CV uploaded. You can only apply to each vacancy once.",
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
      a: "Open the Post a Job tab, enter the title, company, location, type, stipend and required skills (comma separated), then submit. Listed skills power the student skill match.",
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

const TABS = [
  {
    id: "students",
    label: "Students & Interns",
    icon: GraduationCap,
  },
  {
    id: "employers",
    label: "Employers",
    icon: Building2,
  },
];

export default function Faq() {
  const [tab, setTab] = useState("students");
  const [search, setSearch] = useState("");
  const [openItems, setOpenItems] = useState([0]);

  const currentFaqs = FAQS[tab];

  useEffect(() => {
    document.title = "Frequently Asked Questions | TalentBridgeLK";
  }, []);

  const filteredFaqs = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return currentFaqs.map((item, index) => ({
      ...item,
      originalIndex: index,
    }));

    return currentFaqs
      .map((item, index) => ({
        ...item,
        originalIndex: index,
      }))
      .filter(
        (item) =>
          item.q.toLowerCase().includes(query) ||
          item.a.toLowerCase().includes(query)
      );
  }, [currentFaqs, search]);

  const switchTab = (id) => {
    setTab(id);
    setSearch("");
    setOpenItems([0]);
  };

  const toggleItem = (index) => {
    setOpenItems((previous) =>
      previous.includes(index)
        ? previous.filter((item) => item !== index)
        : [...previous, index]
    );
  };

  const expandAll = () => {
    setOpenItems(
      openItems.length === filteredFaqs.length
        ? []
        : filteredFaqs.map((item) => item.originalIndex)
    );
  };

  const allExpanded =
    filteredFaqs.length > 0 &&
    filteredFaqs.every((item) =>
      openItems.includes(item.originalIndex)
    );

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#0d0c15] px-4 py-12 text-white sm:px-6">

      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-violet-700/10 blur-[120px]" />
      <div className="pointer-events-none absolute -right-40 top-96 h-96 w-96 rounded-full bg-purple-600/10 blur-[120px]" />

      <div className="relative mx-auto max-w-4xl">

        {/* Header */}
        <header className="mb-10 text-center">

          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-500/10 px-4 py-2 text-xs font-semibold tracking-wide text-violet-300">
            <Sparkles size={14} />
            HELP CENTER
          </div>

          <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">
            Frequently Asked
            <span className="mt-2 block bg-gradient-to-r from-violet-400 to-purple-300 bg-clip-text text-transparent">
              Questions
            </span>
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-slate-400 sm:text-base">
            Everything you need to know about TalentBridgeLK.
            Find answers about student accounts, internships,
            career roadmaps and employer services.
          </p>

        </header>

        {/* Search */}
        <div className="mx-auto mb-8 max-w-2xl">

          <div className="group flex items-center gap-3 rounded-2xl border border-white/10 bg-[#171624] px-5 py-4 shadow-xl shadow-black/10 transition-all focus-within:border-violet-500/60 focus-within:ring-4 focus-within:ring-violet-500/10">

            <Search
              size={20}
              className="shrink-0 text-violet-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search questions or answers..."
              aria-label="Search frequently asked questions"
              className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
            />

            {search && (
              <button
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X size={18} />
              </button>
            )}

          </div>

          <p className="mt-3 text-center text-xs text-slate-500">
            Search for accounts, CV uploads, applications, jobs and more.
          </p>

        </div>

        {/* Category tabs */}
        <div className="mx-auto mb-8 grid max-w-2xl grid-cols-2 gap-3">

          {TABS.map(({ id, label, icon: Icon }) => {
            const active = tab === id;

            return (
              <button
                key={id}
                type="button"
                onClick={() => switchTab(id)}
                aria-pressed={active}
                className={`group flex items-center justify-center gap-2 rounded-xl border px-3 py-4 text-sm font-semibold transition-all duration-300 sm:gap-3 ${
                  active
                    ? "border-violet-500/50 bg-violet-600 text-white shadow-lg shadow-violet-900/20"
                    : "border-white/10 bg-[#171624] text-slate-400 hover:border-violet-500/40 hover:text-white"
                }`}
              >
                <Icon size={19} />
                <span>{label}</span>

                <span
                  className={`rounded-full px-2 py-0.5 text-xs ${
                    active
                      ? "bg-white/20 text-white"
                      : "bg-white/5 text-slate-400"
                  }`}
                >
                  {FAQS[id].length}
                </span>
              </button>
            );
          })}

        </div>

        {/* FAQ heading and controls */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

          <div>
            <h2 className="text-lg font-bold text-white">
              {tab === "students"
                ? "Student Help Center"
                : "Employer Help Center"}
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              {filteredFaqs.length} questions available
            </p>
          </div>

          <button
            type="button"
            onClick={expandAll}
            disabled={filteredFaqs.length === 0}
            className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-violet-300 transition hover:border-violet-500/40 hover:bg-violet-500/10 disabled:opacity-40"
          >
            {allExpanded ? "Collapse all" : "Expand all"}
            <ChevronDown
              size={15}
              className={`transition-transform ${
                allExpanded ? "rotate-180" : ""
              }`}
            />
          </button>

        </div>

        {/* Accordion list */}
        <section className="space-y-3" aria-label="Frequently asked questions">

          {filteredFaqs.length > 0 ? (
            filteredFaqs.map((item) => {
              const isOpen = openItems.includes(item.originalIndex);

              return (
                <article
                  key={`${tab}-${item.originalIndex}`}
                  className={`group overflow-hidden rounded-2xl border transition-all duration-300 ${
                    isOpen
                      ? "border-violet-500/40 bg-[#191725] shadow-lg shadow-violet-950/10"
                      : "border-white/[0.08] bg-[#151420] hover:border-white/20"
                  }`}
                >

                  <button
                    type="button"
                    onClick={() => toggleItem(item.originalIndex)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left sm:px-6"
                  >

                    <div className="flex items-center gap-4">

                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${
                          isOpen
                            ? "bg-violet-500/20 text-violet-300"
                            : "bg-white/[0.04] text-slate-500 group-hover:text-violet-300"
                        }`}
                      >
                        <CircleHelp size={18} />
                      </div>

                      <span className="text-sm font-semibold leading-6 text-slate-100 sm:text-base">
                        {item.q}
                      </span>

                    </div>

                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
                        isOpen
                          ? "rotate-180 bg-violet-500/20 text-violet-300"
                          : "bg-white/5 text-slate-400"
                      }`}
                    >
                      <ChevronDown size={17} />
                    </div>

                  </button>

                  <div
                    className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out ${
                      isOpen
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="ml-[60px] mr-5 border-t border-white/[0.07] pb-5 pt-4 sm:ml-[68px] sm:mr-6">
                        <p className="text-sm leading-7 text-slate-400">
                          {item.a}
                        </p>
                      </div>
                    </div>
                  </div>

                </article>
              );
            })
          ) : (

            /* Empty search state */
            <div className="rounded-2xl border border-white/10 bg-[#171624] px-6 py-14 text-center">

              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-400">
                <Search size={25} />
              </div>

              <h3 className="text-lg font-semibold">
                No questions found
              </h3>

              <p className="mt-2 text-sm text-slate-400">
                We couldn't find anything matching "{search}".
                Try another keyword.
              </p>

              <button
                onClick={() => setSearch("")}
                className="mt-5 rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold transition hover:bg-violet-500"
              >
                Clear search
              </button>

            </div>

          )}

        </section>

        {/* Support section */}
        <section className="relative mt-12 overflow-hidden rounded-3xl border border-violet-500/20 bg-gradient-to-br from-[#251644] via-[#191527] to-[#151420] p-7 text-center sm:p-10">

          <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-violet-500/10 blur-3xl" />

          <div className="relative">

            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-400/20 bg-violet-500/10 text-violet-300">
              <LifeBuoy size={27} />
            </div>

            <h2 className="mt-5 text-2xl font-bold">
              Still have questions?
            </h2>

            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-slate-400">
              Can't find what you're looking for?
              Our support team is here to help students
              and employers with their questions.
            </p>

            <a
              href="mailto:support@talentbridge.lk"
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-900/30 transition-all hover:-translate-y-1 hover:bg-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300"
            >
              <Mail size={17} />
              Contact Support
              <ArrowUpRight size={16} />
            </a>

            <p className="mt-5 text-xs text-slate-500">
              TalentBridgeLK · Connecting Talent with Opportunities
            </p>

          </div>
        </section>

        {/* Footer */}
        <footer className="mt-10 border-t border-white/[0.06] pt-6 text-center">
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} TalentBridgeLK. All rights reserved.
          </p>
        </footer>

      </div>
    </main>
  );
}
