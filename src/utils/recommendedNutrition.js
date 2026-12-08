/**
 * Reads of past logs used on the Dashboard: the exercise tier worked at lately and
 * the shape of recent eating. The app no longer works out a calorie budget anywhere.
 */

/**
 * From recent exercise logs, return the most common tier (Bronze/Gold/Platinum).
 * Used to compare "goal level" vs "lately you've been at X".
 * @param {Array<{ tier?: string, exercisesDone?: Array<{tier}> }>} exerciseLogs
 * @param {number} lastN - use last N logs that have a tier
 * @returns {string|null} 'Bronze'|'Gold'|'Platinum' or null
 */
export function getActualExerciseLevel(exerciseLogs, lastN = 15) {
  if (!Array.isArray(exerciseLogs)) return null
  const withTier = exerciseLogs
    .filter((l) => l.workoutType && (l.tier || (l.exercisesDone && l.exercisesDone.length)))
    .map((l) => {
      if (l.tier) return l.tier
      const tiers = (l.exercisesDone || []).map((d) => (d.tier || '').trim()).filter(Boolean)
      if (tiers.some((t) => /platinum/i.test(t))) return 'Platinum'
      if (tiers.some((t) => /gold/i.test(t))) return 'Gold'
      if (tiers.some((t) => /bronze/i.test(t))) return 'Bronze'
      return null
    })
    .filter(Boolean)
  const recent = withTier.slice(-lastN)
  if (recent.length < 2) return null
  const counts = { Bronze: 0, Gold: 0, Platinum: 0 }
  recent.forEach((t) => {
    const k = t.charAt(0).toUpperCase() + t.slice(1).toLowerCase()
    if (k in counts) counts[k]++
  })
  const max = Math.max(counts.Bronze, counts.Gold, counts.Platinum)
  if (max === 0) return null
  if (counts.Platinum === max) return 'Platinum'
  if (counts.Gold === max) return 'Gold'
  return 'Bronze'
}

/**
 * Infer diet pattern from recent nutrition logs (P/C/F % of calories).
 * Requires at least 5 days with entries. Returns type + percentages for optional macro adjustment.
 * @param {Array<{ date, entries: Array<{calories, protein, carbs, fat}> }>} nutritionLogs
 * @param {string[]} dayKeys - e.g. last 14 days
 * @returns {{ type: string, proteinPct: number, carbPct: number, fatPct: number } | null}
 */
export function getDietPattern(nutritionLogs, dayKeys) {
  if (!Array.isArray(nutritionLogs) || !Array.isArray(dayKeys) || dayKeys.length < 5) return null
  let totalCal = 0
  let totalP = 0
  let totalC = 0
  let totalF = 0
  const keySet = new Set(dayKeys)
  let daysWithData = 0
  nutritionLogs.forEach((log) => {
    if (!keySet.has(log.date) || !log.entries?.length) return
    daysWithData++
    log.entries.forEach((e) => {
      const cal = e.calories || 0
      totalCal += cal
      totalP += (e.protein || 0) * 4
      totalC += (e.carbs || 0) * 4
      totalF += (e.fat || 0) * 9
    })
  })
  if (daysWithData < 5 || totalCal < 200) return null
  const proteinPct = (totalP / totalCal) * 100
  const carbPct = (totalC / totalCal) * 100
  const fatPct = (totalF / totalCal) * 100
  let type = 'balanced'
  if (carbPct < 20 && fatPct > 60) type = 'keto'
  else if (carbPct < 30 && fatPct > 50) type = 'low_carb'
  else if (carbPct >= 30 && carbPct < 45 && proteinPct >= 20) type = 'moderate_carb'
  else if (carbPct >= 50) type = 'high_carb'
  else if (proteinPct > 28 && carbPct >= 25 && carbPct <= 45) type = 'high_protein'
  else if (proteinPct > 26) type = 'high_protein'
  else if (fatPct > 45 && carbPct < 40) type = 'higher_fat'
  return { type, proteinPct, carbPct, fatPct }
}

/** Human-readable labels for diet pattern types (for UI). */
export const DIET_PATTERN_LABELS = {
  keto: 'lower-carb / keto-style',
  low_carb: 'low carb',
  moderate_carb: 'moderate carb',
  high_carb: 'higher carb',
  high_protein: 'high protein',
  higher_fat: 'higher fat',
  balanced: 'balanced',
}
