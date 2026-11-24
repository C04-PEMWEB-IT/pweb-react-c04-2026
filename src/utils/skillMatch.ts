export interface SkillMatchResult {
  score: number
  matched: string[]
  missing: string[]
}

/**
 * Match Score = Math.round(cocok / totalRequired * 100), case-insensitive.
 * Skill kosong tidak dihitung sebagai kecocokan.
 */
export function calculateSkillMatch(
  requiredSkills: readonly string[],
  ownSkills: readonly string[],
): SkillMatchResult {
  const owned = new Set(ownSkills.map((skill) => skill.trim().toLowerCase()))
  const seen = new Set<string>()
  const matched: string[] = []
  const missing: string[] = []

  for (const skill of requiredSkills) {
    const normalized = skill.trim().toLowerCase()
    if (!normalized || seen.has(normalized)) continue
    seen.add(normalized)
    ;(owned.has(normalized) ? matched : missing).push(skill.trim())
  }

  const total = matched.length + missing.length
  return {
    score: total === 0 ? 0 : Math.round((matched.length / total) * 100),
    matched,
    missing,
  }
}

/** Versi ringkas bila hanya butuh angkanya (dipakai comparator/statistik). */
export function getMatchScore(
  requiredSkills: readonly string[],
  ownSkills: readonly string[],
): number {
  return calculateSkillMatch(requiredSkills, ownSkills).score
}
