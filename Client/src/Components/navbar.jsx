import { useState } from "react";
import { NavLink } from "react-router-dom";
import { LogIn } from "lucide-react";

const navigationLinks = [
  { label: "Home", path: "/" },
  { label: "Jobs & Interns", path: "/jobs" },
  { label: "FAQ", path: "/faq" },
  { label: "AboutUs", path: "/About_us" },
  { label: 'Roadmap', path: '/roadmap' },
];

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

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
          ? 'bg-violet-500 text-white ring-2 ring-violet-300/60'
          : 'bg-violet-600 text-white hover:bg-violet-500'
      }`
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

          <NavLink
            to="/login"
            className={({ isActive }) =>
              `ml-2 ${getLoginButtonClass({ isActive })}`
            }
          >
            <LogIn size={16} />
            Log In
          </NavLink>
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
          </div>
        </div>
      </nav>
    </header>
  );
}
