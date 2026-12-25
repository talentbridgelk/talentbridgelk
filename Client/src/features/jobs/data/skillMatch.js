export function getSkillMatchPercent(requiredSkills = [], userSkills = []) {
  if (requiredSkills.length === 0 || userSkills.length === 0) return 0;

  const ownedSkills = new Set(
    userSkills.map((skill) => skill.trim().toLowerCase()),
  );
  const matchedCount = requiredSkills.filter((skill) =>
    ownedSkills.has(skill.trim().toLowerCase()),
  ).length;

  return Math.round((matchedCount / requiredSkills.length) * 100);
}

export function getMissingSkills(requiredSkills = [], userSkills = []) {
  const ownedSkills = new Set(
    userSkills.map((skill) => skill.trim().toLowerCase()),
  );

  return requiredSkills.filter(
    (skill) => !ownedSkills.has(skill.trim().toLowerCase()),
  );
}
