import { useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../auth/authState.js'
import {
  ArrowRight,
  Briefcase,
  Building2,
  Check,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  LogIn,
  Mail,
  School,
  Shield,
  User,
  UserPlus,
} from 'lucide-react'

const ACCOUNT_TYPES = [
  { id: 'student', label: 'Student', icon: GraduationCap },
  { id: 'employer', label: 'Employer', icon: Briefcase },
  { id: 'admin', label: 'Admin', icon: Shield },
]

const BENEFITS = {
  student: [
    'Search internships and entry-level jobs',
    'Get a skill-gap career roadmap',
    'Upload one CV and apply in a click',
  ],
  employer: [
    'Post vacancies in minutes',
    'Match students by required skills',
    'Shortlist or reject applicants',
  ],
  admin: [
    'Verify employer organizations',
    'Moderate active job listings',
    'Monitor users and export audit logs',
  ],
}

const VALID_ACCOUNT_IDS = new Set(ACCOUNT_TYPES.map((item) => item.id))

const STRENGTH_LABELS = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong']
const STRENGTH_COLORS = [
  'bg-rose-500',
  'bg-rose-500',
  'bg-amber-500',
  'bg-lime-500',
  'bg-emerald-500',
]

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const INITIAL_FORM = {
  fullName: '',
  organization: '',
  email: '',
  password: '',
  confirmPassword: '',
}

function getPasswordScore(password) {
  if (!password) return 0
  let score = 0
  if (password.length >= 8) score += 1
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1
  if (/\d/.test(password)) score += 1
  if (/[^A-Za-z0-9]/.test(password)) score += 1
  return score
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
  )
}

/* Mountain illustration, same look as the Roadmap header */
function HeroIllustration() {
  return (
    <svg
      viewBox="0 0 440 190"
      aria-hidden="true"
      className="pointer-events-none h-auto w-full max-w-md select-none"
    >
      <defs>
        <linearGradient id="signup-mt-a" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7c3aed" stopOpacity="0.55" />
          <stop offset="1" stopColor="#7c3aed" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="signup-mt-b" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a78bfa" stopOpacity="0.45" />
          <stop offset="1" stopColor="#7c3aed" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d="M20 185 L120 85 L170 130 L250 40 L350 140 L420 100 L440 185 Z"
        fill="url(#signup-mt-a)"
      />
      <path
        d="M90 185 L200 95 L270 150 L330 85 L430 185 Z"
        fill="url(#signup-mt-b)"
      />
      <path
        d="M30 165 C 90 140, 130 175, 170 150 S 230 110, 250 60"
        fill="none"
        stroke="#e9d5ff"
        strokeWidth="1.6"
        strokeDasharray="4 5"
        strokeLinecap="round"
      />
      <circle cx="70" cy="158" r="5" fill="#0b0913" stroke="#a78bfa" strokeWidth="2" />
      <circle cx="170" cy="150" r="5" fill="#0b0913" stroke="#a78bfa" strokeWidth="2" />
      <circle cx="250" cy="52" r="5" fill="#a78bfa" />
      <path
        d="M250 52 V22 L278 30 L250 38"
        fill="#c4b5fd"
        stroke="#c4b5fd"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <g stroke="#a78bfa" strokeWidth="1.5" strokeLinecap="round">
        <path d="M330 30 v8 M326 34 h8" />
        <path d="M385 55 v8 M381 59 h8" />
        <path d="M60 60 v6 M57 63 h6" />
      </g>
    </svg>
  )
}

/* Labelled input with leading icon + error message */
function Field({
  id,
  label,
  icon: Icon,
  error,
  trailing,
  inputClassName = 'pr-4',
  ...inputProps
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-medium text-gray-200"
      >
        {label}
      </label>

      <div className="relative">
        <Icon
          size={16}
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-gray-500"
        />
        <input
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`w-full rounded-xl border bg-[#0b0913] py-2.5 pl-10 text-sm text-white outline-none placeholder:text-gray-500 transition focus-visible:ring-2 ${inputClassName} ${
            error
              ? 'border-rose-500/80 focus:border-rose-500 focus-visible:ring-rose-500/30'
              : 'border-white/10 focus:border-[#7c3aed] focus-visible:ring-[#7c3aed]/40'
          }`}
          {...inputProps}
        />
        {trailing}
      </div>

      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-1.5 text-xs text-rose-400"
        >
          {error}
        </p>
      )}
    </div>
  )
}

export default function Signup() {
  const { signInWithGoogle } = useAuth()
  const location = useLocation()
  const requestedRole = location.state?.accountType
  const initialRole = VALID_ACCOUNT_IDS.has(requestedRole)
    ? requestedRole
    : 'student'

  const [accountType, setAccountType] = useState(initialRole)
  const [form, setForm] = useState(INITIAL_FORM)
  const [agreed, setAgreed] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})

  const isEmployer = accountType === 'employer'
  const isAdminRole = accountType === 'admin'
  const roleLabel = isAdminRole
    ? 'Admin'
    : isEmployer
      ? 'Employer'
      : 'Student'
  const score = useMemo(() => getPasswordScore(form.password), [form.password])

  function updateField(name) {
    return (event) => {
      const value = event.target.value
      setForm((prev) => ({ ...prev, [name]: value }))
      if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }))
    }
  }

  function handleAccountTypeChange(id) {
    setAccountType(id)
    setForm((prev) => ({ ...prev, organization: '' }))
    setErrors((prev) => ({ ...prev, organization: '' }))
  }

  function validateForm() {
    const next = {}
    const email = form.email.trim()

    if (!form.fullName.trim()) next.fullName = 'Please enter your full name.'

    if (isEmployer && !form.organization.trim()) {
      next.organization = 'Please enter your company name.'
    } else if (isAdminRole && !form.organization.trim()) {
      next.organization = 'Please enter your department or team.'
    }

    if (!email) {
      next.email = 'Please enter your email address.'
    } else if (!EMAIL_PATTERN.test(email)) {
      next.email = 'Please enter a valid email address.'
    }

    if (!form.password) {
      next.password = 'Please create a password.'
    } else if (form.password.length < 6) {
      next.password = 'Password must be at least 6 characters.'
    }

    if (!form.confirmPassword) {
      next.confirmPassword = 'Please confirm your password.'
    } else if (form.confirmPassword !== form.password) {
      next.confirmPassword = 'Passwords do not match.'
    }

    if (!agreed) next.terms = 'You must accept the terms to continue.'

    return next
  }

  function handleSubmit(event) {
    event.preventDefault()

    const validationErrors = validateForm()
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      toast.error('Please fix the highlighted fields.')
      return
    }

    setErrors({})
    toast.success(
      isAdminRole
        ? `Admin account request validated for ${form.email.trim()} (demo mode — requires backend approval/API).`
        : `${roleLabel} account validated for ${form.email.trim()} (demo mode — connect backend API to register).`,
    )
    setForm(INITIAL_FORM)
    setAgreed(false)
  }

  async function handleGoogleSignup() {
    const { error } = await signInWithGoogle(accountType)
    if (error) {
      toast.error(error.message || 'Could not start Google sign-up.')
    }
  }

  return (
    <main className="min-h-[calc(100vh-73px)] w-full overflow-x-hidden bg-[#0b0913] px-4 pt-10 pb-16 text-gray-100 sm:px-6">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <header className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
          <div className="max-w-xl">
            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Create your <span className="text-violet-400">account</span>
            </h1>
            <p className="mt-3 text-slate-300">
              {isAdminRole
                ? 'Request an administrator account to verify employers and manage platform activity.'
                : isEmployer
                  ? 'Post internships and find top student talent.'
                  : 'Find internships and build your career roadmap.'}
            </p>
          </div>
          <div className="hidden w-full max-w-sm justify-end md:flex lg:max-w-md">
            <HeroIllustration />
          </div>
        </header>

        {/* Account type bar */}
        <div
          role="group"
          aria-label="Account type"
          className="mt-8 grid grid-cols-3 gap-1.5 rounded-2xl border border-white/10 bg-[#12101c] p-1.5 sm:gap-2 sm:p-2"
        >
          {ACCOUNT_TYPES.map(({ id, label, icon: Icon }) => {
            const isSelected = accountType === id

            return (
              <button
                key={id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => handleAccountTypeChange(id)}
                className={`flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-3 text-xs font-semibold whitespace-nowrap transition focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:outline-none sm:gap-2.5 sm:px-4 sm:py-3.5 sm:text-sm ${
                  isSelected
                    ? 'bg-[#7c3aed] text-white shadow-lg shadow-[#7c3aed]/25'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon size={16} className="shrink-0" aria-hidden="true" />
                {label}
              </button>
            )
          })}
        </div>
        <p className="mt-3 px-1 text-sm text-slate-400">
          Pick the account type that fits you. You can fill in the rest of your
          profile after signing up.
        </p>

        {/* Main grid */}
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_22rem]">
          {/* Form card */}
          <section className="overflow-hidden rounded-3xl border border-white/10 bg-[#0f0d18]">
            <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-4 sm:px-7">
              <h2 className="flex items-center gap-2.5 text-lg font-semibold text-white">
                <UserPlus size={20} className="text-violet-300" aria-hidden="true" />
                Sign up
              </h2>
              <span className="text-sm text-slate-400">{roleLabel}</span>
            </div>

            <div className="bg-[radial-gradient(rgba(255,255,255,0.07)_1px,transparent_1px)] [background-size:18px_18px] p-4 sm:p-8">
              <div className="mx-auto w-full max-w-lg rounded-2xl border border-white/10 bg-[#12101c] p-5 shadow-xl shadow-black/30 sm:p-7">
                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <Field
                    id="signup-name"
                    label="Full name"
                    icon={User}
                    name="fullName"
                    type="text"
                    autoComplete="name"
                    value={form.fullName}
                    onChange={updateField('fullName')}
                    placeholder="Your full name"
                    error={errors.fullName}
                  />

                  <Field
                    id="signup-organization"
                    label={
                      isAdminRole
                        ? 'Department / Team'
                        : isEmployer
                          ? 'Company name'
                          : 'University (optional)'
                    }
                    icon={isAdminRole ? Shield : isEmployer ? Building2 : School}
                    name="organization"
                    type="text"
                    autoComplete="organization"
                    value={form.organization}
                    onChange={updateField('organization')}
                    placeholder={
                      isAdminRole
                        ? 'e.g. Platform Operations'
                        : isEmployer
                          ? 'Your company name'
                          : 'University of Moratuwa'
                    }
                    error={errors.organization}
                  />

                  <Field
                    id="signup-email"
                    label="Email address"
                    icon={Mail}
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={updateField('email')}
                    placeholder={
                      isAdminRole
                        ? 'admin@talentbridgelk.lk'
                        : isEmployer
                          ? 'hr@company.lk'
                          : 'you@university.ac.lk'
                    }
                    error={errors.email}
                  />

                  {/* Password + strength meter */}
                  <div>
                    <Field
                      id="signup-password"
                      label="Password"
                      icon={Lock}
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={form.password}
                      onChange={updateField('password')}
                      placeholder="At least 6 characters"
                      error={errors.password}
                      inputClassName="pr-11"
                      trailing={
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={
                            showPassword ? 'Hide password' : 'Show password'
                          }
                          className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-gray-400 transition hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-violet-400"
                        >
                          {showPassword ? (
                            <EyeOff size={16} />
                          ) : (
                            <Eye size={16} />
                          )}
                        </button>
                      }
                    />

                    {form.password && (
                      <div className="mt-2" aria-live="polite">
                        <div className="flex gap-1.5" aria-hidden="true">
                          {[1, 2, 3, 4].map((segment) => (
                            <span
                              key={segment}
                              className={`h-1 flex-1 rounded-full transition-colors ${
                                segment <= score
                                  ? STRENGTH_COLORS[score]
                                  : 'bg-white/10'
                              }`}
                            />
                          ))}
                        </div>
                        <p className="mt-1 text-xs text-gray-500">
                          Password strength:{' '}
                          <span className="font-medium text-gray-300">
                            {STRENGTH_LABELS[score]}
                          </span>
                        </p>
                      </div>
                    )}
                  </div>

                  <Field
                    id="signup-confirm-password"
                    label="Confirm password"
                    icon={Lock}
                    name="confirmPassword"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={form.confirmPassword}
                    onChange={updateField('confirmPassword')}
                    placeholder="Re-enter your password"
                    error={errors.confirmPassword}
                  />

                  {/* Terms */}
                  <div>
                    <label className="flex cursor-pointer items-start gap-2 text-sm text-gray-400 select-none">
                      <input
                        type="checkbox"
                        checked={agreed}
                        onChange={(event) => {
                          setAgreed(event.target.checked)
                          if (errors.terms) {
                            setErrors((prev) => ({ ...prev, terms: '' }))
                          }
                        }}
                        aria-invalid={Boolean(errors.terms)}
                        aria-describedby={
                          errors.terms ? 'signup-terms-error' : undefined
                        }
                        className="mt-0.5 size-4 shrink-0 rounded border-gray-700 bg-gray-950 accent-violet-600 focus-visible:outline-2 focus-visible:outline-violet-400"
                      />
                      <span>
                        I agree to the{' '}
                        <button
                          type="button"
                          onClick={() =>
                            toast('Terms of Service will be available soon.', {
                              icon: 'ℹ️',
                            })
                          }
                          className="font-medium text-violet-400 transition-colors hover:text-violet-300 focus-visible:outline-2 focus-visible:outline-violet-400"
                        >
                          Terms
                        </button>{' '}
                        and{' '}
                        <button
                          type="button"
                          onClick={() =>
                            toast('Privacy Policy will be available soon.', {
                              icon: 'ℹ️',
                            })
                          }
                          className="font-medium text-violet-400 transition-colors hover:text-violet-300 focus-visible:outline-2 focus-visible:outline-violet-400"
                        >
                          Privacy Policy
                        </button>
                        .
                      </span>
                    </label>

                    {errors.terms && (
                      <p
                        id="signup-terms-error"
                        role="alert"
                        className="mt-1.5 text-xs text-rose-400"
                      >
                        {errors.terms}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#7c3aed] px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-[#7c3aed]/25 transition hover:bg-violet-500 focus-visible:ring-2 focus-visible:ring-violet-300 focus-visible:outline-none"
                  >
                    <UserPlus size={16} />
                    Create {roleLabel} Account
                  </button>
                </form>

                {/* Divider */}
                <div className="my-5 flex items-center gap-3" aria-hidden="true">
                  <span className="h-px flex-1 bg-white/10" />
                  <span className="text-xs font-medium tracking-wider text-gray-500 uppercase">
                    or
                  </span>
                  <span className="h-px flex-1 bg-white/10" />
                </div>

                <button
                  type="button"
                  onClick={handleGoogleSignup}
                  className="flex w-full items-center justify-center gap-3 rounded-xl border border-white/10 bg-[#0b0913] px-4 py-2.5 text-sm font-medium text-gray-100 transition hover:border-white/20 hover:bg-white/5 focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:outline-none"
                >
                  <GoogleIcon />
                  Sign up with Google
                </button>
              </div>
            </div>
          </section>

          {/* Side card */}
          <aside className="h-fit rounded-3xl border border-white/10 bg-[#0f0d18] p-6">
            <h2 className="text-lg font-semibold text-white">Why join?</h2>

            <div className="mt-5 flex items-center gap-4">
              <div className="grid size-16 shrink-0 place-items-center rounded-full border-4 border-white/10 text-violet-300">
                <LogIn size={22} aria-hidden="true" />
              </div>
              <div>
                <p className="font-semibold text-white">Already a member?</p>
                <p className="text-sm text-slate-400">
                  Pick up where you left off.
                </p>
              </div>
            </div>

            <div className="my-5 border-t border-white/10" />

            <p className="text-xs font-semibold tracking-widest text-violet-300 uppercase">
              What you get
            </p>
            <ul className="mt-3 space-y-2.5">
              {BENEFITS[accountType].map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-sm text-slate-300"
                >
                  <Check
                    size={16}
                    className="mt-0.5 shrink-0 text-violet-400"
                    aria-hidden="true"
                  />
                  {item}
                </li>
              ))}
            </ul>

            <Link
              to="/login"
              state={{ accountType }}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#7c3aed] px-4 py-3 text-sm font-semibold text-white transition hover:bg-violet-500 focus-visible:ring-2 focus-visible:ring-violet-300 focus-visible:outline-none"
            >
              Log in <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </aside>
        </div>
      </div>
    </main>
  )
}