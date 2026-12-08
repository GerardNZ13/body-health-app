import { weekdayOfKey, addDaysToDateKey } from './date.js'

/**
 * Weight and body-fat trends read from Sunday weigh-ins only.
 * A Saturday reading stands in for a missed Sunday, then the following Monday's. Midweek weigh-ins
 * stay in the log but never reach a trend or an insight.
 */

/** Which Sunday a reading can stand for, and how strongly: Sunday first, then Saturday, then Monday. */
function anchorFor(dateKey) {
  const wd = weekdayOfKey(dateKey)
  if (wd === 0) return { sunday: dateKey, rank: 0 }
  if (wd === 6) return { sunday: addDaysToDateKey(dateKey, 1), rank: 1 }
  if (wd === 1) return { sunday: addDaysToDateKey(dateKey, -1), rank: 2 }
  return null
}

/**
 * One reading per Sunday.
 * @param {Array<{date, value}>} rows - weigh-ins in any order
 * @returns {Array<{ sunday, date, value }>} sorted by Sunday
 */
export function sundayReadings(rows) {
  const best = new Map()
  for (const row of rows || []) {
    if (!row?.date || row.value == null || Number.isNaN(Number(row.value))) continue
    const a = anchorFor(row.date)
    if (!a) continue
    const current = best.get(a.sunday)
    if (!current || a.rank < current.rank || (a.rank === current.rank && row.date >= current.date)) {
      best.set(a.sunday, { sunday: a.sunday, date: row.date, value: Number(row.value), rank: a.rank })
    }
  }
  return [...best.values()]
    .sort((x, y) => (x.sunday < y.sunday ? -1 : 1))
    .map(({ sunday, date, value }) => ({ sunday, date, value }))
}

/**
 * 4-Sunday average: each Sunday's value averaged with the readings of the three Sundays before it,
 * where those exist. Gaps shorten the window rather than reaching further back.
 * @returns {Array<{ sunday, date, value, avg, count }>}
 */
export function fourSundayAverage(readings) {
  return readings.map((r) => {
    const from = addDaysToDateKey(r.sunday, -21)
    const window = readings.filter((x) => x.sunday >= from && x.sunday <= r.sunday)
    const avg = window.reduce((acc, x) => acc + x.value, 0) / window.length
    return { ...r, avg: Math.round(avg * 10) / 10, count: window.length }
  })
}

/** Sunday readings with their 4-Sunday average, straight from the weight log. */
export function sundayWeightTrend(weightRows) {
  return fourSundayAverage(sundayReadings(weightRows))
}

/**
 * Change per week of the 4-Sunday average, over up to the last four Sundays.
 * @returns {number | null} kg per week, negative for loss
 */
export function sundayRateKgPerWeek(weightRows) {
  const trend = sundayWeightTrend(weightRows)
  if (trend.length < 2) return null
  const last = trend[trend.length - 1]
  const earliestKey = addDaysToDateKey(last.sunday, -28)
  const first = trend.find((t) => t.sunday >= earliestKey) ?? trend[0]
  if (first === last) return null
  const weeks = (new Date(last.sunday + 'T12:00:00Z') - new Date(first.sunday + 'T12:00:00Z')) / (7 * 24 * 60 * 60 * 1000)
  return weeks > 0 ? (last.avg - first.avg) / weeks : null
}

const BODY_FAT_STEADY_POINTS = 0.5

/**
 * Body fat as a direction only, from the Sunday check-ins that carry a home-scale reading.
 * Compares the average of the newer half of the last eight readings with the older half.
 * @returns {'down' | 'steady' | 'up' | null}
 */
export function bodyFatDirection(weeklyCheckIns) {
  const rows = sundayReadings(
    (weeklyCheckIns || []).filter((c) => c.bodyFatPct != null && c.bodyFatPct !== '').map((c) => ({ date: c.date, value: c.bodyFatPct }))
  ).slice(-8)
  if (rows.length < 2) return null
  const half = Math.floor(rows.length / 2)
  const mean = (xs) => xs.reduce((a, x) => a + x.value, 0) / xs.length
  const diff = mean(rows.slice(rows.length - half)) - mean(rows.slice(0, rows.length - half))
  if (diff <= -BODY_FAT_STEADY_POINTS) return 'down'
  if (diff >= BODY_FAT_STEADY_POINTS) return 'up'
  return 'steady'
}

export const BODY_FAT_CAVEAT = 'Home scales read a few points off, so only the direction is shown.'
