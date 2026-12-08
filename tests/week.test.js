// Intent: the "something counts" week (Monday to Sunday, 10 minutes or a check-in counts, rest shows
// as rest, empty stays plain, one line after two empty days) and the Sunday-only weight trend.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mondayWeekKeys, addDaysToDateKey, getDateKeyOffset } from '../src/utils/date.js'
import { buildWeek, dayStatus, twoEmptyDaysBeforeToday, withRestDay } from '../src/utils/somethingCounts.js'
import { sundayReadings, sundayWeightTrend, sundayRateKgPerWeek, bodyFatDirection } from '../src/utils/sundayTrend.js'

// 2026-12-09 is a Wednesday; its week runs Monday 7 to Sunday 13 December.
const WEDNESDAY = '2026-12-09'

test('the week runs Monday to Sunday', () => {
  assert.deepEqual(mondayWeekKeys(WEDNESDAY), ['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13'])
  assert.deepEqual(mondayWeekKeys('2026-12-13'), mondayWeekKeys('2026-12-07'))
})

test('date offsets land on the calendar day whatever the device time zone', () => {
  assert.equal(addDaysToDateKey('2026-12-31', 1), '2027-01-01')
  assert.equal(getDateKeyOffset('2026-03-01', 1), '2026-02-28')
})

const data = {
  exerciseLogs: [
    { date: '2026-12-07', moves: [{ kind: 'walk', mins: 10, km: 1.2, together: true }] },
    { date: '2026-12-08', moves: [{ kind: 'stretch', mins: 9 }] },
    { date: '2026-12-10', workoutType: 'Rest' },
    { date: '2026-12-09', moves: [{ kind: 'kapa-haka', mins: 60 }] },
  ],
  bodyCheckIns: [],
  weeklyCheckIns: [],
}

test('10 minutes counts, 9 does not; a planned rest shows as rest; days ahead stay plain', () => {
  const statuses = buildWeek(WEDNESDAY, data).days.map((d) => d.status)
  assert.deepEqual(statuses, ['counts', 'empty', 'counts', 'rest', 'ahead', 'ahead', 'ahead'])
})

test('a check-in alone counts the day', () => {
  const withCheckIn = { ...data, bodyCheckIns: [{ date: '2026-12-08', regions: { calf_l: 'sore' } }] }
  assert.equal(dayStatus('2026-12-08', { ...withCheckIn, todayKey: WEDNESDAY }), 'counts')
})

test('kapa haka marks a stamina day; totals add minutes, km and shared km', () => {
  const week = buildWeek(WEDNESDAY, data)
  assert.equal(week.days[2].stamina, true)
  assert.deepEqual(week.totals, { minutes: 79, km: 1.2, togetherKm: 1.2 })
})

test('the line shows after two empty days in a row, not after one or after a rest', () => {
  assert.equal(twoEmptyDaysBeforeToday('2026-12-07', data), true)
  assert.equal(twoEmptyDaysBeforeToday(WEDNESDAY, data), false)
  assert.equal(twoEmptyDaysBeforeToday('2026-12-12', data), false)
})

// Sundays in this run: 15, 22 and 29 November, 6 December 2026.
const weights = [
  { date: '2026-11-15', value: 130.0 },
  { date: '2026-11-18', value: 128.0 },
  { date: '2026-11-21', value: 129.4 },
  { date: '2026-11-23', value: 129.9 },
  { date: '2026-11-30', value: 129.0 },
  { date: '2026-12-06', value: 128.6 },
  { date: '2026-12-09', value: 127.0 },
]

test('one reading per Sunday: Saturday stands in for a missed Sunday, then Monday; midweek never counts', () => {
  assert.deepEqual(sundayReadings(weights), [
    { sunday: '2026-11-15', date: '2026-11-15', value: 130.0 },
    { sunday: '2026-11-22', date: '2026-11-21', value: 129.4 },
    { sunday: '2026-11-29', date: '2026-11-30', value: 129.0 },
    { sunday: '2026-12-06', date: '2026-12-06', value: 128.6 },
  ])
})

test('the trend is a 4-Sunday average', () => {
  const trend = sundayWeightTrend(weights)
  assert.deepEqual(trend.map((t) => t.avg), [130.0, 129.7, 129.5, 129.3])
  assert.equal(Math.round(sundayRateKgPerWeek(weights) * 100) / 100, -0.23)
})

test('body fat shows a direction only', () => {
  const checkIns = [
    { date: '2026-11-15', bodyFatPct: 38.0 },
    { date: '2026-11-22', bodyFatPct: 37.8 },
    { date: '2026-11-29', bodyFatPct: 37.0 },
    { date: '2026-12-06', bodyFatPct: 36.9 },
  ]
  assert.equal(bodyFatDirection(checkIns), 'down')
  assert.equal(bodyFatDirection(checkIns.slice(0, 1)), null)
})

// Marking a day as rest must never overwrite or delete a logged session.
test('a day with a logged session cannot be marked or unmarked as rest', () => {
  const logs = [{ date: '2026-12-08', workoutType: 'Push', workoutMins: 5, tier: 'Bronze' }]
  assert.equal(buildWeek(WEDNESDAY, { ...data, exerciseLogs: logs }).days[1].hasSession, true)
  assert.equal(withRestDay(logs, '2026-12-08', true), logs)
  assert.equal(withRestDay(logs, '2026-12-08', false), logs)
  assert.deepEqual(withRestDay(logs, '2026-12-09', true)[1], { date: '2026-12-09', workoutType: 'Rest' })
  const rested = [{ date: '2026-12-08', workoutType: 'Rest', steps: 900 }]
  assert.deepEqual(withRestDay(rested, '2026-12-08', false), [{ date: '2026-12-08', steps: 900 }])
})

// The captain's choice: 1,000 logged steps (about 10 minutes of walking) count a day; 999 do not.
test('1,000 logged steps count the day, 999 do not', () => {
  const at = (steps) => dayStatus('2026-12-08', { exerciseLogs: [{ date: '2026-12-08', steps }], bodyCheckIns: [], weeklyCheckIns: [], todayKey: WEDNESDAY })
  assert.equal(at(1000), 'counts')
  assert.equal(at(999), 'empty')
})
