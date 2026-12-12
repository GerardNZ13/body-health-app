import React from 'react'
import PageFooter from '../components/PageFooter'
import './Readme.css'

export default function Readme() {
  return (
    <div className="readme-page">
      <h1 className="page-title">Readme — setup &amp; logic</h1>
      <p className="page-intro muted">How the app is set up and how each part works.</p>

      <section className="card readme-section">
        <h2>Tech stack</h2>
        <p>React 18, Vite 5, React Router. No backend; data lives in browser localStorage.</p>
      </section>

      <section className="card readme-section">
        <h2>Environment (.env)</h2>
        <ul>
          <li><strong>VITE_GOOGLE_CLIENT_ID</strong> — Optional. Google OAuth 2.0 Web client ID for steps sync from Google Fit. Create in Google Cloud, enable Fitness API.</li>
        </ul>
        <p>Your AI key does not go here: save it in the app, under <strong>AI-enabled insights</strong> on Weight &amp; Body. The app reads no AI key from <code>.env</code>, so the key stays out of the built app.</p>
        <p className="muted small">Copy <code>.env.example</code> to <code>.env</code> and fill in. Do not commit <code>.env</code>.</p>
      </section>

      <section className="card readme-section">
        <h2>Personal details</h2>
        <p>Age, height (cm), starting weight, goal weight, goal exercise level (Bronze/Gold/Platinum). Used for BMI and rate-of-loss on the Personal page, for local and AI insights on Weight, for workout notes on Exercise, and for the goal line on the Dashboard. Set via the Personal page.</p>
      </section>

      <section className="card readme-section">
        <h2>Data store (HealthContext)</h2>
        <p>Single React context + reducer. Persisted to localStorage under <code>body-health-app-data</code>.</p>
        <ul>
          <li><strong>personalDetails</strong> — age, heightCm, startingWeightKg, goalWeightKg, goalExerciseLevel, coachNotes (the “About me, for the coach” text).</li>
          <li><strong>log1WeightCampaign</strong> — Weight & Mass Campaign (date, phase, value, note). Exposed as <code>weight</code>.</li>
          <li><strong>log2MeasurementDelta</strong> — Body measurements by area and date (cm). Exposed as <code>measurements</code>.</li>
          <li><strong>exerciseGoals</strong> — stepsDaily, pplRotation, equipment[], autoSyncSteps, stepsLastSyncedAt.</li>
          <li><strong>exerciseLogs</strong> — Date, steps, workoutType (Rest marks a rest day), tier, optional exercisesDone[], and moves[] from the Dashboard (kind, mins, km, together, and time of day as HH:MM on the profile's clock; older moves have no time).</li>
          <li><strong>moveClearances</strong> — Per held move group, who cleared it and when. A group without both stays held. <code>holdsDontApply</code> (the day it was chosen) means nothing is held on this profile.</li>
          <li><strong>weeklyCheckIns</strong> — Sunday check-ins: what you did, weight, body fat, legs, back, gut, energy, one win.</li>
          <li><strong>bodyCheckIns</strong> — Daily body areas and feelings, plus the clot check answer when one was asked.</li>
          <li><strong>customExerciseLibrary</strong> — AI-generated exercise library (Push/Pull/Legs/Mobility/Cardio × Bronze/Gold/Platinum). Null = use baseline from <code>src/data/exercises.js</code>.</li>
          <li><strong>nutritionLogs</strong>, <strong>nutritionTargets</strong> — Daily entries (with optional tags, and the time each was added as HH:MM on the profile's clock; older entries have none), hydration and gut taps, and the protein to aim for. A calorie target lives in personalDetails.calorieTarget only when a GP or dietitian set one.</li>
          <li><strong>aiApiKey</strong>, <strong>aiProvider</strong>, <strong>aiInsights</strong>, <strong>exerciseSuggestion</strong>, <strong>lastWorkoutResult</strong>. Exports leave out <code>aiApiKey</code>; importing keeps the key already on the device.</li>
        </ul>
      </section>

      <section className="card readme-section">
        <h2>Weight &amp; Body</h2>
        <ul>
          <li><strong>Insights</strong> — Local only. Uses age, height, the 4-Sunday average weight, BMI, Sunday trends and measurements to produce a short “broad” summary (e.g. progress and encouragement). No API.</li>
          <li><strong>AI-enabled insights</strong> — Sends Sunday weigh-ins + measurement history to Gemini (or OpenAI). Uses the general coach rules in <code>src/config/coachContext.js</code> for tiered (Bronze/Gold/Platinum) advice. Runs after new weight/measurement or when you click Generate; only Generate also sends your “About me, for the coach” notes.</li>
          <li>Trends use one reading per Sunday (Saturday, then Monday, stands in for a missed Sunday), averaged over four Sundays. Midweek weigh-ins stay in the log but out of trends and insights.</li>
        </ul>
      </section>

      <section className="card readme-section">
        <h2>Exercise</h2>
        <ul>
          <li><strong>Schedule</strong> — Push, Pull, Legs, Mobility, Cardio. Next suggested = rotate after last logged type; Pull is skipped while pulling work is held (curls stay pickable).</li>
          <li><strong>Moves held back</strong> — <code>src/data/heldMoves.js</code> keeps held groups out of the built-in library, any AI-made library, the AI prompt and AI replies until Personal records who cleared them and when.</li>
          <li><strong>Clot check</strong> — <code>src/utils/clotCheck.js</code>: an iffy or painful ankle, calf or back of knee asks about warning signs before leg, stretch or AI suggestions.</li>
          <li><strong>Equipment</strong> — Checkboxes filter which exercises appear in “Get workout”. Matching is by tags (kettlebell, band, bar, etc.).</li>
          <li><strong>Get workout</strong> — From <code>workoutFromLibrary.js</code>: uses current weight, recent tier history (including tier inferred from exercisesDone), and equipment. Returns Bronze/Gold/Platinum exercise lists. While pulling work is held, Pull lists curls only, from any library.</li>
          <li><strong>Quick log</strong> — After “Get workout”, you can tick exercises and sets per tier. Effective tier (highest ticked) is stored so “push = gold, legs = platinum” etc. inform future suggestions.</li>
          <li><strong>Update workout suggestions</strong> — AI generates a full custom library (respecting your equipment) and saves it as <code>customExerciseLibrary</code>.</li>
          <li><strong>Steps</strong> — Manual entry or Google Fit (Connect & sync; optional auto-sync every 1 hr while app is open). Samsung Health has no web API; sync Samsung Health → Google Fit to use it.</li>
        </ul>
      </section>

      <section className="card readme-section">
        <h2>Coach context (coachContext.js)</h2>
        <p>Defines the “Holistic Body &amp; Mind Coach” persona, core principles (add, don’t subtract; rest beats streaks; not a medical professional), general safety rules for leg and hernia warning signs, and the rule to always respond in Bronze / Gold / Platinum tiers. It holds nothing personal: the code is public, so your own context goes in the “About me, for the coach” box on Personal, which stays on your device and is sent only when you press an AI button. AI models are named once at the top of <code>src/services/ai.js</code>.</p>
      </section>

      <section className="card readme-section">
        <h2>Nutrition</h2>
        <p>Open Food Facts API for search/barcode. Daily and weekly snapshots: red / orange / green on protein, veg or fibre, and water; on calories and protein only when a GP or dietitian target is set. Data stored in <code>nutritionLogs</code> by date.</p>
      </section>

      <section className="card readme-section">
        <h2>Running the app</h2>
        <p><code>npm run dev</code> — Vite dev server (e.g. <code>http://localhost:5173</code>). <code>npm run build</code> for production build; <code>npm run preview</code> to preview the build; <code>npm test</code> runs the checks in <code>tests/</code>.</p>
      </section>
      <PageFooter />
    </div>
  )
}
