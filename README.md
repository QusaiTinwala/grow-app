# Grow — personal growth tracker

An offline app for your phone (an installable web app, also called a PWA). It tracks workouts (run, swim, calisthenics, posture), food, sleep, body weight, meditation, screen time, the journal, money (₹), to-dos, goals, bad habits to quit, progress photos and a password-protected Discipline tracker.

**v1.1** adds:
- a new home screen (goal banner, today's plan, round log buttons, a motivational quote each morning and night)
- Money **Accounts**: Savings, SIP / Investments, Personal and your own accounts; move money; record the monthly SIP
- **Speak**: a daily speaking topic in English and Hindi, voice recording and self-rating

All data stays on the phone (in IndexedDB). There are no accounts, no server and no tracking.

## Install on Android (Samsung S24)
1. Open the app's web address in **Chrome**.
2. Tap ⋮ → **Add to Home screen** → **Install**.
3. Open it from the app drawer. It works with no internet from then on.

## Folder layout
```
app/                 ← the app itself (this folder is what gets hosted)
  index.html, sw.js (offline cache), manifest.webmanifest
  css/app.css        ← all styling + the 3 themes
  js/core.js         ← screen routing, taps, bottom sheets
  js/db.js           ← local database (add new data types here)
  js/data.js         ← streaks, personal bests, list of sections (MODULES)
  js/screens/*.js    ← one file per screen
tools/               ← icon builder + automated test
mockups/             ← the original layout mockups
```

## Making changes
1. Edit the files in `app/`.
2. Test locally: `python3 -m http.server 8765 --directory app`, then `node tools/smoke-test.mjs`.
3. Commit and push to `main`. GitHub publishes it automatically (`.github/workflows/publish.yml`) and stamps a new cache version, so phones pick up the update. Bump `app/js/version.js` for big releases.
4. The phone shows "Update ready — tap to refresh" next time it's online.

Your data is never touched by an app update. Still, make a backup from Settings before big changes.
