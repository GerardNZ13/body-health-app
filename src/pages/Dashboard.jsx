import React from 'react'
import { Link } from 'react-router-dom'
import { useHealth } from '../store/HealthContext'
import { useDateUtils } from '../hooks/useDateUtils'
import { daySnapshot, weekSnapshot, foodGuideFrom } from '../utils/nutritionSnapshot'
import { getActualExerciseLevel, getDietPattern, DIET_PATTERN_LABELS } from '../utils/recommendedNutrition'
import { sundayWeightTrend, sundayRateKgPerWeek, bodyFatDirection, BODY_FAT_CAVEAT } from '../utils/sundayTrend'
import { getHeldGroupIds } from '../data/heldMoves'
import { nextSessionType } from '../utils/workoutFromLibrary'
import { mondayWeekKeys } from '../utils/date'
import SomethingCountsWeek from '../components/SomethingCountsWeek'
import SundayCheckIn from '../components/SundayCheckIn'
import { GutTap, GutWeek } from '../components/GutTap'
import { getHolisticInsight } from '../utils/holisticInsight'
import { getGentleNudges } from '../utils/gentleNudges'
import { getHydrationInsight } from '../utils/hydrationInsight'
import PageFooter from '../components/PageFooter'
import './Dashboard.css'

export default function Dashboard() {
  const {
    weight,
    personalDetails,
    exerciseGoals,
    exerciseLogs,
    nutritionLogs,
    nutritionTargets,
    bodyCheckIns,
    weeklyCheckIns,
    moveClearances,
    addMove,
    setRestDay,
    setWeeklyCheckIn,
    upsertWeight,
    setDayGut,
  } = useHealth()

  const dateUtils = useDateUtils()
  const todayKey = dateUtils.getTodayKey()
  const weekKeys = dateUtils.getWeekKeys(7)
  const recentDayKeys = dateUtils.getWeekKeys(14)
  const todaySteps = exerciseLogs.find((l) => l.date === todayKey)?.steps ?? 0
  const stepsGoal = exerciseGoals.stepsDaily ?? 6000
  const stepsPct = stepsGoal ? Math.min(100, (todaySteps / stepsGoal) * 100) : 0

  const sortedWeight = Array.isArray(weight) ? [...weight].sort((a, b) => new Date(a.date) - new Date(b.date)) : []
  const currentWeight = sortedWeight.length > 0 ? sortedWeight[sortedWeight.length - 1].value : null
  const latestWeight = sortedWeight.length > 0 ? sortedWeight[sortedWeight.length - 1] : null
  const guide = foodGuideFrom(nutritionTargets, personalDetails)
  const sundayTrend = sundayWeightTrend(sortedWeight)
  const latestSunday = sundayTrend.length > 0 ? sundayTrend[sundayTrend.length - 1] : null
  const fatDirection = bodyFatDirection(weeklyCheckIns)

  const weekNutrition = weekKeys.map((date) => {
    const dayLog = nutritionLogs.find((l) => l.date === date)
    const totals = dayLog
      ? dayLog.entries.reduce(
          (acc, e) => ({
            calories: acc.calories + (e.calories || 0),
            protein: acc.protein + (e.protein || 0),
            carbs: acc.carbs + (e.carbs || 0),
            fat: acc.fat + (e.fat || 0),
          }),
          { calories: 0, protein: 0, carbs: 0, fat: 0 }
        )
      : { calories: 0, protein: 0, carbs: 0, fat: 0 }
    return { date, ...totals }
  })
  const dailySnapshot = daySnapshot(nutritionLogs.find((l) => l.date === todayKey), guide)
  const weeklySnapshot = weekSnapshot(nutritionLogs, weekKeys, guide)

  const weightRate = sundayRateKgPerWeek(sortedWeight)
  const actualExerciseLevel = getActualExerciseLevel(exerciseLogs ?? [], 15)
  const goalExerciseLevel = personalDetails?.goalExerciseLevel ?? 'Gold'
  const dietPattern = getDietPattern(nutritionLogs ?? [], recentDayKeys)
  const goalKg = personalDetails?.goalWeightKg
  const trendWeight = latestSunday?.avg ?? null
  const kgToGo = trendWeight != null && goalKg != null ? goalKg - trendWeight : null

  const ppl = exerciseGoals.pplRotation || []
  const nextPpl = nextSessionType(ppl[ppl.length - 1]?.type ?? null, getHeldGroupIds(moveClearances))
  const weekData = { exerciseLogs, bodyCheckIns, weeklyCheckIns }
  const formatDay = (key) => new Date(key + 'T12:00:00Z').toLocaleDateString('en-GB', { timeZone: 'UTC', weekday: 'short', day: 'numeric' })
  const saveWeeklyCheckIn = (entry) => {
    setWeeklyCheckIn(entry)
    if (entry.weightKg != null) upsertWeight(entry.date, entry.weightKg)
  }
  const workoutLogsOnly = exerciseLogs.filter((l) => l.workoutType && l.workoutType !== 'Rest')
  const lastWorkoutEntry = workoutLogsOnly.slice(-1)[0]
  const lastWorkoutType = lastWorkoutEntry?.workoutType ?? null
  const workoutLoggedToday = !!exerciseLogs.find((l) => l.date === todayKey && l.workoutType && l.workoutType !== 'Rest')

  const todayEntries = nutritionLogs?.find((l) => l.date === todayKey)?.entries ?? []
  const gentleNudges = getGentleNudges(todayEntries)
  const hasAnyNutritionData = todayEntries.length > 0 || weekNutrition.some((d) => (d.calories || 0) > 0 || (d.protein || 0) > 0)
  const hydrationInsight = getHydrationInsight(nutritionLogs ?? [], weekKeys, todayKey)
  const holistic = getHolisticInsight({
    currentWeight: trendWeight,
    weightRateKgPerWeek: weightRate ?? null,
    goalWeightKg: goalKg ?? null,
    dailySnapshot,
    weeklySnapshot,
    actualExerciseLevel: actualExerciseLevel ?? null,
    goalExerciseLevel: goalExerciseLevel ?? null,
    todaySteps,
    stepsGoal,
    gentleNudges,
    hasAnyNutritionData,
    hydrationInsight,
  })

  return (
    <div className="dashboard">
      <h1 className="page-title">Your health at a glance</h1>

      <SomethingCountsWeek
        todayKey={todayKey}
        data={weekData}
        togetherWith={personalDetails?.togetherWith?.trim() || ''}
        addMove={addMove}
        setRestDay={setRestDay}
        formatDay={formatDay}
      />

      <SundayCheckIn todayKey={todayKey} weeklyCheckIns={weeklyCheckIns} onSave={saveWeeklyCheckIn} formatDate={dateUtils.formatDate} />

      <section className="card gut-section">
        <h3>Gut today</h3>
        <GutTap dayLog={nutritionLogs.find((l) => l.date === todayKey)} onChange={(gut) => setDayGut(todayKey, gut)} />
        <GutWeek nutritionLogs={nutritionLogs} dayKeys={mondayWeekKeys(todayKey).filter((k) => k <= todayKey)} formatDate={formatDay} />
      </section>

      {(currentWeight != null || (nutritionLogs?.length > 0) || (exerciseLogs?.filter((l) => l.workoutType).length > 0)) && (
        <section className="card holistic-summary">
          <h3>Where you&apos;re at</h3>
          <p className="holistic-intro muted small">Weight, nutrition and exercise all inform each other. Here&apos;s how yours line up.</p>
          <dl className="holistic-grid">
            {trendWeight != null && (
              <>
                <dt>Weight</dt>
                <dd>
                  <strong>{trendWeight} kg</strong> <span className="muted small">4-Sunday average</span>
                  {weightRate != null && (
                    <span className="muted"> · {weightRate < 0 ? `${weightRate.toFixed(2)} kg/week` : weightRate > 0 ? `+${weightRate.toFixed(2)} kg/week` : 'stable'}</span>
                  )}
                  {kgToGo != null && kgToGo > 0 && goalKg != null && (
                    <span className="muted"> · {kgToGo.toFixed(1)} kg to goal ({goalKg} kg)</span>
                  )}
                </dd>
              </>
            )}
            <dt>Nutrition</dt>
            <dd>
              Today <span className={`snapshot-badge snapshot-${dailySnapshot}`}>{dailySnapshot}</span>
              {' · '}Weekly avg <span className={`snapshot-badge snapshot-${weeklySnapshot}`}>{weeklySnapshot}</span>
              <span className="muted"> · Protein aim {guide.proteinTarget}g{guide.calorieTarget ? `, ${guide.calorieTarget.kcal} kcal from ${guide.calorieTarget.by}` : ''}</span>
            </dd>
            <dt>Exercise</dt>
            <dd>
              {actualExerciseLevel ? (
                <>Lately at <strong>{actualExerciseLevel}</strong>{goalExerciseLevel !== actualExerciseLevel && <> (goal: {goalExerciseLevel})</>}</>
              ) : (
                <span className="muted">Log workouts to see your level</span>
              )}
            </dd>
            {dietPattern && dietPattern.type !== 'balanced' && (
              <>
                <dt>Eating pattern</dt>
                <dd className="muted">{DIET_PATTERN_LABELS[dietPattern.type] ?? dietPattern.type}</dd>
              </>
            )}
          </dl>
        </section>
      )}

      {holistic.hasData && holistic.items.length > 0 && (
        <section className="card other-insights" role="region" aria-label="Insights from your data">
          <h3>Other insights</h3>
          <p className="other-insights-intro muted small">
            Each note is about one area (weight, nutrition, movement) and says what period it refers to — so you know what &quot;it&quot; is and whether it&apos;s a sliding trend, today, or this week. No judgment, just what the numbers suggest.
          </p>
          <ul className="other-insights-list">
            {holistic.items.map((item) => (
              <li key={item.id} className="other-insight-item">
                <span className="other-insight-meta">
                  <strong>{item.label}</strong>
                  <span className="other-insight-timeframe muted"> · {item.timeframe}</span>
                </span>
                <p className="other-insight-message">{item.message}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="dashboard-grid">
        <section className="card dashboard-card">
          <h3>Weight &amp; body</h3>
          {latestSunday ? (
            <p className="big-value">
              <strong>{latestSunday.avg}</strong> <span className="unit">kg</span>
              <span className="muted small"> 4-Sunday average, last Sunday reading {dateUtils.formatShortDate(latestSunday.date)}</span>
            </p>
          ) : latestWeight ? (
            <p className="muted">Weight logged. The trend uses Sunday weigh-ins (or the Saturday or Monday beside one).</p>
          ) : (
            <p className="muted">No weight logged yet.</p>
          )}
          {fatDirection && (
            <p className="muted small">
              Body fat: {fatDirection === 'down' ? 'heading down' : fatDirection === 'up' ? 'heading up' : 'steady'}. {BODY_FAT_CAVEAT}
            </p>
          )}
          {personalDetails?.goalWeightKg != null && (
            <p className="muted small">
              Goal: <strong>{personalDetails.goalWeightKg} kg</strong>
              {trendWeight != null && trendWeight > personalDetails.goalWeightKg && (
                <> · {(trendWeight - personalDetails.goalWeightKg).toFixed(1)} kg to go</>
              )}
            </p>
          )}
          <Link to="/weight" className="btn btn-ghost btn-sm">
            Log &amp; see trends
          </Link>
          <Link to="/personal" className="btn btn-ghost btn-sm" style={{ marginLeft: '0.5rem' }}>
            Personal
          </Link>
        </section>

        <section className="card dashboard-card movement-card">
          <h3>Steps &amp; workout</h3>
          <p className="big-value">
            <strong>{todaySteps.toLocaleString()}</strong>
            <span className="muted"> / {stepsGoal.toLocaleString()} steps</span>
          </p>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${stepsPct}%` }} />
          </div>
          <div className="movement-next">
            <span className="muted small">Next up: </span>
            <strong className="pill pill-next">{nextPpl}</strong>
            {lastWorkoutType && (
              <span className="muted small"> · Last: {lastWorkoutType}</span>
            )}
          </div>
          {workoutLoggedToday && (
            <p className="movement-done muted small">
              Workout logged today
            </p>
          )}
          <Link to="/exercise" className="btn btn-ghost btn-sm">
            Log steps &amp; workout
          </Link>
        </section>

        <section className="card dashboard-card snapshot-card">
          <h3>Nutrition snapshot</h3>
          <div className="snapshot-row">
            <span>Today:</span>
            <span className={`snapshot-badge snapshot-${dailySnapshot}`}>{dailySnapshot}</span>
          </div>
          <div className="snapshot-row">
            <span>Weekly avg:</span>
            <span className={`snapshot-badge snapshot-${weeklySnapshot}`}>{weeklySnapshot}</span>
          </div>
          <Link to="/nutrition" className="btn btn-ghost btn-sm">
            Log food &amp; targets
          </Link>
        </section>
      </div>
      <PageFooter />
    </div>
  )
}
