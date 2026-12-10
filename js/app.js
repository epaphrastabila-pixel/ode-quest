import { course, courses, setCourse, courseOfWorld, findLevel } from './content/index.js';
import { store } from './engine/store.js';
import { rich } from './engine/tex.js';
import { runLevel } from './modes/runner.js';
import { runFlashcards } from './modes/flashcards.js';
import { isMuted, setMuted } from './engine/sfx.js';
import { runArena, runBoard } from './modes/duel.js';
import { playground } from './modes/code.js';
import { syncPlayer, isConfigured, getProfile } from './net/online.js';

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
function home() {
  const nx = nextLevel();
  const due = dueCount();
  root.innerHTML = `
    ${topbar()}
    <section class="hero">
      <a class="course switch" href="#/courses" title="Change subject">${course.code} · ${course.title} ▾</a>
      <h1>${course.tagline}</h1>
      ${nx ? `<a class="btn primary big" href="#/play/${nx.l.id}">▶ ${store.get().xp ? 'Continue' : 'Start'}: ${nx.l.title}</a><div class="muted small">${nx.w.icon} ${nx.w.name} · ${TYPE_NAME[nx.l.type]}</div>` : '<div class="muted">🎉 All available worlds cleared! More worlds are coming.</div>'}
    </section>
    <section class="tiles">
      ${course.id === 'coe281' ? '<a class="tile" href="#/lab"><div class="ti">🧪</div><div><b>C Lab</b><span>Free playground: write, run and step through any C program</span></div></a>' : ''}
      <a class="tile" href="#/cards"><div class="ti">🃏</div><div><b>Flashcards</b><span>${due ? `${due} due for review` : 'All caught up'}</span></div>${due ? `<em class="badge">${due}</em>` : ''}</a>
      <div class="tile radar"><div class="ti">📡</div><div><b>Exam radar</b><span>Accuracy per topic: weakest first</span>
        <div class="rbars">${course.worlds.filter((w) => !w.comingSoon).map((w) => { const m = store.mastery(w.id); return `<div class="rb"><span>${w.icon}</span><div class="rtrack"><div style="width:${m === null ? 0 : m * 100}%;background:${m === null ? 'transparent' : m < 0.6 ? '#f87171' : m < 0.8 ? '#fbbf24' : '#34d399'}"></div></div><small>${m === null ? '—' : Math.round(m * 100) + '%'}</small></div>`; }).join('')}</div></div></div>
      <a class="tile" href="#/arena"><div class="ti">⚔️</div><div><b>Duel Arena</b><span>${isConfigured() ? (getProfile().name ? `1v1 vs classmates · playing as ${esc(getProfile().name)}` : '1v1 vs classmates · set up your player card') : '1v1 vs classmates · practise vs the Ghost'}</span></div></a>
      ${isConfigured() ? '<a class="tile" href="#/board"><div class="ti">🏆</div><div><b>Leaderboard</b><span>Your class ranked by XP</span></div></a>' : ''}
    </section>
    <h2 class="sec">World map</h2>
    <section class="map">
      ${course.worlds.map((w) => {
        const open = worldUnlocked(w), max = w.levels.length * 3, st = worldStars(w), done = worldDone(w);
        return `<a class="world ${open ? '' : 'locked'} ${done ? 'done' : ''}" ${open ? `href="#/w/${w.id}"` : ''} style="--wc:${w.color}">
          <div class="wicon">${open || done ? w.icon : '🔒'}</div>
          <div class="winfo"><div class="wnum">World ${w.num}${done ? ' · ✅ cleared' : ''}</div><b>${w.name}</b><span>${w.blurb}</span>
          ${w.comingSoon ? '<em class="soon">Coming soon</em>' : `<div class="wprog"><div style="width:${max ? (st / max) * 100 : 0}%"></div></div><small>★ ${st}/${max}</small>`}</div></a>`;
      }).join('')}
    </section>
    <footer class="foot">Built for KNUST students · content follows the ${course.code} lecture slides (${course.lecturer})<br><a class="linkish" href="#/courses">📚 Other subjects (${courses.length})</a> · <button class="linkish reset">Reset progress</button></footer>`;
  bindTop();
  root.querySelector('.reset').onclick = () => { if (confirm('Erase all progress, XP and flashcard history?')) { store.reset(); home(); } };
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
