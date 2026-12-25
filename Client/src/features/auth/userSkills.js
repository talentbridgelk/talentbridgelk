const SKILLS_STORAGE_PREFIX = "talentbridgelk_demo_skills:";

export function readUserSkills(email) {
  if (!email) return [];

  try {
    const saved = JSON.parse(
      window.localStorage.getItem(
        `${SKILLS_STORAGE_PREFIX}${email.trim().toLowerCase()}`,
      ),
    );
    return Array.isArray(saved)
      ? saved.filter((skill) => typeof skill === "string" && skill.trim())
      : [];
  } catch {
    return [];
  }
}

export function saveUserSkills(email, value) {
  if (!email) return false;

  const skills = value
    .split(",")
    .map((skill) => skill.trim())
    .filter(Boolean);

  try {
    window.localStorage.setItem(
      `${SKILLS_STORAGE_PREFIX}${email.trim().toLowerCase()}`,
      JSON.stringify(skills),
    );
    return true;
  } catch {
    return false;
  }
}
