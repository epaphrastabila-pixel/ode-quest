// Automated playthrough (open index.html?selftest). Plays every level in the real browser DOM:
// answers one step wrong first (to exercise retry / hearts), then every step correctly, and checks
// that correct answers are accepted, wrong ones rejected, and that each level finishes with stars.
// Progress in localStorage is backed up and restored, so a real player's save is never touched.
import { courses } from './content/index.js';
const course = { worlds: courses.flatMap((c) => c.worlds) };
import { runLevel } from './modes/runner.js';
import { runFlashcards } from './modes/flashcards.js';
import { setMuted, isMuted } from './engine/sfx.js';
import { store } from './engine/store.js';
import { runArena, runBoard } from './modes/duel.js';
import { createClient } from './net/supa.js';
import { SUPABASE } from './net/config.js';
import { rows as ttRows, evalF } from './engine/discrete.js';
import { run as runC } from './engine/c.js';
import { runMap } from './modes/map.js';

const KEY = 'odequest.v1';
const tick = (ms = 0) => new Promise((r) => setTimeout(r, ms));
const errors = [];
window.addEventListener('error', (e) => errors.push(`JS error: ${e.message}`));
window.addEventListener('unhandledrejection', (e) => errors.push(`Promise error: ${e.reason}`));

function answer(root, step, correct) {
  const q = (s) => root.querySelector(s);
  const fire = (el) => el.dispatchEvent(new Event('input'));
  switch (step.type) {
    case 'circuit': root.querySelector('.bb').__board.load(correct ? step.solution : (step.wrong || []), step.supply); break;
    case 'mcq': root.querySelector(`.opt[data-i="${correct ? step.answer : (step.answer + 1) % step.options.length}"]`).click(); break;
    case 'input': { const i = q('.minput input'); i.value = correct ? (step.expr ?? (step.set ? (step.ordered ? [...step.set] : [...step.set].reverse()).join(', ') : String(step.nums ? step.nums[0] : step.num))) : '12345'; fire(i); break; }
    case 'mn': { const [M, N] = root.querySelectorAll('.minput input'); M.value = correct ? step.f : '1'; N.value = '-1'; fire(M); fire(N); break; }
    case 'sort': root.querySelectorAll('.sitem').forEach((row, i) => row.querySelectorAll('button')[correct ? step.items[i][1] : (step.items[i][1] + 1) % step.buckets.length].click()); break;
    case 'fit': {
      const [min, max, inc] = step.C, rg = q('input[type=range]');
      let v = max;
      if (correct) for (let k = 0; min + k * inc <= max + 1e-9; k++) { const c = min + k * inc; if (Math.abs(step.family(step.target[0], c) - step.target[1]) <= step.tol) { v = c; break; } }
      else v = Math.abs(step.family(step.target[0], max) - step.target[1]) > step.tol ? max : min;
      rg.value = v; fire(rg); break;
    }
    case 'lab':
    case 'sim': {
      const keys = Object.keys(step.controls), rgs = root.querySelectorAll('input[type=range]');
      const walk = (i, p) => { if (i === keys.length) return step.check(p) ? p : null; const [min, max, inc] = step.controls[keys[i]]; for (let k = 0; min + k * inc <= max + 1e-9; k++) { const r = walk(i + 1, { ...p, [keys[i]]: +(min + k * inc).toFixed(10) }); if (r) return r; } return null; };
      const target = correct ? walk(0, { ...step.params }) : { ...step.params }; // the starting position is never a solution (unit-tested)
      keys.forEach((k, i) => { rgs[i].value = target[k]; fire(rgs[i]); });
      break;
    }
    case 'tt': {
      const want = ttRows(step.vars).map((r) => evalF(step.f, r));
      root.querySelectorAll('.ttc').forEach((c, i) => { const v = (correct ? want[i] : !want[i]) ? 'T' : 'F'; for (let k = 0; k < 3 && c.textContent !== v; k++) c.click(); });
      break;
    }
    case 'code': { const ta = q('.cstep textarea'); ta.value = correct ? step.solution : step.starter; fire(ta); break; }
    case 'predict': { const ta = q('.pin'); ta.value = correct ? runC(step.code, { stdin: step.stdin || '', now: 1700000000 }).out : 'zzz wrong'; fire(ta); break; }
    case 'order': {
      const n = step.items.length, seq = correct ? [...Array(n).keys()] : [...Array(n).keys()].reverse();
      const first = [...root.querySelectorAll('.oitem')].find((b) => b.querySelector('.orank').textContent === '1'); if (first) first.click(); // undo an earlier attempt
      seq.forEach((i) => root.querySelector(`.oitem[data-i="${i}"]`).click()); break;
    }
  }
}

async function playLevel(host, world, level) {
  const root = document.createElement('div'); host.appendChild(root);
  const log = [];
  let finished = false, wentWrong = false, guard = 0, won = null;
  runLevel(root, world, level, { onExit: () => log.push('exited unexpectedly'), onDone: (w) => { finished = true; won = w; } });
  while (!finished && guard++ < 400) {
    await tick(2);
    const step = root.__step;
    const pick = root.querySelector('.heropick .hero'); if (pick) { pick.click(); continue; }
    const res = root.querySelector('.result');
    if (res) {
      const stars = res.querySelectorAll('.stars .on').length;
      root.querySelector('.cont').click(); await tick();
      root.remove();
      return { log, stars, won };
    }
    const check = root.querySelector('.fbbtns .check');
    if (check) {
      const correct = wentWrong || step.type === 'learn';
      if (!correct) wentWrong = true;
      answer(root, step, correct);
      await tick(5);
      if (check.disabled) { log.push(`${step.type}: Check stayed disabled after answering`); return { log, stars: 0 }; }
      check.click(); await tick(2);
      const fb = root.querySelector('.fb');
      if (correct && !fb.classList.contains('good')) log.push(`${step.type} "${strip(step.q)}": correct answer was REJECTED (${strip(fb.textContent)})`);
      if (!correct && !(fb.classList.contains('bad') || fb.classList.contains('warn'))) log.push(`${step.type} "${strip(step.q)}": wrong answer was ACCEPTED`);
      continue;
    }
    const btn = root.querySelector('.fbbtns .btn.primary');
    if (!btn) { log.push('no button to press (stuck)'); return { log, stars: 0 }; }
    btn.click();
  }
  if (!finished) log.push('level did not finish');
  return { log, stars: 0, won };
}
const strip = (s = '') => String(s).replace(/<[^>]+>|\$/g, '').slice(0, 60);

async function playFlashcards(host, worlds) {
  const root = document.createElement('div'); host.appendChild(root);
  let exited = false, n = 0;
  runFlashcards(root, worlds, { onExit: () => { exited = true; } });
  let g = 0;
  for (; g < 1000 && !exited; g++) {
    await tick(2);
    const flip = root.querySelector('.btn.flip'), grade = root.querySelector('.grade.good'), back = root.querySelector('.btn.back');
    if (flip) flip.click(); else if (grade) { grade.click(); n++; } else if (back) back.click();
    else { errors.push(`flashcards stuck after ${n}: ${root.textContent.slice(0, 120)}`); break; }
  }
  if (!exited) errors.push(`flashcards loop ended without exit (iterations ${g}, reviewed ${n})`);
  root.remove();
  return n;
}

// ---------- Duel Arena: online duel vs a bot classmate (needs ?mock=URL of tools/mocksupa.py) + Ghost practice ----------
async function until(fn, ms = 20000, what = 'condition') {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) { const v = fn(); if (v) return v; await tick(50); }
  throw new Error(`timed out waiting for ${what}`);
}
async function answerDuel(root, log) {
  const d = await until(() => root.__duel, 20000, 'the duel to start').catch((e) => { throw new Error(`${e.message} / screen: ${root.textContent.replace(/\s+/g, ' ').slice(0, 300)}`); });
  for (let i = 0; i < d.qs.length; i++) {
    await until(() => root.querySelector('.fbbtns .check') && d.idx === i, 10000, `question ${i + 1}`);
    const step = root.__step;
    answer(root, step, true); await tick(5);
    root.querySelector('.fbbtns .check').click(); await tick(5);
    if (!root.querySelector('.fb').classList.contains('good')) log.push(`duel Q${i + 1} (${step.type}) correct answer rejected: ${strip(root.querySelector('.fb').textContent)}`);
    root.querySelector('.fbbtns .btn.primary').click(); await tick(5);
  }
  return d;
}
async function playDuels(host, mockUrl) {
  const log = [], keys = ['odequest.online', 'odequest.profile', 'odequest.auth'], saved = keys.map((k) => localStorage.getItem(k));
  const chrome = { header: () => '<header class="top"><button class="icon-btn mute"></button></header>', bindTop: () => {}, go: () => {}, worlds: course.worlds };
  try {
    // 1) Ghost practice (offline)
    keys.forEach((k) => localStorage.removeItem(k));
    let root = document.createElement('div'); host.appendChild(root);
    window.__ghostSpeed = 400;
    runArena(root, chrome);
    if (!SUPABASE.url && !root.textContent.includes('not set up')) log.push('arena: missing the "not set up" notice');
    root.querySelector('.gsel').value = 'w8'; root.querySelector('.ghostgo').click();
    let d = await answerDuel(root, log);
    await until(() => d.result, 20000, 'ghost duel result');
    if (!d.result.won) log.push(`ghost duel: perfect answers should win (${d.result.mine.score} vs ${d.result.theirs.score})`);
    root.remove();
    if (!mockUrl) return { log, online: false };

    // 2) Online setup through the form, then a real duel against a bot classmate
    root = document.createElement('div'); host.appendChild(root);
    runArena(root, chrome);
    root.querySelector('.surl').value = mockUrl; root.querySelector('.skey').value = 'selftest-anon';
    root.querySelector('.ssave').click();
    await until(() => root.querySelector('.smsg')?.textContent.includes('Connected') || root.querySelector('.smsg.bad'), 10000, `online setup (status: "${root.querySelector('.smsg')?.textContent}")`).catch((e) => { throw new Error(`${e.message} / now: "${root.querySelector('.smsg')?.textContent}" / html: ${root.innerHTML.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").slice(0, 400)}`); });
    if (root.querySelector('.smsg.bad')) throw new Error(`setup failed: ${root.querySelector('.smsg').textContent}`);
    await until(() => root.querySelector('.pname') && root.querySelector('.setup summary')?.textContent.includes(new URL(mockUrl).host), 5000, 'the player card (connected to the mock)');
    root.querySelector('.pname').value = 'Self <b>Test</b>'; root.querySelector('.pcls').value = 'st-class';
    root.querySelector('.psave').click();
    await until(() => root.querySelector('.pmsg.good') || root.querySelector('.pmsg.bad'), 10000, 'saving the player card');
    if (root.querySelector('.pmsg.bad')) throw new Error(`save failed: ${root.querySelector('.pmsg').textContent}`);
    root.querySelector('.wsel').value = 'w9'; root.querySelector('.create').click();
    const code = (await until(() => root.querySelector('.bigcode'), 10000, 'a duel code')).textContent.trim();
    const bot = createClient({ url: mockUrl, key: 'selftest-anon', storage: { _m: new Map(), getItem(k) { return this._m.get(k) ?? null; }, setItem(k, v) { this._m.set(k, v); }, removeItem(k) { this._m.delete(k); } } });
    await bot.rpc('save_player', { p_name: 'Bot Classmate', p_class: 'ST-CLASS', p_xp: 1, p_stars: 0 });
    const joined = await bot.rpc('join_duel', { p_code: code });
    d = await answerDuel(root, log);
    if (d.qs.map((q) => q.q).join() !== (await import('./net/online.js')).duelQuestions(joined.world, joined.seed, joined.rounds).map((q) => q.q).join()) log.push('duel: players got different questions');
    await bot.rpc('submit_duel', { p_code: code, p_score: 300, p_answered: joined.rounds, p_ms: 90000 });
    await until(() => d.result, 20000, 'online duel result');
    if (!d.result.won) log.push(`online duel: expected a win (${d.result.mine.score} vs ${d.result.theirs.score})`);
    if (root.innerHTML.includes('<b>Test</b>')) log.push('player name was not HTML-escaped');
    root.remove();

    // 3) Leaderboard shows both players, class-filtered
    root = document.createElement('div'); host.appendChild(root);
    runBoard(root, chrome);
    await until(() => root.querySelector('table.lb') || root.querySelector('.board .lbdown, .board .lblist'), 15000, 'the leaderboard');
    const txt = root.querySelector('.board').textContent;
    if (!txt.includes('Bot Classmate') || !txt.includes('(you)')) log.push(`leaderboard incomplete: ${txt.slice(0, 120)}`);
    root.remove();
    return { log, online: true };
  } catch (e) {
    log.push(`duel exception: ${e.message}`);
    return { log, online: !!mockUrl };
  } finally {
    window.__ghostSpeed = 1;
    keys.forEach((k, i) => (saved[i] === null ? localStorage.removeItem(k) : localStorage.setItem(k, saved[i])));
  }
}

export async function selftest({ route } = {}) {
  const app = document.getElementById('app');
  const saved = localStorage.getItem(KEY), savedCourse = localStorage.getItem('odequest.course'), wasMuted = isMuted();
  localStorage.removeItem(KEY); store.reload(); setMuted(true); // start from a truly empty save
  // never talk to the real Supabase project: the whole run uses the mock (or a dead address when there is none)
  const NET = ['odequest.online', 'odequest.auth'], savedNet = NET.map((k) => localStorage.getItem(k));
  const mockAt = new URLSearchParams(location.search).get('mock');
  localStorage.setItem('odequest.online', JSON.stringify({ url: mockAt || 'http://127.0.0.1:9', key: 'selftest-anon' })); localStorage.removeItem('odequest.auth');
  app.innerHTML = '<h2 style="padding:20px">Running self-test…</h2><div id="st-host" style="position:absolute;left:-9999px;width:430px"></div>';
  const host = document.getElementById('st-host');
  const rows = [];
  const only = new URLSearchParams(location.search).get('only');
  // ?only=duels | ?only=<course id> | ?only=<world id>
  const pickW = (w) => !only || only === w.id || courses.find((c) => c.id === only)?.worlds.includes(w);
  for (const w of course.worlds.filter((x) => !x.comingSoon && only !== 'duels' && pickW(x))) {
    const drill = w.drills?.length ? [{ id: `${w.id}-drill`, type: 'quest', title: 'Practice drill', steps: [...w.drills, ...w.drills].slice(0, 8) }] : [];
    for (const l of [...w.levels, ...drill]) {
      let r;
      try { r = await playLevel(host, w, l); } catch (e) { r = { log: [`exception: ${e.message}`], stars: 0 }; }
      rows.push({ id: l.id, title: l.title, steps: l.steps.length, ...r });
    }
  }
  let cards = 0;
  const cardWorlds = course.worlds.filter((w) => only !== 'duels' && pickW(w));
  if (only !== 'duels') try { cards = await playFlashcards(host, cardWorlds); } catch (e) { errors.push(`flashcards: ${e.message}`); }
  const mock = new URLSearchParams(location.search).get('mock');
  const duels = !only || only === 'duels' ? await playDuels(host, mock) : { log: [] };
  if (!only || only === 'duels') rows.push({ id: mock ? 'duels+net' : 'duel-ghost', title: 'Duel Arena', steps: 0, stars: duels.log.length ? 0 : 3, log: duels.log });
  // adventure maps: every world shown with the right state; panels and controls open
  if (!only) for (const c of courses) {
    const log = [], root = document.createElement('div'); root.style.cssText = 'width:900px;height:700px;position:relative'; host.appendChild(root);
    const done = (w) => w.levels.length > 0 && !!store.level(w.levels.at(-1).id)?.done;
    const unlocked = (w) => !w.comingSoon && (w.num === 1 || done(c.worlds[w.num - 2]));
    const stars = (w) => w.levels.reduce((a, l) => a + (store.level(l.id)?.stars || 0), 0);
    try {
      runMap(root, { course: c, allWorlds: courses.flatMap((x) => x.worlds), worldUnlocked: unlocked, worldDone: done, worldStars: stars, header: () => '<header class="top"><button class="mute"></button></header>', bindTop: () => {}, go: () => {}, mode: '2d' });
      await tick(30);
      const ds = [...root.querySelectorAll('.adest')];
      if (ds.length !== c.worlds.length) log.push(`map shows ${ds.length} of ${c.worlds.length} worlds`);
      for (const d of ds) { const w = c.worlds.find((x) => x.id === d.dataset.w); if (unlocked(w) === (d.classList.contains('locked') || d.classList.contains('soon'))) log.push(`${w.id}: lock state wrong`); if (done(w) && !(d.classList.contains('done') || d.classList.contains('perfect'))) log.push(`${w.id}: not shown as completed`); }
      ds[0].click(); await tick();
      if (root.querySelector('.apanel').hidden || !root.querySelector('.apanel a[href^="#/"]')) log.push('world panel did not open with a link');
      for (const b of root.querySelectorAll('.actl')) { b.click(); await tick(); if (root.querySelector('.apanel').hidden || !root.querySelector('.abody h2')) log.push(`control ${b.dataset.p} did not open`); }
      if (!root.querySelector('.astage').style.transform.includes('scale')) log.push('map not scaled');
    } catch (e) { log.push(`exception: ${e.message}`); }
    root.remove();
    rows.push({ id: `map-${c.id}`, title: 'Adventure map', steps: 0, stars: log.length ? 0 : 3, log });
  }
  // boss arena: class perks, lifelines, results screen
  if (!only) {
    const log = [], root = document.createElement('div'); host.appendChild(root);
    try {
      const w = courses[0].worlds.find((x) => x.levels.some((l) => l.type === 'boss' && l.steps.some((st) => st.type === 'mcq'))), lv = w.levels.find((l) => l.type === 'boss');
      runLevel(root, w, lv, { onExit: () => {}, onDone: () => {}, course: courses[0], allWorlds: courses[0].worlds, unlockedIds: () => [] });
      if (root.querySelectorAll('.heropick .hero').length !== 3) log.push('class picker missing');
      root.querySelector('.hero[data-h=knight]').click(); await tick(5);
      if (!root.querySelector('.hpt')?.textContent.startsWith(`${(lv.hearts || 3) + 1} /`)) log.push(`knight extra heart missing: ${root.querySelector('.hpt')?.textContent}`);
      let guard = 0;
      while (root.__step?.type !== 'mcq' && guard++ < 40) { const b = root.querySelector('.fbbtns .btn.primary'); if (!b) break; if (b.classList.contains('check')) answer(root, root.__step, true); b.click(); await tick(2); const c2 = root.querySelector('.fbbtns .btn.primary:not(.check)'); if (c2) { c2.click(); await tick(2); } }
      if (root.__step?.type === 'mcq') {
        const f = root.querySelector('.ll[data-l=fifty]'); if (f.disabled) log.push('50/50 disabled on mcq'); f.click(); await tick(2);
        if (root.querySelectorAll('.opt.gone').length !== Math.min(2, root.__step.options.length - 1)) log.push('50/50 did not remove two wrong options');
        if (root.querySelector(`.opt.gone[data-i="${root.__step.answer}"]`)) log.push('50/50 removed the right answer');
        if (!f.disabled) log.push('50/50 usable twice');
      } else log.push(`never reached an mcq (stuck on ${root.__step?.type})`);
      root.querySelector('.quit').click();
    } catch (e) { log.push(`exception: ${e.message}`); }
    root.remove();
    rows.push({ id: 'boss-arena', title: 'Boss arena', steps: 0, stars: log.length ? 0 : 3, log });
  }
  // 3D map smoke test (only where this browser has WebGL; otherwise the 2D fallback above is what users get)
  if (!only) {
    const log = [], root = document.createElement('div'); root.style.cssText = 'width:900px;height:700px;position:relative'; host.appendChild(root);
    const c = courses.find((x) => x.id === 'coe281'); let ready = null;
    try {
      const yes = () => true;
      const stop = runMap(root, { course: c, allWorlds: c.worlds, worldUnlocked: yes, worldDone: () => false, worldStars: () => 0, header: () => '<header class="top"><button class="mute"></button></header>', bindTop: () => {}, go: () => {}, mode: '3d', on3d: (p) => { ready = p; } });
      const api = await ready;
      if (api) {
        const st3 = api.stats();
        if (st3.islands !== 5) log.push(`3D: ${st3.islands} islands, want 5`);
        if (st3.landmarks !== c.worlds.length) log.push(`3D: ${st3.landmarks} landmarks for ${c.worlds.length} worlds`);
        await tick(120);
        if (root.querySelectorAll('.a3labels .adest').length !== c.worlds.length) log.push('3D: world labels missing');
        root.querySelector('.a3isl').click(); await tick(30);
        if (!api.focused() || root.querySelector('.aback').hidden) log.push('3D: island focus / back button failed');
        if (!root.querySelector('.abody h2')?.textContent.includes('Computer Village')) log.push('3D: location panel did not open');
        root.querySelector('.a3labels .adest').click(); await tick(30);
        if (!root.querySelector('.apanel a[href^="#/w/"]')) log.push('3D: world panel has no world link');
        root.querySelector('.aback').click(); await tick(30);
        if (api.focused()) log.push('3D: back to world map failed');
      } else log.push('(no WebGL in this browser: 2D fallback used)');
      stop();
    } catch (e) { log.push(`exception: ${e.message}`); }
    root.remove();
    rows.push({ id: log[0]?.startsWith('(') ? 'map-3d-nowebgl' : 'map-3d', title: 'Adventure map 3D', steps: 0, stars: log.length && !log[0].startsWith('(') ? 0 : 3, log: log.filter((x) => !x.startsWith('(')) });
    if (log[0]?.startsWith('(')) console.log(log[0]);
  }
  // every main screen renders (in the real #app) with its key parts
  if (route && !only) {
    const app = document.getElementById('app'), keep = [...app.childNodes];
    const screens = [['#/', '.dhero2'], ['#/courses', '.ccard'], ['#/map', '.adest'], ['#/lab', '.cpg'], ['#/cards', '.runner, .result'], ['#/arena', '.stop'], [`#/w/${courses[0].worlds[0].id}`, '.lvn'], ['#/course/coe281', '.dhero2'], [`#/play/${courses[0].worlds[0].levels[0].id}`, '.wsgrid .wssteps li.cur'], [`#/cards/${courses[0].worlds[0].id}`, '.flashcard'], ['#/elab', '.bbsvg .part'], ['#/simlab', '.smain canvas']];
    for (const [h, sel] of screens) {
      const log = [];
      try { history.replaceState(null, '', h); route(); await tick(40); if (!app.querySelector(sel)) log.push(`missing ${sel}`); if (!app.querySelector('.sside') && !h.startsWith('#/cards') && !h.startsWith('#/play')) log.push('no sidebar'); }
      catch (e) { log.push(`exception: ${e.message}`); }
      rows.push({ id: `screen${h.replace(/[#/]/g, '-')}`, title: 'Screen', steps: 0, stars: log.length ? 0 : 3, log });
    }
    { // C Lab IDE: run, then step through
      const log = [];
      try {
        history.replaceState(null, '', '#/lab'); route(); await tick(30);
        const pg = app.querySelector('.cpg.ide'); pg.querySelector('.run').click(); await tick(20);
        if (!/Hello|KNUST/.test(pg.querySelector('.term .tout')?.textContent || '')) log.push(`run output: ${pg.querySelector('.term')?.textContent.slice(0, 80)}`);
        pg.querySelector('.step').click(); await tick(20);
        if (pg.querySelector('.ppanes > .stepper').hidden || !pg.querySelector('.stpvars')) log.push('debugger tab did not open');
      } catch (e) { log.push(`exception: ${e.message}`); }
      rows.push({ id: 'clab-ide', title: 'C Lab', steps: 0, stars: log.length ? 0 : 3, log });
    }
    history.replaceState(null, '', '#/'); app.replaceChildren(...keep);
  }
  // restore the real player's save
  NET.forEach((k, i) => (savedNet[i] === null ? localStorage.removeItem(k) : localStorage.setItem(k, savedNet[i])));
  if (saved === null) localStorage.removeItem(KEY); else localStorage.setItem(KEY, saved);
  if (savedCourse === null) localStorage.removeItem('odequest.course'); else localStorage.setItem('odequest.course', savedCourse);
  store.reload();
  setMuted(wasMuted);

  const bad = rows.filter((r) => r.log.length || !r.stars);
  const totalCards = cardWorlds.reduce((n, w) => n + w.flashcards.length, 0);
  if (only !== 'duels' && cards !== totalCards) errors.push(`flashcards: reviewed ${cards} of ${totalCards}`);
  const pass = !bad.length && !errors.length;
  // report to the dev server if present (tools/devserver.py); ignored otherwise
  fetch('/__report', { method: 'POST', body: JSON.stringify({ pass, cards, errors, rows: rows.map(({ id, stars, log, steps }) => ({ id, stars, steps, log })) }, null, 1) }).catch(() => {});
  document.title = pass ? 'SELFTEST PASS' : 'SELFTEST FAIL';
  app.innerHTML = `<div style="padding:16px;font:14px system-ui">
    <h2 style="color:${pass ? '#34d399' : '#f87171'}">${pass ? '✅ SELFTEST PASS' : '❌ SELFTEST FAIL'}</h2>
    <p>${rows.length} levels played · ${rows.reduce((s, r) => s + r.steps, 0)} steps · ${cards} flashcards reviewed · ${errors.length} JS errors</p>
    <table style="width:100%;border-collapse:collapse">${rows.map((r) => `<tr style="border-bottom:1px solid #2a3560"><td>${r.log.length || !r.stars ? '❌' : '✅'}</td><td>${r.id}</td><td>${r.title}</td><td>${'★'.repeat(r.stars)}</td></tr>${r.log.map((m) => `<tr><td></td><td colspan="3" style="color:#fbbf24">${m}</td></tr>`).join('')}`).join('')}</table>
    ${errors.map((e) => `<p style="color:#f87171">${e}</p>`).join('')}</div>`;
}
