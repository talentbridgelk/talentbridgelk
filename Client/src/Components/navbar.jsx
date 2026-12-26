import { useState } from "react";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import { LogIn, LogOut, Shield } from "lucide-react";
import { useAuth } from "../features/auth/authState.js";

const baseNavigationLinks = [
  { label: "Home", path: "/" },
  { label: "Jobs & Interns", path: "/jobs" },
  { label: "Roadmap", path: "/roadmap" },
];

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { currentUser, isAdmin, isEmployer, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isEmployerDashboard = location.pathname === "/employer";

  const navigationLinks = isAdmin
    ? [...baseNavigationLinks, { label: "Admin Console", path: "/admin" }]
    : isEmployer
      ? [
          ...baseNavigationLinks,
          { label: "Employer Portal", path: "/employer" },
        ]
      : currentUser
        ? [...baseNavigationLinks, { label: "Dashboard", path: "/dashboard" }]
        : baseNavigationLinks;

  async function handleLogout() {
    await logout();
    setIsMenuOpen(false);
    toast.success("Logged out successfully.");
    navigate("/");
  }

  function getLinkClass({ isActive }) {
    return `rounded-lg px-4 py-2.5 text-sm font-medium
      transition-colors focus-visible:outline-2
      focus-visible:outline-violet-400 ${
        isActive
          ? "bg-violet-500/15 text-violet-300"
          : "text-slate-300 hover:bg-white/5 hover:text-white"
      }`;
  }

  function getLoginButtonClass({ isActive }) {
    return `inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold
      transition-colors focus-visible:outline-2
      focus-visible:outline-violet-300 ${
        isActive
          ? "bg-violet-500 text-white ring-2 ring-violet-300/60"
          : "bg-violet-600 text-white hover:bg-violet-500"
      }`;
  }

  // Employer Dashboard Navbar
  if (isEmployerDashboard) {
    return (
      <header className="border-b border-white/10 bg-[#0b0b10]">
        <nav className="mx-auto flex h-[60px] max-w-[1440px] items-center justify-between px-6 lg:px-8">
          <NavLink to="/" className="flex items-center gap-2">
            <span className="grid size-9 place-items-center bg-violet-600 text-sm font-bold text-white">
              TB
            </span>

            <span className="text-base font-bold text-white">
              TalentBridge<span className="text-violet-400">LK</span>
            </span>
          </NavLink>

          <div className="hidden items-center gap-2 md:flex">
            <NavLink to="/" end className={getLinkClass}>
              Home
            </NavLink>
            <NavLink to="/jobs" className={getLinkClass}>
              Jobs & Interns
            </NavLink>
            <NavLink
              to="/employer"
              className="rounded-lg bg-violet-500/15 px-4 py-2.5 text-sm font-semibold text-violet-300"
            >
              Employer Portal
            </NavLink>
          </div>

          <div className="flex items-center gap-2 border border-white/10 bg-[#171722] px-3 py-2">
            <Shield size={15} className="text-emerald-400" />
            <span className="text-sm font-semibold text-slate-200">
              {currentUser?.organization || currentUser?.name || currentUser?.email || "Employer"}
            </span>
          </div>
        </nav>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#161522]/95 backdrop-blur-md">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex max-w-7xl flex-wrap items-center justify-between px-4 py-4 sm:px-6 lg:px-10"
      >
        <NavLink
          to="/"
          onClick={() => setIsMenuOpen(false)}
          className="flex items-center gap-3"
        >
          <span className="grid size-10 place-items-center rounded-xl bg-violet-600 font-bold text-white">
            TB
          </span>

          <span className="text-xl font-bold tracking-tight text-white">
            TalentBridge
            <span className="text-violet-400">LK</span>
          </span>
        </NavLink>

        {/* Desktop navigation */}
        <div className="hidden items-center gap-2 md:flex">
          {navigationLinks.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              end={link.path === "/"}
              className={getLinkClass}
            >
              {link.label}
            </NavLink>
          ))}

          {currentUser ? (
            <div className="ml-2 flex items-center gap-2">
              {isAdmin && (
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-violet-500/30 bg-violet-500/10 px-3 py-2 text-xs font-semibold text-violet-300">
                  <Shield size={14} aria-hidden="true" />
                  Administrator
                </span>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-200 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-violet-400"
              >
                <LogOut size={16} />
                Log Out
              </button>
            </div>
          ) : (
            <NavLink
              to="/login"
              className={({ isActive }) =>
                `ml-2 ${getLoginButtonClass({ isActive })}`
              }
            >
              <LogIn size={16} />
              Log In
            </NavLink>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setIsMenuOpen((previous) => !previous)}
          className="rounded-lg border border-white/10 p-2.5 text-white md:hidden"
        >
          {isMenuOpen ? "✕" : "☰"}
        </button>

        {/* Mobile navigation */}
        <div
          id="mobile-navigation"
          hidden={!isMenuOpen}
          className="w-full pt-4 md:hidden"
        >
          <div className="flex flex-col gap-2">
            {navigationLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                end={link.path === "/"}
                onClick={() => setIsMenuOpen(false)}
                className={getLinkClass}
              >
                {link.label}
              </NavLink>
            ))}

            {currentUser ? (
              <button
                type="button"
                onClick={handleLogout}
                className="mt-1 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-200 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-violet-400"
              >
                <LogOut size={16} />
                Log Out
              </button>
            ) : (
              <NavLink
                to="/login"
                onClick={() => setIsMenuOpen(false)}
                className={({ isActive }) =>
                  `mt-1 w-full ${getLoginButtonClass({ isActive })}`
                }
              >
                <LogIn size={16} />
                Log In
              </NavLink>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}
