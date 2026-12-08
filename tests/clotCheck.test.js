// Intent: an iffy or painful ankle, calf or back of knee asks about clot warning signs before any
// leg or stretch suggestion, and AI suggestions wait too.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { BODY_REGIONS } from '../src/data/bodyRegions.js'
import { needsClotCheck, clotCheckState, suggestionBlockedByClotCheck } from '../src/utils/clotCheck.js'

test('the regions the check watches all exist on the body map', () => {
  const ids = new Set(BODY_REGIONS.map((r) => r.id))
  for (const id of ['calf_l', 'calf_back_r', 'knee_back_l', 'ankle_foot_r']) assert.ok(ids.has(id), id)
})

test('iffy or painful calf, ankle or back of knee asks; sore or other areas do not', () => {
  assert.equal(needsClotCheck({ calf_back_l: 'painful' }), true)
  assert.equal(needsClotCheck({ ankle_foot_r: 'iffy' }), true)
  assert.equal(needsClotCheck({ knee_back_r: 'iffy' }), true)
  assert.equal(needsClotCheck({ calf_l: 'sore' }), false)
  assert.equal(needsClotCheck({ shoulder_l: 'painful' }), false)
})

test('the answer moves the check from ask to urgent or clear', () => {
  assert.equal(clotCheckState({ regions: { calf_l: 'painful' } }), 'ask')
  assert.equal(clotCheckState({ regions: { calf_l: 'painful' }, clotCheck: 'yes' }), 'urgent')
  assert.equal(clotCheckState({ regions: { calf_l: 'painful' }, clotCheck: 'no' }), 'clear')
  assert.equal(clotCheckState({ regions: { calf_l: 'sore' } }), 'none')
})

test('while the check is open, leg, stretch and AI suggestions wait; push does not', () => {
  for (const session of ['Legs', 'Mobility', 'Cardio']) assert.equal(suggestionBlockedByClotCheck('ask', session), true, session)
  assert.equal(suggestionBlockedByClotCheck('ask', 'Push'), false)
  assert.equal(suggestionBlockedByClotCheck('ask', 'Push', true), true)
  assert.equal(suggestionBlockedByClotCheck('urgent', 'Push', true), true)
  assert.equal(suggestionBlockedByClotCheck('clear', 'Legs', true), false)
})
