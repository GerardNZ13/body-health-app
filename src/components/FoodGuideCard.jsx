import React, { useState, useEffect } from 'react'

/**
 * Food guide on Personal. The app never works out a calorie number: the only calorie target is one
 * a GP or dietitian gave, saved with who set it and when. Protein is the one number to aim for.
 */
export default function FoodGuideCard({ personalDetails, nutritionTargets, setPersonalDetails, setNutritionTargets, todayKey, formatDate }) {
  const target = personalDetails?.calorieTarget
  const [kcal, setKcal] = useState(target?.kcal?.toString() ?? '')
  const [by, setBy] = useState(target?.by ?? '')
  const [on, setOn] = useState(target?.on ?? '')
  const [protein, setProtein] = useState((nutritionTargets?.protein ?? '').toString())
  const [message, setMessage] = useState(null)

  useEffect(() => {
    setKcal(target?.kcal?.toString() ?? '')
    setBy(target?.by ?? '')
    setOn(target?.on ?? '')
  }, [target?.kcal, target?.by, target?.on])
  useEffect(() => {
    setProtein((nutritionTargets?.protein ?? '').toString())
  }, [nutritionTargets?.protein])

  const save = (e) => {
    e.preventDefault()
    setMessage(null)
    const p = parseInt(protein, 10)
    if (protein.trim() && (!Number.isInteger(p) || p <= 0)) {
      setMessage({ type: 'error', text: 'Protein needs a number of grams.' })
      return
    }
    const k = parseInt(kcal, 10)
    const anyCalorieField = kcal.trim() || by.trim() || on
    if (anyCalorieField) {
      if (!Number.isInteger(k) || k <= 0 || !by.trim() || !on) {
        setMessage({ type: 'error', text: 'A calorie target needs the number, who set it and when. Leave all three empty if nobody has set one.' })
        return
      }
      if (on > todayKey) {
        setMessage({ type: 'error', text: 'The date can’t be in the future.' })
        return
      }
    }
    setPersonalDetails({ calorieTarget: anyCalorieField ? { kcal: k, by: by.trim(), on } : null })
    if (protein.trim()) setNutritionTargets({ protein: p })
    setMessage({ type: 'ok', text: 'Saved on this device.' })
  }

  return (
    <section className="card food-guide-card">
      <h3>Food guide</h3>
      <p className="card-desc muted small">
        The app doesn&apos;t work out a calorie budget. Your food snapshot looks at protein, veg or fibre, and water. If a GP or dietitian gives you a calorie number, add it here and the snapshot will use it too.
      </p>
      <form onSubmit={save} className="personal-form">
        <div className="form-grid form-grid-1">
          <div className="input-group">
            <label htmlFor="protein-aim">Protein to aim for (g a day)</label>
            <input id="protein-aim" type="number" min="1" value={protein} onChange={(e) => setProtein(e.target.value)} placeholder="e.g. 120" />
          </div>
          <div className="input-group">
            <label htmlFor="gp-kcal">Calorie target from my GP or dietitian (kcal a day)</label>
            <input id="gp-kcal" type="number" min="1" value={kcal} onChange={(e) => setKcal(e.target.value)} placeholder="Leave empty unless one was set for you" />
          </div>
          <div className="input-group">
            <label htmlFor="gp-kcal-by">Who set it</label>
            <input id="gp-kcal-by" type="text" value={by} onChange={(e) => setBy(e.target.value)} placeholder="e.g. GP, dietitian's name" />
          </div>
          <div className="input-group">
            <label htmlFor="gp-kcal-on">When</label>
            <input id="gp-kcal-on" type="date" value={on} max={todayKey} onChange={(e) => setOn(e.target.value)} />
          </div>
        </div>
        {target?.kcal && (
          <p className="muted small">Using {target.kcal} kcal a day, set by {target.by} on {formatDate(target.on)}.</p>
        )}
        <div className="form-actions">
          <button type="submit" className="btn">Save food guide</button>
          {message && <span className={`small ${message.type === 'ok' ? 'snapshot-green' : 'snapshot-red'}`}>{message.text}</span>}
        </div>
      </form>
    </section>
  )
}
