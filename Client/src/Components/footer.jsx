import {
  ArrowUpRight,
  Mail,
  BriefcaseBusiness,
  Map,
  Search,
} from "lucide-react";

const Footer = () => {
  return (
    <footer className="relative bg-[#080b16] text-gray-400 overflow-hidden">
      {/* Purple top accent */}
      <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-purple-600/60 to-transparent" />

      {/* Background glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[200px] bg-purple-600/5 blur-[100px] pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-6 md:px-10">
        {/* Main Footer */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-16 py-8">
          {/* Brand */}
          <div className="lg:col-span-1">
            <a href="/" className="inline-flex items-center gap-3 mb-6 group">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-purple-500 to-violet-700 flex items-center justify-center shadow-lg shadow-purple-600/20 group-hover:scale-105 transition-transform">
                <span className="text-white font-bold text-sm">TB</span>
              </div>

              <span className="text-xl font-bold tracking-tight text-white">
                TalentBridge
                <span className="text-purple-500">LK</span>
              </span>
            </a>

            <p className="text-sm leading-7 text-gray-400 max-w-xs">
              Your bridge to a successful career. Discover internships, job
              opportunities, and career roadmaps designed for Sri Lankan
              students and graduates.
            </p>

            {/* Social Links */}

            {/* Social Links */}
            <div className="flex items-center gap-3 mt-7">
              {/* Facebook */}
              <a
                href="https://facebook.com/your-page"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="w-10 h-10 flex items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-gray-400 hover:bg-purple-600 hover:text-white hover:border-purple-500 transition-all duration-300"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-[18px] h-[18px]"
                  fill="currentColor"
                >
                  <path d="M13.5 21v-8h2.7l.4-3.1h-3.1v-2c0-.9.3-1.5 1.6-1.5h1.7V3.6c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.1H7.3V13h2.8v8h3.4z" />
                </svg>
              </a>

              {/* Instagram */}
              <a
                href="https://instagram.com/your-page"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="w-10 h-10 flex items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-gray-400 hover:bg-purple-600 hover:text-white hover:border-purple-500 transition-all duration-300"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-[18px] h-[18px]"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle
                    cx="17.5"
                    cy="6.5"
                    r="1"
                    fill="currentColor"
                    stroke="none"
                  />
                </svg>
              </a>

              {/* LinkedIn */}
              <a
                href="https://linkedin.com/company/your-page"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="w-10 h-10 flex items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-gray-400 hover:bg-purple-600 hover:text-white hover:border-purple-500 transition-all duration-300"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-[18px] h-[18px]"
                  fill="currentColor"
                >
                  <path d="M5.2 3a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4ZM3.4 9h3.6v12H3.4V9Zm5.8 0h3.5v1.6h.1A3.8 3.8 0 0 1 16.2 8c3.7 0 4.4 2.4 4.4 5.5V21H17v-6.7c0-1.6 0-3.7-2.2-3.7s-2.5 1.7-2.5 3.6V21H9.2V9Z" />
                </svg>
              </a>

              {/* GitHub */}
              <a
                href="https://github.com/your-page"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="w-10 h-10 flex items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-gray-400 hover:bg-purple-600 hover:text-white hover:border-purple-500 transition-all duration-300"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-[18px] h-[18px]"
                  fill="currentColor"
                >
                  <path d="M12 .9a11.1 11.1 0 0 0-3.5 21.6c.6.1.8-.2.8-.5v-2c-3.4.7-4.1-1.4-4.1-1.4-.5-1.3-1.3-1.6-1.3-1.6-1.1-.8.1-.8.1-.8 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.7-.3-5.6-1.3-5.6-6A4.7 4.7 0 0 1 5.7 7.5a4.4 4.4 0 0 1 .1-3.3s1-.3 3.4 1.3a11.7 11.7 0 0 1 6.2 0c2.4-1.6 3.4-1.3 3.4-1.3a4.4 4.4 0 0 1 .1 3.3 4.7 4.7 0 0 1 1.2 3.3c0 4.7-2.9 5.7-5.6 6 .4.3.8 1 .8 2v3c0 .3.2.6.8.5A11.1 11.1 0 0 0 12 .9Z" />
                </svg>
              </a>

              {/* YouTube */}
              <a
                href="https://youtube.com/@your-page"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="w-10 h-10 flex items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-gray-400 hover:bg-purple-600 hover:text-white hover:border-purple-500 transition-all duration-300"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-[19px] h-[19px]"
                  fill="currentColor"
                >
                  <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.2 3.6-6.2 3.6Z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Explore */}
          <div>
            <h3 className="text-white font-semibold text-base mb-6">Explore</h3>

            <ul className="space-y-4 text-sm">
              <li>
                <a
                  href="/"
                  className="hover:text-purple-400 transition-colors duration-200"
                >
                  Home
                </a>
              </li>

              <li>
                <a
                  href="/jobs"
                  className="hover:text-purple-400 transition-colors duration-200"
                >
                  Jobs & Internships
                </a>
              </li>

              <li>
                <a
                  href="/roadmap"
                  className="hover:text-purple-400 transition-colors duration-200"
                >
                  Career Roadmaps
                </a>
              </li>

              <li>
                <a
                  href="/about_us"
                  className="hover:text-purple-400 transition-colors duration-200"
                >
                  About Us
                </a>
              </li>
            </ul>
          </div>

          {/* Career Resources */}
          <div>
            <h3 className="text-white font-semibold text-base mb-6">
              Career Resources
            </h3>

            <ul className="space-y-4 text-sm">
              <li>
                <a
                  href="/faq"
                  className="hover:text-purple-400 transition-colors duration-200"
                >
                  Frequently Asked Questions
                </a>
              </li>

              <li>
                <a
                  href="/roadmap"
                  className="hover:text-purple-400 transition-colors duration-200"
                >
                  Skill Roadmaps
                </a>
              </li>

              <li>
                <a
                  href="/jobs"
                  className="hover:text-purple-400 transition-colors duration-200"
                >
                  Find Your Career
                </a>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-semibold text-base mb-6">
              Get in Touch
            </h3>

            <p className="text-sm leading-7 mb-5">
              Have an idea, question, or suggestion? Feel free to reach out to
              our team.
            </p>

            <a
              href="mailto:your-email@example.com"
              className="inline-flex items-center gap-3 group"
            >
              <div className="w-10 h-10 rounded-xl bg-purple-600/10 border border-purple-500/20 flex items-center justify-center group-hover:bg-purple-600 transition-colors duration-300">
                <Mail
                  size={17}
                  className="text-purple-400 group-hover:text-white transition-colors"
                />
              </div>

              <div>
                <p className="text-xs text-gray-500 mb-1">Email us</p>

                <span className="text-sm text-gray-300 group-hover:text-purple-400 transition-colors">
                  Contact Us
                </span>
              </div>

              <ArrowUpRight
                size={16}
                className="ml-1 text-gray-500 group-hover:text-purple-400 group-hover:translate-x-1 group-hover:-translate-y-1 transition-all"
              />
            </a>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="border-t border-white/[0.08] py-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-5">
            <p className="text-xs text-gray-500 text-center md:text-left">
              © {new Date().getFullYear()}{" "}
              <span className="text-gray-300 font-medium">TalentBridgeLK</span>.
              All rights reserved.
            </p>

            <div className="flex items-center gap-6 text-xs">
              <a
                href="/privacy-policy"
                className="text-gray-500 hover:text-purple-400 transition-colors"
              >
                Privacy Policy
              </a>

              <a
                href="/terms"
                className="text-gray-500 hover:text-purple-400 transition-colors"
              >
                Terms of Service
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
