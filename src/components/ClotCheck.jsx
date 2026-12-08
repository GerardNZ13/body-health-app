import React from 'react'
import './ClotCheck.css'

/**
 * Leg warning-sign check shown when an ankle, calf or back of knee is marked iffy or painful.
 * state: 'ask' | 'urgent' | 'clear' (see utils/clotCheck.js).
 */
export default function ClotCheck({ state, onAnswer }) {
  if (state === 'none') return null
  if (state === 'urgent') {
    return (
      <div className="clot-check clot-check-urgent" role="alert">
        <h4>Get checked today</h4>
        <p>Swelling, warmth, colour change or new pain in one leg needs same-day medical care. Please don&apos;t stretch it, massage it or walk it off.</p>
        <p><strong>Chest pain, sudden breathlessness, coughing blood or fainting: call 111 now.</strong></p>
        <p className="muted small">Leg, stretch and AI suggestions are off for today.</p>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => onAnswer(null)}>I answered by mistake</button>
      </div>
    )
  }
  if (state === 'clear') {
    return (
      <div className="clot-check clot-check-clear" role="status">
        <p className="small">Leg check done: no warning signs today. Suggestions go easy on the areas you marked. If anything changes, check again.</p>
        <button type="button" className="btn-link small" onClick={() => onAnswer(null)}>Check again</button>
      </div>
    )
  }
  return (
    <div className="clot-check clot-check-ask" role="alert">
      <h4>Quick leg check first</h4>
      <p>You marked an ankle, calf or the back of a knee. In that leg, do you have any of these?</p>
      <ul>
        <li>Swelling</li>
        <li>Warmth</li>
        <li>Colour change (red, purple or darker)</li>
        <li>New pain in one leg</li>
      </ul>
      <div className="clot-check-actions">
        <button type="button" className="btn" onClick={() => onAnswer('yes')}>Yes, one or more</button>
        <button type="button" className="btn btn-ghost" onClick={() => onAnswer('no')}>No, none of these</button>
      </div>
      <p className="muted small">Leg, stretch and AI suggestions wait until you answer.</p>
    </div>
  )
}
