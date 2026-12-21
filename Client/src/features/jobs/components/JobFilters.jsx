const fieldClass = 'tb-jobs-field w-full min-w-0 rounded-xl border border-white/10 bg-[#0d0c15] px-3 py-3 text-sm text-slate-100'

export default function JobFilters({ filters, onChange, onReset, locations, categories, workModes }) {
  const fields = [
    ['type', 'Opportunity type', 'All types', ['Internship', 'Full-time Job']],
    ['location', 'Location', 'All locations', locations],
    ['workMode', 'Work mode', 'All work modes', workModes],
    ['category', 'Technology category', 'All categories', categories],
  ]
  return (
    <aside aria-label="Opportunity filters" className="tb-jobs-panel rounded-2xl border border-white/10 bg-[#161522] p-5">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <h2 className="tb-jobs-section-title">Filters</h2>
        <button type="button" onClick={onReset} className="tb-jobs-link text-sm font-medium text-violet-300">Clear filters</button>
      </div>
      <div className="tb-jobs-filter-grid">
        {fields.map(([key, label, placeholder, options]) => (
          <label key={key} className="block min-w-0 text-sm font-medium text-slate-300">
            <span className="mb-2 block">{label}</span>
            <select value={filters[key]} onChange={(e) => onChange(key, e.target.value)} className={fieldClass}>
              <option value="">{placeholder}</option>
              {options.map((option) => <option key={option} value={option}>{option}</option>)}
            </select>
          </label>
        ))}
      </div>
      <p className="mt-5 text-xs leading-relaxed text-slate-400">Combine filters to narrow your results. Remote is a work mode, not a city.</p>
    </aside>
  )
}
