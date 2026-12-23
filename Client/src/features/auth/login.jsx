import { useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  ArrowLeft,
  Briefcase,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  LogIn,
  Mail,
} from 'lucide-react'

const ACCOUNT_TYPES = [
  {
    id: 'student',
    label: 'Student',
    icon: GraduationCap,
  },
  {
    id: 'employer',
    label: 'Employer',
    icon: Briefcase,
  },
]

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function GoogleIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-5 shrink-0"
    >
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

export default function Login() {
  const [accountType, setAccountType] = useState('student')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})

  function validateForm() {
    const nextErrors = {}
    const trimmedEmail = email.trim()

    if (!trimmedEmail) {
      nextErrors.email = 'Please enter your email address.'
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address.'
    }

    if (!password) {
      nextErrors.password = 'Please enter your password.'
    } else if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.'
    }

    return nextErrors
  }

  function handleEmailChange(event) {
    setEmail(event.target.value)
    if (errors.email) {
      setErrors((prev) => ({ ...prev, email: '' }))
    }
  }

  function handlePasswordChange(event) {
    setPassword(event.target.value)
    if (errors.password) {
      setErrors((prev) => ({ ...prev, password: '' }))
    }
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
    const roleLabel = accountType === 'employer' ? 'Employer' : 'Student'
    toast.success(
      `${roleLabel} login validated for ${email.trim()} (demo mode — connect backend API to authenticate).`,
    )
    setPassword('')
  }

  function handleGoogleLogin() {
    const roleLabel = accountType === 'employer' ? 'Employer' : 'Student'
    toast(
      `Google sign-in selected for ${roleLabel} (demo mode — connect Google OAuth / Firebase to authenticate).`,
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
          aria-labelledby="login-heading"
          className="rounded-2xl border border-gray-800 bg-gray-900/90 p-6 shadow-2xl shadow-black/40 backdrop-blur-sm sm:p-8"
        >
          {/* Brand & heading */}
          <div className="text-center">
            <div className="mx-auto mb-4 grid size-12 place-items-center rounded-xl bg-violet-600 text-lg font-bold text-white shadow-lg shadow-violet-900/50">
              TB
            </div>

            <h1
              id="login-heading"
              className="text-2xl font-bold tracking-tight text-white"
            >
              Welcome back
            </h1>

            <p className="mt-2 text-sm text-gray-400">
              Log in to TalentBridge{' '}
              <span className="font-medium text-violet-400">LK</span> to{' '}
              {accountType === 'employer'
                ? 'manage your internship postings and applicants.'
                : 'apply for internships and track your career roadmap.'}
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
                  onClick={() => setAccountType(id)}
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

          {/* Login form */}
          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            {/* Email */}
            <div>
              <label
                htmlFor="login-email"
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
                  id="login-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={handleEmailChange}
                  placeholder={
                    accountType === 'employer'
                      ? 'hr@company.lk'
                      : 'you@university.ac.lk'
                  }
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={
                    errors.email ? 'login-email-error' : undefined
                  }
                  className={`w-full rounded-lg border bg-gray-950 py-2.5 pr-4 pl-10 text-sm text-white outline-none placeholder:text-gray-500 transition focus-visible:ring-2 ${
                    errors.email
                      ? 'border-rose-500/80 focus:border-rose-500 focus-visible:ring-rose-500/30'
                      : 'border-gray-800 focus:border-violet-500 focus-visible:ring-violet-500/40'
                  }`}
                />
              </div>

              {errors.email && (
                <p
                  id="login-email-error"
                  role="alert"
                  className="mt-1.5 text-xs text-rose-400"
                >
                  {errors.email}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="login-password"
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
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={handlePasswordChange}
                  placeholder="Enter your password"
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={
                    errors.password ? 'login-password-error' : undefined
                  }
                  className={`w-full rounded-lg border bg-gray-950 py-2.5 pr-11 pl-10 text-sm text-white outline-none placeholder:text-gray-500 transition focus-visible:ring-2 ${
                    errors.password
                      ? 'border-rose-500/80 focus:border-rose-500 focus-visible:ring-rose-500/30'
                      : 'border-gray-800 focus:border-violet-500 focus-visible:ring-violet-500/40'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-gray-400 transition hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-violet-400"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>

              {errors.password && (
                <p
                  id="login-password-error"
                  role="alert"
                  className="mt-1.5 text-xs text-rose-400"
                >
                  {errors.password}
                </p>
              )}
            </div>

            {/* Remember me & Forgot password */}
            <div className="flex items-center justify-between gap-2 pt-1 text-sm">
              <label className="flex cursor-pointer items-center gap-2 text-gray-400 select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(event) => setRememberMe(event.target.checked)}
                  className="size-4 rounded border-gray-700 bg-gray-950 accent-violet-600 focus-visible:outline-2 focus-visible:outline-violet-400"
                />
                Remember me
              </label>

              <button
                type="button"
                onClick={() =>
                  toast('Password reset will be available soon.', {
                    icon: 'ℹ️',
                  })
                }
                className="font-medium text-violet-400 transition-colors hover:text-violet-300 focus-visible:outline-2 focus-visible:outline-violet-400"
              >
                Forgot password?
              </button>
            </div>

            {/* Submit button */}
            <button
              type="submit"
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-900/30 transition hover:bg-violet-500 focus-visible:ring-2 focus-visible:ring-violet-300 focus-visible:outline-none"
            >
              <LogIn size={16} />
              Log In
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
            onClick={handleGoogleLogin}
            className="flex w-full items-center justify-center gap-3 rounded-lg border border-gray-700 bg-gray-950 px-4 py-2.5 text-sm font-medium text-gray-100 transition hover:border-gray-600 hover:bg-white/5 focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:outline-none"
          >
            <GoogleIcon />
            Continue with Google
          </button>

          {/* Footer prompt */}
          <p className="mt-6 border-t border-gray-800 pt-5 text-center text-sm text-gray-400">
            Don&apos;t have an account?{' '}
            <button
              type="button"
              className="font-medium text-violet-400 transition-colors hover:text-violet-300 focus-visible:outline-2 focus-visible:outline-violet-400"
            >
            <Link
              to="/signup"
              className="font-medium text-violet-400 transition-colors hover:text-violet-300 focus-visible:outline-2 focus-visible:outline-violet-400"
            >
              Create account
            </Link>
            </button>
          </p>
        </section>
      </div>
    </main>
  )
}
