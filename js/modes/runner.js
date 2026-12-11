// Plays a level: quest / puzzle / sim / mission (learn-by-doing with retries) and boss battles (hearts + timer).
import { rich } from '../engine/tex.js';
import { store } from '../engine/store.js';
import { STEP_TYPES, resolveStep } from './steps.js';
import { sfx } from '../engine/sfx.js';
import { icon } from '../ui/icons.js';
import { TUTOR_ENABLED } from '../net/tutor.js';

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

export function runLevel(root, world, level, { onExit, onDone, course }) {
  const t0 = Date.now();
  const boss = level.type === 'boss';
  const steps = (boss ? shuffle(level.steps) : level.steps).map((s) => resolveStep(s));
  const maxHearts = level.hearts || 3;
  const qs = new URLSearchParams(location.search);
  let idx = qs.has('preview') ? Math.min(+qs.get('step') || 0, steps.length - 1) : 0, hearts = maxHearts, mistakes = 0, xpGained = 0, timer = null, finished = false;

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
      ${boss ? `<div class="boss-banner"><div class="boss-face">👹</div><div><b>${level.title.replace('BOSS: ', '')}</b><div class="boss-hp"><div></div></div></div></div>` : ''}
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

  let cur = null, attempts = 0;

  function drawHud() {
    $('.fill').style.width = `${(idx / steps.length) * 100}%`;
    if (boss) {
      hud.innerHTML = `<span class="hearts">${'❤️'.repeat(hearts)}${'🖤'.repeat(maxHearts - hearts)}</span><span class="clock"></span>`;
      const hp = root.querySelector('.boss-hp div'); if (hp) hp.style.width = `${100 - (idx / steps.length) * 100}%`;
    } else hud.innerHTML = `<span class="xp-chip">+${xpGained} XP</span>`;
  }

  function stopTimer() { if (timer) clearInterval(timer); timer = null; }
  function startTimer() {
    stopTimer(); if (!boss) return;
    let left = level.time || 90;
    const show = () => { const c = hud.querySelector('.clock'); if (c) { c.textContent = `⏱ ${left}s`; c.classList.toggle('low', left <= 10); } };
    show();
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
    const step = steps[idx];
    root.__step = step; // used by the self-test
    attempts = 0; answered = false; hintShown = false;
    fb.className = 'fb'; fbmsg.innerHTML = '';
    cur = STEP_TYPES[step.type](step, ctx);
    stage.innerHTML = ''; stage.appendChild(cur.el);
    stage.scrollTop = 0; window.scrollTo(0, 0);
    if (cur.auto) buttons([['Continue', next, 'primary']]);
    else { buttons([['Check', check, 'primary check']]); ctx.ready(step.type === 'fit' || step.type === 'sim' || step.type === 'lab'); }
    requestAnimationFrame(() => cur.after?.());
    if (!cur.auto) startTimer();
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
    attempts++;
    if (attempts === 1) store.record(world.id, res.ok);
    cur.lock?.();
    if (res.ok) {
      sfx('right');
      const gain = attempts === 1 ? 10 : 5; xpGained += gain; store.addXP(gain); drawHud();
      fb.className = 'fb good';
      fbmsg.innerHTML = `<div class="fbt">✅ ${['Correct!', 'Nice!', 'Spot on!', 'Brilliant!'][Math.floor(Math.random() * 4)]} <small>+${gain} XP</small></div>${step.explain && step.type !== 'fit' && step.type !== 'sim' ? `<div class="fbx">${rich(step.explain)}</div>` : step.explain ? `<div class="fbx">${rich(step.explain)}</div>` : ''}`;
      if (step.trail) addTrail(step.trail);
      buttons([['Continue', next, 'primary']]);
      answered = true; side();
      return;
    }
    sfx('wrong');
    mistakes++;
    if (boss) {
      hearts--; drawHud();
      cur.reveal?.();
      fb.className = 'fb bad';
      fbmsg.innerHTML = `<div class="fbt">💥 Ouch! You lost a heart.</div>${res.msg ? `<div class="fbx">${rich(res.msg)}</div>` : ''}<div class="fbx"><b>Answer:</b> ${cur.answer}</div>${step.explain ? `<div class="fbx">${rich(step.explain)}</div>` : ''}`;
      buttons([[hearts > 0 ? 'Continue' : 'See result', hearts > 0 ? next : () => finish(false), 'primary']]);
      answered = true;
      return;
    }
    fb.className = 'fb bad';
    fbmsg.innerHTML = `<div class="fbt">❌ Not quite.</div>${res.msg ? `<div class="fbx">💡 ${rich(res.msg)}</div>` : ''}`;
    const list = [['Try again', () => { fb.className = 'fb'; fbmsg.innerHTML = ''; cur.reset?.(); buttons([['Check', check, 'primary check']]); ctx.ready(step.type !== 'mcq'); }, 'primary']];
    if (attempts >= 2) list.unshift(['Show me', () => revealAnswer(step), 'ghost']);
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
      stars = boss ? hearts : mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;
      const bonus = boss ? 50 : 20; xpGained += bonus; store.addXP(bonus);
      store.completeLevel(level.id, stars, (Date.now() - t0) / 1000);
      sfx('win');
    } else sfx('lose');
    root.innerHTML = `
      <div class="result" style="--wc:${world.color}">
        <div class="big">${won ? (boss ? '🏆' : TYPE_ICON[level.type]) : '💀'}</div>
        <h2>${won ? (boss ? 'Boss defeated!' : 'Level complete!') : 'The boss won this time'}</h2>
        ${won ? `<div class="stars">${[1, 2, 3].map((s) => `<span class="${s <= stars ? 'on' : ''}">★</span>`).join('')}</div>` : '<p>Review the flashcards and lessons, then come back stronger. Every attempt builds memory.</p>'}
        <p class="earned">+${xpGained} XP</p>
        ${won && mistakes ? `<p class="muted">${mistakes} mistake${mistakes > 1 ? 's' : ''}. Replay for 3 stars!</p>` : ''}
        <div class="rbtns">
          <button class="btn ghost again">${won ? 'Replay' : 'Try again'}</button>
          <button class="btn primary cont">Continue</button>
        </div>
      </div>`;
    root.querySelector('.again').onclick = () => runLevel(root, world, level, { onExit: exitOrig, onDone });
    root.querySelector('.cont').onclick = () => onDone(won);
  }

  show();
}
