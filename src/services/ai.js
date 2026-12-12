/**
 * AI insights from weight and measurement history.
 * Uses the Holistic Body & Mind Coach context (see src/config/coachContext.js).
 */
import { COACH_SYSTEM_PROMPT } from '../config/coachContext.js'
import { BODY_REGIONS, FEELING_OPTIONS } from '../data/bodyRegions.js'
import { formatBodyCheckInForPrompt } from '../utils/bodyAdaptation.js'
import { heldMovesPromptBlock, filterSuggestionText, filterLibrary } from '../data/heldMoves.js'
import { CIRCUIT_RULES } from '../utils/workoutFromLibrary.js'

/**
 * Model names in one place. Google shut gemini-2.0-flash-lite down on 1 June 2026;
 * check https://ai.google.dev/gemini-api/docs/deprecations before changing these.
 */
export const GEMINI_MODEL = 'gemini-3.5-flash-lite'
export const OPENAI_MODEL = 'gpt-4o-mini'

/** Prompt block for the user's own "About me, for the coach" notes; empty when there are none. */
function coachNotesBlock(coachNotes) {
  const text = typeof coachNotes === 'string' ? coachNotes.trim() : ''
  return text ? `\n\nAbout me, written by the user for the coach (respect any limits listed here):\n${text}\n` : ''
}

function providerError(providerLabel, model, status, message) {
  return new Error(`${providerLabel} model ${model} failed: ${message || `API error ${status}`}`)
}

/**
 * The answer text of a Gemini reply. Gemini can send one answer in several parts, cut anywhere, even
 * mid-word ("Fatig" + "ued"), so the parts are joined with nothing between them. A part marked thought
 * is the model's reasoning, not its answer.
 */
function geminiReplyText(data) {
  const parts = data?.candidates?.[0]?.content?.parts
  if (!Array.isArray(parts)) return ''
  return parts
    .filter((part) => part && !part.thought && typeof part.text === 'string')
    .map((part) => part.text)
    .join('')
    .trim()
}

/** Send one system + user prompt to the chosen provider and return the reply text. */
async function callProvider(provider, apiKey, { system, user, maxTokens, temperature = 0.7 }) {
  if (provider === 'openai') {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: OPENAI_MODEL,
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user },
        ],
        max_tokens: maxTokens,
      }),
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw providerError('OpenAI', OPENAI_MODEL, res.status, err.error?.message)
    }
    const data = await res.json()
    return data.choices?.[0]?.message?.content?.trim() || ''
  }
  if (provider === 'gemini') {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: 'user', parts: [{ text: user }] }],
        generationConfig: { maxOutputTokens: maxTokens, temperature },
      }),
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw providerError('Gemini', GEMINI_MODEL, res.status, err?.error?.message || err?.message)
    }
    const data = await res.json()
    if (data.candidates?.[0]?.finishReason === 'SAFETY') {
      throw providerError('Gemini', GEMINI_MODEL, res.status, 'response was blocked by safety filters.')
    }
    return geminiReplyText(data)
  }
  throw new Error(`Unknown provider: ${provider}`)
}

export function buildUserPrompt(weight = [], measurements = [], personalDetails = null, coachNotes = '', heldGroupIds = []) {
  const recentWeight = weight.slice(-30).map((w) => `${w.date}: ${w.value} kg${w.phase ? ` [${w.phase}]` : ''}${w.note ? ` (${w.note})` : ''}`).join('\n')
  const recentMeas = measurements.slice(-50).map((m) => `${m.date} ${m.name}: ${m.value} ${m.unit}`).join('\n')
  let profileBlock = ''
  if (personalDetails && (personalDetails.age != null || personalDetails.heightCm != null || personalDetails.startingWeightKg != null || personalDetails.goalWeightKg != null)) {
    const parts = []
    if (personalDetails.age != null) parts.push(`age ${personalDetails.age}`)
    if (personalDetails.heightCm != null) parts.push(`height ${personalDetails.heightCm} cm`)
    if (personalDetails.startingWeightKg != null) parts.push(`starting weight ${personalDetails.startingWeightKg} kg`)
    if (personalDetails.goalWeightKg != null) parts.push(`goal weight ${personalDetails.goalWeightKg} kg`)
    if (personalDetails.goalExerciseLevel) parts.push(`goal exercise level ${personalDetails.goalExerciseLevel}`)
    profileBlock = `\nUser profile: ${parts.join(', ')}.\n`
  }
  return `Here is the user's current data. Using your coach persona and the rules you were given, respond with Bronze / Gold / Platinum+ options. Consider energy, leg load (steps/soreness), and progress toward their goals. Use ONLY this data; do not invent numbers.${profileBlock}${coachNotesBlock(coachNotes)}${heldMovesPromptBlock(heldGroupIds)}

Weight history (Log 1 – most recent last):
${recentWeight || 'No weight data yet.'}

Body measurements (Log 2 – most recent last):
${recentMeas || 'No measurement data yet.'}`
}

/**
 * coachNotes is the user's "About me, for the coach" text. Pass it only when the user
 * pressed an AI button, never on automatic runs.
 */
export async function fetchAiInsights(provider, apiKey, { weight = [], measurements = [], personalDetails = null, coachNotes = '', heldGroupIds = [] }) {
  if (!apiKey) throw new Error('API key required.')
  const text = await callProvider(provider, apiKey, {
    system: COACH_SYSTEM_PROMPT,
    user: buildUserPrompt(weight, measurements, personalDetails, coachNotes, heldGroupIds),
    maxTokens: 700,
  })
  return filterSuggestionText(text || 'No response.', heldGroupIds).text
}

/** Build user prompt for workout suggestion (Exercise page). Uses weight + workout type + recent tier history + work level + optional body check-in. */
function buildExercisePrompt(workoutType, currentWeightKg, exerciseLogs = [], stepsToday, workLevel = null, bodyCheckInSummary = null, coachNotes = '', userEquipment = [], heldGroupIds = []) {
  const recentWithTier = exerciseLogs
    .filter((l) => l.workoutType)
    .slice(-10)
    .map((l) => `${l.date} ${l.workoutType}${l.tier ? ` (${l.tier})` : ''}`)
    .join('\n')
  const workLevelLine = workLevel
    ? `\nWork level today: **${workLevel.label}** — ${workLevel.description}${workLevel.recommendation === 'rest' ? ' If they still want something, suggest only very light mobility or a short stretch; otherwise recommend rest.' : workLevel.level === 'high' ? ' Suggest a lighter, shorter range than usual (e.g. fewer exercises, lower tier emphasis).' : ''}\n`
    : ''
  const bodyLine = bodyCheckInSummary
    ? `\nThey reported how their body feels: **${bodyCheckInSummary}** — Prefer exercises that don't load those areas heavily; suggest mobility, gentler progressions, or alternatives (e.g. if knee/adductor are sore on Legs day, suggest glute bridge, wall sit, reverse lunge rather than heavy squats).\n`
    : ''
  // Asked for a Pull session while pulling was held, real replies kept filling it with rows and
  // pull-aparts under new names and motions. Naming what that session may hold gives the model moves
  // to suggest instead, so the reply filter is the backstop rather than the only guard.
  const heldPullLine = /^pull$/i.test(workoutType) && heldGroupIds?.includes('pulling')
    ? 'Pulling work is held, so this Pull session uses only curls, shrugs, back extensions and posture holds: no rows, pull-aparts, face pulls, band rear-delt flyes or other pulling moves, under any name.\n'
    : ''
  return `The user is asking for TODAY'S WORKOUT SUGGESTION.

Workout type for this session: **${workoutType}**
Current weight: **${currentWeightKg != null ? currentWeightKg + ' kg' : 'unknown (log weight on Weight & Body page)'}**
Today's steps so far: ${stepsToday != null ? stepsToday : 'not logged'}
${workLevelLine}${bodyLine}
Recent sessions (type and tier they did):
${recentWithTier || 'No recent workout logs with tier yet.'}
${coachNotesBlock(coachNotes)}${heldMovesPromptBlock(heldGroupIds)}${heldPullLine}
Respond with a concrete workout in Bronze / Gold / Platinum+ format. For each tier, list specific exercises appropriate for their current weight (e.g. wall push-up vs knee vs full push-up for Push day). ${userEquipment?.length ? `Use only their equipment: ${userEquipment.join(', ')} (or bodyweight).` : 'Assume bodyweight only unless they say otherwise.'} If they have been doing mostly Gold lately, include a clear progression so Platinum becomes the next target. Include these circuit rules: ${CIRCUIT_RULES} End with one gentle mobility cool-down. Plain text only, no markdown.`
}

/**
 * Workout suggestion for the Exercise page. Pass coachNotes only from a button press.
 * Held move groups go into the prompt, and any reply line that still suggests one is removed.
 */
export async function fetchExerciseSuggestion(provider, apiKey, { workoutType, weight = [], exerciseLogs = [], stepsToday, workLevel = null, bodyCheckIn = null, coachNotes = '', userEquipment = [], heldGroupIds = [] }) {
  const userPrompt = buildExerciseSuggestionPrompt({ workoutType, weight, exerciseLogs, stepsToday, workLevel, bodyCheckIn, coachNotes, userEquipment, heldGroupIds })
  const text = await callProvider(provider, apiKey, { system: COACH_SYSTEM_PROMPT, user: userPrompt, maxTokens: 800 })
  return filterSuggestionText(text || 'No response.', heldGroupIds).text
}

/** The user prompt fetchExerciseSuggestion sends; exported so the held-move rules can be checked without a network call. */
export function buildExerciseSuggestionPrompt({ workoutType, weight = [], exerciseLogs = [], stepsToday, workLevel = null, bodyCheckIn = null, coachNotes = '', userEquipment = [], heldGroupIds = [] }) {
  const currentWeightKg = weight.length ? weight[weight.length - 1].value : null
  const bodyCheckInSummary = bodyCheckIn && typeof bodyCheckIn === 'object' && Object.keys(bodyCheckIn).length > 0
    ? formatBodyCheckInForPrompt(bodyCheckIn, BODY_REGIONS, FEELING_OPTIONS)
    : null
  return buildExercisePrompt(workoutType, currentWeightKg, exerciseLogs, stepsToday, workLevel, bodyCheckInSummary, coachNotes, userEquipment, heldGroupIds)
}

const LIBRARY_UPDATE_PROMPT = `You are building an exercise library for a holistic body coach app. Tiers are based on ability and readiness, not body weight: Bronze = building base/recovery/low energy, Gold = intermediate, Platinum = advanced. Include sets and reps for every exercise. Use 3 sets for strength/mobility/cardio wherever possible (consistent "3 set" constant across levels). Mark each exercise with "core": true (primary for the goal) or "core": false (additional builder).

Output ONLY valid JSON, no markdown or other text. Structure (each exercise: name, description, equipment, sets, reps, core):
{"push":{"bronze":[{"name":"...","description":"...","equipment":"...","sets":3,"reps":"8-12","core":true}],"gold":[...],"platinum":[...]},"pull":{"bronze":[...],"gold":[...],"platinum":[...]},"legs":{"bronze":[...],"gold":[...],"platinum":[...]},"mobility":{"bronze":[...],"gold":[...],"platinum":[...]},"cardio":{"bronze":[...],"gold":[...],"platinum":[...]}}

Rules:
- Bronze: exactly 2–4 exercises per category, ALL core (core: true). Building base, recovery, low energy: lowest impact, seated/wall/band options. 3 sets, lower reps or time (e.g. "8-10", "20-30s hold").
- Gold: exactly 3–5 exercises per category, MOST core (list 3–4 core first, then 1–2 with core: false as additional builders). Intermediate ability, standard progressions. 3 sets, 8–12 reps (or time-based for cardio/mobility).
- Platinum: exactly 4–6 exercises per category, two thirds to three quarters core (list 4–5 core first, then 1–2 with core: false). Advanced ability, full range, higher density. 3 sets, 10–15 reps or time-based.
- sets = 3 wherever possible. reps = string: "8-12", "10", "20-30s hold", "2-5 min", "30s on", etc.
- Equipment: what is needed (e.g. "4–6 kg KB", "Wall", "Band"). Description: one short line on how to do it or who it suits.`

/** Reply cap for a library refresh; gpt-4o-mini allows up to 16,384 output tokens. */
const LIBRARY_MAX_TOKENS = 8192

function parseLibraryFromResponse(text) {
  if (!text || typeof text !== 'string') return null
  let raw = text.trim()
  const codeBlock = raw.match(/```(?:json)?\s*([\s\S]*?)```/)
  if (codeBlock) raw = codeBlock[1].trim()
  try {
    const parsed = JSON.parse(raw)
    if (parsed.push?.bronze && parsed.pull?.bronze && parsed.legs?.bronze && parsed.mobility?.bronze && parsed.cardio?.bronze) return parsed
  } catch (_) {}
  return null
}

/**
 * Call AI to generate/refresh the full exercise library. Returns parsed library or null.
 * @param {string[]} [userEquipment] - Equipment the user has; AI will favor exercises using these.
 */
export async function fetchAndUpdateExerciseLibrary(provider, apiKey, userEquipment = [], heldGroupIds = []) {
  const equipmentLine = userEquipment?.length
    ? `\n\nUser's equipment (only suggest exercises that use these or bodyweight): ${userEquipment.join(', ')}.`
    : ''
  // Get workout shows only curls in Pull while pulling is held, so a Pull section without curls would come out empty.
  const pullLine = heldGroupIds.includes('pulling')
    ? '\nWhile pulling work is held, the app shows only curls in Pull: fill "pull" with curl variations only (for example band, hammer or concentration curls), each with "curl" in its name.\n'
    : ''
  const prompt = LIBRARY_UPDATE_PROMPT + equipmentLine + heldMovesPromptBlock(heldGroupIds) + pullLine
  // A whole library runs to thousands of tokens (the built-in one is about 12,000 characters of JSON);
  // a reply cut off at the cap is half a JSON object and fails to parse.
  const text = await callProvider(provider, apiKey, { system: COACH_SYSTEM_PROMPT, user: prompt, maxTokens: LIBRARY_MAX_TOKENS, temperature: 0.4 })
  // The library is filtered again whenever it is read, so a group held later is still kept out.
  return filterLibrary(parseLibraryFromResponse(text), heldGroupIds)
}
