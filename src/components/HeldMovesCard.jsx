import React, { useState } from 'react'
import { HOLD_GROUPS, HOLDS_DONT_APPLY, isCleared, holdsDontApply } from '../data/heldMoves'
import './HeldMovesCard.css'

/**
 * "Moves held back" on Personal: one "Cleared by GP or physio" switch per group.
 * Turning a switch on opens who-and-when fields; the group is released only once both are saved.
 * A profile whose person has no held moves (someone else on their own phone) can say so once.
 */
export default function HeldMovesCard({ moveClearances, setMoveClearance, todayKey, formatDate }) {
  const [editing, setEditing] = useState(null)
  const [by, setBy] = useState('')
  const [on, setOn] = useState('')
  const [error, setError] = useState('')

  const startClearing = (groupId) => {
    setEditing(groupId)
    setBy('')
    setOn(todayKey)
    setError('')
  }

  const save = (e) => {
    e.preventDefault()
    const record = { by: by.trim(), on }
    if (!record.by || !on) {
      setError('Add who cleared it and when.')
      return
    }
    if (on > todayKey) {
      setError('The date can’t be in the future.')
      return
    }
    if (!isCleared(record)) {
      setError('Add who cleared it and when.')
      return
    }
    setMoveClearance(editing, record)
    setEditing(null)
  }

  const notMine = holdsDontApply(moveClearances)
  const notMineOn = moveClearances?.[HOLDS_DONT_APPLY]?.on

  return (
    <section className="card held-moves-card">
      <h3>Moves held back</h3>
      <p className="card-desc muted small">
        These stay out of every suggestion, the AI&apos;s included, until a GP or physio clears them. Turn a switch on only after they have.
      </p>
      <label className="held-moves-not-mine">
        <input
          type="checkbox"
          checked={notMine}
          onChange={(e) => {
            if (e.target.checked) {
              if (window.confirm('Show every move on this profile? Choose this only if no GP or physio has held these moves back for you.')) {
                setEditing(null)
                setMoveClearance(HOLDS_DONT_APPLY, { on: todayKey })
              }
            } else {
              setMoveClearance(HOLDS_DONT_APPLY, null)
            }
          }}
        />
        <span>
          These holds don&apos;t apply to me
          {notMine && notMineOn && <span className="muted small"> · since {formatDate(notMineOn)}</span>}
        </span>
      </label>
      {notMine ? (
        <p className="small snapshot-green">Nothing is held on this profile. Untick to hold these moves again.</p>
      ) : (
      <ul className="held-moves-list">
        {HOLD_GROUPS.map((g) => {
          const record = moveClearances?.[g.id]
          const cleared = isCleared(record)
          const isEditing = editing === g.id
          return (
            <li key={g.id} className={`held-move-group ${cleared ? 'is-cleared' : 'is-held'}`}>
              <div className="held-move-row">
                <div className="held-move-text">
                  <strong>{g.label}</strong>
                  <span className="muted small">{g.examples}</span>
                  <span className={`held-move-status small ${cleared ? 'snapshot-green' : ''}`}>
                    {cleared ? `Cleared by ${record.by} on ${formatDate(record.on)}` : 'Held until a GP or physio clears it'}
                  </span>
                </div>
                <label className="held-move-switch">
                  <input
                    type="checkbox"
                    role="switch"
                    aria-label={`${g.label}: cleared by GP or physio`}
                    checked={cleared || isEditing}
                    onChange={(e) => {
                      if (e.target.checked) startClearing(g.id)
                      else if (isEditing) setEditing(null)
                      else if (window.confirm(`Hold ${g.label.toLowerCase()} again?`)) setMoveClearance(g.id, null)
                    }}
                  />
                  <span className="held-move-switch-label small">Cleared by GP or physio</span>
                </label>
              </div>
              {isEditing && (
                <form className="held-move-form" onSubmit={save}>
                  <div className="input-group">
                    <label htmlFor={`clear-by-${g.id}`}>Who cleared it</label>
                    <input id={`clear-by-${g.id}`} type="text" value={by} onChange={(e) => setBy(e.target.value)} placeholder="e.g. GP, physio's name" />
                  </div>
                  <div className="input-group">
                    <label htmlFor={`clear-on-${g.id}`}>When</label>
                    <input id={`clear-on-${g.id}`} type="date" value={on} max={todayKey} onChange={(e) => setOn(e.target.value)} />
                  </div>
                  {error && <p className="small snapshot-red">{error}</p>}
                  <div className="form-actions">
                    <button type="submit" className="btn btn-sm">Save clearance</button>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditing(null)}>Cancel</button>
                  </div>
                </form>
              )}
            </li>
          )
        })}
      </ul>
      )}
    </section>
  )
}
