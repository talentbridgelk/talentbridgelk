import { key, splitRequirements } from './applicantMatch.js'

export const normalizeSkill = key

export function deduplicateSkills(skills = []) {
  return new Map(splitRequirements(skills).skills.map(label => [key(label), label]))
}
