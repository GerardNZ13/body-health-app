// Intent: calories are optional (the snapshot judges protein, veg or fibre, and water unless a GP or
// dietitian target is set), caffeine or fizzy tags are suggested from a food's name, and late meals can be
// spotted: food added from 8 pm gets the Late meal tag suggested and the gut week shows late meal days.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { daySnapshot, weekSnapshot } from '../src/utils/nutritionSnapshot.js'
import { suggestFoodTags, withSuggestedTags, gutWeekRows } from '../src/utils/gutWeek.js'

const noTarget = { proteinTarget: 120, calorieTarget: null }
const gpTarget = { proteinTarget: 120, calorieTarget: { kcal: 2000, by: 'GP', on: '2026-11-20' } }

const bigDay = {
  date: '2026-12-08',
  refills: 4,
  entries: [
    { name: 'Eggs on toast', calories: 520, protein: 28 },
    { name: 'Chicken and broccoli stir fry', calories: 900, protein: 55 },
    { name: 'Steak pie', calories: 1500, protein: 30 },
  ],
}

test('without a calorie target, a high-calorie day with protein, veg and water is green', () => {
  assert.equal(daySnapshot(bigDay, noTarget), 'green')
})

test('without a calorie target, missing water and veg turns it orange, missing everything red', () => {
  const proteinOnly = [{ name: 'Eggs on toast', calories: 520, protein: 28 }, { name: 'Protein shake', calories: 250, protein: 30 }, { name: 'Steak pie', calories: 1500, protein: 30 }]
  assert.equal(daySnapshot({ date: '2026-12-08', entries: proteinOnly }, noTarget), 'orange')
  assert.equal(daySnapshot({ date: '2026-12-08', refills: 1, entries: [{ name: 'Steak pie', calories: 1500, protein: 30 }] }, noTarget), 'red')
  assert.equal(daySnapshot(undefined, noTarget), 'orange')
})

test('with a GP target set, calories count again', () => {
  assert.equal(daySnapshot(bigDay, gpTarget), 'orange')
  const onTarget = { ...bigDay, entries: bigDay.entries.slice(0, 2).concat({ name: 'Yoghurt', calories: 500, protein: 20 }) }
  assert.equal(daySnapshot(onTarget, gpTarget), 'green')
})

test('the week judges only days with something noted', () => {
  const logs = [bigDay, { date: '2026-12-07', entries: [], refills: 3 }]
  assert.equal(weekSnapshot(logs, ['2026-12-08', '2026-12-07', '2026-12-06'], noTarget), 'green')
})

test('caffeine and fizzy are suggested from names', () => {
  assert.deepEqual(suggestFoodTags('Flat white'), ['caffeine'])
  assert.deepEqual(suggestFoodTags('Coke Zero 330ml'), ['caffeine', 'fizzy'])
  assert.deepEqual(suggestFoodTags('V energy drink'), ['caffeine', 'fizzy'])
  assert.deepEqual(suggestFoodTags('Sparkling water'), ['fizzy'])
  assert.deepEqual(suggestFoodTags('Chicken wrap'), [])
})

test('food added from 8 pm, or after midnight before 4 am, is offered the Late meal tag', () => {
  assert.deepEqual(suggestFoodTags('Toast', '20:00'), ['late-meal'])
  assert.deepEqual(suggestFoodTags('Toast', '23:30'), ['late-meal'])
  assert.deepEqual(suggestFoodTags('Toast', '03:59'), ['late-meal'])
  assert.deepEqual(suggestFoodTags('Toast', '19:59'), [])
  assert.deepEqual(suggestFoodTags('Toast', '04:00'), [])
  assert.deepEqual(suggestFoodTags('Toast'), [])
  assert.deepEqual(withSuggestedTags({ name: 'Flat white', time: '21:10' }), { name: 'Flat white', time: '21:10', tags: ['caffeine', 'late-meal'] })
})

test('the gut week puts gut taps beside caffeine, fizzy and late meal days', () => {
  const logs = [
    { date: '2026-12-07', gut: { bloating: 'some', reflux: 'lots' }, entries: [{ name: 'Coffee', tags: ['caffeine'] }] },
    { date: '2026-12-08', entries: [{ name: 'Lemonade', tags: ['fizzy'] }, { name: 'Pizza', time: '21:15', tags: ['late-meal'] }] },
  ]
  assert.deepEqual(gutWeekRows(logs, ['2026-12-07', '2026-12-08']), [
    { date: '2026-12-07', bloating: 'some', reflux: 'lots', caffeine: true, fizzy: false, lateMeal: false },
    { date: '2026-12-08', bloating: null, reflux: null, caffeine: false, fizzy: true, lateMeal: true },
  ])
})
