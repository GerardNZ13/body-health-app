/** Default timezone when none is set in personal details (e.g. before user has saved). */
export const DEFAULT_TZ = 'Pacific/Auckland'

/** Today's date in the given timezone as YYYY-MM-DD. */
export function getTodayKey(tz = DEFAULT_TZ) {
  return new Date().toLocaleDateString('en-CA', { timeZone: tz })
}

export function getWeekKeys(days = 7, tz = DEFAULT_TZ) {
  const keys = []
  for (let i = 0; i < days; i++) {
    const d = new Date()
    d.setTime(d.getTime() - i * 24 * 60 * 60 * 1000)
    keys.push(d.toLocaleDateString('en-CA', { timeZone: tz }))
  }
  return keys
}

/** YYYY-MM-DD for N days ago (relative to today in the given timezone). */
export function getDateKeyDaysAgo(days, tz = DEFAULT_TZ) {
  const d = new Date()
  d.setTime(d.getTime() - days * 24 * 60 * 60 * 1000)
  return d.toLocaleDateString('en-CA', { timeZone: tz })
}

/** YYYY-MM-DD for N days before a given date key (e.g. "2025-02-15", 7 => "2025-02-08"). Calendar math; use for trend windows. */
export function getDateKeyOffset(dateKey, daysBack) {
  return addDaysToDateKey(dateKey, -daysBack)
}

/** YYYY-MM-DD for N days after a given date key (e.g. "2025-02-15", 90 => "2025-05-16"). */
export function addDaysToDateKey(dateKey, days) {
  // UTC noon on both sides: local noon read back with toISOString lands on the previous day east of UTC+12.
  const d = new Date(dateKey + 'T12:00:00Z')
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

/**
 * A date key is already the profile's calendar day, so it is printed as that day: read at UTC noon and shown in UTC.
 * Reading it at the device's noon and showing it on the profile's clock moved it a day whenever the device and the
 * profile were more than 12 hours apart (a later day on a device behind the profile, an earlier one ahead of it).
 */
function formatDateKey(key, options) {
  return new Date(key + 'T12:00:00Z').toLocaleDateString('en-GB', { ...options, timeZone: 'UTC' })
}

/** Short display: "Mon 16 Feb". */
export function formatDate(key) {
  return formatDateKey(key, { weekday: 'short', month: 'short', day: 'numeric' })
}

/** Weekday and day of month only: "Mon 16". For one-week views. */
export function formatWeekdayDay(key) {
  return formatDateKey(key, { weekday: 'short', day: 'numeric' })
}

/** Table-style short: "16 Feb" (no weekday). */
export function formatShortDate(key) {
  return formatDateKey(key, { day: 'numeric', month: 'short' })
}

/** Long display with year: "Mon, 16 Feb 2026". */
export function formatLongDate(key) {
  return formatDateKey(key, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
}

/** Long month for journey text: "16 February 2026". */
export function formatLongMonth(key) {
  return formatDateKey(key, { day: 'numeric', month: 'long', year: 'numeric' })
}

/**
 * Clock time "HH:MM" (24-hour) in the given timezone. Built from formatToParts with hourCycle h23:
 * toLocaleTimeString with hour12: false gives "24:05" just after midnight in some engines.
 */
export function getTimeOfDay(tz = DEFAULT_TZ, at = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(at)
  const hour = parts.find((p) => p.type === 'hour').value
  const minute = parts.find((p) => p.type === 'minute').value
  return `${hour}:${minute}`
}

/** True for a 24-hour "HH:MM" time, the shape an <input type="time"> gives. */
export function isTimeOfDay(value) {
  return typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value)
}

/** "20:45" → "8:45 pm". Anything that is not "HH:MM" gives "". */
export function formatTimeOfDay(value) {
  if (!isTimeOfDay(value)) return ''
  const [h, m] = value.split(':').map(Number)
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`
}

/** Day of the week for a date key: 0 Sunday … 6 Saturday. Calendar math, so the same in every time zone. */
export function weekdayOfKey(dateKey) {
  return new Date(dateKey + 'T12:00:00Z').getUTCDay()
}

/** Monday-to-Sunday keys of the week holding the given date key. */
export function mondayWeekKeys(dateKey) {
  const back = (weekdayOfKey(dateKey) + 6) % 7
  const monday = getDateKeyOffset(dateKey, back)
  return Array.from({ length: 7 }, (_, i) => addDaysToDateKey(monday, i))
}
