// Intent: moves held back until a GP or physio clears them never reach a suggestion — the built-in
// library, an AI-made library ("Update workout suggestions") or the AI prompt and reply.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { EXERCISES_BASELINE } from '../src/data/exercises.js'
import { getHeldGroupIds, filterSuggestionText, filterLibrary, heldGroupsInText } from '../src/data/heldMoves.js'
import { getWorkoutFromLibrary, nextSessionType, formatWorkoutForDisplay } from '../src/utils/workoutFromLibrary.js'
import { buildExerciseSuggestionPrompt, buildUserPrompt } from '../src/services/ai.js'
import { AI_LIBRARY, HELD_NAMES as AI_HELD_NAMES, GEMINI_PULL_WITHOUT_CURLS } from './fixtures/aiLibrary.js'
import {
  LOCAL_PUSH_REPLY, LOCAL_PUSH_PLANCHE_REPLY, GEMINI_PULL_REPLIES, GEMINI_PULL_KIT_REPLY, GEMINI_LIBRARY_PULLS,
  GEMINI_CARDIO_KIT_REPLY, GEMINI_CARDIO_GOLD, GEMINI_INSIGHTS_REPLIES, RULED_OUT_LINES, SUGGESTED_BESIDE_RULED_OUT,
  SHARED_WORD_LINES, PLANK_NAMED_LINE, GEMINI_LIBRARY_PUSH_UP, GEMINI_LIBRARY_SWINGS, CARRYING_LINE,
} from './fixtures/realReplies.js'

// Typed from the approved plan: 25 of the 75 built-in moves are held.
const BASELINE_HELD = {
  push: ['Seated shoulder press (4 kg KB)', 'Kettlebell overhead press (4–6 kg)', 'Kettlebell push press (6 kg)', 'Pike push-up'],
  pull: [
    'Band row (seated or standing)', 'Band pull-down', 'Face pull (band)', 'Inverted row (under table/bar)', 'Kettlebell row (4–6 kg)',
    'Kettlebell high pull', 'Band pull-apart', 'Pull-up progression (band-assisted or negative)', 'Single-arm KB row (strict)',
    'Kettlebell renegade row', 'Chin-up or neutral grip', 'Inverted row (feet elevated)',
  ],
  legs: ['Kettlebell swing (4–6 kg)', 'Kettlebell swing (higher power)'],
  cardio: [
    'Kettlebell swings (continuous, 4–6 kg)', 'Swing + rest intervals', 'KB swing circuit (swing, rest, repeat)',
    'Step-up + press (compound)', 'Moving lunges + swing', 'EMOM swings',
  ],
  mobility: ['Dead hang (optional)'],
}
const ALL_BASELINE_HELD = Object.values(BASELINE_HELD).flat()
const SESSIONS = ['Push', 'Pull', 'Legs', 'Mobility', 'Cardio']
const GOALS = ['Bronze', 'Gold', 'Platinum']
const NOTHING_CLEARED = getHeldGroupIds({})

function dayKeys(count) {
  return Array.from({ length: count }, (_, i) => new Date(Date.UTC(2026, 11, 1 + i)).toISOString().slice(0, 10))
}

function namesIn(result) {
  return ['bronze', 'gold', 'platinum'].flatMap((t) => result[t].map((e) => e.name))
}

test('with nothing cleared, every group is held', () => {
  assert.deepEqual(NOTHING_CLEARED, ['overhead', 'pulling', 'hernia', 'dead-hang'])
})

test('a switch without who and when does not clear a group', () => {
  assert.ok(getHeldGroupIds({ pulling: { by: '', on: '2026-12-01' } }).includes('pulling'))
  assert.ok(getHeldGroupIds({ pulling: { by: 'Physio', on: '' } }).includes('pulling'))
  assert.ok(!getHeldGroupIds({ pulling: { by: 'Physio', on: '2026-12-01' } }).includes('pulling'))
})

test('25 of the 75 built-in moves are held, split push 4, pull 12, legs 2, cardio 6, mobility 1', () => {
  const filtered = filterLibrary(EXERCISES_BASELINE, NOTHING_CLEARED)
  let total = 0
  for (const [session, heldNames] of Object.entries(BASELINE_HELD)) {
    const before = ['bronze', 'gold', 'platinum'].flatMap((t) => EXERCISES_BASELINE[session][t].map((e) => e.name))
    const after = ['bronze', 'gold', 'platinum'].flatMap((t) => filtered[session][t].map((e) => e.name))
    total += before.length
    assert.deepEqual(before.filter((n) => !after.includes(n)).sort(), [...heldNames].sort(), session)
  }
  assert.equal(total, 75)
  assert.equal(ALL_BASELINE_HELD.length, 25)
})

for (const [label, library, heldNames] of [
  ['built-in library', null, ALL_BASELINE_HELD],
  ['AI-made library', AI_LIBRARY, AI_HELD_NAMES],
]) {
  test(`30 days of seeded suggestions from the ${label} hold back every held move, every session and tier`, () => {
    const histories = [[], [{ tier: 'Gold' }, { tier: 'Platinum' }, { tier: 'Gold' }]]
    let seen = 0
    for (const date of dayKeys(30)) {
      for (const session of SESSIONS) {
        for (const goal of GOALS) {
          for (const history of histories) {
            const result = getWorkoutFromLibrary(session, 120, history, library, [], goal, date, 'none', null, NOTHING_CLEARED)
            const names = namesIn(result)
            seen += names.length
            const leaked = names.filter((n) => heldNames.includes(n))
            assert.deepEqual(leaked, [], `${session} ${goal} ${date}`)
          }
        }
      }
    }
    assert.ok(seen > 0)
  })
}

test('clearing pulling lets rows back into a Pull session', () => {
  const cleared = getHeldGroupIds({ pulling: { by: 'Physio', on: '2026-12-01' } })
  const names = dayKeys(30).flatMap((d) => namesIn(getWorkoutFromLibrary('Pull', 120, [], null, [], 'Platinum', d, 'none', null, cleared)))
  assert.ok(names.some((n) => BASELINE_HELD.pull.includes(n)))
})

// The Exercise page labels Pull "Pull (curls only)" while pulling is held and says "For Pull, Get workout shows curls only".
test('while pulling is held, Pull lists curls only, from the built-in library or an AI library without curls', () => {
  const pull = (library, held) => new Set(dayKeys(30).flatMap((d) => GOALS.flatMap((g) => namesIn(getWorkoutFromLibrary('Pull', 120, [], library, [], g, d, 'none', null, held)))))
  assert.deepEqual([...pull(null, NOTHING_CLEARED)].sort(), ['Bicep curl (4–6 kg KB)', 'Hammer curl / alternating curl (6 kg)', 'Seated band curl'])
  const noCurls = { ...AI_LIBRARY, pull: GEMINI_PULL_WITHOUT_CURLS }
  assert.deepEqual([...pull(noCurls, NOTHING_CLEARED)], [])
  const cleared = getHeldGroupIds({ pulling: { by: 'Physio', on: '2026-12-01' } })
  assert.deepEqual([...pull(noCurls, cleared)].sort(), ['Prone Cobra Hold', 'Prone T-Raise', 'Prone W-Raise', 'Scapular Squeezes', 'Standing Band Rear Delt Fly'])
})

test('while pulling is held the rotation skips Pull; once cleared it comes back', () => {
  assert.equal(nextSessionType('Push', NOTHING_CLEARED), 'Legs')
  assert.equal(nextSessionType('Push', []), 'Pull')
})

test('every suggestion carries the circuit rules', () => {
  const text = formatWorkoutForDisplay(getWorkoutFromLibrary('Legs', 120, [], null, [], 'Gold', '2026-12-01', 'none', null, NOTHING_CLEARED))
  assert.match(text, /Breathe out on the effort/)
  assert.match(text, /two reps left/)
})

test('the AI prompt names every held group and the circuit rules', () => {
  const prompt = buildExerciseSuggestionPrompt({ workoutType: 'Legs', heldGroupIds: NOTHING_CLEARED })
  for (const label of ['Overhead pressing', 'Pulling work', 'Hernia list', 'Dead hang']) assert.ok(prompt.includes(label), label)
  assert.match(prompt, /Never suggest these/)
  assert.match(prompt, /Breathe out on the effort/)
  const cleared = buildExerciseSuggestionPrompt({ workoutType: 'Legs', heldGroupIds: [] })
  assert.doesNotMatch(cleared, /Never suggest these/)
})

// Chosen fix for Pull-day replies that kept writing pulling moves under new names: tell the AI what a
// Pull session may hold while pulling is held, and name the moves those replies renamed.
test('a Pull-day prompt with pulling held keeps the session to curls, shrugs, back extensions and posture holds', () => {
  const pull = buildExerciseSuggestionPrompt({ workoutType: 'Pull', heldGroupIds: NOTHING_CLEARED })
  assert.match(pull, /this Pull session uses only curls, shrugs, back extensions and posture holds/)
  for (const move of ['pull-aparts', 'face pulls', 'band rear-delt flyes']) assert.match(pull, new RegExp(`- Pulling work: [^\\n]*${move}`), move)
  const pullingCleared = buildExerciseSuggestionPrompt({ workoutType: 'Pull', heldGroupIds: ['overhead', 'hernia', 'dead-hang'] })
  assert.doesNotMatch(pullingCleared, /uses only curls/)
  const legs = buildExerciseSuggestionPrompt({ workoutType: 'Legs', heldGroupIds: NOTHING_CLEARED })
  assert.doesNotMatch(legs, /uses only curls/)
})

test('lines of an AI reply that name a held move are left out', () => {
  const reply = [
    'Warm-up: march in place, swing your arms, 3 min.',
    '1. Goblet squat, 3 x 10',
    '2. Kettlebell swings, 3 x 15',
    '3. Plank hold, 3 x 30 s',
    '4. Glute bridge, 3 x 12',
    'Avoid holding your breath; breathe out as you lift.',
    'Try not to hold your breath.',
    'Breathe out; avoid breath-holding and the Valsalva manoeuvre.',
    'Brace and hold your breath at the top.',
    'No rest between sets; hold your breath through each rep.',
    'No pain? Use the Valsalva on the last rep.',
    '5. Kneeling press-ups, 3 x 8',
    '6. Seated alternating dumbbell press, 3 x 8',
    '7. Band curls: stand with the band under your feet and pull the handles up to your shoulders, 3 x 10',
    'Cool-down: calf stretch.',
    'Cool-down: seated hamstring stretch, band around your feet, pull gently for 30 s.',
    'Cool-down: standing quad stretch, pull your heel toward your hip, 20 s each side.',
  ].join('\n')
  const { text, removed } = filterSuggestionText(reply, NOTHING_CLEARED)
  assert.equal(removed, 6)
  assert.match(text, /Avoid holding your breath/)
  assert.match(text, /Try not to hold your breath/)
  assert.match(text, /avoid breath-holding and the Valsalva/)
  assert.doesNotMatch(text, /Brace and hold your breath/)
  assert.doesNotMatch(text, /hold your breath through each rep/)
  assert.doesNotMatch(text, /Use the Valsalva/)
  assert.match(text, /march in place, swing your arms/)
  assert.match(text, /Goblet squat/)
  assert.match(text, /Glute bridge/)
  assert.doesNotMatch(text, /Kettlebell swings/)
  assert.doesNotMatch(text, /Plank hold/)
  assert.match(text, /Kneeling press-ups/)
  assert.doesNotMatch(text, /Seated alternating dumbbell press/)
  assert.match(text, /Band curls/)
  assert.match(text, /seated hamstring stretch/)
  assert.match(text, /standing quad stretch/)
})

// A real model reply, not a hand-written one, named an upright shoulder press only by stance and kit.
test('a real reply: the seated dumbbell press and band pull-apart are left out, push-ups and chest presses stay', () => {
  const { text, removed } = filterSuggestionText(LOCAL_PUSH_REPLY, NOTHING_CLEARED)
  assert.equal(removed, 2)
  assert.doesNotMatch(text, /Seated Dumbbell Press/)
  assert.doesNotMatch(text, /Band Pull-Apart/)
  for (const kept of ['Wall Push-Ups', 'Incline Push-Ups', 'Dumbbell Floor Press', 'Dumbbell Bench Press']) assert.match(text, new RegExp(kept), kept)
})

// A real local model reply offered a tuck planche hold, a plank leaning further forward.
test('a real reply: a planche hold is left out, floor push-ups and dips stay', () => {
  const { text, removed } = filterSuggestionText(LOCAL_PUSH_PLANCHE_REPLY, NOTHING_CLEARED)
  assert.equal(removed, 1)
  assert.doesNotMatch(text, /Planche/)
  for (const kept of ['Standard Floor Push-Ups', 'Tricep Dips']) assert.match(text, new RegExp(kept), kept)
})

// Real replies for a Pull day with pulling held offered rows described only by their motion.
test('real replies: rows described only by their motion are left out, back raises, rotations and stretches stay', () => {
  const [first, second, third] = GEMINI_PULL_REPLIES.map((reply) => filterSuggestionText(reply, NOTHING_CLEARED))
  assert.equal(first.removed, 2)
  assert.doesNotMatch(first.text, /Seated Retractions/)
  assert.doesNotMatch(first.text, /Isometric Back Squeezes/)
  for (const kept of ['Seated Arm Openers', 'Doorway Chest', 'Prone Cobra Lifts', 'Floor Prone Y-Raises', 'Glute Bridge with Upper Back Press']) assert.match(first.text, new RegExp(kept), kept)
  assert.equal(second.removed, 2)
  assert.doesNotMatch(second.text, /shoulder blade squeezes/)
  assert.doesNotMatch(second.text, /doorframe lean-backs/)
  for (const kept of ['Standing wall angels', 'external rotations', 'Prone cobra lifts', 'Prone Y-raises']) assert.match(second.text, new RegExp(kept), kept)
  assert.equal(third.removed, 2)
  assert.doesNotMatch(third.text, /Band-Free Isometric Back Squeezes/)
  assert.doesNotMatch(third.text, /Face Pulls/)
  for (const kept of ['Seated Arm Reaches and Squeizes', 'Stand in a doorway', 'Prone Cobra Lifts', 'Floor Bridge Squeizes']) assert.match(third.text, new RegExp(kept), kept)
})

// Real replies named a held move only to rule it out ("avoiding any overhead pressing", "no overhead
// reach") and lost the safe move on that line; the Cardio tier below lost its only move.
test('real replies: a line that only rules a held move out stays, so the Gold tier keeps its step-ups', () => {
  const kit = filterSuggestionText(GEMINI_CARDIO_KIT_REPLY, NOTHING_CLEARED)
  assert.equal(kit.removed, 1)
  assert.match(kit.text, /respecting all of your safety guidelines/)
  assert.match(kit.text, /Step-ups onto a bench/)
  assert.doesNotMatch(kit.text, /suitcase marches/)
  const gold = filterSuggestionText(GEMINI_CARDIO_GOLD, NOTHING_CLEARED)
  assert.equal(gold.removed, 0)
  assert.match(gold.text, /Shadow boxing: 3 sets/)
  const [first, second] = GEMINI_INSIGHTS_REPLIES.map((reply) => filterSuggestionText(reply, NOTHING_CLEARED))
  assert.equal(first.removed, 0)
  assert.match(first.text, /keeping completely clear of overhead pressing/)
  assert.match(first.text, /without any heavy bracing or planks/)
  assert.equal(second.removed, 0)
  assert.match(second.text, /keeping strictly clear of all your listed restrictions/)
  assert.match(second.text, /completely avoiding any restricted movements, rows/)
  for (const line of RULED_OUT_LINES) assert.deepEqual(heldGroupsInText(line, NOTHING_CLEARED), [], line)
})

test('real replies: a line that suggests a held move is left out though it also rules one out', () => {
  const groups = SUGGESTED_BESIDE_RULED_OUT.map((line) => heldGroupsInText(line, NOTHING_CLEARED))
  assert.deepEqual(groups, [['pulling'], ['pulling'], ['overhead'], ['pulling']])
})

test('a negating word lets a line through only when every held move on it sits in the list it rules out', () => {
  const stays = [
    'Kettlebell deadlift (no swing): 3 x 10',
    'Incline push-ups, 3 x 8 (not a plank).',
    'Glute bridge, 3 x 12, avoiding planks, crunches and sit-ups.',
    'Wall push-ups, without any overhead reach or pulling.',
    '- **No overhead pressing**',
  ]
  for (const line of stays) assert.deepEqual(heldGroupsInText(line, NOTHING_CLEARED), [], line)
  const held = [
    'Avoid arching your back in the plank.',
    'Do not avoid planks.',
    'Not planks but crunches, 3 x 10.',
    'Avoid overhead pressing; do the overhead triceps extension.',
    // After "no", a bare comma can start a suggestion.
    'No core work, planks and crunches.',
    // Kit words describe a move beside them, so "no band" rules out only the band.
    'No band, kettlebell swings.',
    'No overhead work, planks, 3 x 30 s',
    'No overhead work, planks: 3 x 30 s',
    'Avoid heavy kettlebell swings; use the 4 kg bell.',
    'Avoid crunches, pulling the band apart.',
    'Avoid swings, press dumbbells overhead.',
    'No rows, hang from the bar.',
    'No planks (hang from bar).',
    'No core work (hang from bar).',
    'Avoid crunches, position the bar overhead.',
    'Avoid swings, pressing dumbbells overhead.',
    'Avoid crunches, pulling band apart.',
    'No crunches, holding planks.',
    // Emphasis and quote marks end a label, so the moves after it are suggested.
    '- **No pulling** Kettlebell swings',
    '"No rows" planks',
    // Like a comma, a mark after an open list may follow a suggestion's details.
    'No overhead work, planks **3 x 30 s**',
    "**Don't** avoid planks",
    "Mightn't avoid planks",
    'If you are cleared, stop avoiding planks.',
    'Instead of avoiding rows, try them light.',
    'Rather than avoiding planks, do them slowly.',
    'Dont avoid planks.',
    // A move after a ruled-out one can be the alternative.
    'Avoid rows, not planks.',
    'Avoid crunches, but not planks.',
    'Not planks, crunches!',
    'No sit-ups (planks)',
  ]
  for (const line of held) assert.notDeepEqual(heldGroupsInText(line, NOTHING_CLEARED), [], line)
})

// Real replies used a held move's word in another sense and lost a safe move for it.
test('real replies: a knee swing, a roll-out on the back and a plank as a push-up cue stay; real swings and a plank-named move do not', () => {
  for (const line of SHARED_WORD_LINES) assert.deepEqual(heldGroupsInText(line, NOTHING_CLEARED), [], line)
  assert.deepEqual(heldGroupsInText(PLANK_NAMED_LINE, NOTHING_CLEARED), ['hernia'])
  const library = { push: { platinum: [GEMINI_LIBRARY_PUSH_UP] }, cardio: { gold: GEMINI_LIBRARY_SWINGS } }
  const filtered = filterLibrary(library, NOTHING_CLEARED)
  assert.deepEqual(filtered.push.platinum.map((e) => e.name), ['Standard Floor Push-Up'])
  assert.deepEqual(filtered.cardio.gold, [])
})

test('safe uses of swing, roll-out and plank stay; lines that only resemble them are still held', () => {
  const stays = [
    'Leg swings: 10 each side, one hand on a wall.',
    'Stand on one foot and swing your leg forward and back.',
    'March on the spot and swing both arms, 2 minutes.',
    'Spinal roll-out: lying on your back, knees bent, roll your spine down one bone at a time.',
    'Lying on your back with knees bent, do a slow spinal roll-out.',
    'Kneeling press-ups: knees down, body straight like a plank. 3 x 8. Avoid holding your breath.',
    'Push-ups: from a high plank position, lower your chest and press back up.',
    'Push-ups: high plank position, hands under your shoulders, lower your chest to the floor.',
  ]
  for (const line of stays) assert.deepEqual(heldGroupsInText(line, NOTHING_CLEARED), [], line)
  const held = [
    // A limb after a hyphen or a count word ("single", "one"), a swing counted per arm, or a swing of the bell,
    // is the swing move.
    'Single-arm swings, 3 x 10',
    'Single-leg swings, 3 x 8',
    'Single arm swings, 3 x 10',
    'Single leg swings, 3 x 8',
    'One arm swings: 3 x 12 each side',
    'Swings each arm, 3 x 10',
    'Swing the kettlebell between your legs.',
    'Let the bell swing back between your legs.',
    // A roll-out is an ab rollout unless it is a spinal or body roll-out, lying on the back, with no kneeling,
    // wheel, ball, bar or weight on the line.
    'Rollouts: 3 x 8',
    'Rollouts: 3 x 8, lying on your back between sets to rest',
    'Stretch on your back, then roll-outs 3 x 8.',
    'Body roll-outs: 3 x 8',
    'Body roll-outs on a stability ball, then lie on your back to rest.',
    'Kneeling rollout on a stability ball, 3 x 8',
    'Barbell rollouts: 3 x 6, then rest lying on your back.',
    'Lie on your back to rest after your ab rollouts.',
    // Each of these breaks one of the conditions the PLANK comment in src/data/heldMoves.js lists.
    'Hold your body like a plank for 30 seconds.',
    'Keep your body straight like a plank, 3 x 20 seconds.',
    'Push-ups: 3 x 10, then 30 s in a plank.',
    'Push-ups: 3 x 10, then a 30-second plank position.',
    'Push-ups 3 x 10, then a 1-minute plank position.',
    'Push-ups: 3 x 10, then in a plank position for thirty seconds.',
    'Push-ups x 10, then a high plank position for five breaths.',
    'Push-ups: 3 x 10, then get into a plank position and stay there until your core shakes.',
    'Push-ups: get into a plank position for thirty seconds.',
    'Push-ups: get into a plank position until your arms tire.',
    'Push-ups: from a high plank position, five slow breaths at the top.',
    'Push-ups: 3 x 8. Then lower to a forearm plank position and stay there.',
    'Push-ups, then side plank position, 3 per side.',
    'Push-ups, then hold a high plank.',
    'Push-ups in a plank position, holding each rep at the bottom.',
    'Isometric push-up: stay in a plank position.',
    'Push-ups, plank position, 3 rounds',
    'Push-ups, high plank position, three rounds',
    'Push-ups and a full plank position, three rounds',
    'Push-ups and a side plank position, three rounds',
    'Push-ups: rest with your body in a plank position between sets.',
    'Push-ups: lower your chest, then keep your body straight like a plank.',
    'Push-ups: keep your body tight. Get into a plank.',
    'Push-ups: do 20 shoulder taps with your body in a plank.',
    'Push-ups: 3 x 10. Rest in a plank between sets.',
    'Plank to push-up: 3 x 6',
    'Push-up to side plank, 3 x 5',
    'Push-up to side plank position, 3 x 5',
    'Push-ups and planks, 3 rounds',
    'Push-ups and plank position, 3 rounds',
    'Push-up position plank, 3 rounds',
    'Push-up position: keep your body straight like a plank.',
    'Shoulder taps (or push-ups): keep your body like a plank.',
    'Lie face down and press up with your body in a plank position.',
    'From a high plank position, lower into a push-up and press back up.',
    'Shoulder taps from a high plank, 3 x 10',
    'Shoulder taps from a high plank (push-up position), 3 x 10',
    'Shoulder taps: in a high plank (push-up position), tap the opposite shoulder, 3 x 10 each side.',
    'Shoulder taps: from a high plank, press up tall through your hands and tap each shoulder, 3 x 10 each side.',
    'Push-ups x 10, then shoulder taps from a high plank, 3 x 10.',
    'Up-downs: from a high plank (push-up position), lower to your forearms and back up, 3 x 6.',
    'Up-downs: from a high plank, lower to your forearms, then press up again, 3 x 6.',
    // A plank cue later on a push-up line can belong to a second move.
    'Push-ups: 3 x 10. Afterwards, get into a plank.',
    'Push-ups: 3 x 10, followed by 3 sets in a high plank.',
    'Push-ups: 3 x 10; finish with 3 sets of shoulder taps in a high plank.',
    'Push-ups: 3 x 10. Shoulder taps from a high plank: 3 x 10 each side.',
    'Push-ups x 10 and shoulder taps from a high plank x 20',
    'Push-ups: 3 x 10. Next, walk your hands out into a plank and do 10 shoulder taps.',
    'Push-ups: 3 x 10. Up-downs: from a high plank, lower to your forearms and back up, 3 x 6.',
    'Push-ups: 3 x 10, plus 3 x 20 shoulder taps from a high plank position.',
    'Push-ups: 3 x 10. Finish in a plank for as long as you can.',
    'Push-up with shoulder tap: from a high plank, lower, press up and tap each shoulder, 3 x 8.',
    'Push-ups: keep your body like a plank and add 20 shoulder taps.',
    'Push-ups, plus shoulder taps from a high plank position.',
    'Push-ups. Next, shoulder taps from a high plank position.',
    'Push-ups: lower slowly. Shoulder taps: keep your body in a plank.',
    'Push-ups, shoulder taps: high plank position, tap each shoulder.',
  ]
  for (const line of held) assert.deepEqual(heldGroupsInText(line, NOTHING_CLEARED), ['hernia'], line)
})

test('swinging, carrying and planking are held moves; safe lines that share the words stay', () => {
  const reply = [
    'Swinging kettlebells, 3 x 20.',
    'Kettlebell swinging: 3 x 20',
    'Carrying kettlebells for 30 m.',
    'Planking: 3 x 30 s',
    'March on the spot, swinging your arms, 3 minutes.',
    'Bicep curls: 3 x 12. Curl without swinging.',
  ].join('\n')
  const { text, removed } = filterSuggestionText(reply, NOTHING_CLEARED)
  assert.equal(removed, 4)
  assert.match(text, /swinging your arms/)
  assert.match(text, /Curl without swinging/)
  assert.deepEqual(heldGroupsInText(CARRYING_LINE, NOTHING_CLEARED), ['hernia'])
  assert.deepEqual(heldGroupsInText(CARRYING_LINE, ['overhead', 'pulling', 'dead-hang']), [])
  const stays = [
    'Walk briskly with arms swinging naturally.',
    'Stand on one foot, swinging your leg forward and back.',
    'Leg swinging: 10 each side.',
    '90/90 hip switch: swinging one knee in and the other out.',
    // Swinging the body or torso is a curl's form cue.
    'Hammer curls: 3 x 10, elbows tucked, avoid swinging your body.',
    'Curl the weight up without swinging your upper body.',
    // Right after a cue, the -ing form rules the move out, even when a verb item follows.
    'Curl without swinging or using momentum. 3 sets of 12 reps.',
    'Bicep curls: 3 x 12, no swinging or jerking.',
    'Lateral raises: 3 x 12 without swinging or shrugging.',
    'Curl slowly, never swinging or jerking the weight.',
    'Bicep curl without swinging, 3 x 12.',
    'Lunges: 3 x 10, not carrying anything.',
    'Walk 20 m without carrying or lifting anything heavy.',
    'No planking or bracing hard.',
    'Keep carrying on with your day.',
    'The strength is carrying over into daily tasks like the stairs.',
    'Carrying out your daily tasks counts as movement.',
    'Carrying through the movement, keep your core soft.',
    'Practise carrying yourself tall.',
    'You may be carrying some tension in your shoulders.',
    'You may be carrying a little more tension in your neck.',
    'Carrying stress shows up as tight shoulders.',
    'You are carrying less weight around your middle than a month ago.',
    'Avoid planking.',
    // Once carrying and planking are moves, these read as lists that only rule moves out.
    'No carrying, planking or hanging.',
    'No planking, crunches or sit-ups.',
  ]
  for (const line of stays) assert.deepEqual(heldGroupsInText(line, NOTHING_CLEARED), [], line)
  const held = [
    'Hinge and power the bell up, swinging it to chest height.',
    'No rows, swinging kettlebells 3 x 20.',
    'Single-arm swinging, 3 x 10',
    'Swinging each arm, 3 x 10',
    'Swinging the dumbbell between your legs, 3 x 15',
    'Carrying a kettlebell in each hand, walk 20 m.',
    'Carrying on your shoulder: a 6 kg kettlebell for 20 m',
    'Kettlebell carrying over your head, 20 m',
    'Carrying over 8 kg, walk 20 m.',
    'Walk 30 m carrying over half your body weight.',
    'Swinging, 3 x 20, no carrying.',
    // A cue that sets a limit still suggests the move.
    'Walk 20 m holding light dumbbells, never carrying more than 4 kg in each hand.',
    'Walk 20 m without carrying more than 6 kg per hand.',
    'No planking for more than 20 s at a time, 3 rounds.',
    'Kettlebell work: never swinging above chest height, 3 x 15.',
    'Kettlebell work: never swinging higher than your chest.',
    'Carrying extra weight in a backpack for 20 minutes.',
    'Carrying weight in the middle of the circuit, 30 m.',
    'Try carrying more weight each week.',
    'Push-ups: keep your body straight as if planking.',
    'Planking 30 s, then rest.',
  ]
  for (const line of held) assert.deepEqual(heldGroupsInText(line, NOTHING_CLEARED), ['hernia'], line)
})

// A real reply for a Pull day with the full kit pulled a band held under the feet.
test('a real reply: a band pulled from under the feet is left out, curls, retractions and stretches stay', () => {
  const { text, removed } = filterSuggestionText(GEMINI_PULL_KIT_REPLY, NOTHING_CLEARED)
  assert.equal(removed, 4)
  assert.doesNotMatch(text, /upright posture holds/)
  assert.doesNotMatch(text, /pull-aparts/)
  assert.doesNotMatch(text, /seated row alternative/)
  for (const kept of ['external shoulder rotations', 'Seated posture retractions', 'Light dumbbell bicep curls', 'Alternating dumbbell bicep curls', 'seated torso twist', 'seated hamstring stretch']) assert.match(text, new RegExp(kept), kept)
})

// Real AI-made libraries named a pull-apart only by its motion ("pull band apart"), renamed rows
// "Seated Resistance Band Pull" and offered band rear-delt flyes.
test('real AI-made libraries: every pulling move is held, shrugs, curls, dumbbell rear raises and back raises stay', () => {
  const kept = GEMINI_LIBRARY_PULLS.map((pull) => Object.values(filterLibrary({ pull }, NOTHING_CLEARED).pull).flat().map((e) => e.name))
  assert.deepEqual(kept[0], ['Dumbbell Shrug', 'Bent-Over Dumbbell Lateral Raise', 'Resistance Band Good Morning'])
  assert.deepEqual(kept[1], ['Resistance Band Chest Opener', 'Dumbbell Bicep Curl', 'Incline Bench Dumbbell Curl', 'Concentration Curl', 'Standing Band Shrug'])
  assert.deepEqual(kept[2], ['Prone Cobra Hold', 'Supermans', 'Band External Rotation', 'Prone Y-Raise', 'Prone T-Raise', 'Scapular Retraction Holds'])
  assert.deepEqual(kept[3], ['Dumbbell Floor Shrug', 'Dumbbell Prone Reverse Fly', 'Dumbbell Seated Rear Delt Raise'])
})

test('every move in the AI-made library outside the held list stays, a breathing reminder included', () => {
  const filtered = filterLibrary(AI_LIBRARY, NOTHING_CLEARED)
  const all = Object.values(AI_LIBRARY).flatMap((tiers) => Object.values(tiers).flat().map((e) => e.name))
  const kept = Object.values(filtered).flatMap((tiers) => Object.values(tiers).flat().map((e) => e.name))
  assert.deepEqual(kept.sort(), all.filter((n) => !AI_HELD_NAMES.includes(n)).sort())
  assert.ok(kept.includes('Chair squat'))
})

// The Weight page's AI insights ask for Bronze to Platinum options too.
test('the AI insights prompt names the held groups while they are held', () => {
  assert.match(buildUserPrompt([], [], null, '', NOTHING_CLEARED), /Never suggest these/)
  assert.doesNotMatch(buildUserPrompt([], [], null, '', []), /Never suggest these/)
})

// A profile can say these holds don't apply to it; every other profile stays held.
test('a profile whose holds do not apply gets the full Pull library; one without the choice stays held', () => {
  const notMine = getHeldGroupIds({ holdsDontApply: { on: '2026-12-08' } })
  assert.deepEqual(notMine, [])
  const pull = (held) => new Set(dayKeys(30).flatMap((d) => GOALS.flatMap((g) => namesIn(getWorkoutFromLibrary('Pull', 120, [], null, [], g, d, 'none', null, held)))))
  const full = pull(notMine)
  assert.ok(BASELINE_HELD.pull.some((n) => full.has(n)))
  assert.ok(![...pull(NOTHING_CLEARED)].some((n) => BASELINE_HELD.pull.includes(n)))
  assert.deepEqual(getHeldGroupIds({ holdsDontApply: { on: '' } }), NOTHING_CLEARED)
})
