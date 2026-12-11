# ODE Quest: KNUST course games (MATH 251 Differential Equations · COE 253 Discrete Structures · COE 281 C Programming · EE 271 Semiconductor Devices)

**▶ Play now:** https://epaphrastabila-pixel.github.io/ode-quest/ (works on any phone or PC browser; *Add to Home screen* installs it and it then works offline)

A learning game for KNUST courses. It follows the course slides topic by topic, using lessons, step puzzles, simulations, real-world missions, boss battles and spaced-repetition flashcards. Tap the course name on the home screen to switch subjects, or share a direct link: `…/ode-quest/?course=coe253`.

| Course | Worlds (learning order) |
|---|---|
| **MATH 251** Differential Equations (Dr F. A. Wireko) | 11 worlds, one per lecture |
| **COE 253** Discrete Structures (Dr P. A. Kwabi) | 1 Logic · 2 Equivalence & arguments · 3 Quantifiers · 4 Proof methods · 5 Sets · 6 Relations · 7 Functions · 8 Sequences, sums & induction · 9 Big-O (bonus) |
| **COE 281** C Programming (Dr (Mrs) T-S.M.A. Adjaidoo) | 1 Intro to programming · 2 C basics · 3 Variables & types · 4 Operators · 5 Input/output · 6 Decisions · 7 Loops · 8 Functions (Lab 6 ATM) · 9 Arrays · 10 Pointers · 11 Strings |
| **EE 271** Semiconductor Devices (Prof. B. Kommey) | 1 Intro to semiconductors · 2 Physics (drift, diffusion, PN junction) · 3 Diode circuits (+ LED breadboard lab) · 4 BJTs (+ transistor-switch lab) · 5 BJT amplifiers · 6 JFET · 7 MOSFET · 8 Op-amps · 9 Two-terminal devices · 10 PNPN devices |

**Write real C in the browser.** COE 281 has a built-in C runner (`js/engine/c.js`, checked against gcc in the tests): every lesson example has ▶ Try it, programs pause for `scanf` input, 👣 Step through explains each line and shows the variables, and beginner mistakes get plain-English errors (missing `;`, `&` in scanf, out-of-bounds, NULL…). Each lecture ends with a 🛠️ project the student writes and runs; it is checked against fixed and random hidden tests. A free 🧪 C Lab is on the course home.

**Learn the method, not the answer.** COE 253 worlds have a 🎲 *Practice drill*: every question is generated fresh (random truth tables, sets, relations, functions, sequences…), and the answers are computed by `js/engine/discrete.js`, never typed in. Every past-paper question (mid-sem 2024/25) has a step-by-step level, each topic has a “how to attack any question like this” recipe and memory hooks, and slide slips are pointed out gently where they would mislead.

**Build real circuits.** The 🔌 Electronics Lab (`#/elab`) is a breadboard simulator: tap holes to place wires, resistors, LEDs, diodes, switches, a potentiometer, an NPN transistor and a voltmeter. Every change is solved by `js/engine/circuit.js` (modified nodal analysis with Newton–Raphson; tested against hand calculations), so LEDs glow with their real current, the probe reads node voltages, problems (shorts, burnt LEDs, reversed parts) are explained, and a schematic is drawn from the board. EE 271 lessons use the same board for graded lab steps; drills use `js/engine/semi.js` for fresh numbers every time.

**Around the game:** a dashboard with real study activity, missions, reminders and achievements; a real-time 3D adventure map (Three.js, vendored, loaded only on the map, with a 2D fallback and a *Lite map* setting); world screens as quest paths with guide characters whose dialogue comes from the lessons; a three-column lesson workspace with an offline study helper (hints, formulas, tips: not AI); RPG boss battles (Knight, Mage or Archer; 50/50, +15 s and hint lifelines); a results screen with new achievements and unlocks; a 🔬 Simulation Lab (`#/simlab`) with every model from the courses; and the 🧪 C Lab as a small IDE (editor, console, debugger, problems).

**No empty screens.** New students get a one-time welcome, a short skippable guide (choose a course → the map → the first destination → its panel → the first lesson → a celebration with the real XP), and friendly first-time messages instead of rows of zeros; each one is replaced by real numbers as soon as there is data. Returning students get a *Continue learning* card that shows the lesson, how far into it they got and when, and a Resume button that reopens it at the step where they stopped. The leaderboard has four states: loading (with a time limit), live rankings, a preview with clearly labelled **AI study buddies** when nobody else is on the board yet (simulated, never shown as real students), and *taking a short break* with a Retry button when the server can't be reached. Code: `js/ui/firstrun.js`, `js/ui/leader.js`, `js/ui/thumbs.js`.

**A dashboard that shows the journey.** Study activity is a line chart of real XP per day (hover a day for its date, XP, minutes and activities), the Exam radar is a ring per world (levels completed, first-try accuracy, and what unlocks a locked world), the badge collection shows every achievement with its requirement and the date it was earned, plus the closest one to unlock next, and a light SVG mini-map of the course archipelago marks completed, open, locked, new and recommended worlds (the full 3D map only loads on the map screen). Code: `js/ui/dashviz.js`. The **daily goal** is a ring filled by the XP earned today (it rolls up from what you last saw, celebrates once when the goal is reached and shows extra XP beyond it; it resets at local midnight, the same day boundary as the streak). The **flashcard mission** follows real card records: cards never studied are not called "due", so a new student is invited to study their first cards, a student with reviews due sees the real count, and one who is caught up sees when the next review is. The dashboard refreshes itself when progress is saved in another tab, when you come back to the tab and at the daily reset.

**Small touches.** A time-aware greeting uses the name on your player card (or *Explorer*) and your device's clock, with a small scholar-wizard companion: coffee in the morning, a book in the afternoon, a lantern in the evening and a glowing scroll late at night (`js/ui/companion.js`). The **streak** counts learning days: a day on which you earned any XP (answers, levels, flashcard reviews, duels), on your device's calendar. It goes up at most once a day, ends after a whole missed day, and badges remember your best streak; the flame warms up as it grows, with small celebrations at 3, 7, 14 and 30 days. **Sound effects** are synthesized (no files): interface sounds (soft clicks, a whoosh when a destination opens) and achievement sounds (XP chime, lesson complete, unlock, badge, daily goal, played one after another, never on top of each other). Nothing plays until you tap something. The speaker button in the top bar opens the sound settings: on/off, volume, and the two kinds separately; saved on this device.

**World screens as a level path.** Each world shows its real levels (titles, order and prerequisites from the course data; any number of levels) as numbered nodes on a winding route, each with three stars underneath, plus a ring with levels completed, the world's star total and a legend of the states (recommended next, available, in progress, completed, locked: each with its own icon and words, not just a colour). Choosing a level opens its panel: description, what you'll learn (the lesson headings), its activities, stars earned, the XP on offer, how each star is earned and a Start / Continue / Replay button, or the unlock requirement for a locked level. Star rules are the ones the game already scores: lessons and puzzles give 3★ for no mistakes, 2★ for up to 2 and 1★ for finishing; a boss gives one star per heart left (up to 3). Stars are never taken away (replays keep the best). At the top, a **quest card** presents the recommended level (the first lecture for a new student, the next or in-progress level after that): lecture and level title, the level's own one-line hook, an estimated time (from its steps), its format icon (reading, challenge, simulation, coding, boss) and START QUEST / CONTINUE QUEST; a cleared world shows its real stars and what it unlocked. At the end of the path, the **world reward**: a treasure chest (locked until every level is done, then it opens), the **Explorer** badge from the achievement system (grey with progress until earned, then in colour with its date) and a faded preview of the **next world's** real island with its unlock rule. Selecting any of them explains it in the side panel. Code: `js/ui/levelpath.js`.

## Play
    ./play.sh          # starts a local server on port 8251 and opens the browser

No install and no dependencies: plain HTML/CSS/JS (ES modules). It works offline after the first visit (service worker).

- `?preview` in the URL unlocks every level (for lecturers and testing). Add `&step=N` to jump to a step.
- `?static` disables animations.

## Test
    npm test             # checks every answer, and that every stored solution satisfies its ODE and conditions
    tools/selftest.sh    # plays EVERY level, drill, flashcard and a full online duel (against tools/mocksupa.py) in headless Firefox
    ONLY=coe253 tools/selftest.sh   # just one course (or ONLY=d6 for one world, ONLY=duels)

Open `index.html?selftest` in a browser to watch the same playthrough (your saved progress is backed up and restored).

## Layout
- `js/content/index.js`: the list of courses. `js/content/worldN.js` (MATH 251) and `js/content/coe253/dN.js` (COE 253): all content as data. `coe253/gens.js`: question generators. A new course = a new folder + one entry in `index.js`.
- `js/engine/`: `discrete.js` (logic formulas, sets, relations, functions: random generation + exact checking), `expr.js` (answer checker), `tex.js` (math renderer), `plot.js` (graphs, slope fields), `store.js` (XP, streaks, SM-2 flashcards), `sfx.js`
- `js/modes/`: `runner.js` (lesson workspace, boss arena, results), `steps.js` (step types: learn, mcq, input, mn, sort, fit, sim, lab, order, tt (truth table), code, predict, circuit, gen (generated)), `flashcards.js`, `map.js` + `map3d.js` (adventure map), `breadboard.js`, `simlab.js`, `code.js` (C playground)
- `js/engine/circuit.js` (DC circuit solver), `semi.js` (semiconductor formulas), `c.js` (C interpreter)
- `js/content/maps.js`: map islands per course. `js/ui/`: `icons.js`, `art.js` (course landscapes), `characters.js` (guides)
- `js/vendor/three.module.min.js` (three.js r160, MIT) and `fonts/` (Inter, OFL)

## Roadmap
1. ✅ All 11 worlds (every lecture in sources/): basics, IVP/BVP, forms, substitutions, integrating factor/Bernoulli, exact, applications (RLC, cooling), 2nd-order homogeneous, undetermined coefficients / Wronskian / variation of parameters, systems & eigenvalues, non-homogeneous systems + a whole-course final boss
2. ✅ COE 253 Discrete Structures: all slides (logic, sets, relations, functions, sequences, induction, asymptotics) + the 2024/25 mid-sem paper
3. ✅ Online: Duel Arena (1v1 vs classmates, + offline Ghost practice) and class leaderboard on Supabase. Setup: see `supabase/README.md`
4. MATH 251 PASCO-style bosses (needs OCR of the scanned past questions: install tesseract when the connection allows)
5. ✅ EE 271 Semiconductor Devices from the 2026 slides + Electronics Lab; ODE Quest 2.0 redesign (3D map, workspace, boss arena)
6. AI tutor (stub in `js/net/tutor.js`, needs a server-side key)
7. Packaging: Electron (Linux AppImage, Windows .exe) + Capacitor (Android APK): needs a faster connection
