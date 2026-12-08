import React, { useState, useEffect } from 'react'
import { weekdayOfKey } from '../utils/date'

const FEEL = ['good', 'so-so', 'rough']

function ChoiceRow({ label, value, options, onChange }) {
  return (
    <fieldset className="input-group">
      <legend>{label}</legend>
      <div className="choice-row">
        {options.map((o) => (
          <button
            key={o}
            type="button"
            className={`gut-tap-btn ${value === String(o) ? 'active' : ''}`}
            aria-pressed={value === String(o)}
            onClick={() => onChange(value === String(o) ? '' : String(o))}
          >
            {o}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

const EMPTY = { did: '', weightKg: '', bodyFatPct: '', legs: '', back: '', gut: '', energy: '', win: '' }

/**
 * Sunday check-in: what we did, weight, body fat (optional, home scale), legs, back, gut, energy 1–5
 * and one win. Saved on the day it is filled in; the weight also goes into the weight log, where
 * only a Sunday (or the Saturday or Monday beside it) reaches the trend.
 */
export default function SundayCheckIn({ todayKey, weeklyCheckIns, onSave, formatDate }) {
  const existing = (weeklyCheckIns || []).find((c) => c.date === todayKey)
  const isSunday = weekdayOfKey(todayKey) === 0
  const wd = weekdayOfKey(todayKey)
  const countsForTrend = wd === 0 || wd === 6 || wd === 1
  const [open, setOpen] = useState(isSunday)
  const [form, setForm] = useState(EMPTY)
  const [message, setMessage] = useState(null)

  useEffect(() => {
    setForm(
      existing
        ? {
            ...EMPTY,
            ...Object.fromEntries(Object.entries(existing).filter(([k]) => k !== 'date').map(([k, v]) => [k, v == null ? '' : String(v)])),
          }
        : EMPTY
    )
  }, [existing?.date, todayKey])

  const set = (key) => (v) => setForm((f) => ({ ...f, [key]: v }))

  const save = (e) => {
    e.preventDefault()
    setMessage(null)
    const w = form.weightKg.trim() ? parseFloat(form.weightKg) : null
    const bf = form.bodyFatPct.trim() ? parseFloat(form.bodyFatPct) : null
    if (w != null && (Number.isNaN(w) || w < 20 || w > 400)) {
      setMessage({ type: 'error', text: 'Weight needs a number in kg.' })
      return
    }
    if (bf != null && (Number.isNaN(bf) || bf < 2 || bf > 75)) {
      setMessage({ type: 'error', text: 'Body fat needs a percentage from the scale.' })
      return
    }
    const entry = {
      date: todayKey,
      did: form.did.trim(),
      weightKg: w,
      bodyFatPct: bf,
      legs: form.legs || null,
      back: form.back || null,
      gut: form.gut || null,
      energy: form.energy ? parseInt(form.energy, 10) : null,
      win: form.win.trim(),
    }
    onSave(entry)
    setMessage({ type: 'ok', text: 'Check-in saved. This day counts.' })
  }

  if (!open) {
    return (
      <section className="card sunday-check-in">
        <h3>Sunday check-in</h3>
        <p className="muted small">
          {existing ? `Done for ${formatDate(todayKey)}.` : 'Five minutes on a Sunday: how the week went, weight, legs, back, gut, energy and one win.'}
        </p>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setOpen(true)}>
          {existing ? 'Look again' : 'Do it now'}
        </button>
      </section>
    )
  }

  return (
    <section className="card sunday-check-in">
      <h3>Sunday check-in</h3>
      {!countsForTrend && (
        <p className="muted small">It&apos;s not Sunday, so a weight typed today is kept but stays out of the trend.</p>
      )}
      <form onSubmit={save}>
        <div className="form-grid-1">
          <div className="input-group">
            <label htmlFor="ci-did">What we did this week</label>
            <textarea id="ci-did" rows={2} value={form.did} onChange={(e) => set('did')(e.target.value)} />
          </div>
          <div className="input-group">
            <label htmlFor="ci-weight">Weight (kg)</label>
            <input id="ci-weight" type="number" step="0.1" inputMode="decimal" value={form.weightKg} onChange={(e) => set('weightKg')(e.target.value)} />
          </div>
          <div className="input-group">
            <label htmlFor="ci-bf">Body fat % (optional, home scale)</label>
            <input id="ci-bf" type="number" step="0.1" inputMode="decimal" value={form.bodyFatPct} onChange={(e) => set('bodyFatPct')(e.target.value)} />
          </div>
          <ChoiceRow name="legs" label="Legs" value={form.legs} options={FEEL} onChange={set('legs')} />
          <ChoiceRow name="back" label="Back" value={form.back} options={FEEL} onChange={set('back')} />
          <ChoiceRow name="gut" label="Gut" value={form.gut} options={FEEL} onChange={set('gut')} />
          <ChoiceRow name="energy" label="Energy (1 low, 5 high)" value={form.energy} options={[1, 2, 3, 4, 5]} onChange={set('energy')} />
          <div className="input-group">
            <label htmlFor="ci-win">One win</label>
            <input id="ci-win" type="text" value={form.win} onChange={(e) => set('win')(e.target.value)} />
          </div>
        </div>
        <div className="form-actions">
          <button type="submit" className="btn btn-sm">Save check-in</button>
          {!isSunday && <button type="button" className="btn btn-ghost btn-sm" onClick={() => setOpen(false)}>Close</button>}
          {message && <span className={`small ${message.type === 'ok' ? 'snapshot-green' : 'snapshot-red'}`}>{message.text}</span>}
        </div>
      </form>
    </section>
  )
}
