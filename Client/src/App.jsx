import { lazy, Suspense } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";

import { Toaster } from "react-hot-toast";

import Navbar from "./Components/navbar.jsx";
import Home from "./features/home/home.jsx";

import AuthProvider from "./features/auth/AuthProvider.jsx";
import { useAuth } from "./features/auth/authState.js";
import Footer from "./Components/footer.jsx";

const Jobs = lazy(() => import("./features/jobs/jobs.jsx"));
const JobDetails = lazy(() => import("./features/jobs/jobDetails.jsx"));
const ApplyWithCv = lazy(() => import("./features/jobs/applyWithCv.jsx"));
const FAQ = lazy(() => import("./features/faq/faq.jsx"));
const AboutUs = lazy(() => import("./features/about_us/about_us.jsx"));
const Roadmap = lazy(() => import("./features/roadmap/roadmap.jsx"));
const Login = lazy(() => import("./features/login/login.jsx"));
const Signup = lazy(() => import("./features/signup/signup.jsx"));
const Register = lazy(() => import("./features/auth/register.jsx"));
const Admin = lazy(() => import("./features/admin/admin.jsx"));
const AdminLogin = lazy(() => import("./features/admin/adminLogin.jsx"));
const EmployerDashboard = lazy(() => import("./features/employer/employer.jsx"));
const UndergraduateDashboard = lazy(() => import("./features/dashboard/undergraduateDashboard"));

function JobsRoute() {
  const { search } = useLocation();

  return <Jobs key={search} />;
}

function RequireAdmin({ children }) {
  const { isAdmin, authLoading } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return (
      <main className="grid min-h-[60vh] place-items-center bg-[#0b0913] text-sm text-slate-400">
        Verifying session...
      </main>
    );
  }

  if (!isAdmin) {
    return (
      <Navigate to="/admin/login" replace state={{ from: location.pathname }} />
    );
  }

  return children;
}

function RequireEmployer({ children }) {
  const { isEmployer, authLoading } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return (
      <main className="grid min-h-[60vh] place-items-center bg-[#0b0913] text-sm text-slate-400">
        Verifying session...
      </main>
    );
  }

  if (!isEmployer) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ accountType: "employer", from: location.pathname }}
      />
    );
  }

  return children;
}

function RequireStudent({ children }) {
  const { isStudent, authLoading } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return (
      <main className="grid min-h-[60vh] place-items-center bg-[#0b0913] text-sm text-slate-400">
        Verifying session...
      </main>
    );
  }

  if (!isStudent) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ accountType: "student", from: location.pathname }}
      />
    );
  }

  return children;
}

function CareerPage() {
  const { isEmployer, authLoading } = useAuth()
  if (authLoading) return <main role="status">Loading…</main>
  return isEmployer ? <Navigate replace to="/employer" /> : <Roadmap />
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" />

        {/* Shared navigation */}
        <Navbar />

        <Suspense fallback={<main role="status" className="min-h-screen bg-slate-950 p-10 text-white">Loading page…</main>}>
        <Routes>
          {/* Homepage */}
          <Route path="/" element={<Home />} />

          {/* Jobs and Internships Page */}
          <Route path="/jobs" element={<JobsRoute />} />
          <Route path="/jobs/:id" element={<JobDetails />} />
          <Route path="/jobs/:id/apply" element={<ApplyWithCv />} />

          {/* Career Roadmap Page */}
          <Route path="/roadmap" element={<CareerPage />} />

          {/* FAQ Page */}
          <Route path="/faq" element={<FAQ />} />

          {/* About page */}
          <Route path="/about_us" element={<AboutUs />} />

          {/* Public Login & Signup (Student / Undergraduate & Employer only) */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/register" element={<Register />} />

          {/* Hidden Admin Login (URL-only, not linked anywhere in the UI) */}
          <Route path="/admin/login" element={<AdminLogin />} />

          {/* Admin Console (accessible only after signing in as Admin via /admin/login) */}
          <Route
            path="/admin"
            element={
              <RequireAdmin>
                <Admin />
              </RequireAdmin>
            }
          />

          {/* Employer Dashboard (accessible only when signed in as Employer) */}
          <Route
            path="/employer"
            element={
              <RequireEmployer>
                <EmployerDashboard />
              </RequireEmployer>
            }
          />
          {/* student Dashboard (accessible only when signed in as student) */}
          <Route
            path="/dashboard"
            element={
              <RequireStudent>
                <UndergraduateDashboard />
              </RequireStudent>
            }
          />
        </Routes>
        </Suspense>

        <Footer />
      </BrowserRouter>
    </AuthProvider>
  );
}
