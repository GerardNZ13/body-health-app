// Intent: when Gemini sends one reply in several parts, the Exercise suggestion, the AI insights and a
// library refresh ("Update workout suggestions") get the whole reply, not only its first part.
import { test, afterEach } from 'node:test'
import assert from 'node:assert/strict'
import { fetchExerciseSuggestion, fetchAiInsights, fetchAndUpdateExerciseLibrary } from '../src/services/ai.js'
import { getHeldGroupIds } from '../src/data/heldMoves.js'
import { AI_LIBRARY } from './fixtures/aiLibrary.js'
import { GEMINI_CARDIO_SPLIT, GEMINI_INSIGHTS_SPLIT } from './fixtures/geminiSplitReplies.js'

const NOTHING_CLEARED = getHeldGroupIds({})

const realFetch = globalThis.fetch
afterEach(() => { globalThis.fetch = realFetch })

/** Answer the next request the way Gemini's generateContent does, with these parts. */
function geminiAnswers(parts) {
  globalThis.fetch = async () => new Response(
    JSON.stringify({ candidates: [{ content: { parts, role: 'model' }, finishReason: 'STOP', index: 0 }] }),
    { status: 200, headers: { 'Content-Type': 'application/json' } }
  )
}

test('an Exercise suggestion Gemini sent in two parts comes back whole, joined where Gemini cut it', async () => {
  geminiAnswers(GEMINI_CARDIO_SPLIT)
  const text = await fetchExerciseSuggestion('gemini', 'test-key', { workoutType: 'Cardio', heldGroupIds: [] })
  assert.match(text, /followed by low-impact side-to-side skaters and light dumbbell suitcase marches/)
  assert.ok(text.endsWith('Which of these three options feels right for your body and energy today?'), text)
})

test('a line Gemini cut in two is judged whole by the held-moves filter', async () => {
  // The cut line's second half names suitcase marches, a carry; its first half alone names nothing held.
  geminiAnswers(GEMINI_CARDIO_SPLIT)
  const text = await fetchExerciseSuggestion('gemini', 'test-key', { workoutType: 'Cardio', heldGroupIds: NOTHING_CLEARED })
  assert.ok(!text.includes('low-impact side-'), text)
  assert.ok(!text.includes('suitcase'), text)
  assert.match(text, /90\/90 hip switches/)
  assert.match(text, /Which of these three options feels right for your body and energy today\?/)
  assert.match(text, /\(1 line left out: moves held back until a GP or physio clears them\.\)$/)
})

test('a part Gemini marks as thought is left out of the reply', async () => {
  geminiAnswers([
    { text: 'The user wants a Push day with no kit, so I will start from wall push-ups.', thought: true },
    { text: 'Bronze (Bare minimum / Fatigued)\n- Wall push-ups: 2 sets of 8' },
    { text: ' reps.' },
  ])
  const text = await fetchExerciseSuggestion('gemini', 'test-key', { workoutType: 'Push', heldGroupIds: [] })
  assert.equal(text, 'Bronze (Bare minimum / Fatigued)\n- Wall push-ups: 2 sets of 8 reps.')
})

test('AI insights Gemini sent in two parts come back whole', async () => {
  geminiAnswers(GEMINI_INSIGHTS_SPLIT)
  const text = await fetchAiInsights('gemini', 'test-key', { weight: [{ date: '2026-12-06', value: 93.2 }], heldGroupIds: [] })
  assert.match(text, /to support your cardiovascular health\./)
  assert.ok(text.endsWith('how is your energy level feeling today, and what sounds most supportive for your body right now?'), text)
})

test('a library refresh Gemini sent in two parts, cut inside a move name, is saved', async () => {
  const json = JSON.stringify(AI_LIBRARY)
  const cut = json.indexOf('Incline push-up') + 'Incline'.length
  geminiAnswers([{ text: json.slice(0, cut) }, { text: json.slice(cut) }])
  const library = await fetchAndUpdateExerciseLibrary('gemini', 'test-key', [], [])
  assert.deepEqual(library, AI_LIBRARY)
})
