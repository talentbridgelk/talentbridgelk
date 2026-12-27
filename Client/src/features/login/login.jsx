import { useEffect } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/authState.js'
import AuthUI from './AuthUI.jsx'

function getDashboardPath(role) {
  if (role === 'admin') return '/admin'
  if (role === 'employer') return '/employer'
  return '/dashboard'
}

export default function Login() {
  const { currentUser, authLoading } = useAuth()
  const location = useLocation()
  const initialRole = location.state?.accountType === 'employer' ? 'employer' : 'student'

  useEffect(() => {
    document.title = 'Log In | TalentBridgeLK'
  }, [])

  if (!authLoading && currentUser) {
    return <Navigate to={getDashboardPath(currentUser.role)} replace />
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0d0c15] px-4 py-12 text-slate-100">
      <AuthUI initialView="sign_in" initialRole={initialRole} />
    </main>
  )
}
