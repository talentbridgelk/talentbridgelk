import { useEffect, useState } from "react";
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
import { apiFetch } from "../../api.js";

function getInitials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("") || "TB";
}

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

  const [rating, setRating] = useState(0);
  const [feedbackName, setFeedbackName] = useState("");
  const [feedbackRole, setFeedbackRole] = useState("Student");
  const [feedbackOrg, setFeedbackOrg] = useState("");
  const [feedback, setFeedback] = useState("");
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewsError, setReviewsError] = useState("");

  useEffect(() => {
    let active = true;
    setReviewsLoading(true);
    setReviewsError("");
    apiFetch("/feedback")
      .then((data) => {
        if (!active) return;
        setReviews(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (!active) return;
        setReviewsError(err.message || "Unable to load feedback.");
      })
      .finally(() => {
        if (active) setReviewsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    if (!rating) {
      toast.error("Please select a star rating.");
      return;
    }
    setSubmittingFeedback(true);
    try {
      const created = await apiFetch("/feedback", {
        method: "POST",
        body: {
          name: feedbackName,
          role: feedbackRole,
          universityOrCompany: feedbackOrg,
          rating,
          message: feedback,
        },
      });
      setReviews((prev) => [created, ...prev]);
      toast.success("Thank you for your feedback!");
      setFeedbackName("");
      setFeedbackRole("Student");
      setFeedbackOrg("");
      setFeedback("");
      setRating(0);
    } catch (err) {
      toast.error(err.message || "Failed to submit feedback.");
    } finally {
      setSubmittingFeedback(false);
    }
  };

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
    <main className="min-h-screen w-full overflow-x-hidden bg-[#0d0c15] text-left text-slate-100">
      {/* Hero */}
      <section className="bg-[radial-gradient(ellipse_at_top,#322047_0%,#181425_45%,#0d0c15_78%)] px-4 pt-16 pb-12 text-center sm:px-6 sm:pt-20 sm:pb-16">
        <span className="inline-block rounded-full border border-violet-500/40 bg-violet-500/10 px-3 py-1 text-xs text-violet-300">
          For Sri Lankan students and graduates
        </span>
        <h1 className="mt-6 text-3xl font-bold tracking-tight leading-tight sm:text-5xl lg:text-6xl">
          Meet Talentbridge <span className="text-violet-400">LK</span>
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-slate-400">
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
            className="flex-1 rounded-lg border border-white/10 bg-[#161522] px-4 py-3 text-sm outline-none placeholder:text-slate-400 focus:border-violet-500 focus-visible:ring-2 focus-visible:ring-violet-500/50"
          />
          <button
            onClick={handleSearch}
            className="flex items-center justify-center gap-2 rounded-lg bg-[#7c3aed] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#6d28d9] focus-visible:ring-2 focus-visible:ring-violet-300"
          >
            <Search size={16} /> Search
          </button>
        </div>
      </section>

      {/* Trending */}
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <h2 className="mb-4 text-sm font-semibold text-slate-300">
          Trending internships / jobs
        </h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {TRENDING.map((role) => (
            <button
              key={role}
              onClick={() => goToJobs(role)}
              className="rounded-lg border border-white/10 bg-[#161522] px-4 py-3 text-sm text-slate-200 transition hover:border-violet-400/50 hover:bg-violet-500/10 hover:text-white focus-visible:ring-2 focus-visible:ring-violet-500/50"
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
              className="rounded-xl border border-white/10 bg-[#161522] p-5 sm:p-6 motion-safe:transition-colors hover:border-violet-400/30"
            >
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-violet-500/15 text-violet-400">
                <Icon size={18} />
              </div>
              <h3 className="font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-slate-400">{text}</p>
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
              className="rounded-xl border border-white/10 bg-[#161522] p-5 sm:p-6 motion-safe:transition-colors hover:border-violet-400/30 text-center"
            >
              <Icon className="mx-auto mb-3 text-violet-400" size={22} />
              <h3 className="text-sm font-semibold">
                {i + 1}. {title}
              </h3>
              <p className="mt-1 text-xs text-slate-400">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/*Add Animation to the Testimonials section*/}
      <style>
        {`
      @keyframes testimonial-scroll {
        from {
          transform: translateX(0);
        }
        to {
          transform: translateX(-50%);
        }
      }

      @keyframes testimonial-scroll-reverse {
        from {
          transform: translateX(-50%);
        }
        to {
          transform: translateX(0);
        }
      }

      .animate-testimonial-scroll {
        animation: testimonial-scroll 40s linear infinite;
      }

      .animate-testimonial-scroll-reverse {
        animation: testimonial-scroll-reverse 45s linear infinite;
      }

      @media (prefers-reduced-motion: reduce) {
        .animate-testimonial-scroll,
        .animate-testimonial-scroll-reverse {
          animation: none;
        }
      }
    `}
      </style>
      {/* Testimonials Section */}
      <section className="relative overflow-hidden bg-[#0d0c15] pt-20 pb-6 sm:pt-24 sm:pb-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <div className="mb-14 flex flex-col items-center text-center">
            <span className="rounded-full border border-violet-500/20 bg-violet-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-violet-400">
              Student Experiences
            </span>

            <h2 className="mt-5 text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Trusted by future{" "}
              <span className="bg-gradient-to-r from-violet-400 to-purple-600 bg-clip-text text-transparent">
                professionals
              </span>
            </h2>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-400 sm:text-base">
              Discover how TalentBridge LK helps students and graduates take the
              next step in their career journey.
            </p>
          </div>

          {/* Testimonial Row 1 */}
          <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-[#0d0c15] to-transparent sm:w-24" />
            <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-[#0d0c15] to-transparent sm:w-24" />

            <div className="overflow-hidden">
              {reviewsLoading ? (
                <div className="rounded-2xl border border-white/10 bg-[#161522]/60 px-6 py-12 text-center text-sm text-slate-400">
                  Loading community feedback...
                </div>
              ) : reviewsError ? (
                <div className="rounded-2xl border border-rose-500/30 bg-rose-950/30 px-6 py-12 text-center text-sm text-rose-200">
                  {reviewsError}
                </div>
              ) : reviews.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/10 bg-[#161522]/40 px-6 py-12 text-center text-sm text-slate-400">
                  No feedback yet. Be the first to share your experience below!
                </div>
              ) : (
                <div className="flex w-max animate-testimonial-scroll hover:[animation-play-state:paused] motion-reduce:animate-none">
                  {[1, 2].map((group) => (
                    <div key={group} className="flex gap-5 pr-5">
                      {reviews.map((review) => (
                        <article
                          key={`${group}-${review._id || review.name}`}
                          className="group w-[300px] shrink-0 rounded-2xl border border-white/10 bg-gradient-to-br from-[#1c1928] to-[#0d0c15] p-6 transition duration-300 hover:-translate-y-1 hover:border-violet-500/40 hover:shadow-xl hover:shadow-violet-950/20 sm:w-[340px]"
                        >
                          {/* Rating */}
                          <div className="flex items-center justify-between">
                            <div className="text-sm tracking-widest text-amber-400">
                              {"★".repeat(review.rating)}
                              <span className="text-gray-700">
                                {"★".repeat(5 - review.rating)}
                              </span>
                            </div>

                            <span className="text-3xl font-serif text-violet-500/30">
                              "
                            </span>
                          </div>

                          {/* Review */}
                          <p className="mt-4 min-h-[100px] text-sm leading-7 text-slate-300">
                            {review.message}
                          </p>

                          {/* User */}
                          <div className="mt-6 flex items-center gap-3 border-t border-white/10 pt-5">
                            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-violet-500/30 bg-violet-500/10 text-sm font-bold text-violet-400">
                              {getInitials(review.name)}
                            </div>

                            <div>
                              <h3 className="text-sm font-semibold text-white">
                                {review.name}
                              </h3>
                              <p className="mt-1 text-xs text-slate-400">
                                {review.role}
                                {review.universityOrCompany
                                  ? ` · ${review.universityOrCompany}`
                                  : ""}
                              </p>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Bottom Text */}
          <div className="mt-12 text-center">
            <p className="text-sm text-slate-400">
              Have an experience to share?
              <button
                type="button"
                onClick={() => {
                  document.getElementById("feedback-form")?.scrollIntoView({
                    behavior: "smooth",
                  });
                }}
                className="ml-2 font-medium text-violet-400 transition hover:text-violet-300"
              >
                Share your feedback →
              </button>
            </p>
          </div>
        </div>
      </section>

      {/* Share Feedback */}
      <section id="feedback-form" className="bg-[#0d0c15] px-4 py-12 sm:px-6">
        <div className="mx-auto max-w-7xl rounded-2xl border border-white/10 bg-gradient-to-r from-[#251b37] to-[#161522] p-6 sm:p-10">
          <div className="grid items-center gap-8 md:grid-cols-2">
            {/* Left Content */}
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-violet-400">
                Your Voice Matters
              </span>
              <h2 className="mt-3 text-2xl font-bold text-white sm:text-3xl">
                Share Your Experience
              </h2>
              <p className="mt-3 max-w-md text-sm leading-6 text-slate-400">
                Have you used TalentBridge LK? Share your experience and help
                other students take their next career step.
              </p>
            </div>

            {/* Right Form */}
            <form onSubmit={handleFeedbackSubmit} className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={feedbackName}
                  onChange={(e) => setFeedbackName(e.target.value)}
                  placeholder="Your name"
                  required
                  className="w-full rounded-lg border border-white/15 bg-[#0d0c15]/80 px-4 py-3 text-sm text-white outline-none focus:border-violet-500"
                />
                <select
                  value={feedbackRole}
                  onChange={(e) => setFeedbackRole(e.target.value)}
                  aria-label="Your role"
                  className="w-full rounded-lg border border-white/15 bg-[#0d0c15]/80 px-4 py-3 text-sm text-white outline-none focus:border-violet-500"
                >
                  <option value="Student">Student</option>
                  <option value="Graduate">Graduate</option>
                  <option value="Employer">Employer</option>
                </select>
              </div>

              <input
                type="text"
                value={feedbackOrg}
                onChange={(e) => setFeedbackOrg(e.target.value)}
                placeholder="University or company (optional)"
                className="w-full rounded-lg border border-white/15 bg-[#0d0c15]/80 px-4 py-3 text-sm text-white outline-none focus:border-violet-500"
              />

              <div>
                <p className="mb-2 text-sm text-slate-400">
                  Rate your experience
                </p>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className={`text-2xl transition hover:scale-110 ${
                        star <= rating ? "text-amber-400" : "text-gray-600"
                      }`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="Write your experience..."
                required
                rows={3}
                className="w-full resize-none rounded-lg border border-white/15 bg-[#0d0c15]/80 px-4 py-3 text-sm text-white outline-none focus:border-violet-500"
              />

              <button
                type="submit"
                disabled={!rating || submittingFeedback}
                className="rounded-lg bg-[#7c3aed] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#6d28d9] disabled:opacity-50"
              >
                {submittingFeedback ? "Submitting..." : "Submit Feedback →"}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Call to action */}
      <section className="px-4 pt-6 pb-16 sm:px-6 sm:pb-20">
        <div className="mx-auto max-w-2xl rounded-2xl border border-violet-400/25 bg-gradient-to-r from-[#251b37] to-[#322047] px-6 py-10 sm:px-12 sm:py-12 text-center">
          <h2 className="text-2xl font-bold text-white">
            Ready to start your career journey?
          </h2>
          <p className="mt-2 text-sm text-violet-100">
            Create a free account and find your first opportunity today.
          </p>
          <Link
            to="/login"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#7c3aed] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#6d28d9] focus-visible:ring-2 focus-visible:ring-white"
          >
            Get started <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </main>
  );
}
