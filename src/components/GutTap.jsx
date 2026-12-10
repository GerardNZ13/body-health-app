import React from 'react'
import { GUT_LEVELS, gutWeekRows } from '../utils/gutWeek'
import './GutTap.css'

const QUESTIONS = [
  { key: 'bloating', label: 'Bloating' },
  { key: 'reflux', label: 'Reflux' },
]

/** Daily tap: bloating and reflux, each none / some / lots, saved on the day. */
export function GutTap({ dayLog, onChange }) {
  const gut = dayLog?.gut || {}
  return (
    <div className="gut-tap">
      {QUESTIONS.map((q) => (
        <div key={q.key} className="gut-tap-row" role="group" aria-label={`${q.label} today`}>
          <span className="gut-tap-label">{q.label}</span>
          <div className="gut-tap-options">
            {GUT_LEVELS.map((level) => (
              <button
                key={level}
                type="button"
                className={`gut-tap-btn ${gut[q.key] === level ? 'active' : ''}`}
                aria-pressed={gut[q.key] === level}
                onClick={() => onChange({ [q.key]: gut[q.key] === level ? null : level })}
              >
                {level}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

/** The week's gut days beside caffeine, fizzy and late meal days. Side by side only: no cause is claimed. */
export function GutWeek({ nutritionLogs, dayKeys, formatDate }) {
  const rows = gutWeekRows(nutritionLogs, dayKeys)
  if (!rows.some((r) => r.bloating || r.reflux || r.caffeine || r.fizzy || r.lateMeal)) return null
  const show = (v) => (v ? v : '–')
  return (
    <div className="gut-week">
      <table className="gut-week-table">
        <thead>
          <tr>
            <th scope="col">Day</th>
            <th scope="col">Bloating</th>
            <th scope="col">Reflux</th>
            <th scope="col">Caffeine</th>
            <th scope="col">Fizzy</th>
            <th scope="col">Late meal</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.date}>
              <th scope="row">{formatDate(r.date)}</th>
              <td className={`gut-level-${r.bloating || 'blank'}`}>{show(r.bloating)}</td>
              <td className={`gut-level-${r.reflux || 'blank'}`}>{show(r.reflux)}</td>
              <td>{r.caffeine ? 'yes' : '–'}</td>
              <td>{r.fizzy ? 'yes' : '–'}</td>
              <td>{r.lateMeal ? 'yes' : '–'}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="muted small">Side by side so you can spot your own patterns. It doesn&apos;t say one thing causes another.</p>
    </div>
  )
}
