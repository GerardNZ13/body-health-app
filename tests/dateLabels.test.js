// Intent: every label printed for a saved day (Nutrition's "Today's log (…)", the week lists, weight tables,
// journey text, cleared-on dates) names that day whatever time zone the device is set to, even when the device
// and the profile are more than 12 hours apart.
import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import { formatDate, formatWeekdayDay, formatShortDate, formatLongDate, formatLongMonth, getTodayKey } from '../src/utils/date.js'

// Node reads the device zone from TZ each time it changes, so each case below runs as a device set to that zone.
const deviceZoneAtStart = process.env.TZ
after(() => {
  if (deviceZoneAtStart === undefined) delete process.env.TZ
  else process.env.TZ = deviceZoneAtStart
})

const DEVICE_ZONES = [
  'Pacific/Auckland',
  'UTC', // 13 hours behind Auckland in December: the device the fault was first seen on
  'Pacific/Honolulu', // 23 hours behind Auckland
  'America/Los_Angeles',
  'Pacific/Kiritimati', // UTC+14, ahead of every profile zone
  'Pacific/Pago_Pago', // UTC-11
]

test('a saved day prints as that day on a device in any time zone', () => {
  for (const zone of DEVICE_ZONES) {
    process.env.TZ = zone
    assert.equal(formatDate('2026-12-10'), 'Thu 10 Dec', zone)
    assert.equal(formatWeekdayDay('2026-12-10'), 'Thu 10', zone)
    assert.equal(formatShortDate('2026-12-10'), '10 Dec', zone)
    assert.equal(formatLongDate('2026-12-10'), 'Thu, 10 Dec 2026', zone)
    assert.equal(formatLongMonth('2026-12-31'), '31 December 2026', zone)
    assert.equal(formatLongMonth('2027-01-01'), '1 January 2027', zone)
  }
})

test("Today's log names the profile's today, not the device's, wherever the device is", () => {
  const onProfileClock = (profile) =>
    new Intl.DateTimeFormat('en-GB', { timeZone: profile, weekday: 'short', day: 'numeric', month: 'short' }).format(new Date())
  for (const profile of ['Pacific/Auckland', 'America/Los_Angeles']) {
    for (const zone of DEVICE_ZONES) {
      process.env.TZ = zone
      // Read the profile's clock on both sides, so a midnight passing mid-check cannot fail the test.
      const before = onProfileClock(profile)
      const label = formatDate(getTodayKey(profile))
      const afterwards = onProfileClock(profile)
      assert.ok([before, afterwards].includes(label), `${profile} on a device in ${zone}: got ${label}, expected ${before}`)
    }
  }
})
