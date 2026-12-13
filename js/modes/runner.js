// Plays a level: quest / puzzle / sim / mission (learn-by-doing with retries) and boss battles (hearts + timer).
import { rich } from '../engine/tex.js';
import { store, todayXP } from '../engine/store.js';
import { STEP_TYPES, resolveStep } from './steps.js';
import { sfx, sfxSequence } from '../engine/sfx.js';
import { icon } from '../ui/icons.js';
import { TUTOR_ENABLED } from '../net/tutor.js';
import { badges, DAILY_GOAL } from '../engine/badges.js';

const HEROES = {
  knight: { name: 'Knight', trait: 'Persistence', perk: 'One extra heart.', color: '#3b82f6', svg: '<path d="M30 8l18 7v15c0 12-8 20-18 24C20 50 12 42 12 30V15z" fill="currentColor"/><path d="M30 16v30M21 26h18" stroke="#fff" stroke-width="4"/>' },
  mage: { name: 'Mage', trait: 'Reasoning', perk: 'One extra hint lifeline.', color: '#8b5cf6', svg: '<path d="M30 4l6 16 16 2-12 10 4 16-14-9-14 9 4-16L8 22l16-2z" fill="currentColor"/>' },
  archer: { name: 'Archer', trait: 'Precision', perk: 'Streaks earn ×1.5 XP.', color: '#10b981', svg: '<circle cx="30" cy="30" r="22" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="30" cy="30" r="12" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="30" cy="30" r="4" fill="currentColor"/>' },
};
const EMBLEM = {
  math251: '<path d="M6 40C14 10 26 10 32 24s18 14 26-14" stroke="currentColor" stroke-width="3" fill="none"/><path d="M6 44h54M8 6v40" stroke="currentColor" stroke-width="1.5" opacity=".5"/>',
  coe253: '<path d="M10 12h16a14 14 0 0 1 0 28H10z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M2 18h8M2 34h8M40 26h14" stroke="currentColor" stroke-width="3"/>',
  coe281: '<path d="M20 12L8 26l12 14M44 12l12 14-12 14M36 8l-8 36" stroke="currentColor" stroke-width="3.5" fill="none" stroke-linecap="round"/>',
  ee271: '<path d="M4 26h18M42 26h18" stroke="currentColor" stroke-width="3"/><path d="M22 12v28l20-14z" fill="currentColor"/><path d="M42 12v28" stroke="currentColor" stroke-width="3.5"/>',
  acf255: '<path d="M32 6v40M14 46h36M8 16h48" stroke="currentColor" stroke-width="3" fill="none"/><path d="M12 16L4 32h16zM52 16l-8 16h16z" fill="currentColor"/>',
  coe261: '<path d="M32 48L24 20h16z" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="32" cy="14" r="4" fill="currentColor"/><path d="M44 6a14 14 0 0 1 0 16M20 6a14 14 0 0 0 0 16M50 2a22 22 0 0 1 0 24M14 2a22 22 0 0 0 0 24" stroke="currentColor" stroke-width="2.5" fill="none"/>',
};
function foeSVG(title, color) {
  let r = 0; for (const c of title) r = (r * 31 + c.charCodeAt(0)) >>> 0; const rnd = () => ((r = (r * 1664525 + 1013904223) >>> 0) / 4294967296);
  const spikes = 5 + Math.floor(rnd() * 4), pts = Array.from({ length: spikes * 2 }, (_, i) => { const a = (i / (spikes * 2)) * Math.PI * 2 - Math.PI / 2, d = i % 2 ? 26 : 40 + rnd() * 6; return `${(50 + Math.cos(a) * d).toFixed(1)},${(52 + Math.sin(a) * d).toFixed(1)}`; }).join(' ');
  return `<svg class="foe" viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="fg${spikes}" cx=".4" cy=".35"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="${color}"/></radialGradient></defs>
    <polygon points="${pts}" fill="${color}" opacity=".35"/><circle cx="50" cy="52" r="27" fill="url(#fg${spikes})"/><path d="M36 46l10 4M64 46l-10 4" stroke="#1a1030" stroke-width="3" stroke-linecap="round"/><circle cx="41" cy="54" r="4" fill="#1a1030"/><circle cx="59" cy="54" r="4" fill="#1a1030"/><circle cx="42" cy="53" r="1.3" fill="#fff"/><circle cx="60" cy="53" r="1.3" fill="#fff"/><path d="M42 66q8-5 16 0" stroke="#1a1030" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
}
function confetti(host) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('static')) return;
  const c = document.createElement('canvas'); c.className = 'confetti'; host.appendChild(c);
  const W = (c.width = innerWidth), H = (c.height = innerHeight), g = c.getContext('2d'); if (!g) return;
  const cols = ['#6d5dfc', '#14b8a6', '#e9b949', '#10b981', '#f472b6'];
  const P = Array.from({ length: 120 }, () => ({ x: W / 2 + (Math.random() - 0.5) * 120, y: H * 0.35, vx: (Math.random() - 0.5) * 14, vy: -Math.random() * 14 - 4, r: Math.random() * 6, c: cols[Math.floor(Math.random() * 5)], s: 4 + Math.random() * 5 }));
  const t0 = performance.now();
  const f = (t) => { const k = (t - t0) / 1500; if (k > 1 || !c.isConnected) { c.remove(); return; } g.clearRect(0, 0, W, H); g.globalAlpha = 1 - k * k; for (const p of P) { p.x += p.vx; p.y += p.vy; p.vy += 0.45; p.r += 0.2; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); g.restore(); } requestAnimationFrame(f); };
  requestAnimationFrame(f);
}

const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const strip = (h) => String(h || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const h3 = (s) => strip((/<h3>(.*?)<\/h3>/.exec(s?.html || '') || [])[1]);
const STEP_NAME = { learn: 'Reading', mcq: 'Multiple choice', input: 'Your answer', mn: 'Matching', sort: 'Sorting', fit: 'Fit the curve', sim: 'Simulation', lab: 'Lab', order: 'Put in order', tt: 'Truth table', code: 'Write code', predict: 'Predict the output' };
const TIPS = {
  learn: 'Read actively: before moving on, say the key idea in one sentence of your own.',
  mcq: 'Rule out the options you know are wrong first, then compare the ones left.',
  input: 'Work it out on paper first. Check units and signs before you submit.',
  mn: 'Start with the pairs you are sure of; the rest get easier.',
  sort: 'Look for the one property that separates the groups.',
  order: 'Find the first and last steps first, then fill the middle.',
  tt: 'Fill one column at a time, and work out the sub-expressions first.',
  fit: 'Move one slider at a time and watch which part of the curve changes.',
  sim: 'Change one parameter at a time and predict the result before you look.',
  lab: 'Change one parameter at a time and predict the result before you look.',
  code: 'Get a tiny version running first, then add the rest. Read the compiler messages carefully.',
  predict: 'Trace the program line by line and write down each variable as it changes.',
};
const isFormula = (t) => /\$|\\\(|\\\[|=/.test(t || '');

const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const TYPE_ICON = { quest: '📖', puzzle: '🧩', sim: '🔬', mission: '🕵️', boss: '👹', project: '🛠️', lab: '🧪' };

export function runLevel(root, world, level, opts) {
  const boss0 = level.type === 'boss';
  if (boss0 && !opts.hero) {
    root.innerHTML = `<div class="heropick" style="--wc:${world.color}"><button class="icon-btn quit" title="Back">✕</button>
      <small>Boss battle · ${esc(world.name)}</small><h2>${esc(level.title.replace('BOSS: ', ''))}</h2><p class="muted">Choose how you fight. Every class answers the same questions; each has one advantage.</p>
      <div class="heroes">${Object.entries(HEROES).map(([k, h]) => `<button class="hero" data-h="${k}" style="--hc:${h.color}"><svg viewBox="0 0 60 60" aria-hidden="true">${h.svg}</svg><b>${h.name}</b><small>${h.trait}</small><span>${h.perk}</span></button>`).join('')}</div>
      <p class="small muted">${level.steps.length} questions · ${level.hearts || 3} hearts · ${level.time || 90} s per question · lifelines: 50/50, +15 s, hint</p></div>`;
    root.querySelector('.quit').onclick = () => opts.onExit();
    root.querySelectorAll('.hero').forEach((b) => { b.onclick = () => runLevel(root, world, level, { ...opts, hero: b.dataset.h }); });
    return;
  }
  return play(root, world, level, opts);
}

function play(root, world, level, opts) {
  let { onExit, onDone, course } = opts;
  const hero = HEROES[opts.hero] || null, beforeBadges = opts.allWorlds ? badges(store.get(), opts.allWorlds).filter((b) => b.got).map((b) => b.title) : [], beforeOpen = opts.unlockedIds?.() || [];
  const t0 = Date.now(), xpTodayBefore = todayXP(store.get());
  const boss = level.type === 'boss';
  const steps = (boss ? shuffle(level.steps) : level.steps).map((s) => resolveStep(s));
  const maxHearts = (level.hearts || 3) + (opts.hero === 'knight' ? 1 : 0);
  const life = { fifty: 1, time: 1, hint: opts.hero === 'mage' ? 2 : 1 }; let left = 0, streak = 0, firstRight = 0, graded = 0;
  const qs = new URLSearchParams(location.search);
  // resume where the student left off (not for bosses: their questions are shuffled and scored as one fight)
  let idx = qs.has('preview') ? Math.min(+qs.get('step') || 0, steps.length - 1) : !boss && opts.startAt > 0 ? Math.min(opts.startAt, steps.length - 1) : 0, hearts = maxHearts, mistakes = 0, xpGained = 0, timer = null, finished = false;

  const ws = !boss && level.type !== 'project';
  const goals = [...new Set(level.steps.filter((x) => x.type === 'learn').map(h3).filter(Boolean))];
  const formulas = (world.flashcards || []).filter((c) => isFormula(c.back)).slice(0, 10);
  const core = `${level.problem ? `<div class="problem"><div class="ptitle">🧩 Problem</div>${rich(level.problem)}<div class="trail"></div></div>` : ''}
      <main class="stage"></main>
      <footer class="fb"><div class="fbmsg"></div><div class="fbbtns"></div></footer>`;
  root.innerHTML = `
    <div class="runner ${boss ? 'boss' : ''} ${ws ? 'ws' : ''}" style="--wc:${world.color}">
      <header class="rhead">
        <button class="icon-btn quit" title="Quit">✕</button>
        ${ws ? `<div class="rtitle"><small>${esc(world.name)}</small><b>${esc(level.title)}</b></div>` : ''}
        <div class="bar"><div class="fill"></div></div>
        <div class="hud"></div>
        ${ws ? `<button class="icon-btn wstog" data-t="l" aria-label="Lesson outline">${icon('layers')}</button><button class="icon-btn wstog" data-t="r" aria-label="Study helper">${icon('hint')}</button>` : ''}
      </header>
      ${boss ? `<div class="arena2"><div class="fighter me" style="--hc:${hero?.color || '#3b82f6'}"><svg viewBox="0 0 60 60" aria-hidden="true">${hero?.svg || HEROES.knight.svg}</svg><div><b>You · ${hero?.name || 'Hero'}</b><div class="hp"><i class="hph"></i></div><small class="hpt"></small></div></div>
        <div class="vs"><svg viewBox="0 0 64 52" aria-hidden="true">${EMBLEM[course?.id] || EMBLEM.math251}</svg><span class="clock"></span></div>
        <div class="fighter foeb"><div><b>${esc(level.title.replace('BOSS: ', ''))}</b><div class="hp foe-hp"><i class="hpf"></i></div><small class="hpft"></small></div>${foeSVG(level.title, world.color)}</div></div>
        <div class="lifelines"><button class="ll" data-l="fifty">50/50</button><button class="ll" data-l="time">+15 s</button><button class="ll" data-l="hint">Hint</button></div>` : ''}
      ${ws ? `<div class="wsgrid"><aside class="wsl" aria-label="Lesson outline">
          ${goals.length ? `<section><h4>${icon('target')} Objectives</h4><ul class="wsgoals">${goals.map((g) => `<li>${esc(g)}</li>`).join('')}</ul></section>` : ''}
          <section><h4>${icon('layers')} Sections</h4><ol class="wssteps"></ol></section>
          <section><h4>${icon('cards')} Flashcards</h4><p class="small muted">${(world.flashcards || []).length} cards for ${esc(world.name)}.</p><a class="btn ghost sm" href="#/cards/${world.id}">Study this world's cards</a></section>
        </aside>
        <div class="wsc">${core}</div>
        <aside class="wsr" aria-label="Study helper"><div class="wshelp"></div>
          ${formulas.length ? `<section><h4>${icon('book')} Key facts &amp; formulas</h4>${formulas.map((c) => `<details class="wsf"><summary>${rich(c.front)}</summary><div>${rich(c.back)}</div></details>`).join('')}</section>` : ''}
          <section class="wsai"><h4>${icon('chip')} AI tutor</h4><textarea disabled placeholder="Coming later"></textarea><p class="small muted">${TUTOR_ENABLED ? '' : 'Not available yet. Everything in this panel comes from your course notes. It is not AI.'}</p></section>
        </aside></div>` : core}
    </div>`;
  const $ = (s) => root.querySelector(s);
  const stage = $('.stage'), fb = $('.fb'), fbmsg = $('.fbmsg'), fbbtns = $('.fbbtns'), hud = $('.hud');
  $('.quit').onclick = () => { stopTimer(); onExit(); };
  root.querySelectorAll('.wstog').forEach((b) => { b.onclick = () => { const r = $('.runner'), k = `open-${b.dataset.t}`, on = !r.classList.contains(k); r.classList.remove('open-l', 'open-r'); r.classList.toggle(k, on); }; });
  let answered = false, hintShown = false;
  function side() {
    if (!ws) return;
    const ol = $('.wssteps');
    ol.innerHTML = steps.map((x, i) => `<li class="${i < idx ? 'done' : i === idx ? 'cur' : ''}">${x.type === 'learn' && i < idx ? `<button class="linkish" data-i="${i}">${esc(h3(x) || 'Reading')}</button>` : `<span>${esc((x.type === 'learn' && h3(x)) || STEP_NAME[x.type] || 'Activity')}</span>`}</li>`).join('');
    ol.querySelectorAll('[data-i]').forEach((b) => { b.onclick = () => review(+b.dataset.i); });
    const step = steps[idx]; if (!step) return;
    const help = $('.wshelp');
    help.innerHTML = `<section><h4>${icon('hint')} Study helper <span class="wsoff">offline · not AI</span></h4>
      ${step.hint ? (hintShown ? `<div class="wshint">${rich(step.hint)}</div>` : '<button class="btn ghost sm wsbtn" data-a="hint">Show a hint</button>') : ''}
      ${answered && step.explain ? `<div class="wsexp"><b>Why</b>${rich(step.explain)}</div>` : !answered && step.type !== 'learn' && step.explain ? '<p class="small muted">The full explanation appears here once you have answered.</p>' : ''}
      <p class="wstip"><b>Tip.</b> ${TIPS[step.type] || TIPS.learn}</p></section>`;
    help.querySelector('[data-a=hint]')?.addEventListener('click', () => { hintShown = true; side(); });
  }
  function review(i) {
    const el = STEP_TYPES.learn(steps[i], ctx).el;
    stage.innerHTML = `<div class="wsreview">${icon('book')} Reviewing an earlier section</div>`; stage.appendChild(el);
    buttons([['Back to where I was', () => { stage.innerHTML = ''; stage.appendChild(cur.el); restore(); }, 'primary']]);
    window.scrollTo(0, 0);
  }
  let restore = () => {};

  const keyHandler = (e) => {
    if (e.target.tagName === 'TEXTAREA' || (e.target.closest && e.target.closest('.cpg, .stepper'))) return;
    if (e.target.tagName === 'INPUT' && e.key !== 'Enter') return;
    if (e.key === 'Enter') { const b = fbbtns.querySelector('button.primary:not([disabled])'); if (b && e.target.tagName !== 'INPUT') { e.preventDefault(); b.click(); } }
    else cur?.keys?.(e.key);
  };
  document.addEventListener('keydown', keyHandler);
  const cleanup = () => { document.removeEventListener('keydown', keyHandler); stopTimer(); };
  const exitOrig = onExit; onExit = () => { cleanup(); exitOrig(); };
  void onDone;

  let cur = null, attempts = 0;

  function drawHud() {
    $('.fill').style.width = `${(idx / steps.length) * 100}%`;
    if (boss) {
      hud.innerHTML = `<span class="hearts">${'❤️'.repeat(Math.max(0, hearts))}${'🖤'.repeat(Math.max(0, maxHearts - hearts))}</span>`;
      $('.hph').style.width = `${(hearts / maxHearts) * 100}%`; $('.hpt').textContent = `${hearts} / ${maxHearts} hearts`;
      $('.hpf').style.width = `${100 - (idx / steps.length) * 100}%`; $('.hpft').textContent = `${steps.length - idx} / ${steps.length} HP`;
      root.querySelectorAll('.ll').forEach((b) => { const k = b.dataset.l, st = steps[idx]; b.disabled = !life[k] || !cur || cur.auto || answeredNow || (k === 'fifty' && !cur.eliminate) || (k === 'hint' && !st?.hint && !cur.eliminate); b.dataset.n = life[k]; });
    } else hud.innerHTML = `<span class="xp-chip">+${xpGained} XP</span>`;
  }

  let tickShow = () => {}, answeredNow = false;
  root.querySelectorAll('.ll').forEach((b) => { b.onclick = () => {
    const k = b.dataset.l; if (!life[k] || !cur) return; life[k]--;
    if (k === 'fifty') cur.eliminate?.(2);
    if (k === 'time') { left += 15; tickShow(); }
    if (k === 'hint') { const st = steps[idx]; if (st.hint) { fb.className = 'fb warn'; fbmsg.innerHTML = `<div class="fbt">Hint</div><div class="fbx">${rich(st.hint)}</div>`; } else cur.eliminate?.(1); }
    sfx('right'); drawHud();
  }; });
  function stopTimer() { if (timer) clearInterval(timer); timer = null; }
  function startTimer() {
    stopTimer(); if (!boss) return;
    left = level.time || 90;
    const show = () => { const c = root.querySelector('.clock'); if (c) { c.textContent = `⏱ ${left}s`; c.classList.toggle('low', left <= 10); } };
    show();
    tickShow = show;
    timer = setInterval(() => { left--; show(); if (left <= 0) { stopTimer(); judge({ ok: false, msg: '⏱ Time is up!' }); } }, 1000);
  }

  function buttons(list) {
    fbbtns.innerHTML = '';
    for (const [label, fn, cls = ''] of list) {
      const b = document.createElement('button'); b.className = `btn ${cls}`; b.textContent = label; b.onclick = fn; fbbtns.appendChild(b);
    }
    if (!list[0]?.[0]?.startsWith('Back to where')) lastBtns = [...fbbtns.childNodes];
  }
  const ctx = {
    ready: (on) => { const b = fbbtns.querySelector('.check'); if (b) b.disabled = !on; },
    submit: () => { const b = fbbtns.querySelector('.check'); if (b && !b.disabled) b.click(); },
  };

  function show() {
    drawHud();
    if (idx >= steps.length) return finish(true);
    if (!opts.noTrack) store.touch(level.id, idx, steps.length);
    const step = steps[idx];
    root.__step = step; // used by the self-test
    attempts = 0; answered = false; hintShown = false; answeredNow = false;
    fb.className = 'fb'; fbmsg.innerHTML = '';
    cur = STEP_TYPES[step.type](step, ctx);
    stage.innerHTML = ''; stage.appendChild(cur.el);
    stage.scrollTop = 0; window.scrollTo(0, 0);
    if (cur.auto) buttons([['Continue', next, 'primary']]);
    else { buttons([['Check', check, 'primary check']]); ctx.ready(step.type === 'fit' || step.type === 'sim' || step.type === 'lab'); }
    requestAnimationFrame(() => cur.after?.());
    if (!cur.auto) startTimer();
    if (boss) drawHud();
    const saved = [...fbbtns.childNodes]; restore = () => { if (!answered) fbbtns.replaceChildren(...saved); else fbbtns.replaceChildren(...lastBtns); };
    side();
  }
  let lastBtns = [];

  function check() {
    const res = cur.check();
    if (res.retryable) { fb.className = 'fb warn'; fbmsg.innerHTML = rich(res.msg); return; }
    judge(res);
  }

  function judge(res) {
    stopTimer();
    const step = steps[idx];
    attempts++; answeredNow = true;
    if (attempts === 1) { store.record(world.id, res.ok); graded++; if (res.ok) firstRight++; }
    cur.lock?.();
    stage.classList.remove('glow-good', 'glow-bad'); void stage.offsetWidth; stage.classList.add(res.ok ? 'glow-good' : 'glow-bad');
    if (res.ok) {
      sfx('right');
      streak = attempts === 1 ? streak + 1 : 0;
      const gain = Math.round((attempts === 1 ? 10 : 5) * (opts.hero === 'archer' && streak >= 2 ? 1.5 : 1)); xpGained += gain; store.addXP(gain); drawHud();
      stage.insertAdjacentHTML('beforeend', `<span class="xppop">+${gain} XP${opts.hero === 'archer' && streak >= 2 ? ' · streak ×1.5' : ''}</span>`);
      if (boss) { const f = root.querySelector('.foeb'); f?.classList.remove('hit'); void f?.offsetWidth; f?.classList.add('hit'); }
      fb.className = 'fb good';
      fbmsg.innerHTML = `<div class="fbt">✅ ${['Correct!', 'Nice!', 'Spot on!', 'Brilliant!'][Math.floor(Math.random() * 4)]} <small>+${gain} XP</small></div>${step.explain && step.type !== 'fit' && step.type !== 'sim' ? `<div class="fbx">${rich(step.explain)}</div>` : step.explain ? `<div class="fbx">${rich(step.explain)}</div>` : ''}`;
      if (step.trail) addTrail(step.trail);
      buttons([['Continue', next, 'primary']]);
      answered = true; side();
      return;
    }
    sfx('wrong');
    mistakes++; streak = 0;
    if (boss) {
      hearts--; drawHud();
      { const f = root.querySelector('.fighter.me'); f?.classList.remove('hit'); void f?.offsetWidth; f?.classList.add('hit'); }
      cur.reveal?.();
      fb.className = 'fb bad';
      fbmsg.innerHTML = `<div class="fbt">💥 Ouch! You lost a heart.</div>${res.msg ? `<div class="fbx">${rich(res.msg)}</div>` : ''}<div class="fbx"><b>Answer:</b> ${cur.answer}</div>${step.explain ? `<div class="fbx">${rich(step.explain)}</div>` : ''}`;
      buttons([[hearts > 0 ? 'Continue' : 'See result', hearts > 0 ? next : () => finish(false), 'primary']]);
      answered = true;
      return;
    }
    fb.className = 'fb bad';
    fbmsg.innerHTML = `<div class="fbt">Not quite. Here's why</div>${res.msg ? `<div class="fbx">${rich(res.msg)}</div>` : '<div class="fbx">Check your working against the lesson, then try again.</div>'}`;
    const learnBefore = ws ? steps.slice(0, idx).map((x, i) => (x.type === 'learn' ? i : -1)).filter((i) => i >= 0).pop() : undefined;
    const list = [['Try again', () => { fb.className = 'fb'; fbmsg.innerHTML = ''; cur.reset?.(); buttons([['Check', check, 'primary check']]); ctx.ready(step.type !== 'mcq'); }, 'primary']];
    if (attempts >= 2) list.unshift(['Show me', () => revealAnswer(step), 'ghost']);
    if (learnBefore !== undefined) list.unshift(['Review the lesson', () => review(learnBefore), 'ghost']);
    buttons(list);
  }

  function revealAnswer(step) {
    cur.reveal?.(); cur.lock?.();
    fb.className = 'fb reveal';
    fbmsg.innerHTML = `<div class="fbt">📘 Here's how</div><div class="fbx"><b>Answer:</b> ${cur.answer}</div>${step.explain ? `<div class="fbx">${rich(step.explain)}</div>` : ''}`;
    if (step.trail) addTrail(step.trail);
    buttons([['Got it, continue', next, 'primary']]);
    answered = true; side();
  }

  function addTrail(t) {
    const tr = root.querySelector('.trail'); if (!tr) return;
    tr.insertAdjacentHTML('beforeend', `<div class="trow">${rich(t)}</div>`);
  }

  function next() { idx++; show(); }

  function finish(won) {
    if (finished) return; finished = true;
    cleanup();
    let stars = 0;
    if (won) {
      stars = boss ? Math.min(3, hearts) : mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
      const bonus = boss ? 50 : 20; xpGained += bonus; store.addXP(bonus);
      store.completeLevel(level.id, stars, (Date.now() - t0) / 1000);
    } else sfx('lose');
    const secs = Math.round((Date.now() - t0) / 1000), acc = graded ? Math.round((firstRight / graded) * 100) : null;
    const newBadges = opts.allWorlds ? badges(store.get(), opts.allWorlds).filter((b) => b.got && !beforeBadges.includes(b.title)) : [];
    if (opts.allWorlds) store.noteBadges(badges(store.get(), opts.allWorlds).filter((b) => b.got).map((b) => b.title)); // earned-on dates
    const newOpen = (opts.unlockedIds?.() || []).filter((id) => !beforeOpen.includes(id)).map((id) => opts.allWorlds.find((w) => w.id === id)).filter(Boolean);
    // one sound per moment, played in turn: lesson complete, then the biggest extra (daily goal, unlock, badge)
    if (won) sfxSequence(['win', xpTodayBefore < DAILY_GOAL && todayXP(store.get()) >= DAILY_GOAL ? 'goal' : null, newOpen.length ? 'unlock' : null, newBadges.length ? 'badge' : null].filter(Boolean));
    const li = world.levels.indexOf(level), nextL = world.levels[li + 1], nextW = newOpen[0];
    const nextHref = won ? (nextL ? `#/play/${nextL.id}` : nextW ? `#/w/${nextW.id}` : null) : null;
    root.innerHTML = `
      <div class="result r2" style="--wc:${world.color}">
        <div class="rbadge ${won ? 'win' : 'lose'}">${icon(won ? (boss ? 'trophy' : 'check') : 'swords')}</div>
        <small class="rkick">${esc(world.name)} · ${esc(level.title)}</small>
        <h2>${won ? (boss ? 'Boss defeated!' : 'Quest complete!') : 'The boss won this time'}</h2>
        ${won ? `<div class="stars">${[1, 2, 3].map((s) => `<span class="${s <= stars ? 'on' : ''}">★</span>`).join('')}</div>` : '<p>Review the flashcards and lessons, then come back stronger. Every attempt builds memory.</p>'}
        <div class="rstats"><div><b class="earned">+${xpGained}</b><span>XP earned</span></div><div><b>${acc === null ? '—' : acc + '%'}</b><span>first-try accuracy</span></div><div><b>${secs >= 60 ? `${Math.floor(secs / 60)}m ${secs % 60}s` : `${secs}s`}</b><span>time</span></div>${hero ? `<div><b>${hero.name}</b><span>class</span></div>` : ''}</div>
        ${won && mistakes ? `<p class="muted">${mistakes} mistake${mistakes > 1 ? 's' : ''}. Replay for 3 stars!</p>` : ''}
        ${newBadges.length ? `<div class="rnew"><h3>${icon('trophy')} New achievement${newBadges.length > 1 ? 's' : ''}</h3>${newBadges.map((b) => `<div class="rchip">${icon(b.icon)}<b>${esc(b.title)}</b><span>${esc(b.desc)} · ${b.rarity}</span></div>`).join('')}</div>` : ''}
        ${newOpen.length ? `<div class="rnew"><h3>${icon('map')} Unlocked</h3>${newOpen.map((w) => `<div class="rchip">${w.icon}<b>World ${w.num}: ${esc(w.name)}</b><span>Now open on the map</span></div>`).join('')}</div>` : ''}
        ${nextHref ? `<p class="rnext">Next: <b>${esc(nextL ? nextL.title : `World ${nextW.num}: ${nextW.name}`)}</b></p>` : ''}
        <div class="rbtns">
          <button class="btn ghost again">${won ? 'Replay' : 'Try again'}</button>
          <a class="btn ghost" href="#/map">${icon('map')} Back to map</a>
          ${nextHref ? `<a class="btn ghost" href="#/w/${world.id}">World</a><a class="btn primary nextb" href="${nextHref}">Next ${icon('play')}</a>` : ''}
          <button class="btn ${nextHref ? 'ghost' : 'primary'} cont">${nextHref ? 'Done' : 'Continue'}</button>
        </div>
      </div>`;
    if (won) confetti(root.querySelector('.r2'));
    root.querySelector('.again').onclick = () => runLevel(root, world, level, { ...opts, onExit: exitOrig, hero: null });
    root.querySelectorAll('.r2 a').forEach((a2) => a2.addEventListener('click', () => { try { opts.onLeave?.(); } catch { /* ignore */ } }));
    root.querySelector('.cont').onclick = () => onDone(won);
    try { opts.afterResult?.(root.querySelector('.r2'), { won, xp: xpGained, level, world }); } catch (e) { console.warn(e); }
  }

  show();
}
