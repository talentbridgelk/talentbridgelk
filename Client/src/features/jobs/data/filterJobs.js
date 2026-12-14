export const initialFilters = { keyword: '', type: '', location: '', category: '' }

export function filterJobs(jobs, { keyword = '', type = '', location = '', category = '' } = {}) {
  const words = keyword.trim().toLowerCase().split(/\s+/).filter(Boolean)
  return jobs.filter((job) => {
    const searchable = [job.title, job.company, job.location, job.type, job.category, ...job.skills].join(' ').toLowerCase()
    return words.every((word) => searchable.includes(word)) &&
      (!type || job.type === type) &&
      (!location || job.location === location) &&
      (!category || job.category === category)
  })
}
