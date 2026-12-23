import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  ArrowLeft,
  Briefcase,
  Building2,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  Mail,
  School,
  User,
  UserPlus,
} from 'lucide-react'

const ACCOUNT_TYPES = [
  { id: 'student', label: 'Student', icon: GraduationCap },
  { id: 'employer', label: 'Employer', icon: Briefcase },
]

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const STRENGTH_LABELS = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong']
const STRENGTH_COLORS = [
  'bg-rose-500',
  'bg-rose-500',
  'bg-amber-500',
  'bg-lime-500',
  'bg-emerald-500',
]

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

/* Reusable labelled input with leading icon + error message */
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
          className={`w-full rounded-lg border bg-gray-950 py-2.5 pl-10 text-sm text-white outline-none placeholder:text-gray-500 transition focus-visible:ring-2 ${inputClassName} ${
            error
              ? 'border-rose-500/80 focus:border-rose-500 focus-visible:ring-rose-500/30'
              : 'border-gray-800 focus:border-violet-500 focus-visible:ring-violet-500/40'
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

const INITIAL_FORM = {
  fullName: '',
  organization: '',
  email: '',
  password: '',
  confirmPassword: '',
}

export default function Signup() {
  const [accountType, setAccountType] = useState('student')
  const [form, setForm] = useState(INITIAL_FORM)
  const [agreed, setAgreed] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})

  const isEmployer = accountType === 'employer'
  const roleLabel = isEmployer ? 'Employer' : 'Student'
  const score = useMemo(() => getPasswordScore(form.password), [form.password])

  function updateField(name) {
    return (event) => {
      const value = event.target.value
      setForm((prev) => ({ ...prev, [name]: value }))
      if (errors[name]) {
        setErrors((prev) => ({ ...prev, [name]: '' }))
      }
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

    if (!form.fullName.trim()) {
      next.fullName = 'Please enter your full name.'
    }

    if (isEmployer && !form.organization.trim()) {
      next.organization = 'Please enter your company name.'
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

    if (!agreed) {
      next.terms = 'You must accept the terms to continue.'
    }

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
      `${roleLabel} account validated for ${form.email.trim()} (demo mode — connect backend API to register).`,
    )
    setForm(INITIAL_FORM)
    setAgreed(false)
  }

  function handleGoogleSignup() {
    toast(
      `Google sign-up selected for ${roleLabel} (demo mode — connect Google OAuth / Firebase to register).`,
      { icon: 'ℹ️' },
    )
  }

  return (
    <main className="relative min-h-[calc(100vh-73px)] w-full overflow-x-hidden bg-gray-950 px-4 py-12 text-gray-100 sm:px-6 sm:py-16">
      {/* Subtle background glow matching Home hero */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-gradient-to-b from-violet-950/60 to-transparent"
      />

      <div className="relative mx-auto w-full max-w-md">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-400 transition-colors hover:text-violet-300 focus-visible:outline-2 focus-visible:outline-violet-400"
        >
          <ArrowLeft size={16} />
          Back to Home
        </Link>

        <section
          aria-labelledby="signup-heading"
          className="rounded-2xl border border-gray-800 bg-gray-900/90 p-6 shadow-2xl shadow-black/40 backdrop-blur-sm sm:p-8"
        >
          {/* Brand & heading */}
          <div className="text-center">
            <div className="mx-auto mb-4 grid size-12 place-items-center rounded-xl bg-violet-600 text-lg font-bold text-white shadow-lg shadow-violet-900/50">
              TB
            </div>

            <h1
              id="signup-heading"
              className="text-2xl font-bold tracking-tight text-white"
            >
              Create your account
            </h1>

            <p className="mt-2 text-sm text-gray-400">
              Join TalentBridge{' '}
              <span className="font-medium text-violet-400">LK</span> to{' '}
              {isEmployer
                ? 'post internships and find top student talent.'
                : 'find internships and build your career roadmap.'}
            </p>
          </div>

          {/* Account type toggle */}
          <div
            role="group"
            aria-label="Account type"
            className="mt-6 grid grid-cols-2 gap-2 rounded-xl border border-gray-800 bg-gray-950 p-1"
          >
            {ACCOUNT_TYPES.map(({ id, label, icon: Icon }) => {
              const isSelected = accountType === id

              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleAccountTypeChange(id)}
                  className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-violet-400 ${
                    isSelected
                      ? 'bg-violet-600 text-white shadow-sm'
                      : 'text-slate-400 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Icon size={16} />
                  {label}
                </button>
              )
            })}
          </div>

          {/* Signup form */}
          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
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
              label={isEmployer ? 'Company name' : 'University (optional)'}
              icon={isEmployer ? Building2 : School}
              name="organization"
              type="text"
              autoComplete="organization"
              value={form.organization}
              onChange={updateField('organization')}
              placeholder={
                isEmployer ? 'Your company name' : 'University of Moratuwa'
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
              placeholder={isEmployer ? 'hr@company.lk' : 'you@university.ac.lk'}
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
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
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
                            : 'bg-gray-800'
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
                  aria-describedby={errors.terms ? 'signup-terms-error' : undefined}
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

            {/* Submit button */}
            <button
              type="submit"
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-900/30 transition hover:bg-violet-500 focus-visible:ring-2 focus-visible:ring-violet-300 focus-visible:outline-none"
            >
              <UserPlus size={16} />
              Create {roleLabel} Account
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
            Sign up with Google
          </button>

          {/* Footer prompt */}
          <p className="mt-6 border-t border-gray-800 pt-5 text-center text-sm text-gray-400">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-medium text-violet-400 transition-colors hover:text-violet-300 focus-visible:outline-2 focus-visible:outline-violet-400"
            >
              Log in
            </Link>
          </p>
        </section>
      </div>
    </main>
  )
}