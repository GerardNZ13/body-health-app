# Security audit summary

Last reviewed: December 2026. Run `npm audit` for the live status after any dependency change and before each release.

## Dependency audit (npm audit)

| | Critical | High | Moderate | Low | Total |
|---|---|---|---|---|---|
| Before this review | 3 | 9 | 7 | 1 | 20 |
| After `npm audit fix` and React Router 7 | 1 | 2 | 4 | 0 | 7 |

Fixed in this review:

- `npm audit fix` (no `--force`) updated `@babel/core`, `@capacitor/android` (6.2.4), `@xmldom/xmldom`, `baseline-browser-mapping`, `brace-expansion`, `browserslist`, `cross-spawn`, `nanoid`, `postcss` and `source-map-js` within their current major versions.
- `react-router-dom` moved from 6 to 7, which clears the `react-router`, `react-router-dom` and `@remix-run/router` advisories. This is the only remaining item that shipped inside the app itself.

Still open, all in build and development tools, none in the built app:

| Package | Severity | Comes from | Fix | Impact |
|---|---|---|---|---|
| **tar**, **glob**, **minimatch**, **rimraf** | Critical / moderate | `@capacitor/cli` 6 | `@capacitor/cli` 8 (major upgrade, needs the Android project checked) | Only when the Capacitor CLI unpacks or walks files on your computer during an Android build. Not in the app. |
| **vite**, **esbuild** | High / moderate | `vite` 5 | `vite` 8 (major upgrade) | Development server only (`npm run dev`): path traversal and cross-origin reads while it is running. The production build is unaffected. Keep the dev server on `localhost` and do not run it on untrusted networks. |

Vite 8 and Capacitor CLI 8 are left for a separate change because each is a major upgrade that needs its own testing.

## App-level findings

| Area | Status |
|---|---|
| **Personal details in the code** | Fixed. `src/config/coachContext.js` holds only general coach rules. Personal context goes in the "About me, for the coach" box on Personal, which is stored in the browser or phone and sent to the AI only when you press an AI button. Older commits still contain the earlier text, so the project should stay private (or its history be rewritten) to keep that text out of view. |
| **AI key in exports** | Fixed. Export files leave out the AI key; importing keeps the key already saved on the device. |
| **AI key storage** | The key is kept in the browser's `localStorage` for the profile, readable by any script running on the page. Acceptable for a personal app with no third-party scripts; never paste a key you also use elsewhere. |
| **AI requests** | Gemini requests send the key as a URL parameter (Google's documented method) straight from the browser to Google. No server of ours sees it. |
| **Profile codes** | A profile code only picks which saved data to show on this device. It is not a password and does not lock anything. |
| **Bundled Node.js** | Fixed. A copy of `node.exe` and its helper scripts had been committed to the project. They are removed and listed in `.gitignore`; `dev.ps1` now uses the Node.js installed on the computer. They remain in older commits until history is rewritten. |
| **`scripts/push-updates.ps1`** | Runs `git add .` and pushes straight to `main`. That is how the bundled Node.js files got committed. Check `git status` before using it. |
| **Steps sync** | Uses the Google Fit REST API, which Google supports only until the end of 2026. Health Connect on Android is the replacement. |

## Recommendations

1. Keep the project private while older commits still hold personal details.
2. Plan the Vite 8 and Capacitor CLI 8 upgrades as their own change and test the dev server and Android build after each.
3. Re-run `npm audit` after dependency changes and before releases.
