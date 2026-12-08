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

export function needsClotCheck(regions) {
  if (!regions || typeof regions !== 'object') return false
  return Object.entries(regions).some(([id, feeling]) => CLOT_CHECK_REGIONS.includes(id) && CLOT_CHECK_FEELINGS.includes((feeling || '').toLowerCase()))
}

/**
 * State of today's clot check from the day's body check-in entry ({ regions, clotCheck }).
 * 'none' = nothing flagged; 'ask' = flagged, not answered; 'urgent' = warning signs reported; 'clear' = answered no.
 */
export function clotCheckState(checkIn) {
  if (!needsClotCheck(checkIn?.regions)) return 'none'
  if (checkIn.clotCheck === 'yes') return 'urgent'
  if (checkIn.clotCheck === 'no') return 'clear'
  return 'ask'
}

/** True when a suggestion of this kind must wait (or stay off) because of the clot check. AI suggestions count as any kind. */
export function suggestionBlockedByClotCheck(state, sessionType, isAi = false) {
  if (state !== 'ask' && state !== 'urgent') return false
  return isAi || LEG_OR_STRETCH_SESSIONS.includes(sessionType)
}
