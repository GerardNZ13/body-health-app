import React, { useState, useEffect } from 'react'
import { buildWeek, twoEmptyDaysBeforeToday, moveTimeOfDay, MOVE_KINDS, TWO_EMPTY_DAYS_LINE } from '../utils/somethingCounts'
import { getTimeOfDay, formatTimeOfDay } from '../utils/date'
import { clotCheckState } from '../utils/clotCheck'
import './SomethingCountsWeek.css'

const STATUS_LABEL = { counts: 'Counts', rest: 'Rest', empty: '', ahead: '' }

/**
 * Monday-to-Sunday row. A day counts with 10 minutes of movement, 1,000 steps or a check-in; rest days show as
 * rest; empty days stay plain. No streak number anywhere.
 */
export default function SomethingCountsWeek({ todayKey, timeZone, data, togetherWith, addMove, setRestDay, formatDay }) {
  const { days, totals } = buildWeek(todayKey, data)
  const clotState = clotCheckState((data.bodyCheckIns || []).find((c) => c.date === todayKey))
  // A movement nudge waits while today's clot check is unanswered or reported warning signs.
  const showNudge = clotState !== 'ask' && clotState !== 'urgent' && twoEmptyDaysBeforeToday(todayKey, data)
  const [kind, setKind] = useState('walk')
  const [mins, setMins] = useState('')
  const [km, setKm] = useState('')
  const [together, setTogether] = useState(false)
  // Until the person edits the time field it follows the clock: the field redraws every 30 seconds, and an
  // untouched field saves the time at the moment of logging, so a page left open never saves a stale time.
  const [time, setTime] = useState('')
  const [timeEdited, setTimeEdited] = useState(false)
  const [, setClockTick] = useState(0)
  useEffect(() => {
    if (timeEdited) return undefined
    const id = setInterval(() => setClockTick((t) => t + 1), 30000)
    return () => clearInterval(id)
  }, [timeEdited])
  const [error, setError] = useState('')
  const [saved, setSaved] = useState('')

  const sharedKm = totals.togetherKm
  const todayMoves = (data.exerciseLogs || []).find((l) => l.date === todayKey)?.moves || []
  const shownTime = timeEdited ? time : getTimeOfDay(timeZone)

  const logMove = (e) => {
    e.preventDefault()
    setError('')
    setSaved('')
    const m = parseInt(mins, 10)
    if (!Number.isInteger(m) || m <= 0) {
      setError('Add how many minutes.')
      return
    }
    const k = km.trim() ? parseFloat(km) : null
    if (k != null && (Number.isNaN(k) || k < 0)) {
      setError('Kilometres needs a number.')
      return
    }
    const at = moveTimeOfDay(timeEdited ? time : '', timeZone)
    addMove(todayKey, { kind, mins: m, ...(k ? { km: Math.round(k * 10) / 10 } : {}), ...(together ? { together: true } : {}), time: at })
    setMins('')
    setKm('')
    setTogether(false)
    setTime('')
    setTimeEdited(false)
    setSaved(`Saved at ${formatTimeOfDay(at)}.${m >= 10 ? ' Today counts.' : ''}`)
  }

  return (
    <section className="card counts-week" aria-label="This week">
      <h3>This week</h3>
      <p className="muted small">A day counts with 10 minutes of movement, 1,000 steps or a check-in. Tap a day that hasn&apos;t counted to mark it as rest.</p>
      <ol className="counts-week-row">
        {days.map((d) => {
          const canToggleRest = !d.hasSession && (d.status === 'rest' || d.status === 'empty' || d.status === 'ahead')
          return (
            <li key={d.date} className={`counts-day counts-day-${d.status} ${d.isToday ? 'is-today' : ''}`}>
              <button
                type="button"
                className="counts-day-btn"
                disabled={!canToggleRest}
                aria-pressed={d.status === 'rest'}
                aria-label={`${formatDay(d.date)}: ${d.status === 'counts' ? 'counts' : d.status === 'rest' ? 'rest day, tap to clear' : 'tap to mark as rest'}`}
                onClick={() => setRestDay(d.date, d.status !== 'rest')}
              >
                <span className="counts-day-name">{formatDay(d.date)}</span>
                <span className="counts-day-mark" aria-hidden>{d.status === 'counts' ? '✓' : d.status === 'rest' ? '○' : ''}</span>
                <span className="counts-day-label small">{STATUS_LABEL[d.status]}{d.stamina ? ' · stamina' : ''}</span>
              </button>
            </li>
          )
        })}
      </ol>
      <p className="counts-week-totals">
        <strong>{totals.minutes}</strong> min moved · <strong>{totals.km}</strong> km walked
        {sharedKm > 0 && <span className="muted"> · {sharedKm} km together{togetherWith ? ` with ${togetherWith}` : ''}</span>}
      </p>
      {showNudge && <p className="counts-week-nudge" role="note">{TWO_EMPTY_DAYS_LINE}</p>}

      <form className="counts-move-form" onSubmit={logMove}>
        <h4>I moved today</h4>
        <div className="counts-move-fields">
          <div className="input-group">
            <label htmlFor="move-kind">What</label>
            <select id="move-kind" value={kind} onChange={(e) => setKind(e.target.value)}>
              {MOVE_KINDS.map((k) => (
                <option key={k.id} value={k.id}>{k.label}{k.note ? ` (${k.note})` : ''}</option>
              ))}
            </select>
          </div>
          <div className="input-group">
            <label htmlFor="move-mins">Minutes</label>
            <input id="move-mins" type="number" min="1" inputMode="numeric" value={mins} onChange={(e) => setMins(e.target.value)} placeholder="10" />
          </div>
          <div className="input-group">
            <label htmlFor="move-km">Km (optional)</label>
            <input id="move-km" type="number" min="0" step="0.1" inputMode="decimal" value={km} onChange={(e) => setKm(e.target.value)} placeholder="e.g. 2.5" />
          </div>
          <div className="input-group">
            <label htmlFor="move-time">Time</label>
            <input
              id="move-time"
              type="time"
              value={shownTime}
              onChange={(e) => {
                setTime(e.target.value)
                setTimeEdited(true)
              }}
            />
          </div>
        </div>
        <label className="counts-together">
          <input type="checkbox" checked={together} onChange={(e) => setTogether(e.target.checked)} />
          <span>Together{togetherWith ? ` with ${togetherWith}` : ''}</span>
        </label>
        <div className="form-actions">
          <button type="submit" className="btn btn-sm">Log it</button>
          {error && <span className="small snapshot-red">{error}</span>}
          {saved && <span className="small snapshot-green">{saved}</span>}
        </div>
        {todayMoves.length > 0 && (
          <ul className="counts-today-moves small" aria-label="Moves logged today">
            {todayMoves.map((m, i) => (
              <li key={i}>
                {MOVE_KINDS.find((k) => k.id === m.kind)?.label || 'Other'} · {m.mins} min
                {m.km ? ` · ${m.km} km` : ''}
                {m.together ? ' · together' : ''}
                {formatTimeOfDay(m.time) && <span className="counts-move-time"> · {formatTimeOfDay(m.time)}</span>}
              </li>
            ))}
          </ul>
        )}
      </form>
    </section>
  )
}
