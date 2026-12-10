import { mondayWeekKeys, addDaysToDateKey, getTimeOfDay, isTimeOfDay } from './date.js'

/**
 * The "something counts" week: Monday to Sunday, each day counts, rests, or stays plain.
 * There is no streak and no red: an empty day is only empty.
 */

export const COUNTS_MIN_MINUTES = 10
/** Logged or synced steps that count a day on their own: about 10 minutes of walking. */
export const COUNTS_MIN_STEPS = 1000

export const MOVE_KINDS = [
  { id: 'walk', label: 'Walk' },
  { id: 'stretch', label: 'Stretch' },
  { id: 'kapa-haka', label: 'Kapa haka practice', note: 'stamina day' },
  { id: 'other', label: 'Other' },
]

export const TWO_EMPTY_DAYS_LINE = '10 minutes counts. Start at the easiest level, no catching up.'

/**
 * The time of day a move is saved with: the time the person typed, or the clock now in their time zone
 * when the field is empty or half-typed (a time input reads "" until every part is filled in).
 */
export function moveTimeOfDay(typed, tz, now = new Date()) {
  return isTimeOfDay(typed) ? typed : getTimeOfDay(tz, now)
}

/** Minutes moved on one exercise-log day: quick moves plus any workout minutes. */
export function minutesMoved(exLog) {
  const moves = (exLog?.moves || []).reduce((acc, m) => acc + (Number(m.mins) || 0), 0)
  return moves + (Number(exLog?.workoutMins) || 0)
}

export function kmWalked(exLog) {
  return (exLog?.moves || []).reduce((acc, m) => acc + (Number(m.km) || 0), 0)
}

/**
 * @param {string} date
 * @param {{ exerciseLogs, bodyCheckIns, weeklyCheckIns, todayKey }} data
 * @returns {'counts' | 'rest' | 'empty' | 'ahead'}
 */
export function dayStatus(date, { exerciseLogs, bodyCheckIns, weeklyCheckIns, todayKey }) {
  const exLog = (exerciseLogs || []).find((l) => l.date === date)
  const checkedIn =
    (bodyCheckIns || []).some((c) => c.date === date && (Object.keys(c.regions || {}).length > 0 || c.clotCheck)) ||
    (weeklyCheckIns || []).some((c) => c.date === date)
  // A logged session with no minutes recorded still counts: minutes are optional on workout logs.
  const loggedSession = exLog?.workoutType && exLog.workoutType !== 'Rest' && exLog.workoutMins == null
  const walkedEnough = (Number(exLog?.steps) || 0) >= COUNTS_MIN_STEPS
  if (minutesMoved(exLog) >= COUNTS_MIN_MINUTES || walkedEnough || loggedSession || checkedIn) return 'counts'
  if (exLog?.workoutType === 'Rest') return 'rest'
  if (date > todayKey) return 'ahead'
  return 'empty'
}

/**
 * The week holding today, Monday first, with each day's status and the week's totals.
 * @param {string} todayKey - today in the person's time zone
 */
export function buildWeek(todayKey, data) {
  const keys = mondayWeekKeys(todayKey)
  const days = keys.map((date) => {
    const exLog = (data.exerciseLogs || []).find((l) => l.date === date)
    return {
      date,
      status: dayStatus(date, { ...data, todayKey }),
      minutes: minutesMoved(exLog),
      km: kmWalked(exLog),
      togetherKm: (exLog?.moves || []).filter((m) => m.together).reduce((acc, m) => acc + (Number(m.km) || 0), 0),
      stamina: (exLog?.moves || []).some((m) => m.kind === 'kapa-haka'),
      hasSession: hasLoggedSession(exLog),
      isToday: date === todayKey,
    }
  })
  const totals = days.reduce(
    (acc, d) => ({ minutes: acc.minutes + d.minutes, km: acc.km + d.km, togetherKm: acc.togetherKm + d.togetherKm }),
    { minutes: 0, km: 0, togetherKm: 0 }
  )
  totals.km = Math.round(totals.km * 10) / 10
  totals.togetherKm = Math.round(totals.togetherKm * 10) / 10
  return { days, totals }
}

function hasLoggedSession(exLog) {
  return !!(exLog?.workoutType && exLog.workoutType !== 'Rest')
}

/**
 * Exercise logs with a day marked or unmarked as rest. A day with a logged session is never
 * overwritten or cleared; the same array comes back unchanged.
 */
export function withRestDay(exerciseLogs, date, rest) {
  const logs = exerciseLogs || []
  const existing = logs.find((l) => l.date === date)
  if (hasLoggedSession(existing)) return exerciseLogs
  if (rest) {
    if (existing) return logs.map((l) => (l.date === date ? { ...l, workoutType: 'Rest' } : l))
    return [...logs, { date, workoutType: 'Rest' }].sort((a, b) => new Date(a.date) - new Date(b.date))
  }
  if (!existing || existing.workoutType !== 'Rest') return exerciseLogs
  const { workoutType, ...withoutType } = existing
  return logs.map((l) => (l.date === date ? withoutType : l))
}

/** True when yesterday and the day before were both empty (not rest, not counted). */
export function twoEmptyDaysBeforeToday(todayKey, data) {
  return [1, 2].every((back) => dayStatus(addDaysToDateKey(todayKey, -back), { ...data, todayKey }) === 'empty')
}
