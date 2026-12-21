const links = [
  { label: 'Home', path: '/' },
  { label: 'Roadmap', path: '/roadmap' },
]

export default function Navbar({ path }) {
  return (
    <header className="border-b border-white/10 bg-[#161522] text-white">

      <nav
        aria-label="Main navigation"
        className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-4 sm:px-6 lg:px-10"
      >

        {/* Brand Logo */}
        <a
          href="/"
          className="flex items-center gap-2 font-bold tracking-tight sm:text-xl"
        >
          <span className="hidden size-10 place-items-center rounded-xl bg-violet-600 sm:grid">
            TB
          </span>

          <span>
            TalentBridge
            <span className="text-violet-400">LK</span>
          </span>
        </a>

        {/* Navigation Links */}
        <div className="flex gap-1 text-sm font-medium">

          {links.map((link) => (
            <a
              key={link.path}
              href={link.path}
              aria-current={
                link.path === path ? 'page' : undefined
              }
              className="rounded-lg px-2 py-3 text-slate-300 hover:bg-white/5 aria-[current=page]:bg-violet-500/15 aria-[current=page]:text-violet-300 sm:px-4"
            >
              {link.label}
            </a>
          ))}

        </div>

      </nav>

    </header>
  )
}