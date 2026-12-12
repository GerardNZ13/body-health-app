# Body Health & Awareness

A **personal** health app that combines weight/measurements, exercise goals, and nutrition in one place—tuned for you.

## What it does

- **This week** — The Dashboard opens on a Monday-to-Sunday row. A day counts with 10 minutes of movement, 1,000 steps or a check-in; rest days show as rest; empty days stay plain, and there is no streak. Log a walk, stretch or kapa haka practice (a stamina day) in a few taps, with an optional "together" tick and shared kilometres. Each move keeps its time of day (now, or the time you change it to), and today's moves show under the form with their times. A **Sunday check-in** asks what you did, weight, body fat (optional, home scale), legs, back, gut, energy and one win.
- **Weight & body** — Log weight and body measurements (chest, waist, hips, etc.). Trends, the chart and insights use **Sunday weigh-ins only** (Saturday, then Monday, stands in for a missed Sunday), drawn as a 4-Sunday average; midweek weigh-ins stay in the log. Optional **AI insights** based on your history.
- **Exercise** — Start with **How's the body?**: pick body areas and how they feel (No issue, Sore, Iffy, Painful, Weak). Then get **Today's workout suggestion** (Push / Pull / Legs / Mobility / Cardio, Bronze–Platinum tiers). Suggestions adapt to what you reported (e.g. easier on sore knees). An iffy or painful ankle, calf or back of knee brings up a short **clot check** before any leg, stretch or AI suggestion. Steps and activity rings appear only when you set goals in **Personal**.
- **Moves held back** — Overhead pressing, pulling work, the hernia list (swings, planks, sit-ups, crunches, heavy carries, breath-holding) and the dead hang stay out of every suggestion, the AI's included, until you turn on **Cleared by GP or physio** on **Personal** and say who cleared it and when. On a profile for someone without these holds (a second person on their own phone), tick **These holds don't apply to me** instead.
- **Nutrition** — Search or barcode-scan foods using **Open Food Facts** (real nutrition data). The **red / orange / green** snapshot judges protein, veg or fibre, and water; calories count only when you add a calorie target from your GP or dietitian on **Personal**. Tap bloating and reflux each day and tag foods (caffeine, fizzy, late meal, spicy, big meal). Each food keeps the time you add it, and food added from 8 pm (or after midnight, before 4 am) gets **Late meal** suggested, which you can remove; the week shows gut days beside caffeine, fizzy and late meal days, without claiming a cause.

All data stays in your browser (localStorage). No account or server required.

## Run it

```bash
cd body-health-app
npm install
npm run dev
```

Open the URL shown (e.g. http://localhost:5173).

## AI insights (optional)

On **Weight & body**, you can use **Google Gemini** or **OpenAI**. Insights are generated automatically after you add a new weight or measurement (when an API key is set). You can also click **Generate insights** anytime.

On **Exercise**, **Update workout suggestions** asks the AI for a fresh exercise library that fits your equipment, leaves held moves out and saves it on this device; **Get workout** then uses it. While pulling work is held, it asks for curls only in Pull, the only moves Pull lists then. It sends no About me notes.

**About me, for the coach:** on **Personal**, write anything the coach should know (history, limits, goals). It stays on your device and in your exports, and is sent to the AI only when you press an AI button (**Generate** on Weight & body, **Get AI suggestion** on Exercise), never on the automatic runs. Keep personal details out of the code: `src/config/coachContext.js` holds only general rules.

**Backups:** exports leave out your AI key. Save the key again on a new device.

**Your AI key:** on **Weight & body**, paste your key into the box under **AI-enabled insights** and press **Save key** (get a free Gemini key at [aistudio.google.com/apikey](https://aistudio.google.com/apikey)). The key is saved on this device, and every AI button uses it, on Exercise too. The app reads no AI key from `.env`, so a `VITE_GEMINI_API_KEY` line there does nothing, and the key stays out of the built app.

## Customise

- **Targets** — Set protein to aim for, and a calorie target only if your GP or dietitian gave you one, in **Personal** (Food guide). Set steps, activity kcal, workout minutes, and movement hours in **Personal**; those rings then show on the Exercise page.
- **A second person** — Each phone keeps its own profile. Someone you move with installs the app on their own phone and starts their own profile; nothing about their body is stored on yours. "Who you move with" on **Personal** names them on the together tick.
- **Measurements** — Use any of the preset body measurement names or add more in `Weight.jsx` (`MEASUREMENT_NAMES`).

## GitHub Pages

To publish as a GitHub-hosted page (e.g. `https://<user>.github.io/body-health-app/`):

1. **Use the GitHub Action** (recommended): In the repo go to **Settings → Pages → Build and deployment → Source**: choose **GitHub Actions**. The workflow in `.github/workflows/deploy-pages.yml` builds the app with the correct base path and deploys the `dist` folder. Push to `main` to deploy.

2. **If you already set “Deploy from a branch”**: GitHub Pages must serve the **built** site, not the repo root. The repo root has unbuilt source, so the browser would load `index.html` with `<script src="/src/main.jsx">`, which doesn’t exist on the server → blank page. Either switch the Pages source to **GitHub Actions** as above, or build locally with the correct base and deploy the contents of `dist` to your chosen branch (e.g. `gh-pages`):
   - **PowerShell:** `$env:BASE_PATH="/body-health-app/"; npm run build` then commit/upload the `dist` contents.
   - **Bash:** `BASE_PATH=/body-health-app/ npm run build`

3. **Repo name**: If your repo is not named `body-health-app`, set `BASE_PATH` to `/<your-repo-name>/` when building.

**Still a blank page?** Open the **exact** project URL (not your user root):

- **Project site:** `https://<your-github-username>.github.io/body-health-app/`  
  (replace `body-health-app` with your repo name if different)
- If you open `https://<your-username>.github.io/` you’ll get a different site or 404.

Then open DevTools (F12) → **Console** and **Network**. If you see "Loading…" but no app, check for red errors (e.g. 404 on JS/CSS). If the page is completely blank with no "Loading…", the HTML may not be loading (wrong URL or deploy not finished).

## Android APK

You can build the same app as an **Android APK** (runs in a WebView, same behaviour as the browser). `npm run android:release` builds a signed release APK that later versions update in place; it needs JDK 17, the Android SDK and a signing key kept outside the project. See **[ANDROID_APK.md](ANDROID_APK.md)** for the build, signing, installing and moving data from an earlier debug APK.

The web build also ships a web app manifest, so Chrome on Android can **Add to Home screen** and open it full screen.

## Tests

```bash
npm test
```

Runs the checks in `tests/` with Node's built-in test runner (no extra packages).

## Tech

- React 18, Vite, React Router
- Capacitor 6 for Android APK (optional)
- Open Food Facts API (no key) for nutrition
- Optional OpenAI API for insights
