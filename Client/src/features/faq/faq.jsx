
import { useEffect, useId, useState } from "react";
import {
  ChevronDown,
  GraduationCap,
  Building2,
  LifeBuoy,
  Mail,
} from "lucide-react";

/* -------------------------------------------------- */
/* FAQ CONTENT                                        */
/* -------------------------------------------------- */

const FAQS = {
  students: [
    {
      q: "How do I create a student account?",
      a: "Choose Get started, register with your email and select the student role. After signing in, open My Profile to add your degree, university and skills.",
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
  },
  {
    id: "employers",
    label: "Employers",
    icon: Building2,
  },
];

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
      }`}
    >
      <h3>
        <button
          id={btnId}
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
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

      <div
        id={panelId}
        role="region"
        aria-labelledby={btnId}
        aria-hidden={!open}
        className={`grid transition-all duration-300 ease-in-out motion-reduce:transition-none ${
          open
            ? "grid-rows-[1fr] opacity-100"
            : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <p className="border-t border-white/5 px-4 py-4 sm:px-6 sm:py-5 text-sm leading-7 text-slate-300 break-words">
            {a}
          </p>
        </div>
      </div>
    </article>
  );
}

/* -------------------------------------------------- */
/* MAIN FAQ PAGE                                      */
/* -------------------------------------------------- */

export default function FAQ() {
  const [tab, setTab] = useState("students");
  const [openIndex, setOpenIndex] = useState(0);

  useEffect(() => {
    document.title = "FAQ | TalentBridgeLK";
  }, []);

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

      </div>
    </main>
  );
}
