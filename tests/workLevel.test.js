// Intent: the Exercise page's work level (last 7 days) and full rest day suggestion (last 14 days) read today and the
// days just before it as consecutive calendar days, yesterday included, whatever time zone the device is set to.
import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import { getWorkLevel, getSuggestFullRestDay } from '../src/utils/workLevel.js'

// Node reads the device zone from TZ each time it changes, so each case below runs as a device set to that zone.
const deviceZoneAtStart = process.env.TZ
after(() => {
  if (deviceZoneAtStart === undefined) delete process.env.TZ
  else process.env.TZ = deviceZoneAtStart
})

const DEVICE_ZONES = [
  'Pacific/Auckland',
  'Pacific/Chatham', // UTC+13:45 in December
  'Asia/Tokyo',
  'Europe/London',
  'UTC',
  'America/Los_Angeles',
  'Pacific/Kiritimati', // UTC+14
  'Pacific/Pago_Pago', // UTC-11
]

const workouts = (dates) => dates.map((date) => ({ date, workoutType: 'Push', tier: 'Gold' }))
const baselineDays = (dates) => dates.map((date) => ({ date, steps: 9000 }))
// No steps and no workout today, so the result rests on the recent days alone.
const workLevelOn = (todayKey, recentLogs) => getWorkLevel(0, 8000, false, { recentLogs, todayKey })

test('a workout yesterday counts toward the last 7 days on a device in any time zone', () => {
  // Five workouts, yesterday back to five days ago: a sustained week.
  const logs = workouts(['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11'])
  for (const zone of DEVICE_ZONES) {
    process.env.TZ = zone
    const level = workLevelOn('2026-12-12', logs)
    assert.equal(level.trend, 'sustained', zone)
    assert.equal(level.label, 'Hit minimums and rest', zone)
  }
})

test('a workout six days back, the seventh day counting today, still counts', () => {
  const logs = workouts(['2026-12-06', '2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10'])
  for (const zone of DEVICE_ZONES) {
    process.env.TZ = zone
    assert.equal(workLevelOn('2026-12-12', logs).trend, 'sustained', zone)
  }
})

test('a workout seven days back falls outside the last 7 days on a device in any time zone', () => {
  // Four workouts inside the week (Mon 7 to Thu 10 Dec) and one on Sat 5 Dec, the eighth day back counting today.
  const logs = workouts(['2026-12-05', '2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10'])
  for (const zone of DEVICE_ZONES) {
    process.env.TZ = zone
    const level = workLevelOn('2026-12-12', logs)
    assert.equal(level.trend, 'moderate', zone)
    assert.equal(level.label, 'Suggested workout', zone)
  }
})

test('the last 7 days run across a month and year end', () => {
  const logs = workouts(['2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02'])
  for (const zone of DEVICE_ZONES) {
    process.env.TZ = zone
    assert.equal(workLevelOn('2027-01-03', logs).trend, 'sustained', zone)
  }
})

test('the last 7 days stay whole across a daylight saving change', () => {
  // New Zealand clocks went forward on Sun 27 Sep 2026; London's went back on Sun 25 Oct 2026.
  const nz = workouts(['2026-09-24', '2026-09-25', '2026-09-26', '2026-09-27', '2026-09-28'])
  const uk = workouts(['2026-10-23', '2026-10-24', '2026-10-25', '2026-10-26', '2026-10-27'])
  for (const zone of DEVICE_ZONES) {
    process.env.TZ = zone
    assert.equal(workLevelOn('2026-09-29', nz).trend, 'sustained', zone)
    assert.equal(workLevelOn('2026-10-28', uk).trend, 'sustained', zone)
  }
})

test('the full rest day suggestion counts yesterday in its 14 days on a device in any time zone', () => {
  // Baseline met on each of the 10 days before today, the threshold for a full rest day.
  const logs = baselineDays(['2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06', '2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11'])
  for (const zone of DEVICE_ZONES) {
    process.env.TZ = zone
    assert.equal(getSuggestFullRestDay(logs, '2026-12-12', 8000).suggest, true, zone)
  }
})

test('the full rest day suggestion still counts the fourteenth day counting today', () => {
  // Sun 29 Nov is 13 days back; with the nine days Thu 3 to Fri 11 Dec that makes 10.
  const logs = baselineDays(['2026-11-29', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06', '2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11'])
  for (const zone of DEVICE_ZONES) {
    process.env.TZ = zone
    assert.equal(getSuggestFullRestDay(logs, '2026-12-12', 8000).suggest, true, zone)
  }
})

test('the full rest day suggestion leaves out the fifteenth day back on a device in any time zone', () => {
  // Nine baseline days inside the 14 (Wed 2 to Thu 10 Dec), plus Sat 28 Nov, the fifteenth day back counting today.
  const logs = baselineDays(['2026-11-28', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06', '2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10'])
  for (const zone of DEVICE_ZONES) {
    process.env.TZ = zone
    assert.equal(getSuggestFullRestDay(logs, '2026-12-12', 8000).suggest, false, zone)
  }
})
