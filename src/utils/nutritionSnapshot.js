/**
 * Red / orange / green food snapshot.
 *
 * Without a calorie target from a GP or dietitian, a day is judged on three things that add rather
 * than subtract: protein, veg or fibre, and water. Calories play no part.
 * With that target set, a day is judged on calories and protein against it.
 */

export const DEFAULT_PROTEIN_TARGET_G = 120
const PROTEIN_OK_RATIO = 0.65
const FIBRE_OK_G = 15
const REFILLS_OK = 3
/** Hydration check scale: 1 very light … 5 very dark. */
const HYDRATION_CHECK_OK = 2

const VEG_WORDS = /\b(veg|veges|vegetables?|salad|broccoli|carrots?|spinach|kale|peas|beans|lentils?|chickpeas?|tomato(es)?|cabbage|kumara|pumpkin|silverbeet|cauliflower|capsicum|courgettes?|zucchini|cucumber|lettuce|mushrooms?|coleslaw|corn|fruit|apples?|bananas?|oranges?|mandarins?|berries|blueberries|strawberries|kiwi(fruit)?|pears?|grapes|feijoas?|stir[- ]?fry)\b/i

function sum(entries, key) {
  return (entries || []).reduce((acc, e) => acc + (Number(e[key]) || 0), 0)
}

/** Which of the three add-don't-subtract checks a day meets. Null water means nothing was noted. */
export function dayFoodChecks(dayLog, proteinTarget = DEFAULT_PROTEIN_TARGET_G) {
  const entries = dayLog?.entries || []
  const protein = sum(entries, 'protein')
  const fibre = sum(entries, 'fiber')
  const vegOrFibre = fibre >= FIBRE_OK_G || entries.some((e) => VEG_WORDS.test(e.name || ''))
  const hasWater = dayLog?.refills != null || dayLog?.hydrationCheck != null
  const water = hasWater ? (dayLog.refills ?? 0) >= REFILLS_OK || (dayLog.hydrationCheck != null && dayLog.hydrationCheck <= HYDRATION_CHECK_OK) : null
  return {
    protein: protein >= (proteinTarget || DEFAULT_PROTEIN_TARGET_G) * PROTEIN_OK_RATIO,
    vegOrFibre,
    water,
    proteinG: Math.round(protein),
  }
}

function hasCalorieTarget(guide) {
  return Number(guide?.calorieTarget?.kcal) > 0
}

/**
 * @param dayLog - one nutritionLogs day ({ entries, refills?, hydrationCheck? }) or undefined
 * @param guide - { proteinTarget, calorieTarget: { kcal, by, on } | null }
 * @returns 'green' | 'orange' | 'red'; a day with nothing noted is 'orange'
 */
export function daySnapshot(dayLog, guide = {}) {
  const entries = dayLog?.entries || []
  const proteinTarget = guide.proteinTarget || DEFAULT_PROTEIN_TARGET_G
  if (hasCalorieTarget(guide)) {
    const calories = sum(entries, 'calories')
    if (calories === 0) return 'orange'
    const cRatio = calories / guide.calorieTarget.kcal
    const calOk = cRatio >= 0.78 && cRatio <= 1.22
    const proteinOk = sum(entries, 'protein') >= proteinTarget * PROTEIN_OK_RATIO
    if (calOk && proteinOk) return 'green'
    if (calOk || proteinOk) return 'orange'
    return 'red'
  }
  const checks = dayFoodChecks(dayLog, proteinTarget)
  if (entries.length === 0 && checks.water === null) return 'orange'
  const met = [checks.protein, checks.vegOrFibre, checks.water === true].filter(Boolean).length
  if (met === 3) return 'green'
  if (met >= 1) return 'orange'
  return 'red'
}

/**
 * Week snapshot over the given day keys. Without a calorie target it counts how many of the three
 * checks were met across the days with anything noted; with one it compares average calories.
 */
export function weekSnapshot(nutritionLogs, dayKeys, guide = {}) {
  const days = dayKeys.map((k) => (nutritionLogs || []).find((l) => l.date === k)).filter(Boolean)
  if (hasCalorieTarget(guide)) {
    const avg = days.reduce((acc, d) => acc + sum(d.entries, 'calories'), 0) / (dayKeys.length || 1)
    if (avg === 0) return 'orange'
    const ratio = avg / guide.calorieTarget.kcal
    if (ratio >= 0.8 && ratio <= 1.2) return 'green'
    if (ratio >= 0.65 && ratio <= 1.35) return 'orange'
    return 'red'
  }
  const noted = days.filter((d) => (d.entries || []).length > 0 || d.refills != null || d.hydrationCheck != null)
  if (noted.length === 0) return 'orange'
  const proteinTarget = guide.proteinTarget || DEFAULT_PROTEIN_TARGET_G
  const met = noted.reduce((acc, d) => {
    const c = dayFoodChecks(d, proteinTarget)
    return acc + [c.protein, c.vegOrFibre, c.water === true].filter(Boolean).length
  }, 0)
  const share = met / (noted.length * 3)
  if (share >= 2 / 3) return 'green'
  if (share >= 1 / 3) return 'orange'
  return 'red'
}

/** The guide both snapshot functions read, from saved targets and personal details. */
export function foodGuideFrom(nutritionTargets, personalDetails) {
  return {
    proteinTarget: nutritionTargets?.protein || DEFAULT_PROTEIN_TARGET_G,
    calorieTarget: hasCalorieTarget({ calorieTarget: personalDetails?.calorieTarget }) ? personalDetails.calorieTarget : null,
  }
}
