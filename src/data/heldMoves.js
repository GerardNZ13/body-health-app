/**
 * Move groups held back until a GP or physio clears them.
 *
 * A group is held unless its clearance record names who cleared it and when: a bare switch flip
 * never releases a group. Every profile starts with every group held, until the person says on
 * Personal that these holds don't apply to them (a profile on someone else's phone).
 *
 * Matching runs on an exercise's name and description, lower-cased, so the same check covers the
 * built-in library, any AI-made library and lines of an AI reply.
 */

// A breathing reminder ("avoid holding your breath", "try not to hold your breath") is advice, not a
// held move: a negating word earlier in the same clause exempts a breath-hold or Valsalva mention.
// A clause ends at . ; : , ! or ?, so "No rest between sets; hold your breath" stays held.
const NOT_NEGATED = String.raw`(?<!\b(?:avoid\w*|not|no|never|don['’]t|without)\b[^.;:,!?]*)`

export const HOLD_GROUPS = [
  {
    id: 'overhead',
    label: 'Overhead pressing',
    examples: 'shoulder, overhead and push presses, clean and press, z-press, pike push-up, waiter walks',
    // A press named only by stance and kit ("Seated Dumbbell Press", as a real AI reply put it) is the
    // upright shoulder press; chest presses name the chest, floor or bench, so they stay. A kneeling
    // press-up is a push-up, not a press.
    patterns: [/shoulder press/, /overhead/, /push press/, /\bpike\b/, /\+ ?press/, /military press/, /arnold press/, /thruster/, /\bjerk\b/, /\bsnatch/, /handstand/, /clean (and|&|n) press/, /\bz-? ?press/, /waiter/, /\b(?:seated|standing|kneeling)\s+(?:(?:(?:single|one)[- ]arm|alternating|double)\s+)?(?:(?:dumbbell|db|kettlebell|kb|barbell)s?\s+)?press\b(?![- ]?ups?\b)/],
  },
  {
    id: 'pulling',
    label: 'Pulling work',
    examples: 'rows, pull-downs, pull-ups, chin-ups, high pulls, pull-aparts, face pulls, band rear-delt flyes',
    // Real AI replies for a Pull day with pulling held described rows by their motion and never named
    // them ("pull your elbows back", "pulling back with your elbows", a doorframe lean where you "pull
    // your chest forward"). That motion is a row, loaded or not, so it is held too. They also named a
    // pull-apart by its motion ("pull band apart") and pulled a band held under the feet; a curl or a
    // stretch that anchors a band or towel at the feet stays. Rows renamed "Seated Resistance Band
    // Pull" were described as pulling the band toward the torso; a stretch that pulls a heel toward the
    // hip stays. A band rear-delt fly is the band pull-apart under another name; a dumbbell rear-delt
    // fly or raise is not a pull-apart, so it stays.
    patterns: [/\brows?\b/, /\browing\b/, /pull-?down/, /pull-?ups?\b/, /chin-?ups?\b/, /face pull/, /pull-?apart/, /high pull/, /\blat (pull|raise)/, /renegade/, /\b(?:pull|draw|drive|squeez)\w*\s+(?:your\s+|the\s+|both\s+)?elbows?\s+(?:\w+\s+)?back\b/, /\bpull\w*\s+back\s+with\s+(?:your\s+)?elbows?\b/, /\bpull\w*\s+(?:your\s+)?(?:chest|body|torso)\s+(?:forward|towards?|to|up)\b/, /\bpull\w*\s+(?:\w+\s+){0,3}apart\b/, /(?<!\b(?:curl|stretch)[^.;]*)\b(?:band|towel)\b(?![^.;]*\b(?:curl|stretch))[^.;]*\b(?:under|around)\s+(?:your\s+|both\s+|the\s+)?feet\b[^.;]*\bpull/, /(?<!\bstretch[^.;]*)\bpull(?:s|ing)?\s+(?:\w+\s+){0,3}(?:towards?|to|into)\s+(?:your\s+|the\s+)?(?:torso|ribs?|ribcage|waist|hips?)\b(?![^.;]*\bstretch)/, /\bband\b[^.;]*\b(?:reverse|rear[- ]?delt\w*)\s+fl(?:y|ies|yes)\b/],
  },
  {
    id: 'hernia',
    label: 'Hernia list',
    examples: 'kettlebell swings, planks, sit-ups, crunches, ab wheel rollouts, heavy carries, breath-holding',
    // An arm swing while marching is not a swing move; only the swing itself is held. A planche (a
    // tuck planche hold or a pseudo-planche push-up, as a real local model reply put it) braces the
    // body on straight arms leaning further forward than a plank, so it is held with planks.
    patterns: [/(?<!arm )\bswings?\b(?! (?:your |the |both )?arms)/, /\bplanks?\b/, /\bplanche/, /sit-?ups?\b/, /\bcrunch/, /\bcarr(y|ies)\b/, /farmer/, /suitcase/, /mountain climber/, /bear crawl/, new RegExp(NOT_NEGATED + 'breath-?hold'), new RegExp(NOT_NEGATED + '\\bhold(ing)? (your|the) breath'), new RegExp(NOT_NEGATED + 'valsalva'), /\bv-?ups?\b/, /hanging (leg|knee) raise/, /ab[- ]?wheel/, /roll-?outs?\b/],
  },
  {
    id: 'dead-hang',
    label: 'Dead hang',
    examples: 'any hang from a bar: dead, active or scapular hangs, hanging knee or leg raises',
    patterns: [/\bhangs?\b/, /\bhanging\b/],
  },
]

export const HOLD_GROUP_IDS = HOLD_GROUPS.map((g) => g.id)

/** True when a clearance record says who cleared the group and when. */
export function isCleared(record) {
  return !!(record && typeof record.by === 'string' && record.by.trim() && typeof record.on === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(record.on))
}

/**
 * Key in the saved clearances for "these holds don't apply to me": { on: 'YYYY-MM-DD' }, the day it
 * was chosen. Kept beside the per-group records so saved profiles and exports carry it unchanged.
 */
export const HOLDS_DONT_APPLY = 'holdsDontApply'

export function holdsDontApply(clearances) {
  const record = clearances?.[HOLDS_DONT_APPLY]
  return !!(record && typeof record.on === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(record.on))
}

/** Ids of the groups still held, from the saved clearances ({ [groupId]: { by, on } }). */
export function getHeldGroupIds(clearances) {
  const c = clearances && typeof clearances === 'object' ? clearances : {}
  if (holdsDontApply(c)) return []
  return HOLD_GROUP_IDS.filter((id) => !isCleared(c[id]))
}

/** Ids of the held groups a piece of text touches. */
export function heldGroupsInText(text, heldIds) {
  const t = (text || '').toLowerCase()
  if (!t) return []
  return HOLD_GROUPS.filter((g) => heldIds.includes(g.id) && g.patterns.some((p) => p.test(t))).map((g) => g.id)
}

export function isExerciseHeld(exercise, heldIds) {
  if (!heldIds?.length || !exercise) return false
  return heldGroupsInText(`${exercise.name || ''} ${exercise.description || ''}`, heldIds).length > 0
}

/** Library ({ push: { bronze: [...] } }) with held moves removed from every session and tier. */
export function filterLibrary(library, heldIds) {
  if (!library || typeof library !== 'object' || !heldIds?.length) return library
  const out = {}
  for (const [session, tiers] of Object.entries(library)) {
    if (!tiers || typeof tiers !== 'object') continue
    out[session] = {}
    for (const [tier, list] of Object.entries(tiers)) {
      out[session][tier] = Array.isArray(list) ? list.filter((e) => !isExerciseHeld(e, heldIds)) : list
    }
  }
  return out
}

/** Workout result ({ bronze, gold, platinum, ... }) with held moves removed; for results saved before a group was held. */
export function filterWorkoutResult(result, heldIds) {
  if (!result || !heldIds?.length) return result
  const out = { ...result }
  for (const tier of ['bronze', 'gold', 'platinum']) {
    if (Array.isArray(out[tier])) out[tier] = out[tier].filter((e) => !isExerciseHeld(e, heldIds))
  }
  return out
}

/**
 * Remove every line of free text (an AI reply or a saved suggestion) that names a held move.
 * Returns { text, removed } where removed counts the dropped lines.
 */
export function filterSuggestionText(text, heldIds) {
  if (typeof text !== 'string' || !heldIds?.length) return { text, removed: 0 }
  let removed = 0
  const kept = text.split('\n').filter((line) => {
    if (heldGroupsInText(line, heldIds).length > 0) {
      removed++
      return false
    }
    return true
  })
  let out = kept.join('\n')
  if (removed > 0) {
    out += `\n\n(${removed} line${removed === 1 ? '' : 's'} left out: moves held back until a GP or physio clears them.)`
  }
  return { text: out, removed }
}

/** Prompt lines telling the AI which moves it must not suggest. Empty when nothing is held. */
export function heldMovesPromptBlock(heldIds) {
  if (!heldIds?.length) return ''
  const lines = HOLD_GROUPS.filter((g) => heldIds.includes(g.id)).map((g) => `- ${g.label}: ${g.examples}`)
  return `\nMoves held back until a GP or physio clears them. Never suggest these or variations of them:\n${lines.join('\n')}\n`
}
