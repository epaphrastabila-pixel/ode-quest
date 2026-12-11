// Plays a level: quest / puzzle / sim / mission (learn-by-doing with retries) and boss battles (hearts + timer).
import { rich } from '../engine/tex.js';
import { store } from '../engine/store.js';
import { STEP_TYPES, resolveStep } from './steps.js';
import { sfx } from '../engine/sfx.js';

const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const TYPE_ICON = { quest: '📖', puzzle: '🧩', sim: '🔬', mission: '🕵️', boss: '👹', project: '🛠️', lab: '🧪' };

export function runLevel(root, world, level, { onExit, onDone }) {
  const t0 = Date.now();
  const boss = level.type === 'boss';
  const steps = (boss ? shuffle(level.steps) : level.steps).map((s) => resolveStep(s));
  const maxHearts = level.hearts || 3;
  const qs = new URLSearchParams(location.search);
  let idx = qs.has('preview') ? Math.min(+qs.get('step') || 0, steps.length - 1) : 0, hearts = maxHearts, mistakes = 0, xpGained = 0, timer = null, finished = false;

  root.innerHTML = `
    <div class="runner ${boss ? 'boss' : ''}" style="--wc:${world.color}">
      <header class="rhead">
        <button class="icon-btn quit" title="Quit">✕</button>
        <div class="bar"><div class="fill"></div></div>
        <div class="hud"></div>
      </header>
      ${boss ? `<div class="boss-banner"><div class="boss-face">👹</div><div><b>${level.title.replace('BOSS: ', '')}</b><div class="boss-hp"><div></div></div></div></div>` : ''}
      ${level.problem ? `<div class="problem"><div class="ptitle">🧩 Problem</div>${rich(level.problem)}<div class="trail"></div></div>` : ''}
      <main class="stage"></main>
      <footer class="fb"><div class="fbmsg"></div><div class="fbbtns"></div></footer>
    </div>`;
  const $ = (s) => root.querySelector(s);
  const stage = $('.stage'), fb = $('.fb'), fbmsg = $('.fbmsg'), fbbtns = $('.fbbtns'), hud = $('.hud');
  $('.quit').onclick = () => { stopTimer(); onExit(); };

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
    attempts = 0;
    fb.className = 'fb'; fbmsg.innerHTML = '';
    cur = STEP_TYPES[step.type](step, ctx);
    stage.innerHTML = ''; stage.appendChild(cur.el);
    stage.scrollTop = 0; window.scrollTo(0, 0);
    if (cur.auto) buttons([['Continue', next, 'primary']]);
    else { buttons([['Check', check, 'primary check']]); ctx.ready(step.type === 'fit' || step.type === 'sim' || step.type === 'lab'); }
    requestAnimationFrame(() => cur.after?.());
    if (!cur.auto) startTimer();
  }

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
