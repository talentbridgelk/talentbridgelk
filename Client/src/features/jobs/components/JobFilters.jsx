import searchIcon from '../assets/search.svg'

const fieldClass = 'w-full min-w-0 rounded-xl border border-white/10 bg-[#0d0c15] px-3 py-3 text-sm text-slate-100 outline-none focus-visible:ring-2 focus-visible:ring-violet-400'

export default function JobFilters({ filters, onChange, onReset, locations, categories }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#161522] p-4 sm:p-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-[2fr_1fr_1fr_1fr]">
        <label className="min-w-0 space-y-2 text-sm font-medium text-slate-300">
          <span>Keyword</span>
          <span className="relative block">
            <img src={searchIcon} alt="" className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2" />
            <input type="search" value={filters.keyword} onChange={(e) => onChange('keyword', e.target.value)} placeholder="Find any job or intern you want" className={`${fieldClass} pl-10`} />
          </span>
        </label>
        {[
          ['type', 'Opportunity type', ['Internship', 'Full-time Job']],
          ['location', 'Location', locations],
          ['category', 'Tech category', categories],
        ].map(([key, label, options]) => (
          <label key={key} className="min-w-0 space-y-2 text-sm font-medium text-slate-300">
            <span>{label}</span>
            <select value={filters[key]} onChange={(e) => onChange(key, e.target.value)} className={fieldClass}>
              <option value="">All {key === 'category' ? 'categories' : key === 'type' ? 'types' : 'locations'}</option>
              {options.map((option) => <option key={option} value={option}>{option}</option>)}
            </select>
          </label>
        ))}
      </div>
      <div className="mt-4 flex justify-end">
        <button type="button" onClick={onReset} className="rounded-lg px-3 py-2 text-sm font-medium text-violet-300 hover:bg-violet-500/10 focus-visible:ring-2 focus-visible:ring-violet-400">Clear filters</button>
      </div>
    </div>
  )
}
