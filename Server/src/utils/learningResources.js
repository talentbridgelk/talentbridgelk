/**
 * Skill normalization & deduplication helpers.
 * Learning resource URLs are stored in MongoDB (`LearningResource` collection),
 * not hardcoded here.
 */

export function normalizeSkill(skill) {
  return String(skill || '').trim().toLowerCase()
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
