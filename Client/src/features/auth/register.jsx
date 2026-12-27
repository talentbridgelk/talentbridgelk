import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { saveUserSkills } from "./userSkills.js";
import {
  ArrowLeft,
  Briefcase,
  Building2,
  Compass,
  Eye,
  EyeOff,
  Globe,
  GraduationCap,
  Lock,
  Mail,
  MapPin,
  Phone,
  Sparkles,
  User,
  UserPlus,
} from "lucide-react";

const ACCOUNT_TYPES = [
  {
    id: "student",
    label: "Student",
    icon: GraduationCap,
  },
  {
    id: "employer",
    label: "Employer",
    icon: Briefcase,
  },
];

const EDUCATION_LEVELS = [
  "Undergraduate",
  "Recent Graduate",
  "HND / Diploma Student",
  "Career Switcher",
];

const CAREER_TRACKS = [
  "Frontend Developer",
  "DevOps Engineer",
  "Data Analyst",
  "Machine Learning",
  "Other / Exploring",
];

const INDUSTRIES = [
  "Software & IT Services",
  "Data & AI",
  "FinTech & Banking",
  "E-commerce & Digital",
  "Telecommunications",
  "Other",
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[+]?[\d\s()-]{9,15}$/;
const URL_PATTERN = /^https?:\/\/.+\..+/i;

const INITIAL_FORM = {
  fullName: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
  university: "",
  educationLevel: EDUCATION_LEVELS[0],
  careerTrack: CAREER_TRACKS[0],
  skills: "",
  companyName: "",
  companyLocation: "",
  industry: INDUSTRIES[0],
  website: "",
  agreeTerms: false,
};

function getPasswordStrength(value) {
  if (!value) return null;

  let score = 0;
  if (value.length >= 8) score += 1;
  if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score += 1;
  if (/\d/.test(value)) score += 1;
  if (/[^A-Za-z0-9]/.test(value)) score += 1;

  if (value.length < 6 || score <= 1) {
    return { label: "Weak", color: "bg-rose-500", text: "text-rose-400", width: "w-1/3" };
  }
  if (score <= 2) {
    return { label: "Medium", color: "bg-amber-500", text: "text-amber-400", width: "w-2/3" };
  }
  return { label: "Strong", color: "bg-emerald-500", text: "text-emerald-400", width: "w-full" };
}

function GoogleIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 shrink-0">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.4c-.2 1.2-.9 2.3-2 3l3.2 2.5c1.9-1.7 3-4.3 3-7.3 0-.7-.1-1.4-.2-2.1H12z"
      />
      <path
        fill="#34A853"
        d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 .9-3.4.9-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6C4.7 19.7 8.1 22 12 22z"
      />
      <path
        fill="#FBBC05"
        d="M6.4 13.9c-.2-.6-.3-1.2-.3-1.9s.1-1.3.3-1.9V7.5H3.1C2.4 8.9 2 10.4 2 12s.4 3.1 1.1 4.5l3.3-2.6z"
      />
      <path
        fill="#4285F4"
        d="M12 6c1.5 0 2.8.5 3.9 1.5l2.9-2.9C17 3 14.7 2 12 2 8.1 2 4.7 4.3 3.1 7.5l3.3 2.6C7.2 7.8 9.4 6 12 6z"
      />
    </svg>
  );
}

function getInputClassName(hasError, hasRightToggle = false) {
  return `w-full rounded-lg border bg-gray-950 py-2.5 ${
    hasRightToggle ? "pr-11" : "pr-4"
  } pl-10 text-sm text-white outline-none placeholder:text-gray-500 transition focus-visible:ring-2 ${
    hasError
      ? "border-rose-500/80 focus:border-rose-500 focus-visible:ring-rose-500/30"
      : "border-gray-800 focus:border-violet-500 focus-visible:ring-violet-500/40"
  }`;
}

export default function Register() {
  const location = useLocation();
  const navigate = useNavigate();
  const initialRole =
    location.state?.accountType === "employer" ? "employer" : "student";

  const [accountType, setAccountType] = useState(initialRole);
  const [form, setForm] = useState(INITIAL_FORM);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});

  const passwordStrength = getPasswordStrength(form.password);

  function handleRoleChange(nextRole) {
    setAccountType(nextRole);
    setErrors({});
  }

  function handleChange(event) {
    const { name, type, value, checked } = event.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  }

  function validateForm() {
    const nextErrors = {};

    if (!form.fullName.trim()) {
      nextErrors.fullName = "Please enter your full name.";
    } else if (form.fullName.trim().length < 2) {
      nextErrors.fullName = "Full name must be at least 2 characters.";
    }

    const trimmedEmail = form.email.trim();
    if (!trimmedEmail) {
      nextErrors.email = "Please enter your email address.";
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (form.phone.trim() && !PHONE_PATTERN.test(form.phone.trim())) {
      nextErrors.phone = "Enter a valid phone number (e.g. +94 77 123 4567).";
    }

    if (accountType === "student") {
      if (!form.university.trim()) {
        nextErrors.university = "Please enter your university or institute.";
      }
    } else {
      if (!form.companyName.trim()) {
        nextErrors.companyName = "Please enter your company or organization name.";
      }
      if (!form.companyLocation.trim()) {
        nextErrors.companyLocation = "Please enter your company location.";
      }
      if (form.website.trim() && !URL_PATTERN.test(form.website.trim())) {
        nextErrors.website = "Enter a valid URL starting with https:// or http://.";
      }
    }

    if (!form.password) {
      nextErrors.password = "Please create a password.";
    } else if (form.password.length < 8) {
      nextErrors.password = "Password must be at least 8 characters.";
    }

    if (!form.confirmPassword) {
      nextErrors.confirmPassword = "Please confirm your password.";
    } else if (form.confirmPassword !== form.password) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }

    if (!form.agreeTerms) {
      nextErrors.agreeTerms = "Please accept the terms to continue.";
    }

    return nextErrors;
  }

  function handleSubmit(event) {
    event.preventDefault();

    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      toast.error("Please fix the highlighted fields.");
      return;
    }

    setErrors({});
    const roleLabel = accountType === "employer" ? "Employer" : "Student";
    const skillsSaved =
      accountType !== "student" ||
      saveUserSkills(form.email.trim(), form.skills);
    toast.success(
      `${roleLabel} account details validated for ${form.email.trim()} (demo mode — connect backend API to save).`,
    );
    if (!skillsSaved) {
      toast.error("Your skills could not be saved in this browser.");
    }

    setForm((prev) => ({
      ...prev,
      password: "",
      confirmPassword: "",
    }));
    navigate("/login");
  }

  function handleGoogleSignup() {
    const roleLabel = accountType === "employer" ? "Employer" : "Student";
    toast(
      `Google sign-up selected for ${roleLabel} (demo mode — connect Google OAuth / Firebase to authenticate).`,
      { icon: "ℹ️" },
    );
  }

  return (
    <main className="relative min-h-[calc(100vh-73px)] w-full overflow-x-hidden bg-gray-950 px-4 py-10 text-gray-100 sm:px-6 sm:py-14">
      {/* Subtle background glow matching Home & Login */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-gradient-to-b from-violet-950/60 to-transparent"
      />

      <div className="relative mx-auto w-full max-w-2xl">
        <Link
          to="/login"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-400 transition-colors hover:text-violet-300 focus-visible:outline-2 focus-visible:outline-violet-400"
        >
          <ArrowLeft size={16} />
          Back to Log In
        </Link>

        <section
          aria-labelledby="register-heading"
          className="rounded-2xl border border-gray-800 bg-gray-900/90 p-6 shadow-2xl shadow-black/40 backdrop-blur-sm sm:p-8"
        >
          {/* Brand & heading */}
          <div className="text-center">
            <div className="mx-auto mb-4 grid size-12 place-items-center rounded-xl bg-violet-600 text-lg font-bold text-white shadow-lg shadow-violet-900/50">
              TB
            </div>

            <h1
              id="register-heading"
              className="text-2xl font-bold tracking-tight text-white"
            >
              Create your account
            </h1>

            <p className="mx-auto mt-2 max-w-md text-sm text-gray-400">
              Join TalentBridge{" "}
              <span className="font-medium text-violet-400">LK</span> as a{" "}
              {accountType === "employer"
                ? "verified employer to post internships and connect with emerging Sri Lankan talent."
                : "student or graduate to apply for internships and follow a guided career roadmap."}
            </p>
          </div>

          {/* Account type toggle */}
          <div
            role="group"
            aria-label="Account type"
            className="mx-auto mt-6 grid max-w-sm grid-cols-2 gap-2 rounded-xl border border-gray-800 bg-gray-950 p-1"
          >
            {ACCOUNT_TYPES.map(({ id, label, icon: Icon }) => {
              const isSelected = accountType === id;

              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleRoleChange(id)}
                  className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-violet-400 ${
                    isSelected
                      ? "bg-violet-600 text-white shadow-sm"
                      : "text-slate-400 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Icon size={16} />
                  {label}
                </button>
              );
            })}
          </div>

          {/* Register form */}
          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
            {/* Common Details */}
            <div className="grid gap-4 sm:grid-cols-2">
              {/* Full Name */}
              <div className="sm:col-span-2">
                <label
                  htmlFor="register-full-name"
                  className="mb-1.5 block text-sm font-medium text-gray-200"
                >
                  Full name
                </label>

                <div className="relative">
                  <User
                    size={16}
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-gray-500"
                  />
                  <input
                    id="register-full-name"
                    name="fullName"
                    type="text"
                    autoComplete="name"
                    value={form.fullName}
                    onChange={handleChange}
                    placeholder={
                      accountType === "employer"
                        ? "e.g. Nimal Perera (HR Manager)"
                        : "e.g. Kasun Silva"
                    }
                    aria-invalid={Boolean(errors.fullName)}
                    aria-describedby={
                      errors.fullName ? "register-full-name-error" : undefined
                    }
                    className={getInputClassName(Boolean(errors.fullName))}
                  />
                </div>

                {errors.fullName && (
                  <p
                    id="register-full-name-error"
                    role="alert"
                    className="mt-1.5 text-xs text-rose-400"
                  >
                    {errors.fullName}
                  </p>
                )}
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="register-email"
                  className="mb-1.5 block text-sm font-medium text-gray-200"
                >
                  Email address
                </label>

                <div className="relative">
                  <Mail
                    size={16}
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-gray-500"
                  />
                  <input
                    id="register-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder={
                      accountType === "employer"
                        ? "hr@company.lk"
                        : "you@university.ac.lk"
                    }
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={
                      errors.email ? "register-email-error" : undefined
                    }
                    className={getInputClassName(Boolean(errors.email))}
                  />
                </div>

                {errors.email && (
                  <p
                    id="register-email-error"
                    role="alert"
                    className="mt-1.5 text-xs text-rose-400"
                  >
                    {errors.email}
                  </p>
                )}
              </div>

              {/* Phone */}
              <div>
                <label
                  htmlFor="register-phone"
                  className="mb-1.5 block text-sm font-medium text-gray-200"
                >
                  Phone number{" "}
                  <span className="text-xs font-normal text-gray-500">
                    (Optional)
                  </span>
                </label>

                <div className="relative">
                  <Phone
                    size={16}
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-gray-500"
                  />
                  <input
                    id="register-phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="+94 77 123 4567"
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={
                      errors.phone ? "register-phone-error" : undefined
                    }
                    className={getInputClassName(Boolean(errors.phone))}
                  />
                </div>

                {errors.phone && (
                  <p
                    id="register-phone-error"
                    role="alert"
                    className="mt-1.5 text-xs text-rose-400"
                  >
                    {errors.phone}
                  </p>
                )}
              </div>
            </div>

            {/* Role-specific Profile Details */}
            <div className="rounded-xl border border-gray-800 bg-gray-950/50 p-4">
              <h2 className="mb-3 text-xs font-semibold tracking-wider text-violet-300 uppercase">
                {accountType === "employer"
                  ? "Organization details"
                  : "Education & career preferences"}
              </h2>

              {accountType === "student" ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {/* University / Institute */}
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="register-university"
                      className="mb-1.5 block text-sm font-medium text-gray-200"
                    >
                      University / Institute
                    </label>

                    <div className="relative">
                      <GraduationCap
                        size={16}
                        aria-hidden="true"
                        className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-gray-500"
                      />
                      <input
                        id="register-university"
                        name="university"
                        type="text"
                        value={form.university}
                        onChange={handleChange}
                        placeholder="e.g. Open University of Sri Lanka"
                        aria-invalid={Boolean(errors.university)}
                        aria-describedby={
                          errors.university
                            ? "register-university-error"
                            : undefined
                        }
                        className={getInputClassName(Boolean(errors.university))}
                      />
                    </div>

                    {errors.university && (
                      <p
                        id="register-university-error"
                        role="alert"
                        className="mt-1.5 text-xs text-rose-400"
                      >
                        {errors.university}
                      </p>
                    )}
                  </div>

                  {/* Education Level */}
                  <div>
                    <label
                      htmlFor="register-education-level"
                      className="mb-1.5 block text-sm font-medium text-gray-200"
                    >
                      Current status
                    </label>

                    <select
                      id="register-education-level"
                      name="educationLevel"
                      value={form.educationLevel}
                      onChange={handleChange}
                      className="w-full rounded-lg border border-gray-800 bg-gray-950 px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-violet-500 focus-visible:ring-2 focus-visible:ring-violet-500/40"
                    >
                      {EDUCATION_LEVELS.map((level) => (
                        <option key={level} value={level}>
                          {level}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Preferred Career Track */}
                  <div>
                    <label
                      htmlFor="register-career-track"
                      className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-gray-200"
                    >
                      <Compass size={14} className="text-violet-400" />
                      Preferred roadmap track
                    </label>

                    <select
                      id="register-career-track"
                      name="careerTrack"
                      value={form.careerTrack}
                      onChange={handleChange}
                      className="w-full rounded-lg border border-gray-800 bg-gray-950 px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-violet-500 focus-visible:ring-2 focus-visible:ring-violet-500/40"
                    >
                      {CAREER_TRACKS.map((track) => (
                        <option key={track} value={track}>
                          {track}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Skills */}
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="register-skills"
                      className="mb-1.5 block text-sm font-medium text-gray-200"
                    >
                      Key skills{" "}
                      <span className="text-xs font-normal text-gray-500">
                        (Optional, comma-separated)
                      </span>
                    </label>

                    <div className="relative">
                      <Sparkles
                        size={16}
                        aria-hidden="true"
                        className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-gray-500"
                      />
                      <input
                        id="register-skills"
                        name="skills"
                        type="text"
                        value={form.skills}
                        onChange={handleChange}
                        placeholder="e.g. HTML, React, SQL, Python, Git"
                        className={getInputClassName(false)}
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {/* Company Name */}
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="register-company-name"
                      className="mb-1.5 block text-sm font-medium text-gray-200"
                    >
                      Company / Organization name
                    </label>

                    <div className="relative">
                      <Building2
                        size={16}
                        aria-hidden="true"
                        className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-gray-500"
                      />
                      <input
                        id="register-company-name"
                        name="companyName"
                        type="text"
                        autoComplete="organization"
                        value={form.companyName}
                        onChange={handleChange}
                        placeholder="e.g. CloudNova Technologies"
                        aria-invalid={Boolean(errors.companyName)}
                        aria-describedby={
                          errors.companyName
                            ? "register-company-name-error"
                            : undefined
                        }
                        className={getInputClassName(Boolean(errors.companyName))}
                      />
                    </div>

                    {errors.companyName && (
                      <p
                        id="register-company-name-error"
                        role="alert"
                        className="mt-1.5 text-xs text-rose-400"
                      >
                        {errors.companyName}
                      </p>
                    )}
                  </div>

                  {/* Location */}
                  <div>
                    <label
                      htmlFor="register-company-location"
                      className="mb-1.5 block text-sm font-medium text-gray-200"
                    >
                      Location / City
                    </label>

                    <div className="relative">
                      <MapPin
                        size={16}
                        aria-hidden="true"
                        className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-gray-500"
                      />
                      <input
                        id="register-company-location"
                        name="companyLocation"
                        type="text"
                        value={form.companyLocation}
                        onChange={handleChange}
                        placeholder="e.g. Colombo, Kandy, Remote"
                        aria-invalid={Boolean(errors.companyLocation)}
                        aria-describedby={
                          errors.companyLocation
                            ? "register-company-location-error"
                            : undefined
                        }
                        className={getInputClassName(
                          Boolean(errors.companyLocation),
                        )}
                      />
                    </div>

                    {errors.companyLocation && (
                      <p
                        id="register-company-location-error"
                        role="alert"
                        className="mt-1.5 text-xs text-rose-400"
                      >
                        {errors.companyLocation}
                      </p>
                    )}
                  </div>

                  {/* Industry */}
                  <div>
                    <label
                      htmlFor="register-industry"
                      className="mb-1.5 block text-sm font-medium text-gray-200"
                    >
                      Industry
                    </label>

                    <select
                      id="register-industry"
                      name="industry"
                      value={form.industry}
                      onChange={handleChange}
                      className="w-full rounded-lg border border-gray-800 bg-gray-950 px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-violet-500 focus-visible:ring-2 focus-visible:ring-violet-500/40"
                    >
                      {INDUSTRIES.map((industry) => (
                        <option key={industry} value={industry}>
                          {industry}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Website */}
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="register-website"
                      className="mb-1.5 block text-sm font-medium text-gray-200"
                    >
                      Company website or LinkedIn{" "}
                      <span className="text-xs font-normal text-gray-500">
                        (Optional)
                      </span>
                    </label>

                    <div className="relative">
                      <Globe
                        size={16}
                        aria-hidden="true"
                        className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-gray-500"
                      />
                      <input
                        id="register-website"
                        name="website"
                        type="url"
                        value={form.website}
                        onChange={handleChange}
                        placeholder="https://company.lk"
                        aria-invalid={Boolean(errors.website)}
                        aria-describedby={
                          errors.website ? "register-website-error" : undefined
                        }
                        className={getInputClassName(Boolean(errors.website))}
                      />
                    </div>

                    {errors.website && (
                      <p
                        id="register-website-error"
                        role="alert"
                        className="mt-1.5 text-xs text-rose-400"
                      >
                        {errors.website}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Password Fields */}
            <div className="grid gap-4 sm:grid-cols-2">
              {/* Password */}
              <div>
                <label
                  htmlFor="register-password"
                  className="mb-1.5 block text-sm font-medium text-gray-200"
                >
                  Password
                </label>

                <div className="relative">
                  <Lock
                    size={16}
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-gray-500"
                  />
                  <input
                    id="register-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Min. 8 characters"
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={
                      errors.password ? "register-password-error" : undefined
                    }
                    className={getInputClassName(Boolean(errors.password), true)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-gray-400 transition hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-violet-400"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>

                {passwordStrength && (
                  <div className="mt-2">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-800">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${passwordStrength.color} ${passwordStrength.width}`}
                      />
                    </div>
                    <p className={`mt-1 text-xs ${passwordStrength.text}`}>
                      Strength: {passwordStrength.label}
                    </p>
                  </div>
                )}

                {errors.password && (
                  <p
                    id="register-password-error"
                    role="alert"
                    className="mt-1.5 text-xs text-rose-400"
                  >
                    {errors.password}
                  </p>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label
                  htmlFor="register-confirm-password"
                  className="mb-1.5 block text-sm font-medium text-gray-200"
                >
                  Confirm password
                </label>

                <div className="relative">
                  <Lock
                    size={16}
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-gray-500"
                  />
                  <input
                    id="register-confirm-password"
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    placeholder="Re-enter password"
                    aria-invalid={Boolean(errors.confirmPassword)}
                    aria-describedby={
                      errors.confirmPassword
                        ? "register-confirm-password-error"
                        : undefined
                    }
                    className={getInputClassName(
                      Boolean(errors.confirmPassword),
                      true,
                    )}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={
                      showConfirmPassword ? "Hide password" : "Show password"
                    }
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-gray-400 transition hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-violet-400"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={16} />
                    ) : (
                      <Eye size={16} />
                    )}
                  </button>
                </div>

                {errors.confirmPassword && (
                  <p
                    id="register-confirm-password-error"
                    role="alert"
                    className="mt-1.5 text-xs text-rose-400"
                  >
                    {errors.confirmPassword}
                  </p>
                )}
              </div>
            </div>

            {/* Terms checkbox */}
            <div>
              <label className="flex cursor-pointer items-start gap-2.5 text-sm text-gray-400 select-none">
                <input
                  type="checkbox"
                  name="agreeTerms"
                  checked={form.agreeTerms}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.agreeTerms)}
                  aria-describedby={
                    errors.agreeTerms ? "register-terms-error" : undefined
                  }
                  className="mt-0.5 size-4 rounded border-gray-700 bg-gray-950 accent-violet-600 focus-visible:outline-2 focus-visible:outline-violet-400"
                />
                <span>
                  I agree to the TalentBridge LK{" "}
                  <button
                    type="button"
                    onClick={() =>
                      toast("Terms of Service will be published soon.", {
                        icon: "ℹ️",
                      })
                    }
                    className="font-medium text-violet-400 hover:text-violet-300"
                  >
                    Terms of Service
                  </button>{" "}
                  and{" "}
                  <button
                    type="button"
                    onClick={() =>
                      toast("Privacy Policy will be published soon.", {
                        icon: "ℹ️",
                      })
                    }
                    className="font-medium text-violet-400 hover:text-violet-300"
                  >
                    Privacy Policy
                  </button>
                  .
                </span>
              </label>

              {errors.agreeTerms && (
                <p
                  id="register-terms-error"
                  role="alert"
                  className="mt-1.5 text-xs text-rose-400"
                >
                  {errors.agreeTerms}
                </p>
              )}
            </div>

            {/* Submit button */}
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-900/30 transition hover:bg-violet-500 focus-visible:ring-2 focus-visible:ring-violet-300 focus-visible:outline-none"
            >
              <UserPlus size={16} />
              Create {accountType === "employer" ? "Employer" : "Student"} Account
            </button>
          </form>

          {/* Divider */}
          <div className="my-5 flex items-center gap-3" aria-hidden="true">
            <span className="h-px flex-1 bg-gray-800" />
            <span className="text-xs font-medium tracking-wider text-gray-500 uppercase">
              or
            </span>
            <span className="h-px flex-1 bg-gray-800" />
          </div>

          {/* Continue with Google */}
          <button
            type="button"
            onClick={handleGoogleSignup}
            className="flex w-full items-center justify-center gap-3 rounded-lg border border-gray-700 bg-gray-950 px-4 py-2.5 text-sm font-medium text-gray-100 transition hover:border-gray-600 hover:bg-white/5 focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:outline-none"
          >
            <GoogleIcon />
            Continue with Google
          </button>

          {/* Footer prompt */}
          <p className="mt-6 border-t border-gray-800 pt-5 text-center text-sm text-gray-400">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-medium text-violet-400 transition-colors hover:text-violet-300 focus-visible:outline-2 focus-visible:outline-violet-400"
            >
              Log In
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}
