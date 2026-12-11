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

const root = document.getElementById('app');
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const TYPE_ICON = { quest: '📖', puzzle: '🧩', sim: '🔬', mission: '🕵️', boss: '👹', project: '🛠️', lab: '🧪' };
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
    return runLevel(root, w, level, { onExit: () => go(`#/w/${w.id}`), onDone: () => { syncPlayer(); go(`#/w/${w.id}`); } });
  }
  if (page === 'play') {
    const f = findLevel(arg);
    if (f && f.course !== course) setCourse(f.course.id);
    if (!f || !levelUnlocked(f.world, f.index)) return go('#/');
    return runLevel(root, f.world, f.level, { onExit: () => go(`#/w/${f.world.id}`), onDone: () => { syncPlayer(); go(`#/w/${f.world.id}`); } });
  }
  const chrome = { header: topbar, bindTop, go, worlds: unlockedWorlds() };
  if (page === 'arena') return runArena(root, chrome);
  if (page === 'board') return runBoard(root, chrome);
  if (page === 'lab') return labScreen();
  if (page === 'map') { if (arg) setCourse(arg); return runMap(root, { course, allWorlds: courses.flatMap((c) => c.worlds), worldUnlocked, worldDone, worldStars, header: topbar, bindTop, go }); }
  if (page === 'cards') return runFlashcards(root, unlockedWorlds(), { onExit: () => go('#/') });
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
function labScreen() {
  root.innerHTML = `${topbar('#/')}<main class="wrap"><h2>🧪 C Lab</h2><p class="muted small">Your own C playground. It runs offline and saves your code on this device. ▶ Run asks for input when your program uses scanf; 👣 Step through explains every line.</p>
    <div class="labex">${Object.keys(LAB_EXAMPLES).map((k) => `<button type="button" class="btn ghost" data-k="${esc(k)}">${esc(k)}</button>`).join(' ')}</div><div class="labpg"></div></main>`;
  bindTop();
  const pg = playground(LAB_EXAMPLES.Hello, { id: 'lab', title: 'Scratchpad' });
  root.querySelector('.labpg').appendChild(pg.el);
  root.querySelectorAll('.labex button').forEach((b) => { b.onclick = () => { if (pg.code.trim() === '' || confirm('Replace your code with this example?')) pg.code = LAB_EXAMPLES[b.dataset.k]; }; });
}

function topbar(back) {
  const s = store.get();
  return `<header class="top">
    ${back ? `<a class="icon-btn" href="${back}">←</a>` : '<div class="logo">∂y<span>Quest</span></div>'}
    <div class="stats">
      <span title="Daily streak">🔥 ${s.streak.count}</span>
      <span title="Experience points">⚡ ${s.xp} XP</span>
      <button class="icon-btn mute" title="Sound">${isMuted() ? '🔇' : '🔊'}</button>
    </div></header>`;
}
function bindTop() {
  root.querySelector('.mute').onclick = (e) => { setMuted(!isMuted()); e.currentTarget.textContent = isMuted() ? '🔇' : '🔊'; };
}

// ---- home / world map ----
const KID = `<svg class="dkid" viewBox="0 0 150 150" aria-hidden="true"><circle cx="75" cy="75" r="72" fill="#fff" opacity=".18"/><path d="M30 150c0-30 20-46 45-46s45 16 45 46z" fill="#ffb020"/><path d="M60 106l15 14 15-14" fill="#fff"/><circle cx="75" cy="66" r="34" fill="#ffd6a5"/><path d="M40 62c0-26 18-34 35-34s35 8 35 32c-10-8-22-12-35-12s-25 4-35 14z" fill="#3b2a1e"/><circle cx="63" cy="70" r="4.5" fill="#2b1d14"/><circle cx="87" cy="70" r="4.5" fill="#2b1d14"/><circle cx="64.5" cy="68.5" r="1.5" fill="#fff"/><circle cx="88.5" cy="68.5" r="1.5" fill="#fff"/><path d="M64 84q11 10 22 0" stroke="#c2410c" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="52" cy="80" r="5" fill="#ffadad"/><circle cx="98" cy="80" r="5" fill="#ffadad"/><path d="M108 28l4 9 9 4-9 4-4 9-4-9-9-4 9-4z" fill="#ffd34d"/></svg>`;
const STARS = '<svg class="dstars" viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true"><g fill="#fff"><circle cx="80" cy="40" r="3" opacity=".7"/><circle cx="420" cy="30" r="2"/><circle cx="560" cy="260" r="3" opacity=".6"/><circle cx="930" cy="50" r="2"/><circle cx="700" cy="20" r="2.5" opacity=".8"/><path d="M640 70l6 14 14 6-14 6-6 14-6-14-14-6 14-6z" opacity=".5"/><path d="M230 30l4 9 9 4-9 4-4 9-4-9-9-4 9-4z" opacity=".6"/><path d="M880 240l5 11 11 5-11 5-5 11-5-11-11-5 11-5z" opacity=".45"/></g></svg>';
const RAR = { Common: ['#e6efff', '#2563eb'], Rare: ['#fde8f3', '#db2777'], Epic: ['#efe9ff', '#7c3aed'], Legendary: ['#fff4dc', '#b45309'] };
const bar = (f, c) => `<div class="dbar"><i style="width:${Math.max(0, Math.min(1, f)) * 100}%${c ? `;background:${c}` : ''}"></i></div>`;

function home() {
  const st = store.get(), nx = nextLevel(), due = dueCount(), L = levelInfo(st.xp), tx = todayXP(st);
  const name = getProfile().name || 'Player', open = unlockedWorlds();
  const lv = Object.values(st.levels), done = lv.filter((l) => l.done).length, perfect = lv.filter((l) => l.stars >= 3).length;
  const m = Object.values(st.mastery).reduce((a, x) => [a[0] + x.right, a[1] + x.total], [0, 0]);
  const weak = open.filter((w) => store.mastery(w.id) !== null).sort((x, y) => store.mastery(x.id) - store.mastery(y.id))[0];
  const ms = missions(st, { due, weakest: weak && store.mastery(weak.id) < 0.8 ? weak : null, lab: course.id === 'coe281', now: Date.now() });
  const bd = badges(st, courses.flatMap((c) => c.worlds)).sort((x, y) => y.got - x.got).slice(0, 6);
  const NAV = [['#/', '🏠', 'Dashboard'], ['#/map', '🗺️', 'Adventure map'], ['#/cards', '🃏', 'Flashcards'], ['#/arena', '⚔️', 'Duel arena'], ...(isConfigured() ? [['#/board', '🏆', 'Leaderboard']] : []), ...(course.id === 'coe281' ? [['#/lab', '🧪', 'C Lab']] : []), ['#/courses', '📚', 'Subjects']];
  root.innerHTML = `<div class="dash">
  <aside class="dside">
    <div class="dbrand"><b>∂y</b>Quest</div>
    <nav class="dnav">${NAV.map(([h, i, t, anchor], k) => `<a href="${h}"${anchor ? ` data-anchor="${anchor}"` : ''}${k ? '' : ' aria-current="page"'}><span class="di">${i}</span><span class="dt">${t}</span></a>`).join('')}</nav>
    <div class="dme"><div class="dav">${KID}</div><div><b>${esc(name)}</b><small>Level ${L.level} · ${course.code}</small></div></div>
  </aside>
  <div class="dmain">
    <header class="dhead"><h1>Dashboard</h1>
      <span class="dpill dxp" title="Experience points">⚡ ${st.xp.toLocaleString()}</span>
      <span class="dpill dst" title="Daily streak">🔥 ${st.streak.count}</span>
      <button class="icon-btn mute" title="Sound">${isMuted() ? '🔇' : '🔊'}</button>
      <a class="dav dhide" href="#/arena" title="Player card">${KID}</a></header>
    <main class="dbody">
      <section class="dhero">${STARS}${KID}
        <div class="dhtext"><a class="dcourse" href="#/courses" title="Change subject">${course.code} · ${course.title} ▾</a>
          <h2>Welcome back, ${esc(name)}!</h2><p>${course.tagline}</p>
          <div class="dchips"><span>Level ${L.level}</span><span>🔥 ${st.streak.count}-day streak</span><span>⚡ ${st.xp.toLocaleString()} XP</span></div>
          ${nx ? `<a class="btn dgo" href="#/play/${nx.l.id}">▶ ${st.xp ? 'Continue' : 'Start'}: ${nx.l.title}</a><div class="dnext">${nx.w.icon} ${nx.w.name} · ${TYPE_NAME[nx.l.type]}</div>` : '<p>🎉 All available worlds cleared!</p>'}</div>
        <div class="dglass-col">
          <div class="dglass"><b>Level ${L.level} → ${L.level + 1}</b>${bar(L.frac)}<small>${L.into} / ${L.need} XP</small></div>
          <div class="dglass"><b>Daily goal</b>${bar(tx / DAILY_GOAL)}<small>${Math.min(tx, DAILY_GOAL)} of ${DAILY_GOAL} XP today</small></div></div>
      </section>
      <section class="dstats">
        ${[['⭐', st.xp.toLocaleString(), 'Total XP', '#fff4dc'], ['📘', done, 'Levels done', '#e6efff'], ['🎯', perfect, 'Perfect scores', '#e8fbef'], ['📈', m[1] ? Math.round((m[0] / m[1]) * 100) + '%' : '—', 'First-try accuracy', '#fde8f3']].map(([i, v, l, bg]) => `<div class="dcard dstat"><div class="dic" style="background:${bg}">${i}</div><div><b>${v}</b><span>${l}</span></div></div>`).join('')}
      </section>
      <div class="dgrid">
        <div class="dcol">
          <section class="dcard"><h3>Today's missions</h3><div class="dms">${ms.map((x) => `<div class="dmission${x.done ? ' done' : ''}"><div class="dic">${x.done ? '✅' : x.icon}</div><div><b>${x.title}</b><p>${x.desc}</p>${bar(x.have / x.need, x.done ? '#22c55e' : null)}<div class="dmeta"><span>${x.done ? 'Completed' : `${x.have} / ${x.need}`}</span><span class="dxpl">+${x.xp} XP</span></div></div>${x.done ? '<span class="dgo2 ok">Done</span>' : `<a class="dgo2" href="${x.href}">${x.act}</a>`}</div>`).join('')}</div></section>
          <section class="dcard"><h3>📡 Exam radar <small>accuracy per world, weakest first</small></h3>
            <div class="rbars">${course.worlds.filter((w) => !w.comingSoon).map((w) => { const v = store.mastery(w.id); return `<div class="rb"><span>${w.icon}</span><div class="rtrack"><div style="width:${v === null ? 0 : v * 100}%;background:${v === null ? 'transparent' : v < 0.6 ? '#f87171' : v < 0.8 ? '#fbbf24' : '#34d399'}"></div></div><small>${v === null ? '—' : Math.round(v * 100) + '%'}</small></div>`; }).join('')}</div></section>
        </div>
        <div class="dcol">
          <section class="dcard"><h3>Top learners ${isConfigured() ? '<a href="#/board">Leaderboard</a>' : ''}</h3><div class="dlb">${isConfigured() ? '<p class="muted small">Loading…</p>' : '<p class="muted small">Duel classmates and climb the class leaderboard.</p><a class="btn" href="#/arena">Set up your player card</a>'}</div></section>
          <section class="dcard"><h3>Badges</h3><div class="dbadges">${bd.map((b) => { const [bg, c] = RAR[b.rarity]; return `<div class="dbadge${b.got ? '' : ' locked'}" title="${b.desc}"><div class="dic" style="background:${bg}">${b.icon}</div><b>${b.title}</b><small>${b.got ? b.desc : `${b.have} / ${b.need}`}</small><span class="drar" style="background:${bg};color:${c}">${b.rarity}</span></div>`; }).join('')}</div></section>
        </div>
      </div>
      <section id="map"><h3 class="dsec">My worlds <a href="#/courses">All subjects (${courses.length})</a></h3>
      <a class="dmapcta" href="#/map"><span>🏝️</span><div><b>Explore the ${course.code} adventure map</b><small>Fly over the floating islands: every world, your stars and what to do next.</small></div><em>Open map ▶</em></a>
      <details class="dlist"><summary>List view</summary><div class="map">${course.worlds.map((w) => {
        const op = worldUnlocked(w), max = w.levels.length * 3, sr = worldStars(w), dn = worldDone(w);
        return `<a class="world ${op ? '' : 'locked'} ${dn ? 'done' : ''}" ${op ? `href="#/w/${w.id}"` : ''} style="--wc:${w.color}">
          <div class="wicon">${op || dn ? w.icon : '🔒'}</div>
          <div class="winfo"><div class="wnum">World ${w.num}${dn ? ' · ✅ cleared' : ''}</div><b>${w.name}</b><span>${w.blurb}</span>
          ${w.comingSoon ? '<em class="soon">Coming soon</em>' : `<div class="wprog"><div style="width:${max ? (sr / max) * 100 : 0}%"></div></div><small>★ ${sr}/${max}</small>`}</div></a>`;
      }).join('')}</div></details></section>
      <footer class="foot">Built for KNUST students · content follows the ${course.code} lecture slides (${course.lecturer}) · <button class="linkish reset">Reset progress</button></footer>
    </main>
  </div></div>`;
  bindTop();
  root.querySelector('.reset').onclick = () => { if (confirm('Erase all progress, XP and flashcard history?')) { store.reset(); home(); } };
  root.querySelectorAll('[data-anchor]').forEach((a) => { a.onclick = (e) => { e.preventDefault(); document.getElementById(a.dataset.anchor).scrollIntoView({ behavior: 'smooth' }); }; });
  if (isConfigured()) {
    const box = root.querySelector('.dlb');
    leaderboard(getProfile().cls, 50).then((rows) => {
      if (!box.isConnected) return;
      if (!rows.length) { box.innerHTML = '<p class="muted small">Nobody here yet. Save your player card in the Duel Arena.</p>'; return; }
      const top = [rows[1], rows[0], rows[2]].map((r, i) => (r ? `<div><div class="dav">${KID}</div><div class="dn">${esc(r.name)}</div><div class="ds">${r.xp} XP</div><div class="dstep" style="height:${[90, 130, 64][i]}px">${[2, 1, 3][i]}</div></div>` : '<div></div>')).join('');
      const k = rows.findIndex((r) => r.me);
      box.innerHTML = `<div class="dpod">${top}</div>${k >= 0 ? `<div class="drank"><b>#${k + 1}</b><div><strong>You</strong><div class="muted small">${rows[k].xp} XP${k ? ` · ${rows[k - 1].xp - rows[k].xp} behind #${k}` : ' · top of the class!'}</div></div></div>` : ''}`;
    }).catch(() => { if (box.isConnected) box.innerHTML = '<p class="muted small">Leaderboard is offline right now.</p>'; });
  }
}

// ---- subject chooser ----
function chooser() {
  root.innerHTML = `
    ${topbar('#/')}
    <section class="hero"><h1>Choose a subject</h1><p class="muted">Your XP, streak and duels are shared across subjects.</p></section>
    <section class="chooser">
      ${courses.map((c) => {
        const levels = c.worlds.flatMap((w) => w.levels), done = levels.filter((l) => store.level(l.id)?.done).length;
        return `<a class="course-card ${c === course ? 'on' : ''}" href="#/course/${c.id}" style="--cc:${c.color}">
          <div class="cbig">${c.icon}</div>
          <div><b>${c.code} · ${c.title}</b><span>${c.lecturer} · ${c.worlds.length} world${c.worlds.length > 1 ? 's' : ''} · ${done}/${levels.length} levels done</span>${c === course ? '<span>▶ playing now</span>' : ''}</div></a>`;
      }).join('')}
    </section>`;
  bindTop();
}

// ---- a world's level path ----
function worldScreen(w) {
  if (!w || !worldUnlocked(w)) return go('#/');
  root.innerHTML = `
    ${topbar('#/')}
    <section class="whead" style="--wc:${w.color}">
      <div class="wbig">${w.icon}</div>
      <div><div class="wnum">World ${w.num}</div><h1>${w.name}</h1><p>${rich(w.blurb)}</p><div class="src">📑 ${w.source}</div></div>
    </section>
    ${w.drills?.length ? `<a class="tile drill" href="#/drill/${w.id}" style="margin:0 0 14px"><div class="ti">🎲</div><div><b>Practice drill</b><span>10 brand-new questions every time: train the method, not the memory. Unlimited.</span></div></a>` : ''}
    <section class="path" style="--wc:${w.color}">
      ${w.levels.map((l, i) => {
        const open = levelUnlocked(w, i), rec = store.level(l.id);
        return `<a class="node ${l.type} ${open ? '' : 'locked'} ${rec?.done ? 'done' : ''} ${i % 2 ? 'r' : 'l'}" ${open ? `href="#/play/${l.id}"` : ''}>
          <div class="bubble">${open ? TYPE_ICON[l.type] : '🔒'}</div>
          <div class="ninfo"><small>${TYPE_NAME[l.type]}</small><b>${l.title}</b><span>${l.desc || ''}</span>
          ${rec?.done ? `<div class="stars sm">${[1, 2, 3].map((s) => `<span class="${s <= rec.stars ? 'on' : ''}">★</span>`).join('')}</div>` : ''}</div></a>`;
      }).join('')}
    </section>`;
  bindTop();
}

if (new URLSearchParams(location.search).has('selftest')) import('./selftest.js').then((m) => m.selftest());
else route();
