export const initialFilters = { keyword: '', type: '', location: '', category: '', workMode: '' }
export const sortOptions = [
  ['default', 'Default order'], ['title', 'Job title (A–Z)'], ['company', 'Company (A–Z)'],
]

export function getOptions(jobs, key) {
  return [...new Set(jobs.map((job) => job[key]).filter(Boolean))].sort((a, b) => a.localeCompare(b))
}

export function filterJobs(jobs, { keyword = '', type = '', location = '', category = '', workMode = '' } = {}) {
  const words = keyword.trim().toLowerCase().split(/\s+/).filter(Boolean)
  return jobs.filter((job) => {
    const searchable = [job.title, job.company, job.location, job.workMode, job.type, job.category, ...job.skills].join(' ').toLowerCase()
    return words.every((word) => searchable.includes(word)) &&
      (!type || job.type === type) && (!location || job.location === location) &&
      (!category || job.category === category) && (!workMode || job.workMode === workMode)
  })
}

export function sortJobs(jobs, order = 'default') {
  if (order !== 'title' && order !== 'company') return [...jobs]
  return [...jobs].sort((a, b) => a[order].localeCompare(b[order]) || a.id.localeCompare(b.id))
}
