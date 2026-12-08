// Intent: an iffy or painful ankle, calf or back of knee asks about clot warning signs before any
// leg or stretch suggestion, and AI suggestions wait too.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { BODY_REGIONS } from '../src/data/bodyRegions.js'
import { CLOT_CHECK_REGIONS, needsClotCheck, clotCheckState, suggestionBlockedByClotCheck, keptClotAnswer } from '../src/utils/clotCheck.js'

test('the regions the check watches all exist on the body map', () => {
  const ids = new Set(BODY_REGIONS.map((r) => r.id))
  assert.ok(CLOT_CHECK_REGIONS.length > 0)
  for (const id of CLOT_CHECK_REGIONS) assert.ok(ids.has(id), id)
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

// A reported warning sign must stay urgent for the day, and a 'no' given for one
// area must not cover an area flagged after it.
test('a yes stays urgent whatever the areas say; only a reset clears it', () => {
  assert.equal(clotCheckState({ regions: {}, clotCheck: 'yes' }), 'urgent')
  assert.equal(clotCheckState({ regions: { calf_l: 'sore' }, clotCheck: 'yes' }), 'urgent')
  assert.equal(keptClotAnswer({ regions: { calf_l: 'painful' }, clotCheck: 'yes' }, {}), 'yes')
})

test('a no asks again when a clot area is newly flagged or goes from iffy to painful, and holds otherwise', () => {
  const answeredNo = { regions: { calf_l: 'painful' }, clotCheck: 'no' }
  assert.equal(keptClotAnswer(answeredNo, { calf_l: 'painful', knee_back_r: 'iffy' }), undefined)
  assert.equal(keptClotAnswer(answeredNo, { calf_l: 'iffy' }), 'no')
  const answeredNoIffy = { regions: { calf_l: 'iffy' }, clotCheck: 'no' }
  assert.equal(keptClotAnswer(answeredNoIffy, { calf_l: 'painful' }), undefined)
  assert.equal(keptClotAnswer(answeredNoIffy, { calf_l: 'iffy', calf_r: 'sore' }), 'no')
  assert.equal(keptClotAnswer(answeredNo, { calf_l: 'painful', shoulder_l: 'painful' }), 'no')
})
