import { useEffect, useId, useState } from "react";
import { ChevronDown, GraduationCap, Building2, LifeBuoy, Mail } from "lucide-react";

/* ------------------------------------------------------------------ */
/* FAQ content — answers reflect the implemented prototype behaviour   */
/* (PDF CVs up to 2 MB, rule-based skill match, demand-ranked roadmap, */
/* pending / shortlisted / rejected statuses).                         */
/* ------------------------------------------------------------------ */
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

const TABS = [
  { id: "students", label: "Students / Interns", icon: GraduationCap },
  { id: "employers", label: "Employers", icon: Building2 },
];

/* --------------------------- Accordion item --------------------------- */
function AccordionItem({ q, a, open, onToggle }) {
  const uid = useId();
  const panelId = `${uid}-panel`;
  const btnId = `${uid}-btn`;

  return (
    <div
      className={`rounded-2xl border bg-[#161522] transition-colors ${
        open ? "border-[#7c3aed]/60" : "border-white/10 hover:border-white/20"
      }`}
    >
      <h3>
        <button
          id={btnId}
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
          className="flex w-full items-center justify-between gap-4 rounded-2xl px-5 py-4 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
        >
          <span className="text-sm font-medium text-white sm:text-base">{q}</span>
          <ChevronDown
            size={18}
            aria-hidden
            className={`shrink-0 text-violet-400 transition-transform duration-300 ${
              open ? "rotate-180" : ""
            }`}
          />
        </button>
      </h3>
      {/* grid-rows 0fr -> 1fr gives a smooth height animation without measuring */}
      <div
        id={panelId}
        role="region"
        aria-labelledby={btnId}
        className={`grid transition-all duration-300 ease-in-out ${
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <p className="px-5 pb-5 text-sm leading-relaxed text-slate-300">{a}</p>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------ Page ------------------------------ */
export default function Faq() {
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
    <main className="min-h-screen bg-[#0d0c15] px-4 py-10 text-white sm:px-6">
      <div className="mx-auto max-w-3xl">
        <header className="text-center">
          <h1 className="text-3xl font-bold sm:text-4xl">
            Frequently asked <span className="text-violet-400">questions</span>
          </h1>
          <p className="mt-2 text-slate-400">
            Quick answers about accounts, applications, roadmaps and posting jobs.
          </p>
        </header>

        {/* Category tabs */}
        <div
          role="tablist"
          aria-label="FAQ categories"
          className="mx-auto mt-8 flex w-full max-w-md rounded-xl border border-white/10 bg-[#161522] p-1"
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
                className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  active ? "bg-[#7c3aed] text-white" : "text-slate-400 hover:text-white"
                }`}
              >
                <Icon size={15} aria-hidden /> {label}
              </button>
            );
          })}
        </div>

        {/* Accordions */}
        <section role="tabpanel" className="mt-8 space-y-3">
          {FAQS[tab].map((item, i) => (
            <AccordionItem
              key={`${tab}-${i}`}
              q={item.q}
              a={item.a}
              open={openIndex === i}
              onToggle={() => setOpenIndex(openIndex === i ? -1 : i)}
            />
          ))}
        </section>

        {/* Support CTA */}
        <aside className="mt-12 rounded-2xl border border-[#7c3aed]/40 bg-gradient-to-br from-[#7c3aed]/20 to-[#161522] p-6 text-center sm:p-8">
          <LifeBuoy size={28} className="mx-auto text-violet-300" aria-hidden />
          <h2 className="mt-3 text-xl font-semibold">Still have questions?</h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-300">
            Can't find what you need? Our team is happy to help students and employers.
          </p>
          {/* TODO: replace with the team's real support address */}
          <a
            href="mailto:support@talentbridge.lk"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#7c3aed] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-violet-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-300"
          >
            <Mail size={16} aria-hidden /> Contact support
          </a>
        </aside>
      </div>
    </main>
  );
}