import React from 'react'
import PageFooter from '../components/PageFooter'
import './Changelog.css'

const ENTRIES = [
  {
    version: '1.5.2',
    date: '2026-12',
    items: [
      'Exercise: the Update workout suggestions button is back under Today\'s workout suggestion. It asks the AI for a fresh exercise library that fits your equipment and leaves held moves out; Get workout then uses it. The AI\'s reply now has room for a whole library. While pulling work is held, it asks for curls in Pull, and Pull lists curls only from any library.',
    ],
  },
  {
    version: '1.5.1',
    date: '2026-12',
    items: [
      'Android: a signed release app. Later versions install over the top and keep your data.',
      'Android: Export all data opens the phone\'s save screen, so a backup can go to Downloads or Drive and move to another phone or to the release app.',
    ],
  },
  {
    version: '1.5.0',
    date: '2026-12',
    items: [
      'Dashboard: "I moved today" saves the time of day with each move. It starts at the current time; change it when you log a move afterwards. Today’s moves show under the form with their times.',
      'Nutrition: each food keeps the time you add it. Food added from 8 pm, or after midnight before 4 am, gets the Late meal tag suggested; tap it to remove it. The gut week shows late meal days beside caffeine and fizzy days.',
      'Moves and food logged before this update keep working and show no time.',
    ],
  },
  {
    version: '1.4.0',
    date: '2026-12',
    items: [
      'Dashboard: "This week" row, Monday to Sunday. A day counts with 10 minutes of movement, 1,000 steps or a check-in; tap a day to mark it as rest. No streaks. Log a walk, stretch or kapa haka practice in a few taps, with an optional "together" tick.',
      'Dashboard: a Sunday check-in asks what you did, weight, body fat (optional), legs, back, gut, energy and one win. Weight trends, the chart and insights now read Sunday weigh-ins only, as a 4-Sunday average.',
      'Moves held back: overhead pressing, pulling work, the hernia list and the dead hang stay out of every suggestion, the AI\'s included, until Personal records who cleared them and when. A profile for someone without these holds can switch them off with "These holds don\'t apply to me".',
      'Exercise: an iffy or painful ankle, calf or back of knee brings up a short clot check before any leg, stretch or AI suggestion.',
      'Nutrition: calories are optional. The snapshot judges protein, veg or fibre, and water, and counts calories only when you add a target from your GP or dietitian.',
      'Nutrition: tap bloating and reflux each day and tag foods; the gut week shows gut days beside caffeine and fizzy days.',
      'Android: the web app can be added to the home screen, and the Android build steps name the SDK parts it needs.',
    ],
  },
  {
    version: '1.3.0',
    date: '2026-12',
    items: [
      'Personal: new "About me, for the coach" box. Your notes stay on this device and in your exports, and go to the AI only when you press Generate or Get AI suggestion.',
      'AI: the coach rules now hold only general guidance and safety rules; nothing personal is in the app code.',
      'AI: Gemini insights use a current model (the previous one was shut down by Google), and errors say which model failed.',
      'Backup: exports no longer include your AI key. Importing keeps the key already saved on this device.',
      'Maintenance: security updates and React Router 7.',
    ],
  },
  {
    version: '1.2.0',
    date: '2026-03',
    items: [
      "Exercise: How's the body? — Daily check-in with grouped body areas (Head & neck, Upper body, Core, Hips & thighs, Legs). Choose how each area feels: No issue, Muscle sore, Iffy/niggle, Painful, Weak. Data is stored per day.",
      "Exercise: Collapsible body-check-in sections with arrow toggle. Only Head & neck is open by default; after you pick a feeling in a section, it auto-collapses and the next section opens.",
      "Exercise: Flippable flow — How's the body? is shown first; tap Done — show workout suggestion to see today's workout. Workout suggestion is gated behind the body check-in step (back link to How's the body).",
      'Exercise: Steps / Activity / Workout / Movement rings only appear when you set at least one of those goals in Personal. New profiles start with goals at 0 so the rings stay hidden until you configure them.',
      "Exercise: Workout suggestions adapt to your body check-in. Get workout and Get AI suggestion both use today's check-in: they prefer exercises that are easier on areas you noted (e.g. knee sore → glute bridge, wall sit, reverse lunge prioritised; heavy squats deprioritised). A note confirms when suggestions are adapted.",
    ],
  },
  {
    version: '1.1.0',
    date: '2025-02',
    items: [
      'Nav: centered main links; Changelog + Readme on the right.',
      'Weight & Body: split into Insights (broad, local) vs AI-enabled insights (personalised).',
    ],
  },
  {
    version: '1.0.0',
    date: '2025',
    items: [
      'Weight & Body: Log 1 / Log 2, summary + trends (7/14/28/90-day), expandable tables, AI insights.',
      'Exercise: schedule, library (Bronze/Gold/Platinum), equipment checkboxes, quick-log from suggestion, tier inference.',
      'Steps: manual log; optional Google Fit sync (Connect & sync, auto-sync every 1 hr).',
      'Nutrition: Open Food Facts API, daily/weekly red–orange–green snapshots, targets.',
      'Dashboard: overview of weight, steps, next PPL, nutrition.',
      'Coach context: Holistic Body & Mind Coach persona, protocols, user context, List D.',
    ],
  },
]

export default function Changelog() {
  return (
    <div className="changelog-page">
      <h1 className="page-title">Changelog</h1>
      <p className="page-intro muted">Version history and notable updates.</p>
      {ENTRIES.map((entry) => (
        <section key={entry.version} className="card changelog-entry">
          <h3>
            <span className="version">{entry.version}</span>
            <span className="muted"> — {entry.date}</span>
          </h3>
          <ul>
            {entry.items.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </section>
      ))}
      <PageFooter />
    </div>
  )
}
