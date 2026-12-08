# Body Health & Awareness

A **personal** health app that combines weight/measurements, exercise goals, and nutrition in one place—tuned for you.

## What it does

- **Weight & body** — Log weight and body measurements (chest, waist, hips, etc.). View trends and get **AI insights** (optional OpenAI API key) based on your history.
- **Exercise** — Start with **How's the body?**: pick body areas and how they feel (No issue, Sore, Iffy, Painful, Weak). Then get **Today's workout suggestion** (Push / Pull / Legs / Mobility / Cardio, Bronze–Platinum tiers). Suggestions adapt to what you reported (e.g. easier on sore knees). Steps and activity rings appear only when you set goals in **Personal**.
- **Nutrition** — Search or barcode-scan foods using **Open Food Facts** (real nutrition data). Set daily targets and get a **red / orange / green** snapshot for today and weekly average.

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

**About me, for the coach:** on **Personal**, write anything the coach should know (history, limits, goals). It stays on your device and in your exports, and is sent to the AI only when you press an AI button (**Generate** on Weight & body, **Get AI suggestion** on Exercise), never on the automatic runs. Keep personal details out of the code: `src/config/coachContext.js` holds only general rules.

**Backups:** exports leave out your AI key. Save the key again on a new device.

**Default Gemini key:** To avoid entering the key in the app each time, set it as a default:

1. Copy `.env.example` to `.env`.
2. Add your key: `VITE_GEMINI_API_KEY=your_key_here` (get a free key at [aistudio.google.com/apikey](https://aistudio.google.com/apikey)).
3. Restart the dev server. The app will use this key and persist it in the browser.

## Customise

- **Targets** — Edit daily calories and macros in **Nutrition** (Daily targets). Set steps, activity kcal, workout minutes, and movement hours in **Personal**; those rings then show on the Exercise page.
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

You can build the same app as an **Android APK** (runs in a WebView, same behaviour as the browser). See **[ANDROID_APK.md](ANDROID_APK.md)** for build and run steps. Requires Node, Android Studio, and `npm run cap:sync` then open `android-app` in Android Studio.

## Tech

- React 18, Vite, React Router
- Capacitor 6 for Android APK (optional)
- Open Food Facts API (no key) for nutrition
- Optional OpenAI API for insights
