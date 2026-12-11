import { course, courses, setCourse, courseOfWorld, findLevel } from './content/index.js';
import { store, levelInfo, todayXP } from './engine/store.js';
import { rich } from './engine/tex.js';
import { runLevel } from './modes/runner.js';
import { runFlashcards } from './modes/flashcards.js';
import { isMuted, setMuted } from './engine/sfx.js';
import { runArena, runBoard } from './modes/duel.js';
import { playground } from './modes/code.js';
import { runMap } from './modes/map.js';
import { syncPlayer, isConfigured, getProfile, leaderboard } from './net/online.js';
import { badges, missions, DAILY_GOAL } from './engine/badges.js';
import { icon, installIcons } from './ui/icons.js';
import { landscape } from './ui/art.js';
import { createBoard } from './modes/breadboard.js';
import { runSimLab } from './modes/simlab.js';
import { portrait, dialogue, GUIDE_BY_COURSE, character } from './ui/characters.js';
import { resolveMap } from './content/maps.js';
installIcons();

const root = document.getElementById('app');
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const TYPE_ICON = { quest: '📖', puzzle: '🧩', sim: '🔬', mission: '🕵️', boss: '👹', project: '🛠️', lab: '🧪' };
const TYPE_IC = { quest: 'book', puzzle: 'layers', sim: 'flask', mission: 'compass', boss: 'swords', project: 'code', lab: 'chip' };
const TYPE_NAME = { quest: 'Lesson', puzzle: 'Step puzzle', sim: 'Simulation', mission: 'Real-world mission', boss: 'Boss battle', project: 'Project: build & run', lab: 'Coding lab' };

// ---- unlock rules ---- (?preview in the URL unlocks everything, for lecturers/testing)
const PREVIEW = new URLSearchParams(location.search).has('preview');
if (new URLSearchParams(location.search).has('static')) document.documentElement.classList.add('static');
const worldDone = (w) => !w.comingSoon && w.levels.length && !!store.level(w.levels[w.levels.length - 1].id)?.done;
const worldUnlocked = (w) => !w.comingSoon && (PREVIEW || w.num === 1 || worldDone(course.worlds[w.num - 2]));
const levelUnlocked = (w, i) => worldUnlocked(w) && (PREVIEW || i === 0 || !!store.level(w.levels[i - 1].id)?.done);
const worldStars = (w) => w.levels.reduce((s, l) => s + (store.level(l.id)?.stars || 0), 0);
const unlockedWorlds = () => course.worlds.filter(worldUnlocked);
function nextLevel() {
  for (const w of course.worlds) {
    if (!worldUnlocked(w)) continue;
    const l = w.levels.find((x, i) => levelUnlocked(w, i) && !store.level(x.id)?.done);
    if (l) return { w, l };
  }
  return null;
}
const dueCount = () => unlockedWorlds().flatMap((w) => w.flashcards).filter((c) => store.isDue(c.id)).length;

// ---- router ----
const levelOpts = () => ({ course, allWorlds: courses.flatMap((c) => c.worlds), unlockedIds: () => course.worlds.filter((w) => worldUnlocked(w)).map((w) => w.id), onLeave: syncPlayer });
function go(hash) { if (location.hash === hash) route(); else location.hash = hash; }
window.addEventListener('hashchange', route);

function route() {
  const [, page, arg] = location.hash.split('/');
  window.scrollTo(0, 0);
  if (page === 'w') { const c = courseOfWorld(arg); if (c && c !== course) setCourse(c.id); return worldScreen(course.worlds.find((w) => w.id === arg)); }
  if (page === 'courses') return chooser();
  if (page === 'course') { setCourse(arg); return go('#/'); }
  if (page === 'drill') {
    const c = courseOfWorld(arg); if (c && c !== course) setCourse(c.id);
    const w = course.worlds.find((x) => x.id === arg);
    if (!w || !w.drills?.length || !worldUnlocked(w)) return go('#/');
    const n = 10, steps = Array.from({ length: n }, (_, i) => w.drills[i % w.drills.length]).sort(() => Math.random() - 0.5);
    const level = { id: `${w.id}-drill`, type: 'quest', title: `Practice drill: ${w.name}`, steps };
    return runLevel(root, w, level, { onExit: () => go(`#/w/${w.id}`), onDone: () => { syncPlayer(); go(`#/w/${w.id}`); }, ...levelOpts() });
  }
  if (page === 'play') {
    const f = findLevel(arg);
    if (f && f.course !== course) setCourse(f.course.id);
    if (!f || !levelUnlocked(f.world, f.index)) return go('#/');
    return runLevel(root, f.world, f.level, { onExit: () => go(`#/w/${f.world.id}`), onDone: () => { syncPlayer(); go(`#/w/${f.world.id}`); }, ...levelOpts() });
  }
  const chrome = { header: (b) => topbar(b, location.hash.startsWith('#/board') ? 'Leaderboard' : 'Duel arena'), bindTop, go, worlds: unlockedWorlds() };
  if (page === 'arena') return runArena(root, chrome);
  if (page === 'board') return runBoard(root, chrome);
  if (page === 'lab') return labScreen();
  if (page === 'elab') return elabScreen();
  if (page === 'simlab') {
    const anyOpen = (w) => { const c = courses.find((x) => x.worlds.includes(w)); return !w.comingSoon && (PREVIEW || w.num === 1 || worldDone(c.worlds[w.num - 2])); };
    return runSimLab(root, { courses, header: () => topbar('#/', 'Simulation Lab'), bindTop, levelOpen: (w, l) => { const i = w.levels.indexOf(l); return anyOpen(w) && (PREVIEW || i === 0 || !!store.level(w.levels[i - 1].id)?.done); } });
  }
  if (page === 'map') { if (arg) setCourse(arg); return runMap(root, { course, allWorlds: courses.flatMap((c) => c.worlds), worldUnlocked, worldDone, worldStars, header: (b) => topbar(b, 'Adventure map'), bindTop, go }); }
  if (page === 'cards') { const one = arg && courses.flatMap((c) => c.worlds).find((w) => w.id === arg && worldUnlocked(w)); return runFlashcards(root, one ? [one] : unlockedWorlds(), { onExit: () => go(one ? `#/w/${one.id}` : '#/'), cram: !!one }); }
  home();
}

const LAB_EXAMPLES = {
  'Hello': '#include <stdio.h>\n\nint main() {\n    printf("Hello, KNUST!\\n");\n    return 0;\n}\n',
  'Input & output': '#include <stdio.h>\n\nint main() {\n    int age;\n    printf("How old are you? ");\n    scanf("%d", &age);\n    printf("In 5 years you will be %d\\n", age + 5);\n    return 0;\n}\n',
  'Loop': '#include <stdio.h>\n\nint main() {\n    for (int i = 1; i <= 5; i++) {\n        printf("%d x 3 = %d\\n", i, i * 3);\n    }\n    return 0;\n}\n',
  'Function': '#include <stdio.h>\n\nint square(int x) {\n    return x * x;\n}\n\nint main() {\n    printf("%d\\n", square(7));\n    return 0;\n}\n',
  'Array': '#include <stdio.h>\n\nint main() {\n    int a[5] = {4, 8, 15, 16, 23};\n    int sum = 0;\n    for (int i = 0; i < 5; i++) sum += a[i];\n    printf("Sum = %d\\n", sum);\n    return 0;\n}\n',
  'Pointer swap': '#include <stdio.h>\n\nvoid swap(int *a, int *b) {\n    int t = *a;\n    *a = *b;\n    *b = t;\n}\n\nint main() {\n    int x = 3, y = 8;\n    swap(&x, &y);\n    printf("x = %d, y = %d\\n", x, y);\n    return 0;\n}\n',
};
const ELAB_EXAMPLES = {
  'LED + resistor': [{ type: 'W', holes: ['T+3', 'a3'] }, { type: 'R', holes: ['b3', 'b8'], R: 330 }, { type: 'LED', holes: ['c8', 'c12'], color: 'red' }, { type: 'W', holes: ['d12', 'T-11'] }],
  'Voltage divider': [{ type: 'W', holes: ['T+2', 'a2'] }, { type: 'R', holes: ['b2', 'b7'], R: 1000 }, { type: 'R', holes: ['c7', 'c13'], R: 2200 }, { type: 'W', holes: ['d13', 'T-14'] }, { type: 'VM', holes: ['e7', 'e13'] }],
  'Diode forward drop': [{ type: 'W', holes: ['T+2', 'a2'] }, { type: 'R', holes: ['b2', 'b8'], R: 1000 }, { type: 'D', holes: ['c8', 'c12'] }, { type: 'W', holes: ['d12', 'T-11'] }, { type: 'VM', holes: ['e8', 'e12'] }],
  'Switched LED': [{ type: 'W', holes: ['T+2', 'a2'] }, { type: 'SW', holes: ['b2', 'b5'], closed: false }, { type: 'R', holes: ['c5', 'c10'], R: 330 }, { type: 'LED', holes: ['d10', 'd14'], color: 'green' }, { type: 'W', holes: ['e14', 'T-15'] }],
  'Transistor switch': [{ type: 'W', holes: ['T+2', 'a2'] }, { type: 'R', holes: ['b2', 'b9'], R: 330 }, { type: 'LED', holes: ['c9', 'c13'], color: 'blue' }, { type: 'NPN', holes: ['d13', 'f15', 'f17'], beta: 100 }, { type: 'W', holes: ['j17', 'T-17'] }, { type: 'POT', holes: ['T+20', 'g22', 'T-23'], R: 10000, pos: 0.7 }, { type: 'R', holes: ['h22', 'h15'], R: 10000 }],
};
function elabScreen() {
  root.innerHTML = `${topbar('#/', 'Electronics Lab')}<section class="elab">
    <div class="elhead"><div><h2>Electronics Lab</h2><p class="muted">Build circuits on a breadboard and see real voltages and currents. Each column's a–e holes are joined, as are f–j; the top − rail is ground and the supply drives the top + rail.</p></div>
    <div class="elex"><small>Examples</small>${Object.keys(ELAB_EXAMPLES).map((k) => `<button class="chip" data-ex="${esc(k)}">${esc(k)}</button>`).join('')}<button class="chip" data-ex="">Empty board</button></div></div>
    <div class="elboard"></div></section>`;
  bindTop();
  const board = createBoard({ supply: 5 });
  root.querySelector('.elboard').appendChild(board.el);
  board.load(ELAB_EXAMPLES['LED + resistor'], 5);
  root.querySelectorAll('[data-ex]').forEach((b) => { b.onclick = () => board.load(b.dataset.ex ? ELAB_EXAMPLES[b.dataset.ex] : [], board.supply); });
}

function labScreen() {
  root.innerHTML = `${topbar('#/', 'C Lab')}<section class="clab">
    <div class="clhead"><div><h2>C Lab</h2><p class="muted small">Your own C workspace. It runs offline and saves your code on this device. Run asks for input when your program uses scanf; Step through shows every line and variable.</p></div>
      <label class="clex">Examples <select><option value="">Choose an example…</option>${Object.keys(LAB_EXAMPLES).map((k) => `<option>${esc(k)}</option>`).join('')}</select></label></div>
    <div class="labpg"></div></section>`;
  bindTop();
  const pg = playground(LAB_EXAMPLES.Hello, { id: 'lab', title: 'main.c', ide: true });
  root.querySelector('.labpg').appendChild(pg.el);
  const sel = root.querySelector('.clex select');
  sel.onchange = () => { const k = sel.value; if (k && (pg.code.trim() === '' || confirm('Replace your code with this example?'))) pg.code = LAB_EXAMPLES[k]; sel.value = ''; };
}

// ---- shared shell: sidebar (bottom bar on phones) + top bar. Screens just put their content after it.
function sidebar() {
  const h = location.hash || '#/', name = getProfile().name || 'Player', L = levelInfo(store.get().xp);
  const NAV = [['#/', 'home', 'Dashboard'], ['#/map', 'map', 'Adventure map'], ['#/courses', 'globe', 'Courses'], ['#/cards', 'cards', 'Flashcards'], ['#/arena', 'swords', 'Duel arena'],
    ...(isConfigured() ? [['#/board', 'trophy', 'Leaderboard']] : []), ['#/lab', 'code', 'C Lab'], ['#/elab', 'chip', 'Electronics Lab'], ['#/simlab', 'flask', 'Simulation Lab']];
  const cur = NAV.filter(([href]) => href !== '#/' && h.startsWith(href)).map(([href]) => href)[0] || (h === '#/' || h === '' ? '#/' : null);
  return `<aside class="sside"><a class="sbrand" href="#/"><b>∂y</b><span>ODE Quest</span></a>
    <nav class="snav" aria-label="Main">${NAV.map(([href, ic, t]) => `<a href="${href}"${href === cur ? ' aria-current="page"' : ''}>${icon(ic)}<span>${t}</span></a>`).join('')}</nav>
    <a class="sme" href="#/arena"><span class="sav">${esc((name[0] || 'P').toUpperCase())}</span><span><b>${esc(name)}</b><small>Level ${L.level} · ${esc(course.code)}</small></span></a></aside>`;
}
function topbar(back, title = '') {
  const s = store.get();
  return `${sidebar()}<header class="stop">
    ${back ? `<a class="icon-btn" href="${back}" aria-label="Back">${icon('back')}</a>` : ''}<h1 class="stitle">${esc(title)}</h1>
    <span class="spill sxp" title="Experience points">${icon('bolt')}${s.xp.toLocaleString()} XP</span>
    <span class="spill sst" title="Daily streak">${icon('flame')}${s.streak.count}</span>
    <button class="icon-btn mute" aria-label="Sound on or off">${icon(isMuted() ? 'mute' : 'sound')}</button></header>`;
}
function bindTop() {
  const m = root.querySelector('.mute');
  if (m) m.onclick = () => { setMuted(!isMuted()); m.innerHTML = icon(isMuted() ? 'mute' : 'sound'); };
}

// ---- home / world map ----
const RAR = { Common: ['#eef2ff', '#3f51b5'], Rare: ['#ecfdf5', '#047857'], Epic: ['#f3efff', '#5b3fd6'], Legendary: ['#fdf6e3', '#8a5a00'] };
const bar = (f, c) => `<div class="dbar"><i style="width:${Math.max(0, Math.min(1, f)) * 100}%${c ? `;background:${c}` : ''}"></i></div>`;
const greet = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; };
const courseXP = (c) => c.worlds.flatMap((w) => w.levels).reduce((a, l) => { const r = store.level(l.id); return a + (r?.done ? 30 + r.stars * 10 : 0); }, 0);
const coursePct = (c) => { const ls = c.worlds.flatMap((w) => w.levels); return ls.length ? ls.filter((l) => store.level(l.id)?.done).length / ls.length : 0; };

function weekChart(days) {
  const max = Math.max(30, ...days.map((d) => d.xp)), W = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return `<div class="wk">${days.map((d, i) => { const dt = new Date(d.day + 'T12:00:00'); return `<div class="wkc${i === days.length - 1 ? ' today' : ''}" title="${d.xp} XP · ${d.levels} levels · ${Math.round(d.secs / 60)} min"><span class="wkv">${d.xp || ''}</span><div class="wkb"><i style="height:${(d.xp / max) * 100}%"></i></div><small>${W[dt.getDay()]}</small></div>`; }).join('')}</div>`;
}

function home() {
  const st = store.get(), nx = nextLevel(), due = dueCount(), L = levelInfo(st.xp), tx = todayXP(st);
  const name = getProfile().name || 'Explorer', open = unlockedWorlds();
  const lv = Object.values(st.levels), done = lv.filter((l) => l.done).length, perfect = lv.filter((l) => l.stars >= 3).length;
  const m = Object.values(st.mastery).reduce((a, x) => [a[0] + x.right, a[1] + x.total], [0, 0]);
  const weak = open.filter((w) => store.mastery(w.id) !== null).sort((x, y) => store.mastery(x.id) - store.mastery(y.id))[0];
  const ms = missions(st, { due, weakest: weak && store.mastery(weak.id) < 0.8 ? weak : null, lab: course.id === 'coe281', now: Date.now() });
  const allB = badges(st, courses.flatMap((c) => c.worlds)), got = allB.filter((b) => b.got), soon = allB.filter((b) => !b.got).sort((x, y) => y.have / y.need - x.have / x.need);
  const wk = store.week(7), wkXP = wk.reduce((a, d) => a + d.xp, 0), wkMin = Math.round(wk.reduce((a, d) => a + d.secs, 0) / 60), activeDays = wk.filter((d) => d.xp).length;
  const streakRisk = st.streak.count > 0 && st.streak.last !== new Date().toISOString().slice(0, 10);
  const reminders = [due ? `<a href="#/cards">${icon('cards')}<span><b>${due} flashcard${due > 1 ? 's' : ''} due</b> Review now so they stick.</span></a>` : '', streakRisk ? `<a href="${nx ? `#/play/${nx.l.id}` : '#/'}">${icon('flame')}<span><b>Keep your ${st.streak.count}-day streak</b> Earn some XP today.</span></a>` : ''].filter(Boolean).join('');
  root.innerHTML = `${topbar(null, 'Dashboard')}<div class="dash"><main class="dbody">
    <section class="dhero2">${landscape(course.id, 'dh-art')}
      <div class="dh-in">
        <div class="dh-left"><a class="dcourse" href="#/courses">${esc(course.code)} · ${esc(course.title)} ${icon('back', 'rot')}</a>
          <h2>${greet()}, ${esc(name)}.</h2><p>${esc(course.tagline)}</p>
          ${nx ? `<div class="dcont"><small>Continue learning</small><b>${esc(nx.l.title)}</b><span>World ${nx.w.num} · ${esc(nx.w.name)} · ${TYPE_NAME[nx.l.type]}</span>
            <div class="dbtns"><a class="btn primary" href="#/play/${nx.l.id}">${icon('play')} ${st.xp ? 'Continue' : 'Start'}</a><a class="btn glass" href="#/map">${icon('map')} Open map</a></div></div>` : `<div class="dcont"><b>Every available world is cleared.</b><div class="dbtns"><a class="btn glass" href="#/map">${icon('map')} Explore the map</a></div></div>`}</div>
        <div class="dh-right">
          <div class="dlvl"><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="34" class="rt"/><circle cx="40" cy="40" r="34" class="rf" style="stroke-dasharray:${(L.frac * 213.6).toFixed(1)} 213.6"/></svg><div><b>${L.level}</b><small>level</small></div></div>
          <div class="dmeters"><div><span>To level ${L.level + 1}</span>${bar(L.frac)}<small>${L.into} / ${L.need} XP</small></div>
          <div><span>Daily goal</span>${bar(tx / DAILY_GOAL, '#10b981')}<small>${Math.min(tx, DAILY_GOAL)} / ${DAILY_GOAL} XP today</small></div></div></div>
      </div></section>
    ${reminders ? `<section class="drem">${reminders}</section>` : ''}
    <section class="dstats">
      ${[['bolt', st.xp.toLocaleString(), 'Total XP'], ['flame', `${st.streak.count} day${st.streak.count === 1 ? '' : 's'}`, 'Current streak'], ['check', done, 'Levels completed'], ['target', m[1] ? Math.round((m[0] / m[1]) * 100) + '%' : '—', 'First-try accuracy']].map(([i, v, l]) => `<div class="dcard dstat"><div class="dic">${icon(i)}</div><div><b>${v}</b><span>${l}</span></div></div>`).join('')}
    </section>
    <div class="dgrid">
      <div class="dcol">
        <section class="dcard"><h3>Study activity <small>last 7 days · ${wkXP} XP · ${wkMin} min · ${activeDays}/7 active days</small></h3>${weekChart(wk)}</section>
        <section class="dcard"><h3>Today's missions</h3><div class="dms">${ms.map((x) => `<div class="dmission${x.done ? ' done' : ''}"><div class="dic">${icon(x.done ? 'check' : x.icon)}</div><div><b>${x.title}</b><p>${x.desc}</p>${bar(x.have / x.need, x.done ? '#10b981' : null)}<div class="dmeta"><span>${x.done ? 'Completed' : `${x.have} / ${x.need}`}</span><span class="dxpl">+${x.xp} XP</span></div></div>${x.done ? '<span class="dgo2 ok">Done</span>' : `<a class="dgo2" href="${x.href}">${x.act}</a>`}</div>`).join('')}</div></section>
        <section class="dcard"><h3>Exam radar <small>first-try accuracy per world</small></h3>
          <div class="rbars">${course.worlds.filter((w) => !w.comingSoon).map((w) => { const v = store.mastery(w.id); return `<div class="rb"><span>${w.icon}</span><div class="rtrack"><div style="width:${v === null ? 0 : v * 100}%;background:${v === null ? 'transparent' : v < 0.6 ? '#d64545' : v < 0.8 ? '#e9b949' : '#10b981'}"></div></div><small>${v === null ? '—' : Math.round(v * 100) + '%'}</small></div>`; }).join('')}</div>
          ${weak ? `<a class="dlink" href="${weak.drills?.length ? `#/drill/${weak.id}` : `#/w/${weak.id}`}">Recommended: practise ${esc(weak.name)} ${icon('play')}</a>` : ''}</section>
      </div>
      <div class="dcol">
        <section class="dcard"><h3>Your courses <a href="#/courses">All courses</a></h3><div class="dcourses">${courses.map((c) => { const p = coursePct(c); return `<a class="dcrs${c === course ? ' on' : ''}" href="#/course/${c.id}" style="--cc:${c.color}"><span class="dcode">${esc(c.code)}</span><span class="dct"><b>${esc(c.title)}</b>${bar(p, c.color)}<small>${Math.round(p * 100)}% · ${courseXP(c)} XP</small></span></a>`; }).join('')}</div></section>
        <section class="dcard"><h3>Top learners ${isConfigured() ? '<a href="#/board">Leaderboard</a>' : ''}</h3><div class="dlb">${isConfigured() ? '<p class="muted small">Loading…</p>' : `<p class="muted small">Duel classmates and climb the class leaderboard.</p><a class="btn" href="#/arena">${icon('user')} Set up your player card</a>`}</div></section>
        <section class="dcard"><h3>Achievements <small>${got.length} of ${allB.length}</small></h3><div class="dbadges">${[...got.slice(-2), ...soon].slice(0, 4).map((b) => { const [bg, c] = RAR[b.rarity]; return `<div class="dbadge${b.got ? '' : ' locked'}" title="${b.desc}"><div class="dic" style="background:${bg};color:${c}">${icon(b.icon)}</div><b>${b.title}</b><small>${b.got ? b.desc : `${b.have} / ${b.need}`}</small><span class="drar" style="background:${bg};color:${c}">${b.rarity}</span></div>`; }).join('')}</div></section>
      </div>
    </div>
    <section id="map"><h3 class="dsec">Worlds in ${esc(course.code)} <a href="#/map">Open adventure map</a></h3>
      <a class="dmapcta" href="#/map">${landscape(course.id, 'dm-art')}<div><b>Explore the ${esc(course.code)} archipelago</b><small>Every world as a place on the map, with your stars and what to do next.</small></div><em>${icon('map')} Open map</em></a>
      <details class="dlist"><summary>List view</summary><div class="map">${course.worlds.map((w) => {
        const op = worldUnlocked(w), max = w.levels.length * 3, sr = worldStars(w), dn = worldDone(w);
        return `<a class="world ${op ? '' : 'locked'} ${dn ? 'done' : ''}" ${op ? `href="#/w/${w.id}"` : ''} style="--wc:${w.color}">
          <div class="wicon">${op || dn ? w.icon : icon('lock')}</div>
          <div class="winfo"><div class="wnum">World ${w.num}${dn ? ' · cleared' : ''}</div><b>${w.name}</b><span>${w.blurb}</span>
          ${w.comingSoon ? '<em class="soon">Coming soon</em>' : `<div class="wprog"><div style="width:${max ? (sr / max) * 100 : 0}%"></div></div><small>★ ${sr}/${max}</small>`}</div></a>`;
      }).join('')}</div></details></section>
    <footer class="foot">Built for KNUST students · content follows the ${course.code} lecture slides (${course.lecturer}) · <button class="linkish reset">Reset progress</button></footer>
  </main></div>`;
  bindTop();
  root.querySelector('.reset').onclick = () => { if (confirm('Erase all progress, XP and flashcard history?')) { store.reset(); home(); } };
  if (isConfigured()) {
    const box = root.querySelector('.dlb');
    leaderboard(getProfile().cls, 50).then((rows) => {
      if (!box.isConnected) return;
      if (!rows.length) { box.innerHTML = '<p class="muted small">Nobody here yet. Save your player card in the Duel Arena.</p>'; return; }
      const ini = (n) => esc((n || '?').trim()[0]?.toUpperCase() || '?');
      const top = [rows[1], rows[0], rows[2]].map((r, i) => (r ? `<div><span class="sav">${ini(r.name)}</span><div class="dn">${esc(r.name)}</div><div class="ds">${r.xp} XP</div><div class="dstep" style="height:${[70, 100, 52][i]}px">${[2, 1, 3][i]}</div></div>` : '<div></div>')).join('');
      const k = rows.findIndex((r) => r.me);
      box.innerHTML = `<div class="dpod">${top}</div>${k >= 0 ? `<div class="drank"><b>#${k + 1}</b><div><strong>You</strong><div class="muted small">${rows[k].xp} XP${k ? ` · ${rows[k - 1].xp - rows[k].xp} behind #${k}` : ' · top of the class'}</div></div></div>` : ''}`;
    }).catch(() => { if (box.isConnected) box.innerHTML = '<p class="muted small">The leaderboard is offline right now.</p>'; });
  }
}

// ---- subject chooser ----
function chooser() {
  root.innerHTML = `${topbar('#/', 'Courses')}
    <section class="chead"><h2>Choose your destination</h2><p class="muted">Each course is its own archipelago. XP, streaks and duels are shared across all of them.</p></section>
    <section class="cgrid">${courses.map((c) => {
      const levels = c.worlds.flatMap((w) => w.levels), done = levels.filter((l) => store.level(l.id)?.done).length, p = levels.length ? done / levels.length : 0;
      return `<article class="ccard${c === course ? ' on' : ''}" style="--cc:${c.color}">${landscape(c.id, 'cc-art')}
        <div class="cc-body"><span class="dcode">${esc(c.code)}</span><h3>${esc(c.title)}</h3><p>${esc(c.tagline)}</p>
          <div class="cc-meta"><span>${icon('map')} ${c.worlds.length} worlds</span><span>${icon('check')} ${done}/${levels.length} levels</span><span>${icon('bolt')} ${courseXP(c)} XP</span></div>
          <div class="dbar"><i style="width:${p * 100}%;background:${c.color}"></i></div><small class="muted">${Math.round(p * 100)}% complete · ${esc(c.lecturer)}</small>
          <div class="cc-btns"><a class="btn primary" href="#/course/${c.id}">${icon('play')} ${done ? 'Continue' : 'Start'}</a><a class="btn ghost" href="#/map/${c.id}">${icon('map')} Map</a></div></div></article>`;
    }).join('')}</section>`;
  bindTop();
}

// ---- a world's level path ----
function worldScreen(w) {
  if (!w || !worldUnlocked(w)) return go('#/');
  const recs = w.levels.map((l) => store.level(l.id)), doneN = recs.filter((r) => r?.done).length, stars = worldStars(w), max = w.levels.length * 3;
  const cur = w.levels.findIndex((l, i) => levelUnlocked(w, i) && !store.level(l.id)?.done), next = cur >= 0 ? w.levels[cur] : null;
  const island = resolveMap(course).islands.find((s) => s.worlds.includes(w.id));
  const guide = character(island?.guide) ? island.guide : GUIDE_BY_COURSE[course.id] || 'Byte', g = character(guide);
  const lines = dialogue(w, next, doneN), nw = course.worlds[w.num];
  const X = [22, 50, 78, 50], ROW = 128, n = w.levels.length + 1, H = n * ROW;
  const pos = (i) => [X[i % 4], i * ROW + ROW / 2];
  const pathD = Array.from({ length: n }, (_, i) => pos(i)).map(([x, y], i, a) => (i ? `C${a[i - 1][0]} ${a[i - 1][1] + ROW / 2} ${x} ${y - ROW / 2} ${x} ${y}` : `M${x} ${y}`)).join('');
  const doneUpTo = Math.max(0, recs.reduce((k, r, i) => (r?.done ? i + 1 : k), 0));
  root.innerHTML = `
    ${topbar('#/map', `${course.code} · World ${w.num}`)}
    <section class="wban" style="--wc:${w.color}">${landscape(course.id, 'wb-art')}
      <div class="wb-in"><div class="wb-l"><span class="wb-tag">${island ? `${esc(island.name)} · ` : ''}World ${w.num}</span><h2>${w.icon} ${esc(w.name)}</h2><p>${rich(w.blurb)}</p>
        <div class="wb-stats"><span>${icon('check')} ${doneN}/${w.levels.length} levels</span><span>${icon('star')} ${stars}/${max} stars</span><span>${icon('book')} ${esc(w.source)}</span></div>
        <div class="dbar"><i style="width:${max ? (stars / max) * 100 : 0}%;background:var(--gold)"></i></div>
        <div class="dbtns">${next ? `<a class="btn primary" href="#/play/${next.id}">${icon('play')} ${doneN ? 'Continue' : 'Start'}: ${esc(next.title)}</a>` : ''}${w.drills?.length ? `<a class="btn glass" href="#/drill/${w.id}">${icon('target')} Practice drill</a>` : ''}<a class="btn glass" href="#/map">${icon('map')} Map</a></div></div>
      <aside class="guide" style="--cb:${g.color}">${portrait(guide)}<div><b>${guide}</b><small>${esc(g.role)}</small>${lines.map((t) => `<p>${esc(t)}</p>`).join('')}</div></aside></div>
    </section>
    <section class="qpath" style="--wc:${w.color};height:${H}px">
      <svg class="qline" viewBox="0 0 100 ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="${pathD}" class="qbase"/><path d="${pathD}" class="qdone" style="stroke-dasharray:${doneUpTo / (n - 1) * 100} 100" pathLength="100"/></svg>
      ${w.levels.map((l, i) => {
        const open = levelUnlocked(w, i), rec = recs[i], [x, y] = pos(i);
        const st = !open ? 'locked' : rec?.done ? (rec.stars >= 3 ? 'perfect done' : 'done') : i === cur ? 'current' : 'avail';
        return `<a class="node qn ${l.type} ${st} ${x > 60 ? 'lft' : 'rgt'}" style="left:${x}%;top:${y}px" ${open ? `href="#/play/${l.id}"` : ''} aria-label="${esc(l.title)}${open ? '' : ' (locked)'}">
          <span class="portal">${open ? icon(TYPE_IC[l.type] || 'play') : icon('lock')}</span>
          <span class="qcard"><small>${i + 1} · ${TYPE_NAME[l.type]}${i === cur ? ' · up next' : ''}</small><b>${esc(l.title)}</b>${open ? `<span>${l.desc || ''}</span>` : `<span class="qlock">Unlocks after “${esc(w.levels[i - 1].title)}”</span>`}
          ${rec?.done ? `<span class="stars sm">${[1, 2, 3].map((s) => `<span class="${s <= rec.stars ? 'on' : ''}">★</span>`).join('')}</span>` : ''}</span></a>`;
      }).join('')}
      ${(() => { const [x, y] = pos(w.levels.length), clear = doneN === w.levels.length; return `<div class="qn qgoal ${clear ? 'done' : ''} ${x > 60 ? 'lft' : 'rgt'}" style="left:${x}%;top:${y}px"><span class="portal">${icon('trophy')}</span><span class="qcard"><small>World reward</small><b>${clear ? 'World cleared' : 'Clear the world'}</b><span>${nw ? `${clear ? 'Unlocked' : 'Unlocks'} World ${nw.num}: ${esc(nw.name)}` : 'Completes the course map'} · counts toward the Explorer badge</span></span></div>`; })()}
    </section>`;
  bindTop();
}

if (new URLSearchParams(location.search).has('selftest')) import('./selftest.js').then((m) => m.selftest({ route }));
else route();
