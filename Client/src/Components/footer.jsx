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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-16 py-16">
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
            <div className="flex items-center gap-3 mt-7">
              <a
                href="#"
                aria-label="Facebook"
                className="w-10 h-10 flex items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-gray-400 hover:bg-purple-600 hover:border-purple-500 hover:text-white transition-all duration-300"
              >
                <span className="font-bold text-lg">f</span>
              </a>

              <a
                href="#"
                aria-label="LinkedIn"
                className="w-10 h-10 flex items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-gray-400 hover:bg-purple-600 hover:border-purple-500 hover:text-white transition-all duration-300"
              >
                <span className="font-bold text-sm">in</span>
              </a>

              <a
                href="#"
                aria-label="GitHub"
                className="w-10 h-10 flex items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-gray-400 hover:bg-purple-600 hover:border-purple-500 hover:text-white transition-all duration-300"
              >
                <span className="font-bold text-xs">GH</span>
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
                  href="/about-us"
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
        <div className="border-t border-white/[0.08] py-6">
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
