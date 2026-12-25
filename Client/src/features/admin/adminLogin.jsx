import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ArrowRight, Eye, EyeOff, Lock, Mail, Shield } from 'lucide-react'
import { useAuth } from '../auth/authState.js'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function AdminLogin() {
  const { signInAdmin, isAdmin, authLoading } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const destination = location.state?.from || '/admin'

  if (!authLoading && isAdmin) {
    return <Navigate to={destination} replace />
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    const trimmedEmail = email.trim()
    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setError('Please enter a valid administrator email address.')
      return
    }
    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    setSubmitting(true)
    const { error: authError } = await signInAdmin({
      email: trimmedEmail,
      password,
    })
    setSubmitting(false)

    if (authError) {
      setError(authError.message || 'Invalid administrator credentials.')
      toast.error(authError.message || 'Access denied.')
      return
    }

    toast.success('Signed in to Admin Console.')
    navigate(destination, { replace: true })
  }

  return (
    <main className="flex min-h-[calc(100vh-73px)] items-center justify-center bg-[#0b0913] px-4 py-16 text-gray-100">
      <div className="w-full max-w-md rounded-3xl border border-violet-500/25 bg-[#12101c] p-8 shadow-2xl shadow-violet-950/30">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-4 grid size-14 place-items-center rounded-2xl border border-violet-500/30 bg-violet-500/15 text-violet-300">
            <Shield size={26} aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Administrator Access
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Restricted portal. Authorized personnel only.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label
              htmlFor="admin-email"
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
                id="admin-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@talentbridgelk.lk"
                className="w-full rounded-xl border border-white/10 bg-[#0b0913] py-3 pr-4 pl-10 text-sm text-white outline-none placeholder:text-gray-500 focus:border-violet-500 focus-visible:ring-2 focus-visible:ring-violet-500/40"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-password"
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
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full rounded-xl border border-white/10 bg-[#0b0913] py-3 pr-11 pl-10 text-sm text-white outline-none placeholder:text-gray-500 focus:border-violet-500 focus-visible:ring-2 focus-visible:ring-violet-500/40"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute top-1/2 right-3 -translate-y-1/2 text-gray-400 hover:text-white"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-lg border border-rose-500/30 bg-rose-950/40 px-3 py-2 text-xs text-rose-200"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:opacity-60"
          >
            {submitting ? 'Verifying...' : 'Sign in to Admin Console'}
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </form>
      </div>
    </main>
  )
}
