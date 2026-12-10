# ODE Quest (MATH 251: Differential Equations)

**▶ Play now:** https://epaphrastabila-pixel.github.io/ode-quest/ (works on any phone or PC browser; *Add to Home screen* installs it and it then works offline)

A learning game for KNUST MATH 251. It follows the course slides topic by topic, using lessons, step puzzles, simulations, real-world missions, boss battles and spaced-repetition flashcards.

## Play
    ./play.sh          # starts a local server on port 8251 and opens the browser

No install and no dependencies: plain HTML/CSS/JS (ES modules). It works offline after the first visit (service worker).

- `?preview` in the URL unlocks every level (for lecturers and testing). Add `&step=N` to jump to a step.
- `?static` disables animations.

## Test
    npm test             # checks every answer, and that every stored solution satisfies its ODE and conditions
    tools/selftest.sh    # plays EVERY level, flashcard and a full online duel (against tools/mocksupa.py) in headless Firefox

Open `index.html?selftest` in a browser to watch the same playthrough (your saved progress is backed up and restored).

## Layout
- `js/content/worldN.js`: all course content as data (lessons, problems, hints, flashcards). A new topic only needs a new file.
- `js/engine/`: `expr.js` (answer checker), `tex.js` (math renderer), `plot.js` (graphs, slope fields), `store.js` (XP, streaks, SM-2 flashcards), `sfx.js`
- `js/modes/`: `runner.js` (levels and boss battles), `steps.js` (step types: learn, mcq, input, mn, sort, fit, sim), `flashcards.js`

## Roadmap
1. ✅ All 11 worlds (every lecture in sources/): basics, IVP/BVP, forms, substitutions, integrating factor/Bernoulli, exact, applications (RLC, cooling), 2nd-order homogeneous, undetermined coefficients / Wronskian / variation of parameters, systems & eigenvalues, non-homogeneous systems + a whole-course final boss
2. ✅ Online: Duel Arena (1v1 vs classmates, + offline Ghost practice) and class leaderboard on Supabase. Setup: see `supabase/README.md`
3. PASCO-style bosses (needs OCR of the scanned past questions: install tesseract when the connection allows)
4. Packaging: Electron (Linux AppImage, Windows .exe) + Capacitor (Android APK): needs a faster connection
