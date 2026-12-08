/**
 * The clot check: when an ankle, calf or back-of-knee area is marked iffy or painful,
 * the app asks about leg warning signs before it offers any leg, stretch or AI suggestion.
 */

/** Region ids from data/bodyRegions.js that can hide a clot's early signs. */
export const CLOT_CHECK_REGIONS = [
  'ankle_foot_l', 'ankle_foot_r', 'ankle_foot_back_l', 'ankle_foot_back_r',
  'calf_l', 'calf_r', 'calf_back_l', 'calf_back_r',
  'knee_back_l', 'knee_back_r',
]

const CLOT_CHECK_FEELINGS = ['iffy', 'painful']

/** Sessions that load the legs or stretch them; walking it off counts as cardio. */
export const LEG_OR_STRETCH_SESSIONS = ['Legs', 'Mobility', 'Cardio']

function flaggedClotRegions(regions) {
  if (!regions || typeof regions !== 'object') return []
  return Object.entries(regions)
    .filter(([id, feeling]) => CLOT_CHECK_REGIONS.includes(id) && CLOT_CHECK_FEELINGS.includes((feeling || '').toLowerCase()))
    .map(([id]) => id)
}

export function needsClotCheck(regions) {
  return flaggedClotRegions(regions).length > 0
}

/**
 * The clot answer to keep when the day's areas change. A 'no' covered only the areas flagged when it
 * was given, so a newly flagged area asks again. A 'yes' stays until the person says it was a mistake.
 */
export function keptClotAnswer(previous, regions) {
  const answer = previous?.clotCheck
  if (answer !== 'no') return answer
  const before = flaggedClotRegions(previous.regions)
  return flaggedClotRegions(regions).some((id) => !before.includes(id)) ? undefined : answer
}

/**
 * State of today's clot check from the day's body check-in entry ({ regions, clotCheck }).
 * 'none' = nothing flagged; 'ask' = flagged, not answered; 'urgent' = warning signs reported, whatever the areas now say;
 * 'clear' = answered no.
 */
export function clotCheckState(checkIn) {
  if (checkIn?.clotCheck === 'yes') return 'urgent'
  if (!needsClotCheck(checkIn?.regions)) return 'none'
  if (checkIn.clotCheck === 'no') return 'clear'
  return 'ask'
}

/** True when a suggestion of this kind must wait (or stay off) because of the clot check. AI suggestions count as any kind. */
export function suggestionBlockedByClotCheck(state, sessionType, isAi = false) {
  if (state !== 'ask' && state !== 'urgent') return false
  return isAi || LEG_OR_STRETCH_SESSIONS.includes(sessionType)
}
