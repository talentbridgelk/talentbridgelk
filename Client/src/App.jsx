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
import Jobs from "./features/jobs/jobs.jsx";
import JobDetails from "./features/jobs/jobDetails.jsx";
import ApplyWithCv from "./features/jobs/applyWithCv.jsx";
import FAQ from "./features/faq/faq.jsx";
import AboutUs from "./features/about_us/about_us.jsx";
import Roadmap from "./features/roadmap/roadmap.jsx";
import Login from "./features/login/login.jsx";
import Signup from "./features/signup/signup.jsx";
import Register from "./features/auth/register.jsx";
import Admin from "./features/admin/admin.jsx";
import AdminLogin from "./features/admin/adminLogin.jsx";
import AuthProvider from "./features/auth/AuthProvider.jsx";
import { useAuth } from "./features/auth/authState.js";
import Footer from "./Components/footer.jsx";
import EmployerDashboard from "./features/employer/employer.jsx";
import UndergraduateDashboard from "./features/dashboard/undergraduateDashboard";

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

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" />

        {/* Shared navigation */}
        <Navbar />

        <Routes>
          {/* Homepage */}
          <Route path="/" element={<Home />} />

          {/* Jobs and Internships Page */}
          <Route path="/jobs" element={<JobsRoute />} />
          <Route path="/jobs/:id" element={<JobDetails />} />
          <Route path="/jobs/:id/apply" element={<ApplyWithCv />} />

          {/* Career Roadmap Page */}
          <Route path="/roadmap" element={<Roadmap />} />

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

        <Footer />
      </BrowserRouter>
    </AuthProvider>
  );
}
