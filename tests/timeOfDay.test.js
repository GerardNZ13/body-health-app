// Intent: "I moved" logs save the time of day, on the profile's clock, so late meals can be spotted beside them;
// a move logged afterwards keeps the time typed, and logs saved before times were kept still read.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { getTimeOfDay, formatTimeOfDay } from '../src/utils/date.js'
import { moveTimeOfDay } from '../src/utils/somethingCounts.js'

// 07:45 UTC on 10 December 2026 is 20:45 in Auckland (NZDT, UTC+13) and 07:45 in London (GMT).
const EVENING_IN_AUCKLAND = new Date('2026-12-10T07:45:00Z')
// 11:05 UTC is five past midnight on 11 December in Auckland.
const JUST_AFTER_MIDNIGHT_IN_AUCKLAND = new Date('2026-12-10T11:05:00Z')

test('the time of day is read on the profile clock, whatever the device clock says', () => {
  assert.equal(getTimeOfDay('Pacific/Auckland', EVENING_IN_AUCKLAND), '20:45')
  assert.equal(getTimeOfDay('Europe/London', EVENING_IN_AUCKLAND), '07:45')
  assert.equal(getTimeOfDay('Pacific/Auckland', JUST_AFTER_MIDNIGHT_IN_AUCKLAND), '00:05')
})

test('a move keeps the time typed, and falls back to now when the field is empty or half-typed', () => {
  assert.equal(moveTimeOfDay('18:30', 'Pacific/Auckland', EVENING_IN_AUCKLAND), '18:30')
  assert.equal(moveTimeOfDay('', 'Pacific/Auckland', EVENING_IN_AUCKLAND), '20:45')
  assert.equal(moveTimeOfDay('6:3', 'Pacific/Auckland', EVENING_IN_AUCKLAND), '20:45')
})

test('saved times read as a 12-hour clock; a log saved before times were kept shows none', () => {
  assert.equal(formatTimeOfDay('20:45'), '8:45 pm')
  assert.equal(formatTimeOfDay('00:05'), '12:05 am')
  assert.equal(formatTimeOfDay('12:00'), '12:00 pm')
  assert.equal(formatTimeOfDay(undefined), '')
})
