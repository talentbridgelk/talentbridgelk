import { useEffect, useRef, useState } from 'react'
import { Auth } from '@supabase/auth-ui-react'
import { ThemeSupa } from '@supabase/auth-ui-shared'
import { Briefcase, Eye, EyeOff, GraduationCap, KeyRound, LogIn, UserPlus } from 'lucide-react'
import { supabase, isSupabaseConfigured } from '../../supabaseClient.js'

const ROLES = [
  { id: 'student', label: 'Student', icon: GraduationCap },
  { id: 'employer', label: 'Employer', icon: Briefcase },
]

const VIEWS = [
  { id: 'sign_in', label: 'Sign In', icon: LogIn },
  { id: 'sign_up', label: 'Sign Up', icon: UserPlus },
  { id: 'magic_link', label: 'Magic Link / OTP', icon: KeyRound },
]

const TALENTBRIDGE_THEME = {
  ...ThemeSupa,
  default: {
    ...ThemeSupa.default,
    colors: {
      brand: '#7c3aed',
      brandAccent: '#6d28d9',
      brandButtonText: '#ffffff',
      defaultButtonBackground: '#0d0c15',
      defaultButtonBackgroundHover: '#1f1d30',
      defaultButtonBorder: '#334155',
      defaultButtonText: '#f8fafc',
      dividerBackground: '#334155',
      inputBackground: '#0d0c15',
      inputBorder: '#334155',
      inputBorderHover: '#7c3aed',
      inputBorderFocus: '#7c3aed',
      inputText: '#ffffff',
      inputLabelText: '#cbd5e1',
      inputPlaceholder: '#64748b',
      messageText: '#e2e8f0',
      messageTextDanger: '#fda4af',
      anchorTextColor: '#a78bfa',
      anchorTextHoverColor: '#c4b5fd',
    },
    radii: {
      borderRadiusButton: '0.75rem',
      buttonBorderRadius: '0.75rem',
      inputBorderRadius: '0.75rem',
    },
    space: {
      inputPadding: '12px 14px',
      buttonPadding: '12px 16px',
    },
  },
}

export default function AuthUI({ initialView = 'sign_in', initialRole = 'student' }) {
  const safeInitialRole = initialRole === 'employer' ? 'employer' : 'student'
  const [role, setRole] = useState(safeInitialRole)
  const [view, setView] = useState(initialView)
  const [showPassword, setShowPassword] = useState(false)
  const [eyePos, setEyePos] = useState(null)
  const authWrapperRef = useRef(null)

  useEffect(() => {
    try {
      window.localStorage.setItem('pending_role', role)
    } catch {
      // ignore storage errors
    }
  }, [role])

  // Reset password visibility when switching views
  useEffect(() => {
    setShowPassword(false)
  }, [view])

  // Measure the Supabase Auth UI password input to place the Eye toggle cleanly inside it
  useEffect(() => {
    const container = authWrapperRef.current
    if (!container) return undefined

    let rafId = null

    const syncPasswordInput = () => {
      const pwInput = container.querySelector('input[name="password"]')
      if (!pwInput) {
        setEyePos((prev) => (prev === null ? prev : null))
        return
      }

      const targetType = showPassword ? 'text' : 'password'
      if (pwInput.type !== targetType) pwInput.type = targetType
      if (pwInput.style.paddingRight !== '44px') pwInput.style.paddingRight = '44px'

      const containerRect = container.getBoundingClientRect()
      const inputRect = pwInput.getBoundingClientRect()
      const nextTop = Math.round(inputRect.top - containerRect.top + inputRect.height / 2)
      const nextRight = Math.round(containerRect.right - inputRect.right + 12)

      setEyePos((prev) => {
        if (prev && Math.abs(prev.top - nextTop) <= 1 && Math.abs(prev.right - nextRight) <= 1) {
          return prev
        }
        return { top: nextTop, right: nextRight }
      })
    }

    const scheduleSync = () => {
      if (rafId !== null) return
      rafId = window.requestAnimationFrame(() => {
        rafId = null
        syncPasswordInput()
      })
    }

    syncPasswordInput()
    const observer = new MutationObserver((mutations) => {
      // Only react when Supabase Auth UI actually mounts/unmounts form inputs
      const relevant = mutations.some(
        (m) =>
          m.target?.tagName === 'FORM' ||
          Array.from(m.addedNodes).some((n) => n.nodeType === 1 && n.tagName !== 'BUTTON') ||
          Array.from(m.removedNodes).some((n) => n.nodeType === 1 && n.tagName !== 'BUTTON'),
      )
      if (relevant) scheduleSync()
    })
    observer.observe(container, { childList: true, subtree: true })
    window.addEventListener('resize', scheduleSync)

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId)
      observer.disconnect()
      window.removeEventListener('resize', scheduleSync)
    }
  }, [view, showPassword])

  // Sync our top tab bar when clicking Supabase Auth UI's built-in footer links
  const handleInternalLinkClick = (event) => {
    const anchor = event.target?.closest?.('a')
    if (!anchor || !authWrapperRef.current?.contains(anchor)) return

    const href = (anchor.getAttribute('href') || '').toLowerCase()
    const text = (anchor.textContent || '').toLowerCase()

    if (href.includes('sign-in') || text.includes('already have an account') || text.includes('back to sign in')) {
      event.preventDefault()
      setView('sign_in')
    } else if (href.includes('sign-up') || text.includes("don't have an account")) {
      event.preventDefault()
      setView('sign_up')
    } else if (href.includes('magic-link') || text.includes('magic link')) {
      event.preventDefault()
      setView('magic_link')
    }
  }

  const handleRoleSelect = (nextRole) => {
    setRole(nextRole)
    try {
      window.localStorage.setItem('pending_role', nextRole)
    } catch {
      // ignore storage errors
    }
  }

  return (
    <div className="w-full max-w-md rounded-2xl border border-slate-700/60 bg-[#161522] p-6 shadow-2xl shadow-violet-950/30 sm:p-8">
      <div className="mb-6 text-center">
        <div className="mx-auto mb-3 grid size-11 place-items-center rounded-xl bg-violet-600 text-sm font-bold text-white">
          TB
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-white">
          {view === 'sign_up'
            ? 'Create your account'
            : view === 'magic_link'
              ? 'Passwordless sign in'
              : 'Welcome back'}
        </h1>
        <p className="mt-1.5 text-sm text-slate-400">
          {role === 'employer'
            ? 'Post internships and review student applicants.'
            : 'Discover internships and build your career roadmap.'}
        </p>
      </div>

      {/* Role Selector (Student / Employer) */}
      <div className="mb-5">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Continue as
        </p>
        <div
          role="group"
          aria-label="Select account role"
          className="grid grid-cols-2 gap-2 rounded-xl border border-slate-700/60 bg-[#0d0c15] p-1"
        >
          {ROLES.map(({ id, label, icon: Icon }) => {
            const active = role === id
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => handleRoleSelect(id)}
                className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
                  active
                    ? 'bg-violet-600 text-white shadow-sm shadow-violet-900/50'
                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon size={16} aria-hidden="true" />
                {label}
              </button>
            )
          })}
        </div>
      </div>

      {/* View Switcher (Sign In / Sign Up / Magic Link / OTP) */}
      <div
        role="tablist"
        aria-label="Authentication method"
        className="mb-5 grid grid-cols-3 gap-1 rounded-xl border border-slate-800 bg-[#0d0c15]/70 p-1"
      >
        {VIEWS.map(({ id, label, icon: Icon }) => {
          const active = view === id
          return (
            <button
              key={id}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => setView(id)}
              className={`flex items-center justify-center gap-1 rounded-lg px-2 py-2 text-[11px] font-medium transition sm:text-xs ${
                active
                  ? 'bg-violet-500/20 text-violet-200 ring-1 ring-violet-500/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Icon size={13} aria-hidden="true" className="shrink-0" />
              <span className="truncate">{label}</span>
            </button>
          )
        })}
      </div>

      {!isSupabaseConfigured || !supabase ? (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/30 bg-rose-950/30 px-4 py-3 text-sm text-rose-200"
        >
          Supabase is not configured. Add <code>VITE_SUPABASE_URL</code> and{' '}
          <code>VITE_SUPABASE_ANON_KEY</code> to <code>Client/.env</code>.
        </div>
      ) : (
        <div ref={authWrapperRef} className="relative" onClickCapture={handleInternalLinkClick}>
          <Auth
            key={view}
            supabaseClient={supabase}
            view={view}
            appearance={{
              theme: TALENTBRIDGE_THEME,
              style: {
                button: { fontWeight: 600 },
                input: { color: '#ffffff' },
              },
            }}
            theme="dark"
            providers={['google']}
            redirectTo={`${window.location.origin}/`}
            showLinks={true}
            onlyThirdPartyProviders={false}
            magicLink={true}
            additionalData={{ role }}
          />
          {eyePos && (view === 'sign_in' || view === 'sign_up') && (
            <button
              type="button"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              onClick={() => setShowPassword((prev) => !prev)}
              style={{ top: `${eyePos.top}px`, right: `${eyePos.right}px` }}
              className="absolute z-10 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
            >
              {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
