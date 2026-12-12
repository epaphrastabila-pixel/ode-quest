import { course, courses, setCourse, courseOfWorld, findLevel } from './content/index.js';
import { store, levelInfo, todayXP, dayKey, msToMidnight } from './engine/store.js';
import { rich } from './engine/tex.js';
import { runLevel } from './modes/runner.js';
import { runFlashcards } from './modes/flashcards.js';
import { isMuted, getSound, setSound, sfx, installClickSounds, ambient, refreshAmbient } from './engine/sfx.js';
import { runArena, runBoard } from './modes/duel.js';
import { playground } from './modes/code.js';
import { runMap } from './modes/map.js';
import { syncPlayer, isConfigured, getProfile, leaderboard, accountsAvailable, isSignedIn, isGuest, account, startupAccount, cloudStatus, completeFromLink, authError, signOut as accountSignOut, updateAccount, setNewPassword } from './net/online.js';
import { runTitle, enter } from './modes/title.js';
import { avatar, avatarPicker } from './ui/avatars.js';
import { badges, missions, nextBadge, cardStatus, DAILY_GOAL } from './engine/badges.js';
import { icon, installIcons } from './ui/icons.js';
import { landscape } from './ui/art.js';
import { createBoard } from './modes/breadboard.js';
import { runSimLab } from './modes/simlab.js';
import { portrait, dialogue, GUIDE_BY_COURSE, character } from './ui/characters.js';
import { resolveMap } from './content/maps.js';
import { courseThumb, slopeField } from './ui/thumbs.js';
import { sceneFor, buildingArt } from './ui/village.js';
import { STORIES } from './content/stories.js';
import { mountBoard } from './ui/leader.js';
import { studyChart, radar, badgeShelf, nextAchievement, miniMap, dailyGoal, streakCard, STREAK_MILESTONES, bindTips, countUp, safe, medal } from './ui/dashviz.js';
import { companion, greeting } from './ui/companion.js';
import { levelPath, levelPanel, levelRing, levelStates, questCard, rewardRow, rewardPanel } from './ui/levelpath.js';
import { maybeWelcome, tourStage, setTour, coach } from './ui/firstrun.js';
installIcons();
if (typeof document !== 'undefined') installClickSounds();

const root = document.getElementById('app');
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const TYPE_NAME = { quest: 'Lesson', puzzle: 'Step puzzle', sim: 'Simulation', mission: 'Real-world mission', boss: 'Boss battle', project: 'Project: build & run', lab: 'Coding lab' };

// ---- unlock rules ---- (?preview in the URL unlocks everything, for lecturers/testing)
const PREVIEW = new URLSearchParams(location.search).has('preview');
if (new URLSearchParams(location.search).has('static')) document.documentElement.classList.add('static');
const worldDone = (w) => !w.comingSoon && w.levels.length && !!store.level(w.levels[w.levels.length - 1].id)?.done;
const worldsOf = (w) => courseOfWorld(w.id)?.worlds || course.worlds;
const worldUnlocked = (w) => !w.comingSoon && (PREVIEW || w.num === 1 || worldDone(worldsOf(w)[w.num - 2]));
const levelUnlocked = (w, i) => worldUnlocked(w) && (PREVIEW || i === 0 || !!store.level(w.levels[i - 1].id)?.done);
const worldStars = (w) => w.levels.reduce((s, l) => s + (store.level(l.id)?.stars || 0), 0);
const unlockedWorlds = () => course.worlds.filter(worldUnlocked);
function nextLevel(c = course) {
  for (const w of c.worlds) {
    if (!worldUnlocked(w)) continue;
    const l = w.levels.find((x, i) => levelUnlocked(w, i) && !store.level(x.id)?.done);
    if (l) return { w, l };
  }
  return null;
}
// real flashcard state of the student's open worlds (unseen cards are not "due")
const cardsNow = () => cardStatus(unlockedWorlds().flatMap((w) => w.flashcards || []), store.get());

// ---- router ----
const levelOpts = () => ({ course, allWorlds: courses.flatMap((c) => c.worlds), unlockedIds: () => course.worlds.filter((w) => worldUnlocked(w)).map((w) => w.id), onLeave: syncPlayer });
function go(hash) { if (location.hash === hash) route(); else location.hash = hash; }
window.addEventListener('hashchange', route);

function route() {
  const [, page, arg, extra] = location.hash.split('/');
  if (page !== 'w') ambient(null); // a place's soundscape fades out as soon as you leave it (lessons stay quiet)
  window.scrollTo(0, 0);
  if (page === 'w') { const c = courseOfWorld(arg); if (c && c !== course) setCourse(c.id); return worldScreen(course.worlds.find((w) => w.id === arg)); }
  if (page === 'courses') return chooser();
  if (page === 'welcome') { const n = titleNotice; titleNotice = ''; return runTitle(root, { view: arg || 'signin', go, notice: n, course }); }
  if (page === 'account') return accountScreen();
  if (page === 'course') { setCourse(arg); return go('#/'); }
  if (page === 'drill') {
    const c = courseOfWorld(arg); if (c && c !== course) setCourse(c.id);
    const w = course.worlds.find((x) => x.id === arg);
    if (!w || !w.drills?.length || !worldUnlocked(w)) return go('#/');
    const n = 10, steps = Array.from({ length: n }, (_, i) => w.drills[i % w.drills.length]).sort(() => Math.random() - 0.5);
    const level = { id: `${w.id}-drill`, type: 'quest', title: `Practice drill: ${w.name}`, steps };
    return runLevel(root, w, level, { onExit: () => go(`#/w/${w.id}`), onDone: () => { syncPlayer(); go(`#/w/${w.id}`); }, noTrack: true, ...levelOpts() });
  }
  if (page === 'play') {
    const f = findLevel(arg);
    if (f && f.course !== course) setCourse(f.course.id);
    if (!f || !levelUnlocked(f.world, f.index)) return go('#/');
    const last = store.get().last, startAt = extra === 'resume' && last?.id === f.level.id && !store.level(f.level.id)?.done ? last.step : 0;
    return runLevel(root, f.world, f.level, { onExit: () => go(`#/w/${f.world.id}`), onDone: () => { syncPlayer(); go(`#/w/${f.world.id}`); }, startAt, afterResult: celebrateFirstQuest, ...levelOpts() });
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
  if (page === 'map') { if (arg) setCourse(arg); return runMap(root, { course, allWorlds: courses.flatMap((c) => c.worlds), worldUnlocked, worldDone, worldStars, header: (b) => topbar(b, 'Adventure map'), bindTop, go, focusWorld: (() => { try { return sessionStorage.getItem('odequest.mapfocus'); } catch { return null; } })(), on3d: (ready) => { if (tourStage() === 'map') ready.then(() => setTimeout(mapTour, 400)); } }); }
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
    ${(() => { const a = account(), p = getProfile(); return `<a class="sme" href="#/account" aria-label="Your Explorer: ${esc(a?.name || p.name || 'Guest Explorer')}">${avatar(a?.avatar || p.avatar || 'explorer', 'sav2')}<span><b>${esc(a?.name || p.name || 'Guest Explorer')}</b><small>${a ? `Level ${L.level} · ${esc(course.code)}` : `Guest · Level ${L.level}`}</small></span></a>`; })()}</aside>`;
}
/** crumbs: [[href, label], …, [null, current]]: real links for every step except the current page */
function topbar(back, title = '', crumbs = null) {
  const s = store.get();
  const head = crumbs ? `<nav class="crumbs" aria-label="Breadcrumb"><ol>${crumbs.map(([href, t], i) => `<li>${href ? `<a href="${href}">${esc(t)}</a>` : `<span aria-current="page">${esc(t)}</span>`}${i < crumbs.length - 1 ? '<i aria-hidden="true">›</i>' : ''}</li>`).join('')}</ol></nav>` : `<h1 class="stitle">${esc(title)}</h1>`;
  return `${sidebar()}<header class="stop">
    ${back ? (() => { const to = { '#/': 'Dashboard', '#/arena': 'Duel arena' }[back] || (back.startsWith('#/map') ? 'Map' : back.startsWith('#/w/') ? 'World' : 'previous page'); return `<a class="sback" href="${back}" aria-label="Back to ${to}">${icon('back')}<span><span class="sbk">Back to </span>${to}</span></a>`; })() : ''}${head}
    ${xpMeter(s.xp)}
    ${(() => { const sn = store.streakNow(); return `<span class="spill sst${sn.count ? '' : ' off'}" title="Learning streak: ${sn.count} day${sn.count === 1 ? '' : 's'}${sn.today ? ' (today counted)' : ''}" aria-label="Learning streak: ${sn.count} days">${icon('flame')}${sn.count}</span>`; })()}
    <button class="icon-btn mute" aria-label="Sound settings" aria-haspopup="dialog" aria-expanded="false">${icon(isMuted() ? 'mute' : 'sound')}</button></header>`;
}
// the top-bar XP meter: real level thresholds (levelInfo); fills from what it showed last time, celebrates a level-up
function xpMeter(xp) {
  const L = levelInfo(xp); let prev = null;
  try { prev = JSON.parse(sessionStorage.getItem('odequest.topxp') || 'null'); sessionStorage.setItem('odequest.topxp', JSON.stringify({ xp })); } catch { /* fine */ }
  const up = prev && prev.xp < xp, levelUp = up && levelInfo(prev.xp).level < L.level;
  const f0 = up && !levelUp ? levelInfo(prev.xp).frac : levelUp ? 0 : L.frac;
  return `<a class="sxp2${xp ? '' : ' zero'}${up ? ' grew' : ''}${levelUp ? ' levelup' : ''}" href="#/" title="Level ${L.level} — ${levelName(L.level)}: ${L.into} of ${L.need} XP to level ${L.level + 1} (${L.need - L.into} to go). Total ${xp.toLocaleString()} XP." aria-label="Level ${L.level}, ${levelName(L.level)}. ${L.into} of ${L.need} XP to the next level.">
    <span class="sx-top"><b>${levelUp ? 'LEVEL UP! ' : ''}LVL ${L.level}</b><span class="sx-name"> — ${levelName(L.level).toUpperCase()}</span></span>
    <span class="sx-n">${icon('bolt')}${L.into.toLocaleString()} / ${L.need.toLocaleString()} XP</span>
    <span class="sx-bar"><i style="--f:${(L.frac * 100).toFixed(1)}%;--f0:${(f0 * 100).toFixed(1)}%"></i></span></a>`;
}
function bindTop() {
  const m = root.querySelector('.mute');
  if (m) m.onclick = () => soundPanel(m);
}
// sound settings: on/off, volume, and interface vs achievement sounds (saved on this device)
function soundPanel(btn) {
  const old = document.querySelector('.sndpop'); if (old) { old.remove(); btn.setAttribute('aria-expanded', 'false'); return; }
  const s = getSound(), pop = document.createElement('div');
  pop.className = 'sndpop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Sound settings');
  pop.innerHTML = `<b>Sound settings</b>
    <label class="sw"><input type="checkbox" data-k="on" ${s.on ? 'checked' : ''}><span>Sound effects</span></label>
    <label class="sv"><span>Volume <output>${Math.round(s.vol * 100)}%</output></span><input type="range" min="0" max="100" step="5" value="${Math.round(s.vol * 100)}" data-k="vol" aria-label="Sound volume"></label>
    <label class="sw sm"><input type="checkbox" data-k="ui" ${s.ui ? 'checked' : ''}><span>Interface sounds <small>clicks, map transitions</small></span></label>
    <label class="sw sm"><input type="checkbox" data-k="reward" ${s.reward ? 'checked' : ''}><span>Achievement sounds <small>XP, lessons, unlocks, badges, daily goal</small></span></label>
    <button class="btn ghost sndtest">${icon('sound')} Play a sample</button>
    <hr><b>Ambient sound</b>
    <label class="sw sm ambsw"><input type="checkbox" data-k="amb" ${s.amb ? 'checked' : ''}><span>Places <small>waves and gulls on Foundation Shores; never during lessons</small></span></label>
    <label class="sv amb"><span>Ambient volume <output>${Math.round(s.ambVol * 100)}%</output></span><input type="range" min="0" max="100" step="5" value="${Math.round(s.ambVol * 100)}" data-k="ambVol" aria-label="Ambient volume"></label>`;
  document.body.appendChild(pop); btn.setAttribute('aria-expanded', 'true');
  const r = btn.getBoundingClientRect(); pop.style.top = `${r.bottom + 8}px`; pop.style.right = `${Math.max(8, innerWidth - r.right)}px`;
  const sync = () => { const v = getSound(); pop.classList.toggle('off', !v.on); pop.classList.toggle('ambOff', !v.amb); btn.innerHTML = icon(v.on || v.amb ? 'sound' : 'mute'); };
  pop.querySelectorAll('[data-k]').forEach((el) => { el.oninput = () => { const k = el.dataset.k, num = k === 'vol' || k === 'ambVol'; setSound({ [k]: num ? el.value / 100 : el.checked }); if (num) el.closest('label').querySelector('output').textContent = `${el.value}%`; if (k === 'amb' || k === 'ambVol') refreshAmbient(); sync(); }; });
  pop.querySelector('.sndtest').onclick = () => sfx(getSound().reward ? 'right' : 'whoosh');
  sync(); pop.querySelector('input').focus();
  const close = (e) => { if (e.type === 'keydown' ? e.key === 'Escape' : !pop.contains(e.target) && !btn.contains(e.target)) { pop.remove(); btn.setAttribute('aria-expanded', 'false'); document.removeEventListener('pointerdown', close, true); document.removeEventListener('keydown', close, true); } };
  document.addEventListener('pointerdown', close, true); document.addEventListener('keydown', close, true);
  addEventListener('hashchange', () => pop.remove(), { once: true });
}

// ---- home / world map ----
const bar = (f, c) => `<div class="dbar"><i style="width:${Math.max(0, Math.min(1, f)) * 100}%${c ? `;background:${c}` : ''}"></i></div>`;
const courseXP = (c) => c.worlds.flatMap((w) => w.levels).reduce((a, l) => { const r = store.level(l.id); return a + (r?.done ? 30 + r.stars * 10 : 0); }, 0);
const coursePct = (c) => { const ls = c.worlds.flatMap((w) => w.levels); return ls.length ? ls.filter((l) => store.level(l.id)?.done).length / ls.length : 0; };

const LEVEL_NAMES = ['Explorer', 'Apprentice', 'Pathfinder', 'Scholar', 'Adept', 'Expert', 'Master', 'Sage', 'Legend'];
const levelName = (n) => LEVEL_NAMES[Math.min(n, LEVEL_NAMES.length) - 1];
const ago = (t) => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : m < 2880 ? 'yesterday' : `${Math.round(m / 1440)} days ago`; };
const fmtTime = (secs) => { const m = Math.round(secs / 60); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`; };

/** Where the student left off: the level they last opened, or (for older saves) their latest completed level. */
function resumeInfo() {
  const st = store.get();
  let last = st.last && findLevel(st.last.id), at = st.last?.at, step = st.last?.step || 0, total = st.last?.total || 0;
  if (!last) {
    const recent = Object.entries(st.levels).filter(([, r]) => r.at).sort((a, b) => b[1].at - a[1].at)[0];
    last = recent && findLevel(recent[0]); at = recent?.[1].at;
    if (!last) return null;
  }
  const rec = store.level(last.level.id);
  if (!rec?.done && last.level.type !== 'boss' && total > 1 && step > 0) {
    return { c: last.course, w: last.world, l: last.level, pct: step / total, href: `#/play/${last.level.id}/resume`, label: 'RESUME', where: `Stopped at step ${step + 1} of ${total}`, at, pctLabel: 'of this lesson' };
  }
  const nx = rec?.done ? nextLevel(last.course) : { w: last.world, l: last.level };
  if (!nx) return { c: last.course, w: last.world, l: last.level, cleared: true, at };
  const p = coursePct(last.course);
  return { c: last.course, w: nx.w, l: nx.l, pct: p, href: `#/play/${nx.l.id}`, label: rec?.done ? 'CONTINUE' : 'RESUME', where: rec?.done ? `Finished “${last.level.title}”${rec.stars ? ` with ${'★'.repeat(rec.stars)}` : ''}. Up next: ${nx.l.title}` : `Opened “${last.level.title}”`, at, pctLabel: 'of the course' };
}

function continueCard(isNew) {
  if (isNew) {
    const first = nextLevel();
    return `<div class="dcont2 first"><div class="dc-thumb">${slopeField({ w: 240, h: 160, y0: -2.2, f: (x, y) => Math.sin(x) - y / 2 })}</div>
      <div class="dc-body"><small>Your first quest</small><b class="dc-h">Your learning adventure starts here!</b>
      <span>Your first discovery is waiting. Choose a course, explore your world and begin your journey.</span>
      <div class="dbtns">${first ? `<a class="btn primary dc-go" href="#/play/${first.l.id}">START YOUR FIRST LESSON →</a>` : ''}<a class="btn glass" href="#/courses">${icon('globe')} Choose a course</a></div></div></div>`;
  }
  const r = resumeInfo();
  if (!r) { const nx = nextLevel(); return nx ? `<div class="dcont2"><div class="dc-thumb">${courseThumb(course.id)}<span class="dc-ic">${nx.w.icon}</span></div><div class="dc-body"><small>Up next · ${esc(course.code)}</small><b>${esc(nx.l.title)}</b><span>World ${nx.w.num} · ${esc(nx.w.name)} · ${TYPE_NAME[nx.l.type]}</span><div class="dbtns"><a class="btn primary dc-go" href="#/play/${nx.l.id}">${icon('play')} START</a><a class="btn glass" href="#/map">${icon('map')} Open map</a></div></div></div>` : ''; }
  if (r.cleared) return `<div class="dcont2"><div class="dc-thumb">${courseThumb(r.c.id)}<span class="dc-ic">${icon('trophy')}</span></div><div class="dc-body"><small>${esc(r.c.code)} · last activity ${ago(r.at)}</small><b>Every available world is cleared.</b><span>Replay for 3 stars, drill your weakest world, or start another course.</span><div class="dbtns"><a class="btn glass" href="#/map">${icon('map')} Explore the map</a><a class="btn glass" href="#/courses">${icon('globe')} Courses</a></div></div></div>`;
  return `<div class="dcont2"><div class="dc-thumb" style="--cc:${r.c.color}">${courseThumb(r.c.id)}<span class="dc-ic">${r.w.icon}</span></div>
    <div class="dc-body"><small>Continue learning · ${esc(r.c.code)} ${esc(r.c.title)}</small><b>${esc(r.l.title)}</b><span>World ${r.w.num} · ${esc(r.w.name)} · ${TYPE_NAME[r.l.type]}</span>
    <div class="dc-prog">${bar(r.pct, '#34d399')}<small>${Math.round(r.pct * 100)}% ${r.pctLabel}</small></div>
    <p class="dc-last">${icon('clock')} <span><b>Last activity ${ago(r.at)}:</b> ${esc(r.where)}</span></p>
    <div class="dbtns"><a class="btn primary dc-go" href="${r.href}">${icon('play')} ${r.label}</a><a class="btn glass" href="#/map">${icon('map')} Open map</a></div></div></div>`;
}

/** A stat tile: the real number once there is data, a friendly first-time message until then. */
const statTile = (ic, has, value, label, emptyTitle, emptyText, tip) => `<div class="dcard dstat${has ? '' : ' empty'}" title="${esc(tip)}"><div class="dic">${icon(ic)}</div><div>${has ? `<b>${value}</b><span>${label}</span>` : `<b class="dempty">${emptyTitle}</b><span>${emptyText}</span>`}</div></div>`;



/** Progress of one world for the radar and mini-map: real level records only. */
function worldInfo(w) {
  const recs = w.levels.map((l) => store.level(l.id)), done = recs.filter((r) => r?.done).length, stars = worldStars(w), max = w.levels.length * 3;
  const open = worldUnlocked(w), prev = worldsOf(w)[w.num - 2];
  const state = w.comingSoon ? 'soon' : !open ? 'locked' : worldDone(w) ? (stars === max ? 'perfect' : 'done') : recs.some(Boolean) ? 'progress' : 'avail';
  const need = w.comingSoon ? 'This world is not playable yet.' : prev ? `Finish World ${prev.num} (${prev.name}) to unlock: its last quest is “${prev.levels[prev.levels.length - 1]?.title || 'the boss'}”.` : '';
  return { state, done, total: w.levels.length, stars, max, acc: store.mastery(w.id), need };
}
// where each badge is earned, for the Next achievement "Go" button
const badgeHref = (b, nx) => ({ 'Math explorer': '#/course/math251', 'Code apprentice': '#/course/coe281', Builder: '#/course/coe281', 'Memory master': '#/cards', Explorer: '#/map', 'Boss slayer': '#/map' })[b.title] || (nx ? `#/play/${nx.l.id}` : '#/map');
// the daily goal and streak use the student's local calendar day (store.dayKey); both reset at local midnight
// keep the dashboard live without a manual refresh: progress saved in another tab, returning to this tab, and the daily reset
const onDash = () => ['', '#', '#/'].includes(location.hash) && !!root.querySelector('.dash');
let dayTimer = null;
function armDayReset() { clearTimeout(dayTimer); dayTimer = setTimeout(() => { if (onDash()) home(); armDayReset(); }, Math.min(msToMidnight() + 1000, 2 ** 31 - 1)); }
if (typeof window !== 'undefined' && !new URLSearchParams(location.search).has('selftest')) {
  addEventListener('storage', (e) => { if (e.key === 'odequest.v1') { store.reload(); if (onDash()) home(); } });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && onDash()) home(); });
  armDayReset();
}
const SEEN_KEY = 'odequest.dashseen';
const readSeen = () => { try { return JSON.parse(localStorage.getItem(SEEN_KEY) || 'null'); } catch { return null; } };
const writeSeen = (o) => { try { localStorage.setItem(SEEN_KEY, JSON.stringify(o)); } catch { /* fine */ } };

function home() {
  const st = store.get(), nx = nextLevel(), cs = cardsNow(), due = cs.due, L = levelInfo(st.xp), tx = todayXP(st);
  const name = getProfile().name || 'Explorer', open = unlockedWorlds(), isNew = store.isNew(), totalSecs = store.totalSecs();
  const sn = store.streakNow();
  const lv = Object.values(st.levels), done = lv.filter((l) => l.done).length, perfect = lv.filter((l) => l.stars >= 3).length;
  const m = Object.values(st.mastery).reduce((a, x) => [a[0] + x.right, a[1] + x.total], [0, 0]);
  const weak = open.filter((w) => store.mastery(w.id) !== null).sort((x, y) => store.mastery(x.id) - store.mastery(y.id))[0];
  const ms = missions(st, { cards: cs, weakest: weak && store.mastery(weak.id) < 0.8 ? weak : null, lab: course.id === 'coe281', now: Date.now() });
  const allB = badges(st, courses.flatMap((c) => c.worlds)), got = allB.filter((b) => b.got), nextB = nextBadge(allB);
  const seen = readSeen(), newlyGot = store.noteBadges(got.map((b) => b.title));
  const popped = seen ? got.filter((b) => (store.badgeAt(b.title) || 0) > seen.t).map((b) => b.title).concat(newlyGot) : [];
  const today = dayKey(), freshToday = !!(seen && seen.day === today && todayXP(st) > (seen.today || 0));
  const wk = store.week(7), wkXP = wk.reduce((a, d) => a + d.xp, 0), wkMin = Math.round(wk.reduce((a, d) => a + d.secs, 0) / 60), activeDays = wk.filter((d) => d.xp).length;
  const streakRisk = sn.count > 0 && !sn.today;
  const reminders = [due ? `<a href="#/cards">${icon('cards')}<span><b>${due} flashcard${due > 1 ? 's' : ''} due for review</b> Review now so they stick.</span></a>` : '', streakRisk ? `<a href="${nx ? `#/play/${nx.l.id}` : '#/'}">${icon('flame')}<span><b>Keep your ${sn.count}-day streak</b> Earn some XP today.</span></a>` : ''].filter(Boolean).join('');
  root.innerHTML = `${topbar(null, 'Dashboard')}<div class="dash"><main class="dbody">
    <section class="dhero2">${landscape(course.id, 'dh-art')}
      <div class="dh-in">
        <div class="dh-left"><a class="dcourse" href="#/courses">${esc(course.code)} · ${esc(course.title)} ${icon('back', 'rot')}</a>
          <div class="dgreet">${companion()}<div><h2>${esc(greeting(getProfile().name))}</h2><p>${esc(course.tagline)}</p></div></div>
          ${continueCard(isNew)}</div>
        <div class="dh-right">
          <div class="dlvl"><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="34" class="rt"/><circle cx="40" cy="40" r="34" class="rf"${L.frac ? '' : ' hidden'} style="stroke-dasharray:${(L.frac * 213.6).toFixed(1)} 213.6"/></svg><div><b>${L.level}</b><small>level</small></div></div>
          <div class="dmeters"><div class="dlname" title="Your level rises as you earn XP: 100 XP for level 2, then 200 more for level 3, and so on.">Level ${L.level} — ${levelName(L.level)}</div><div><span>To level ${L.level + 1} — ${levelName(L.level + 1)}</span>${bar(Math.max(L.frac, st.xp ? 0 : 0.02))}<small>${st.xp ? `${L.into} / ${L.need} XP` : `Earn ${L.need} XP to level up`}</small></div>
          </div>
          ${safe(() => dailyGoal(tx, DAILY_GOAL, { from: seen?.day === today ? Math.min(seen.today || 0, tx) : 0, resetIn: msToMidnight() }), 'Daily goal')}</div>
      </div></section>
    ${reminders ? `<section class="drem">${reminders}</section>` : ''}
    <section class="dstats">
      ${statTile('bolt', st.xp > 0, `<span data-count="${st.xp}" data-from="${Math.min(seen?.xp ?? st.xp, st.xp)}">${st.xp.toLocaleString()}</span>`, 'Total XP', 'Your journey begins here!', 'Complete your first lesson to earn XP.', 'Experience points: earned for every correct answer and every level you clear.')}
      ${statTile('check', done > 0, `<span data-count="${done}" data-from="${Math.min(seen?.done ?? done, done)}">${done}</span>`, `Quest${done === 1 ? '' : 's'} completed`, 'Your first quest awaits.', 'Completed quests will appear here.', 'Quests (lessons, puzzles, boss battles…) you have finished in any course.')}
      ${safe(() => { const ms0 = STREAK_MILESTONES.filter((k) => k <= sn.count && sn.today && (seen?.streak ?? sn.count) < k).pop() || 0; return streakCard(sn, wk, { ignite: sn.count === 1 && sn.today && (seen?.streak ?? 1) === 0, milestone: ms0, badge: ms0 ? allB.find((b) => b.unit === 'day streak' && b.need === ms0)?.title : '' }); }, 'Streak')}
      ${statTile('clock', totalSecs >= 60, fmtTime(totalSecs), 'Study time', 'Your learning hours will appear here.', 'Time spent in lessons is counted automatically.', 'Time spent finishing levels (up to 30 minutes counted per level).')}
    </section>
    <div class="dgrid">
      <div class="dcol">
        <section class="dcard"><h3>Study activity <small>last 7 days</small></h3>
          ${wkXP || wk.some((d) => d.secs) ? `<div class="scstats"><span title="XP earned in the last 7 days">${icon('bolt')}<b>${wkXP.toLocaleString()}</b> XP</span><span title="Time spent finishing levels">${icon('clock')}<b>${wkMin}</b> min</span><span title="Days with any XP this week">${icon('flame')}<b>${activeDays}</b>/7 active days</span></div>` : ''}
          ${safe(() => studyChart(wk, { fresh: freshToday, cta: nx ? `#/play/${nx.l.id}` : '#/map' }), 'Study activity')}</section>
        <section class="dcard"><h3>Today's missions</h3><div class="dms">${ms.map((x) => `<div class="dmission${x.done ? ' done' : ''}"><div class="dic">${icon(x.done ? 'check' : x.icon)}</div><div><b>${x.title}</b><p>${x.desc}</p>${bar(x.have / x.need, x.done ? '#10b981' : null)}<div class="dmeta"><span>${x.meta || (x.done ? 'Completed' : `${x.have} / ${x.need}`)}</span><span class="dxpl">+${x.xp} XP</span></div></div>${x.done ? '<span class="dgo2 ok">Done</span>' : `<a class="dgo2" href="${x.href}">${x.act}</a>`}</div>`).join('')}</div></section>
        <section class="dcard"><h3>Exam radar <small>readiness per world: quests completed and first-try accuracy</small></h3>
          ${(() => { const live = course.worlds.filter((w) => !w.comingSoon), cleared = live.filter(worldDone).length; return m[1] || cleared ? `<p class="dnote">${icon('target')} ${cleared} of ${live.length} worlds completed${m[1] ? ` · ${Math.round((m[0] / m[1]) * 100)}% of all questions right first try` : ''}.</p>` : `<p class="dnote">${icon('target')} Each ring fills as you clear a world's levels. Open worlds start at 0%; locked ones show what unlocks them.</p>`; })()}
          ${safe(() => radar(course.worlds.map((w) => ({ w, ...worldInfo(w) }))), 'Exam radar')}
          ${weak ? `<a class="dlink" href="${weak.drills?.length ? `#/drill/${weak.id}` : `#/w/${weak.id}`}">Recommended: practise ${esc(weak.name)} ${icon('play')}</a>` : ''}</section>
      </div>
      <div class="dcol">
        <section class="dcard"><h3>${isNew ? 'Choose your destination' : 'Your courses'} <a href="#/courses">All courses</a></h3>${courses.length ? `<div class="dcourses">${courses.map((c) => { const p = coursePct(c), started = c.worlds.some((w) => w.levels.some((l) => store.level(l.id))); return `<a class="dcrs${c === course ? ' on' : ''}" href="#/course/${c.id}" style="--cc:${c.color}"><span class="dcode">${esc(c.code)}</span><span class="dct"><b>${esc(c.title)}</b>${started ? `${bar(p, c.color)}<small>${Math.round(p * 100)}% · ${courseXP(c)} XP</small>` : `<small>${esc(c.tagline)}</small><small class="dstart">${c.worlds.length} worlds · Start exploring →</small>`}</span></a>`; }).join('')}</div>` : '<p class="muted small">Course information could not be loaded. Refresh the page; if it keeps happening, reinstall the app from the play link.</p>'}</section>
        <section class="dcard"><h3>Top learners ${isConfigured() ? '<a href="#/board">Leaderboard</a>' : ''}</h3><div class="dlb"></div></section>
        <section class="dcard"><h3>Achievements <small>${got.length} of ${allB.length} earned</small></h3>
          ${got.length ? '' : '<p class="dnote">Your first achievement is waiting. Hover or tap a badge to see how to earn it.</p>'}
          ${safe(() => badgeShelf(allB, { at: store.badgeAt, popped }) + nextAchievement(nextB, nextB && badgeHref(nextB, nx)), 'Achievements')}</section>
      </div>
    </div>
    <section id="map"><h3 class="dsec">Worlds in ${esc(course.code)} <a href="#/map">Open adventure map</a></h3>
      ${safe(() => { const mp = resolveMap(course), live = course.worlds.filter((w) => !w.comingSoon), cleared = live.filter(worldDone).length, starsGot = live.reduce((a, w) => a + worldStars(w), 0), starsMax = live.reduce((a, w) => a + w.levels.length * 3, 0);
        const lw = st.last && findLevel(st.last.id), lastIsland = lw && lw.course === course ? mp.islands.find((x) => x.worlds.includes(lw.world.id))?.id : null;
        const fresh = new Set(course.worlds.filter((w) => w.num > 1 && worldUnlocked(w) && !w.levels.some((l) => store.level(l.id))).map((w) => w.id));
        const summary = isNew ? `<b>${esc(course.code)} archipelago</b><span>${live.length} worlds to discover · World 1 is open</span>` : `<b>${esc(course.code)} archipelago</b><span>${cleared}/${live.length} worlds cleared · ★ ${starsGot}/${starsMax}${nx ? ` · next: World ${nx.w.num}` : ' · all open worlds cleared'}</span>`;
        return miniMap(mp, worldInfo, { next: nx?.w || null, lastIsland, fresh, isNew, summary }); }, 'The map preview')}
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
  const prof = getProfile();
  mountBoard(root.querySelector('.dlb'), { configured: isConfigured(), load: () => leaderboard(prof.cls, 50), myXP: st.xp, myName: prof.name || 'You', compact: true,
    cta: prof.name ? '' : `<a class="btn ghost" href="#/arena">${icon('user')} Set up your player card</a>` });
  bindTips(root); countUp(root);
  writeSeen({ t: Date.now(), xp: st.xp, done, day: today, today: todayXP(st), streak: sn.count });
  maybeWelcome(root, { isNew, go });
}

// ---- guided first quest ----
function mapTour() {
  if (tourStage() !== 'map' || !location.hash.startsWith('#/map')) return;
  const nx = nextLevel(), w = nx?.w || course.worlds[0], dest = () => document.querySelector(`.adest[data-w="${w.id}"]`);
  coach([
    { title: `Step 2: your ${esc(course.code)} world`, text: 'Each island is a region of the course and each glowing marker is a world, one per lecture. Worlds unlock in order as you clear them.' },
    { target: '.azoom', title: 'Moving around', text: 'Drag to move, scroll or pinch to zoom, and tap an island to fly to it. The compass button resets the view.' },
    { target: dest, title: 'Your first destination', text: `<b>World ${w.num}: ${esc(w.name)}</b> is open and waiting for you.`, next: 'Open it', onNext: () => dest()?.click(), delay: 450 },
    { target: '.apanel', title: 'The information panel', text: 'It shows the world’s quests, your stars and its activities: lessons, step puzzles, simulations, real-world missions and a boss battle at the end.', onNext: () => setTour('lesson') },
    { target: '.apanel .abtns .btn.primary', title: 'Step 3: your first quest', text: 'Tap <b>Start</b> to open your first lesson. Finish it to earn real XP, which appears on your dashboard and map.', next: 'Got it' },
  ]);
}
function celebrateFirstQuest(box, { won, xp }) {
  if (!won || tourStage() !== 'lesson' || !box) return;
  setTour('done');
  box.insertAdjacentHTML('afterbegin', `<div class="fr-cele"><b>🎉 First quest complete!</b><span>You earned <b>+${xp} XP</b>. Your dashboard, level and adventure map now show your progress.</span><a class="btn ghost" href="#/">${icon('home')} See your dashboard</a></div>`);
}

// ---- subject chooser ----
function chooser() {
  const touring = tourStage() === 'pick';
  if (!courses.length) { root.innerHTML = `${topbar('#/', 'Courses')}<section class="chead"><h2>Courses are unavailable</h2><p class="muted">The course information could not be loaded. Refresh the page; if it keeps happening, reinstall the app from the play link.</p></section>`; bindTop(); return; }
  root.innerHTML = `${topbar('#/', 'Courses')}
    <section class="chead"><h2>Choose your destination</h2><p class="muted">Each course is its own archipelago. XP, streaks and duels are shared across all of them.</p></section>
    <section class="cgrid">${courses.map((c) => {
      const levels = c.worlds.flatMap((w) => w.levels), done = levels.filter((l) => store.level(l.id)?.done).length, p = levels.length ? done / levels.length : 0;
      return `<article class="ccard${c === course ? ' on' : ''}" style="--cc:${c.color}">${landscape(c.id, 'cc-art')}
        <div class="cc-body"><span class="dcode">${esc(c.code)}</span><h3>${esc(c.title)}</h3><p>${esc(c.tagline)}</p>
          ${done ? `<div class="cc-meta"><span>${icon('map')} ${c.worlds.length} worlds</span><span>${icon('check')} ${done} of ${levels.length} quests</span><span>${icon('bolt')} ${courseXP(c)} XP</span></div>
          <div class="dbar"><i style="width:${p * 100}%;background:${c.color}"></i></div><small class="muted">${Math.round(p * 100)}% complete · ${esc(c.lecturer)}</small>`
          : `<div class="cc-meta"><span>${icon('map')} ${c.worlds.length} worlds to explore</span><span>${icon('layers')} ${levels.length} quests</span></div><small class="muted">Follows the lecture slides · ${esc(c.lecturer)}</small>`}
          <div class="cc-btns"><a class="btn primary cc-go" href="${touring ? `#/map/${c.id}` : `#/course/${c.id}`}">${icon('play')} ${done ? 'Continue' : 'Start exploring'}</a><a class="btn ghost" href="#/map/${c.id}">${icon('map')} Map</a></div></div></article>`;
    }).join('')}</section>`;
  bindTop();
  if (touring) {
    root.querySelectorAll('.cc-go').forEach((a) => a.addEventListener('click', () => setTour('map')));
    coach([{ target: '.ccard', title: 'Step 1: choose your course', text: 'Each course is its own world of islands. Tap <b>Start exploring</b> on the one you want to begin with. You can switch any time.', next: false }]);
  }
}

// ---- a world's level path ----
const WSEEN = 'odequest.worldseen';
const readW = () => { try { return JSON.parse(localStorage.getItem(WSEEN) || '{}'); } catch { return {}; } };
function worldScreen(w) {
  if (!w || !worldUnlocked(w)) return go('#/');
  sfx('whoosh'); // only audible after a tap: never on a direct page load
  try { sessionStorage.setItem('odequest.mapfocus', w.id); } catch { /* fine */ }
  const st0 = store.get(), recs = w.levels.map((l) => store.level(l.id)), doneN = recs.filter((r) => r?.done).length, stars = worldStars(w), max = w.levels.length * 3;
  const states = levelStates(w.levels, recs, (i) => levelUnlocked(w, i), st0.last);
  const next = w.levels.find((_, i) => states[i] === 'progress' || states[i] === 'next') || null;
  const island = resolveMap(course).islands.find((s) => s.worlds.includes(w.id));
  const guide = character(island?.guide) ? island.guide : GUIDE_BY_COURSE[course.id] || 'Byte', g = character(guide);
  const lines = dialogue(w, next, doneN), nw = course.worlds[w.num];
  // what this screen showed last time: newly earned stars animate in, the ring fills from there, a first full clear celebrates
  const all = readW(), seen = all[w.id];
  const fresh = new Set(seen ? w.levels.filter((l) => (store.level(l.id)?.at || 0) > seen.t).map((l) => l.id) : []);
  const celebrate = doneN === w.levels.length && (seen?.done ?? 0) < w.levels.length && !!seen;
  try { all[w.id] = { t: Date.now(), done: doneN, stars }; localStorage.setItem(WSEEN, JSON.stringify(all)); } catch { /* fine */ }
  const pick = Math.max(0, states.findIndex((x) => x === 'progress') >= 0 ? states.indexOf('progress') : states.indexOf('next') >= 0 ? states.indexOf('next') : 0);
  const hrefFor = (i) => (states[i] === 'locked' ? null : `#/play/${w.levels[i].id}${states[i] === 'progress' ? '/resume' : ''}`);
  const scene = sceneFor(w.id); // an illustrated village where one exists (World 1: Basics Village); other worlds keep the plain path
  const panel = (i) => levelPanel(w, w.levels[i], i, states[i], recs[i], { href: hrefFor(i), prev: w.levels[i - 1], last: st0.last, place: scene?.places[i] });
  if (island?.id === 'shores') ambient('shores'); else ambient(null); // optional coastal ambience (own switch in sound settings)
  // the world reward, from the same progress data: next world (unlock rule), the Explorer badge (achievement system)
  const mp = resolveMap(course), nwIsland = nw && mp.islands.find((x) => x.worlds.includes(nw.id)), nwOpen = !!nw && worldUnlocked(nw);
  const allB = badges(st0, courses.flatMap((c) => c.worlds)); store.noteBadges(allB.filter((b) => b.got).map((b) => b.title));
  const explorer = allB.find((b) => b.title === 'Explorer'), exAt = store.badgeAt('Explorer');
  const rw = { doneN, total: w.levels.length, remaining: w.levels.filter((l) => !store.level(l.id)?.done), explorer, at: exAt, nw, nwOpen, island: nwIsland, env: mp.env, stars, max };
  const qi = next ? w.levels.indexOf(next) : -1;
  root.innerHTML = `
    ${topbar('#/map', `${course.code} · World ${w.num}`, [['#/', 'Dashboard'], ['#/map', course.code], [null, `World ${w.num} — ${w.name}`]])}
    <section class="wban" style="--wc:${w.color}">${landscape(course.id, 'wb-art')}
      <div class="wb-in"><div class="wb-l"><span class="wb-tag">${island ? `${esc(island.name)} · ` : ''}World ${w.num}</span><h2>${w.icon} ${esc(w.name)}</h2>
        ${STORIES[w.id] ? `<p class="wstory">${rich(STORIES[w.id])}</p>` : ''}<p class="wacad"><b>What you'll learn:</b> ${rich(w.blurb)}</p>
        <div class="wb-stats"><span>${icon('book')} ${esc(w.source)}</span></div>
        <div class="dbtns">${w.drills?.length ? `<a class="btn glass" href="#/drill/${w.id}">${icon('target')} Practice drill</a>` : ''}</div></div>
      <aside class="guide" style="--cb:${g.color}">${portrait(guide)}<div><b>${guide}</b><small>${esc(g.role)}</small>${lines.map((t) => `<p>${esc(t)}</p>`).join('')}</div></aside></div>
    </section>
    ${safe(() => questCard(w, next, qi, qi >= 0 ? states[qi] : null, { art: scene && qi >= 0 ? buildingArt(scene.places[qi][0]) : courseThumb(course.id), place: scene && qi >= 0 ? scene.places[qi] : null, village: scene?.village, href: qi >= 0 ? hrefFor(qi) : '', last: st0.last, earned: { stars, max, unlocked: nwOpen ? nw : null } }), 'The quest card')}
    <section class="wsum" style="--wc:${w.color}">
      <div class="wpring">${levelRing(doneN, w.levels.length, { from: Math.min(seen?.done ?? doneN, doneN), celebrate })}</div>
      <div class="wpstars"><div class="wpsh">${icon('star')}<div><b><span data-count="${stars}" data-from="${Math.min(seen?.stars ?? stars, stars)}">${stars}</span>/${max}</b><small>Stars earned</small></div></div>
        <div class="dbar" role="progressbar" aria-label="Stars earned" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${stars}"><i style="width:${max ? (stars / max) * 100 : 0}%;background:var(--gold)"></i></div>
        <p class="muted small">${stars === max ? 'Every star in this world. Perfect!' : stars ? `${max - stars} more to collect: replay quests with fewer mistakes to raise their stars.` : 'Each level has 3 stars to earn. Fewer mistakes, more stars.'}</p></div>
      <ul class="wplegend" aria-label="Quest states">
        <li><span class="lg2 next">${icon('play')}</span>Recommended next</li><li><span class="lg2 avail">1</span>Available</li><li><span class="lg2 progress">${icon('clock')}</span>In progress</li>
        <li><span class="lg2 done">${icon('check')}</span>Completed</li><li><span class="lg2 locked">${icon('lock')}</span>Locked</li></ul>
    </section>
    <div class="wlay">
      <div class="wpathcol">${levelPath(w, w.levels, recs, states, { fresh, last: st0.last, scene })}
        ${safe(() => rewardRow(w, { ...rw, medalHTML: medal(explorer), opening: celebrate }), 'The world reward')}</div>
      <aside class="lpanel" aria-live="polite" aria-label="Quest details"><button class="icon-btn lpclose" aria-label="Close quest details">${icon('close')}</button><div class="lpbody">${panel(pick)}</div></aside>
    </div>`;
  bindTop(); countUp(root);
  const lp = root.querySelector('.lpanel'), body = lp.querySelector('.lpbody'), nodes = [...root.querySelectorAll('.lvn[data-i]')];
  const select = (i, openSheet) => {
    nodes.forEach((b) => b.classList.toggle('sel', +b.dataset.i === i)); root.querySelectorAll('[data-r]').forEach((x) => x.classList.remove('sel'));
    body.innerHTML = panel(i); body.classList.remove('swap'); void body.offsetWidth; body.classList.add('swap');
    if (openSheet) { lp.classList.add('open'); if (matchMedia('(max-width: 900px)').matches) lp.querySelector('.lpclose').focus(); }
  };
  select(pick, false);
  root.querySelectorAll('[data-r]').forEach((b) => {
    b.onclick = () => { sfx('click'); nodes.forEach((x) => x.classList.remove('sel')); root.querySelectorAll('[data-r]').forEach((x) => x.classList.toggle('sel', x === b)); body.innerHTML = rewardPanel(b.dataset.r, w, rw); lp.classList.add('open'); if (matchMedia('(max-width: 900px)').matches) lp.querySelector('.lpclose').focus(); };
  });
  if (celebrate) setTimeout(() => sfx('unlock'), 700); // the chest opens: only audible if the student has interacted
  nodes.forEach((b, k) => {
    b.onclick = () => { sfx('click'); select(+b.dataset.i, true); };
    b.onkeydown = (e) => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); nodes[Math.max(0, Math.min(nodes.length - 1, k + d))].focus(); } };
  });
  lp.querySelector('.lpclose').onclick = () => { lp.classList.remove('open'); nodes.find((b) => b.classList.contains('sel'))?.focus(); };
  lp.addEventListener('keydown', (e) => { if (e.key === 'Escape') lp.querySelector('.lpclose').click(); });
}

// ---- accounts: title screen, email links, sign-out ----
let titleNotice = '';
const QUIET_TITLE = PREVIEW || new URLSearchParams(location.search).has('selftest'); // lecturers' previews and the self-test skip the title screen
const needsTitle = () => !QUIET_TITLE && accountsAvailable() && !isSignedIn() && !isGuest();
addEventListener('odq:signedout', () => { titleNotice = 'Your sign-in has expired. Please sign in again.'; go('#/welcome'); });
async function boot() {
  const h = location.hash;
  // links in Supabase emails come back as #access_token=…&type=recovery|signup, or #error=…&error_description=…
  if (/access_token=|error_description=/.test(h)) {
    const p = Object.fromEntries(new URLSearchParams(h.replace(/^#\/?/, '')));
    history.replaceState(null, '', `${location.pathname}${location.search}#/welcome`);
    if (p.error_description) { titleNotice = authError({ message: p.error_description }); return route(); }
    try { return (await completeFromLink(p)) === 'recovery' ? go('#/welcome/reset') : enter(root, Promise.resolve(), { go, course }); }
    catch (e) { titleNotice = authError(e); return route(); }
  }
  startupAccount().then((changed) => { if (changed && onDash()) home(); }).catch(() => { /* offline: the device copy is used */ });
  if (needsTitle() && !location.hash.startsWith('#/welcome')) history.replaceState(null, '', `${location.pathname}${location.search}#/welcome`);
  route();
}

// ---- Your Explorer: avatar, name, passcode, sign out (or, for a guest, create an account / sign in) ----
function accountScreen() {
  const a = account(), p = getProfile(), cur = a?.avatar || p.avatar || 'explorer', name = a?.name || p.name || '';
  root.innerHTML = `${topbar('#/', 'Your Explorer')}<section class="acct">
    <div class="acct-card">${avatar(cur, 'big')}<div><small>${a ? 'Explorer account' : 'Guest Explorer'}</small><h2>${esc(name || 'Explorer')}</h2><p class="muted">${a ? esc(a.email) : 'Progress is saved on this device only.'}</p></div></div>
    <form class="acct-box acct-prof" novalidate><h3>Identity</h3>${avatarPicker('avatar', cur)}
      <label class="acct-f"><span>Explorer name</span><input name="name" maxlength="24" value="${esc(name)}" autocomplete="nickname"></label>
      <button class="btn primary" type="submit">Save</button> <span class="acct-msg" role="status"></span></form>
    ${a ? `<form class="acct-box acct-pass" novalidate><h3>Change passcode</h3>
        <label class="acct-f"><span>New passcode (at least 8 characters)</span><input name="pass" type="password" autocomplete="new-password" minlength="8"></label>
        <button class="btn ghost" type="submit">Update passcode</button> <span class="acct-msg" role="status"></span></form>
      <div class="acct-box"><h3>Cloud save</h3><p class="muted">Your XP, stars, streak, flashcards and achievements are backed up to your account and follow you to any device you sign in on.</p>${cloudStatus() ? `<p class="acct-warn">${icon('globe')} ${esc(cloudStatus())} Your progress is kept on this device meanwhile.</p>` : ''}
        <button class="btn ghost acct-out">${icon('back')} Sign out</button><p class="muted small">Signing out saves your progress and removes it from this device.</p></div>`
    : accountsAvailable() ? `<div class="acct-box"><h3>Keep your progress everywhere</h3><p class="muted">Create an Explorer account to back up your progress and continue on any device. Everything you've earned here comes with you.</p>
        <a class="btn primary" href="#/welcome/signup">Create your Explorer Account</a> <a class="btn ghost" href="#/welcome">Sign in</a></div>` : ''}
  </section>`;
  bindTop();
  const prof = root.querySelector('.acct-prof');
  prof.onsubmit = async (e) => {
    e.preventDefault(); const m = prof.querySelector('.acct-msg'), nm = prof.name.value.trim(), av = prof.querySelector('[name=avatar]:checked')?.value;
    if (!nm) { m.textContent = 'Please enter a name.'; return; }
    try { await updateAccount({ name: nm, avatar: av }); syncPlayer(); m.textContent = 'Saved.'; accountScreen(); } catch (err) { m.textContent = authError(err); }
  };
  const pass = root.querySelector('.acct-pass');
  if (pass) pass.onsubmit = async (e) => {
    e.preventDefault(); const m = pass.querySelector('.acct-msg'), v = pass.pass.value;
    if (v.length < 8) { m.textContent = 'Your passcode must be at least 8 characters long.'; return; }
    try { await setNewPassword(v); pass.reset(); m.textContent = 'Passcode updated.'; } catch (err) { m.textContent = authError(err); }
  };
  const out = root.querySelector('.acct-out');
  if (out) out.onclick = async () => { out.disabled = true; out.textContent = 'Saving and signing out…'; await accountSignOut(); titleNotice = 'You have signed out. See you soon, Explorer!'; go('#/welcome'); };
}

if (new URLSearchParams(location.search).has('selftest')) import('./selftest.js').then((m) => m.selftest({ route }));
else boot();
