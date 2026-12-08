/**
 * Gut and reflux taps, food tags, and the week view that sets them side by side.
 * The week view only places days next to each other; it never says one thing caused another.
 */

export const GUT_LEVELS = ['none', 'some', 'lots']

export const FOOD_TAGS = [
  { id: 'caffeine', label: 'Caffeine' },
  { id: 'fizzy', label: 'Fizzy' },
  { id: 'late-meal', label: 'Late meal' },
  { id: 'spicy', label: 'Spicy' },
  { id: 'big-meal', label: 'Big meal' },
]

const CAFFEINE_WORDS = /\b(coffee|espresso|latte|flat white|cappuccino|mocha|long black|short black|americano|energy drink|red bull|monster|v energy|cola|coke|pepsi|pre-?workout|caffeine)\b/i
const FIZZY_WORDS = /\b(sparkling|fizzy|soda|soft drink|cola|coke|pepsi|lemonade|energy drink|red bull|monster|v energy|kombucha|tonic|ginger beer|sprite|fanta|l&p)\b/i

/** Tags the app offers from a food's name. The person can remove them. */
export function suggestFoodTags(name) {
  const n = String(name || '')
  const tags = []
  if (CAFFEINE_WORDS.test(n)) tags.push('caffeine')
  if (FIZZY_WORDS.test(n)) tags.push('fizzy')
  return tags
}

/** Adds suggested tags to a new food entry, keeping any it already carries. */
export function withSuggestedTags(entry) {
  const existing = Array.isArray(entry.tags) ? entry.tags : []
  const merged = [...new Set([...existing, ...suggestFoodTags(entry.name)])]
  return merged.length > 0 ? { ...entry, tags: merged } : entry
}

/**
 * One row per day key: the gut taps and whether any food that day carried caffeine or fizzy tags.
 * @returns {Array<{ date, bloating, reflux, caffeine: boolean, fizzy: boolean }>}
 */
export function gutWeekRows(nutritionLogs, dayKeys) {
  return dayKeys.map((date) => {
    const log = (nutritionLogs || []).find((l) => l.date === date)
    const tags = (log?.entries || []).flatMap((e) => (Array.isArray(e.tags) ? e.tags : []))
    return {
      date,
      bloating: log?.gut?.bloating ?? null,
      reflux: log?.gut?.reflux ?? null,
      caffeine: tags.includes('caffeine'),
      fizzy: tags.includes('fizzy'),
    }
  })
}
