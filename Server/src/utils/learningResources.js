/**
 * Case-insensitive skill-to-learning-resource map.
 * Returns null for unknown skills (no broken links).
 */
const RESOURCES = {
  javascript: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide',
  typescript: 'https://www.typescriptlang.org/docs/',
  react: 'https://react.dev/learn',
  'node.js': 'https://nodejs.org/en/learn',
  nodejs: 'https://nodejs.org/en/learn',
  express: 'https://expressjs.com/',
  mongodb: 'https://www.mongodb.com/docs/',
  sql: 'https://www.postgresql.org/docs/',
  postgresql: 'https://www.postgresql.org/docs/',
  python: 'https://docs.python.org/3/tutorial/',
  java: 'https://dev.java/learn/',
  docker: 'https://docs.docker.com/get-started/',
  git: 'https://git-scm.com/doc',
  tailwind: 'https://tailwindcss.com/docs',
  'tailwindcss': 'https://tailwindcss.com/docs',
  html: 'https://developer.mozilla.org/en-US/docs/Web/HTML',
  css: 'https://developer.mozilla.org/en-US/docs/Web/CSS',
  aws: 'https://aws.amazon.com/training/',
  linux: 'https://ubuntu.com/tutorials/command-line-for-beginners',
  figma: 'https://help.figma.com/hc/en-us',
  graphql: 'https://graphql.org/learn/',
  redux: 'https://redux.js.org/introduction/getting-started',
  testing: 'https://vitest.dev/guide/',
  jest: 'https://jestjs.io/docs/getting-started',
  cypress: 'https://docs.cypress.io/',
}

export function normalizeSkill(skill) {
  return String(skill || '').trim().toLowerCase()
}

export function getLearningResource(skill) {
  const key = normalizeSkill(skill)
  return RESOURCES[key] || null
}

/**
 * Deduplicates skills case-insensitively while preserving the first display label.
 */
export function deduplicateSkills(skills = []) {
  const seen = new Map()
  for (const raw of skills) {
    const label = String(raw || '').trim()
    if (!label) continue
    const key = label.toLowerCase()
    if (!seen.has(key)) {
      seen.set(key, label)
    }
  }
  return seen
}
