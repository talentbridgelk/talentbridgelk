import test from 'node:test'
import assert from 'node:assert/strict'
import { mockJobs } from './mockJobs.js'
import { filterJobs, getOptions, sortJobs, initialFilters } from './filterJobs.js'

const cases = [
  ['all demo jobs', {}, 6], ['case-insensitive search', { keyword: 'rEaCt' }, 2],
  ['Python search', { keyword: 'Python' }, 2], ['multiple words', { keyword: 'React Git' }, 1],
  ['whitespace search', { keyword: '   ' }, 6], ['internships', { type: 'Internship' }, 4],
  ['full-time', { type: 'Full-time Job' }, 2], ['Colombo', { location: 'Colombo' }, 2],
  ['remote mode', { workMode: 'Remote' }, 2], ['hybrid mode', { workMode: 'Hybrid' }, 2],
  ['on-site mode', { workMode: 'On-site' }, 2], ['category', { category: 'Data Analyst' }, 2],
  ['combined', { type: 'Full-time Job', category: 'Data Analyst', location: 'Galle' }, 1],
  ['remote + internship', { type: 'Internship', workMode: 'Remote' }, 1],
  ['no results', { keyword: 'xyz123' }, 0], ['no matching combination', { location: 'Galle', workMode: 'Hybrid' }, 0],
  ['reset defaults', initialFilters, 6], ['remote keyword', { keyword: 'remote' }, 2],
]
for (const [name, filters, expected] of cases) test(name, () => assert.equal(filterJobs(mockJobs, filters).length, expected))
test('dynamic cities exclude null and Remote', () => assert.deepEqual(getOptions(mockJobs, 'location'), ['Colombo', 'Galle', 'Kandy']))
test('new city automatically appears', () => assert.ok(getOptions([...mockJobs, { location: 'Kurunegala' }], 'location').includes('Kurunegala')))
test('dynamic categories and modes', () => { assert.equal(getOptions(mockJobs, 'category').length, 4); assert.deepEqual(getOptions(mockJobs, 'workMode'), ['Hybrid', 'On-site', 'Remote']) })
test('title sort does not mutate input', () => { const before = mockJobs.map((job) => job.id); const result = sortJobs(mockJobs, 'title'); assert.equal(result[0].title, 'Data Analyst Intern'); assert.deepEqual(mockJobs.map((job) => job.id), before) })
test('company sort', () => assert.equal(sortJobs(mockJobs, 'company')[0].company, 'CloudNova (Demo)'))
test('default sort preserves input order', () => assert.deepEqual(sortJobs(mockJobs).map((job) => job.id), mockJobs.map((job) => job.id)))
