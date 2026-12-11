// Duel Arena (1v1 vs a classmate over Supabase, or offline practice vs a Ghost) and the class leaderboard.
import { rich } from '../engine/tex.js';
import { course, courses, courseOfWorld } from '../content/index.js';
import { store } from '../engine/store.js';
import { sfx } from '../engine/sfx.js';
import { STEP_TYPES } from './steps.js';
import * as online from '../net/online.js';
import { skeleton, buddyBoard, unavailableBoard, withTimeout } from '../ui/leader.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const POLL_MS = 2000;
const errMsg = (e) => esc(e?.message || String(e));

// ============================== lobby ==============================
export function runArena(root, { header, bindTop, go, worlds }) {
  const cfg = online.getConfig(), prof = online.getProfile(), ready = online.isConfigured();
  let cleanup = () => {};
  root.innerHTML = `${header('#/')}
    <section class="arena">
      <h1>⚔️ Duel Arena</h1>
      <p class="muted">Same questions, same time limit: right answers score 100 points, plus up to 50 for speed.</p>
      ${ready ? `
      <div class="card">
        <h3>👤 Your player card</h3>
        <label>Name <input class="tin pname" maxlength="24" placeholder="e.g. Kofi A." value="${esc(prof.name)}"></label>
        <label>Class code <small class="muted">(optional, shared with your classmates: e.g. MATH251-B)</small><input class="tin pcls" maxlength="24" placeholder="leave empty for global" value="${esc(prof.cls)}"></label>
        <div class="row"><button class="btn primary psave">Save</button><a class="btn ghost" href="#/board">🏆 Leaderboard</a></div>
        <div class="msg pmsg"></div>
      </div>
      <div class="card">
        <h3>🆕 Create a duel</h3>
        <label>Topic <select class="tin wsel">${worlds.map((w) => `<option value="${w.id}">${w.icon} World ${w.num}: ${esc(w.name)}</option>`).join('')}<option value="${online.mixId(course)}">🌍 Whole course (mixed)</option></select></label>
        <button class="btn primary create">Create &amp; get a code</button>
        <div class="msg cmsg"></div>
      </div>
      <div class="card">
        <h3>🔑 Join a duel</h3>
        <div class="row"><input class="tin code-in" maxlength="5" placeholder="CODE" autocapitalize="characters" autocomplete="off"><button class="btn primary join">Join</button></div>
        <div class="msg jmsg"></div>
      </div>` : `
      <div class="card warnc"><h3>🌐 Online play is not set up yet</h3><p>Ask your class rep for the game's Supabase details, or set it up yourself (5 minutes, free) using <b>supabase/README.md</b> in the game folder. Until then you can practise against the Ghost below.</p></div>`}
      <div class="card">
        <h3>👻 Practice vs Ghost <small class="muted">(offline)</small></h3>
        <p class="muted small">A bot that answers like an average student. Good warm-up before a real duel.</p>
        <label>Topic <select class="tin gsel">${worlds.map((w) => `<option value="${w.id}">${w.icon} World ${w.num}: ${esc(w.name)}</option>`).join('')}<option value="${online.mixId(course)}">🌍 Whole course (mixed)</option></select></label>
        <button class="btn ghost ghostgo">Start practice duel</button>
      </div>
      <details class="card setup" ${ready ? '' : 'open'}>
        <summary><b>⚙️ Online setup</b> ${ready ? `<small class="muted">· connected to ${esc(new URL(cfg.url).host)}</small>` : ''}</summary>
        <p class="small muted">Supabase dashboard → Project Settings → API. Paste the <b>Project URL</b> and the <b>anon / publishable</b> key (never the secret key).</p>
        <label>Project URL <input class="tin surl" placeholder="https://xxxx.supabase.co" value="${esc(cfg.fromFile ? '' : cfg.url)}"></label>
        <label>Anon / publishable key <input class="tin skey" placeholder="eyJ… or sb_publishable_…" value="${esc(cfg.fromFile ? '' : cfg.key)}"></label>
        <div class="row"><button class="btn primary ssave">Save &amp; connect</button></div>
        <div class="msg smsg"></div>
      </details>
    </section>`;
  bindTop();
  const $ = (s) => root.querySelector(s);
  const busy = async (btn, out, fn) => {
    btn.disabled = true; out.classList.remove('good', 'bad'); out.textContent = '⏳ …';
    try { await fn(); } catch (e) { out.classList.add('bad'); out.innerHTML = `⚠️ ${errMsg(e)}`; } finally { btn.disabled = false; }
  };
  const needName = () => { const p = online.getProfile(); if (!p.name) throw new online.OnlineError('Save your name first (player card above).'); };

  $('.ghostgo').onclick = () => playDuel(root, { header, bindTop, go, mode: 'ghost', world: $('.gsel').value });
  $('.ssave').onclick = () => busy($('.ssave'), $('.smsg'), async () => {
    online.setConfig({ url: $('.surl').value, key: $('.skey').value });
    if (!online.isConfigured()) { $('.smsg').textContent = 'Cleared.'; return runArena(root, { header, bindTop, go, worlds }); }
    await online.leaderboard('', 1); // proves: URL + key + anonymous sign-in + schema all work
    $('.smsg').classList.add('good'); $('.smsg').textContent = '✅ Connected!';
    setTimeout(() => runArena(root, { header, bindTop, go, worlds }), 600);
  });
  if (!ready) return cleanup;

  $('.psave').onclick = () => busy($('.psave'), $('.pmsg'), async () => {
    online.setProfile({ name: $('.pname').value, cls: $('.pcls').value });
    await online.syncPlayer({ loud: true });
    $('.pmsg').classList.add('good'); $('.pmsg').textContent = '✅ Saved. Your XP now shows on the leaderboard.';
  });
  $('.create').onclick = () => busy($('.create'), $('.cmsg'), async () => {
    needName(); await online.syncPlayer({ loud: true });
    const d = await online.createDuel($('.wsel').value, 5);
    waitingRoom(root, { header, bindTop, go, duel: d });
  });
  const join = () => busy($('.join'), $('.jmsg'), async () => {
    needName();
    const code = $('.code-in').value.trim().toUpperCase();
    if (code.length !== 5) throw new online.OnlineError('Codes have 5 characters.');
    await online.syncPlayer({ loud: true });
    const d = await online.joinDuel(code);
    playDuel(root, { header, bindTop, go, mode: 'online', duel: d });
  });
  $('.join').onclick = join;
  $('.code-in').onkeydown = (e) => { if (e.key === 'Enter') join(); };
  return cleanup;
}

// ============================== waiting room ==============================
function waitingRoom(root, opts) {
  const { header, bindTop, go, duel } = opts;
  root.innerHTML = `${header('#/arena')}
    <section class="arena center">
      <h2>Share this code with your opponent</h2>
      <div class="bigcode">${esc(duel.code)}</div>
      <p class="muted">Topic: ${esc(topicName(duel.world))} · ${duel.rounds} questions</p>
      <p class="wait">⏳ Waiting for someone to join…</p>
      <div class="msg wmsg"></div>
      <button class="btn ghost cancel">Cancel</button>
    </section>`;
  bindTop();
  let alive = true;
  root.querySelector('.cancel').onclick = () => { alive = false; go('#/arena'); };
  window.addEventListener('hashchange', () => { alive = false; }, { once: true });
  (async function poll() {
    while (alive) {
      await sleep(POLL_MS);
      if (!alive) return;
      try {
        const d = await online.duelState(duel.code);
        root.querySelector('.wmsg').textContent = '';
        if (d.status !== 'waiting') { alive = false; sfx('right'); return playDuel(root, { ...opts, mode: 'online', duel: d }); }
      } catch (e) { const m = root.querySelector('.wmsg'); if (m) { m.classList.add('bad'); m.innerHTML = `⚠️ ${errMsg(e)} (retrying…)`; } }
    }
  })();
}

// ============================== the duel itself ==============================
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function topicName(id) {
  const c = courses.find((x) => online.mixId(x) === id);
  if (c) return `${c.code}: whole course`;
  const w = online.duelPool(id)[0]?.world; return w ? `${courseOfWorld(id)?.code} · World ${w.num}: ${w.name}` : id;
}

// Opponent providers share one shape: push(my progress) and pull() → duel JSON (as returned by the server)
function onlineOpponent(duel) {
  let pending = null, last = duel;
  return {
    you: duel.you,
    async push(p) { pending = p; return this.flush(); },
    async flush() { if (!pending) return last; const p = pending; last = await online.submitDuel(duel.code, p); if (pending === p) pending = null; return last; },
    async pull() { if (pending) return this.flush(); last = await online.duelState(duel.code); return last; },
  };
}
function ghostOpponent(rounds) {
  const me = { name: online.getProfile().name || 'You', score: 0, answered: 0, ms: 0 };
  const ghost = { name: '👻 Ghost', score: 0, answered: 0, ms: 0 };
  const rand = Math.random, start = Date.now();
  const plan = Array.from({ length: rounds }, () => ({ t: 8 + rand() * 22, ok: rand() < 0.7 }));
  const tick = () => {
    const el = (Date.now() - start) / 1000 * (window.__ghostSpeed || 1);
    let t = 0; ghost.answered = 0; ghost.score = 0; ghost.ms = 0;
    for (const q of plan) { t += q.t; if (t > el) break; ghost.answered++; ghost.ms += q.t * 1000; ghost.score += online.pointsFor(q.ok, q.t); }
  };
  const state = () => { tick(); return { code: 'GHOST', status: me.answered === rounds && ghost.answered === rounds ? 'finished' : 'active', rounds, you: 'host', host: { ...me }, guest: { ...ghost } }; };
  return { you: 'host', async push(p) { Object.assign(me, p); return state(); }, async pull() { return state(); } };
}

function playDuel(root, { header, bindTop, go, mode, duel, world }) {
  const seed = duel ? duel.seed : (Math.random() * 2 ** 31) | 0;
  const wId = duel ? duel.world : world;
  const qs = online.duelQuestions(wId, seed, duel ? duel.rounds : 5);
  const rounds = qs.length;
  const opp = mode === 'online' ? onlineOpponent(duel) : ghostOpponent(rounds);
  const them = opp.you === 'host' ? 'guest' : 'host';
  let idx = 0, score = 0, ms = 0, cur = null, timer = null, left = online.DUEL_TIME, qStart = 0, alive = true, lastState = duel || null, judged = false;

  root.innerHTML = `
    <div class="runner duel">
      <header class="rhead"><button class="icon-btn quit" title="Leave">✕</button><div class="bar"><div class="fill"></div></div><div class="hud"><span class="clock"></span></div></header>
      <div class="vs"><div class="side me"><b>You</b><span class="sc">0</span><div class="pips"></div></div><div class="vsx">VS</div><div class="side op"><b class="oname">…</b><span class="sc">0</span><div class="pips"></div></div></div>
      <div class="netmsg small"></div>
      <main class="stage"></main>
      <footer class="fb"><div class="fbmsg"></div><div class="fbbtns"></div></footer>
    </div>`;
  const $ = (s) => root.querySelector(s);
  const stage = $('.stage'), fb = $('.fb'), fbmsg = $('.fbmsg'), fbbtns = $('.fbbtns');
  root.__duel = { qs, get idx() { return idx; }, get state() { return lastState; }, mode };
  const stopAll = () => { alive = false; if (timer) clearInterval(timer); document.removeEventListener('keydown', keyHandler); };
  $('.quit').onclick = () => { if (idx >= rounds || confirm('Leave the duel? Your opponent will win.')) { stopAll(); go('#/arena'); } };
  window.addEventListener('hashchange', stopAll, { once: true });
  const keyHandler = (e) => { if (e.key === 'Enter' && e.target.tagName !== 'INPUT') { const b = fbbtns.querySelector('button.primary:not([disabled])'); if (b) { e.preventDefault(); b.click(); } } else if (e.target.tagName !== 'INPUT') cur?.keys?.(e.key); };
  document.addEventListener('keydown', keyHandler);

  const pips = (n, ok = []) => Array.from({ length: rounds }, (_, i) => `<i class="${i < n ? (ok[i] === false ? 'x' : 'on') : ''}"></i>`).join('');
  const myOk = [];
  function drawVs(st) {
    $('.me .sc').textContent = score; $('.me .pips').innerHTML = pips(myOk.length, myOk);
    const o = st?.[them];
    $('.oname').textContent = o ? o.name : 'waiting…';
    $('.op .sc').textContent = o ? o.score : 0; $('.op .pips').innerHTML = pips(o ? o.answered : 0);
    $('.fill').style.width = `${(idx / rounds) * 100}%`;
  }
  const net = (ok, e) => { const m = $('.netmsg'); if (m) m.innerHTML = ok ? '' : `⚠️ ${errMsg(e)} (retrying…)`; };

  // background sync with the opponent
  (async function loop() {
    while (alive) {
      try { lastState = await opp.pull(); net(true); drawVs(lastState); if (idx >= rounds && lastState.status === 'finished') { stopAll(); return result(lastState); } }
      catch (e) { net(false, e); }
      await sleep(mode === 'ghost' ? 500 : POLL_MS);
    }
  })();

  const ctx = { ready: (on) => { const b = fbbtns.querySelector('.check'); if (b) b.disabled = !on; }, submit: () => { const b = fbbtns.querySelector('.check'); if (b && !b.disabled) b.click(); } };
  function button(label, fn, cls) { fbbtns.innerHTML = ''; const b = document.createElement('button'); b.className = `btn ${cls}`; b.textContent = label; b.onclick = fn; fbbtns.appendChild(b); }

  function show() {
    if (idx >= rounds) return finishMine();
    const q = qs[idx];
    root.__step = q; judged = false;
    fb.className = 'fb'; fbmsg.innerHTML = '';
    cur = STEP_TYPES[q.type](q, ctx);
    stage.innerHTML = `<div class="qtag">${q.world.icon} Question ${idx + 1} of ${rounds}</div>`; stage.appendChild(cur.el);
    button('Check', check, 'primary check'); ctx.ready(false);
    requestAnimationFrame(() => cur.after?.());
    left = online.DUEL_TIME; qStart = performance.now();
    const clock = () => { const c = $('.clock'); if (c) { c.textContent = `⏱ ${left}s`; c.classList.toggle('low', left <= 10); } };
    clock(); if (timer) clearInterval(timer);
    timer = setInterval(() => { left--; clock(); if (left <= 0) { clearInterval(timer); judge({ ok: false, msg: '⏱ Time is up!' }); } }, 1000);
    drawVs(lastState);
  }
  function check() {
    const res = cur.check();
    if (res.retryable) { fb.className = 'fb warn'; fbmsg.innerHTML = rich(res.msg); return; }
    judge(res);
  }
  function judge(res) {
    if (judged) return; judged = true;
    clearInterval(timer);
    const used = Math.min(online.DUEL_TIME, (performance.now() - qStart) / 1000);
    ms += used * 1000; cur.lock?.();
    const pts = online.pointsFor(res.ok, used); score += pts; myOk.push(!!res.ok);
    store.record(qs[idx].world.id, !!res.ok);
    sfx(res.ok ? 'right' : 'wrong');
    if (!res.ok) cur.reveal?.();
    fb.className = `fb ${res.ok ? 'good' : 'bad'}`;
    fbmsg.innerHTML = res.ok ? `<div class="fbt">✅ +${pts} points <small>(${used.toFixed(1)} s)</small></div>`
      : `<div class="fbt">❌ 0 points</div>${res.msg ? `<div class="fbx">${rich(res.msg)}</div>` : ''}<div class="fbx"><b>Answer:</b> ${cur.answer}</div>`;
    idx++;
    drawVs(lastState);
    opp.push({ score, answered: idx, ms }).then((s) => { lastState = s; net(true); drawVs(s); }).catch((e) => net(false, e));
    button(idx >= rounds ? 'Finish' : 'Next question', show, 'primary');
  }
  function finishMine() {
    stage.innerHTML = `<div class="result"><div class="big">⏳</div><h2>Done! ${score} points</h2><p class="muted">Waiting for ${esc(lastState?.[them]?.name || 'your opponent')} to finish…</p></div>`;
    fbbtns.innerHTML = ''; fb.className = 'fb'; fbmsg.innerHTML = '';
    if (lastState?.status === 'finished') { stopAll(); result(lastState); }
  }
  function result(st) {
    const w = online.winner(st), mine = st[opp.you], theirs = st[them];
    const won = w === opp.you, draw = w === 'draw';
    const xp = mode === 'ghost' ? (won ? 10 : 5) : won ? 30 : 10;
    store.addXP(xp); sfx(won ? 'win' : 'right');
    if (mode === 'online') online.syncPlayer();
    root.innerHTML = `${header('#/arena')}
      <section class="result duelres">
        <div class="big">${won ? '🏆' : draw ? '🤝' : '💪'}</div>
        <h2>${won ? 'You win!' : draw ? 'A draw!' : `${esc(theirs.name)} wins`}</h2>
        <table class="score"><tr><th></th><th>Points</th><th>Time</th></tr>
          <tr class="${won ? 'win' : ''}"><td>You (${esc(mine.name)})</td><td>${mine.score}</td><td>${(mine.ms / 1000).toFixed(1)} s</td></tr>
          <tr class="${!won && !draw ? 'win' : ''}"><td>${esc(theirs.name)}</td><td>${theirs.score}</td><td>${(theirs.ms / 1000).toFixed(1)} s</td></tr></table>
        <p class="muted">+${xp} XP ${won ? '· Equal points are decided by total time.' : '· Review the questions you missed in flashcards and boss battles.'}</p>
        <div class="row center"><a class="btn primary" href="#/arena">Back to the arena</a>${mode === 'online' ? '<a class="btn ghost" href="#/board">🏆 Leaderboard</a>' : ''}</div>
      </section>`;
    bindTop();
    root.__duel.result = { won, draw, mine, theirs };
  }
  show();
}

// ============================== leaderboard ==============================
export async function runBoard(root, { header, bindTop }) {
  const prof = online.getProfile();
  let cls = prof.cls;
  const render = async () => {
    root.innerHTML = `${header('#/arena')}
      <section class="arena"><h1>🏆 Leaderboard</h1>
        <div class="row tabs">${prof.cls ? `<button class="btn ${cls ? 'primary' : 'ghost'} tcls">Class ${esc(prof.cls)}</button>` : ''}<button class="btn ${cls ? 'ghost' : 'primary'} tall">Everyone</button></div>
        <div class="board">${skeleton(6)}</div></section>`;
    bindTop();
    root.querySelector('.tall').onclick = () => { cls = ''; render(); };
    if (prof.cls) root.querySelector('.tcls').onclick = () => { cls = prof.cls; render(); };
    const out = root.querySelector('.board');
    const cta = prof.name ? '' : '<a class="btn ghost" href="#/arena">Set up your player card to join the real leaderboard</a>';
    if (!online.isConfigured()) { out.innerHTML = buddyBoard({ myXP: store.get().xp, myName: prof.name || 'You', cta }); return; }
    try {
      const rows = await withTimeout((async () => { await online.syncPlayer(); return online.leaderboard(cls); })(), 12000);
      if (!out.isConnected) return;
      if (!rows.some((r) => !r.me)) { out.innerHTML = buddyBoard({ myXP: store.get().xp, myName: prof.name || 'You', cta }); return; }
      out.innerHTML = rows.length ? `<table class="lb"><tr><th>#</th><th>Player</th><th>XP</th><th>★</th><th>⚔️ won</th></tr>${rows.map((r, i) => `<tr class="${r.me ? 'me' : ''}"><td>${['🥇', '🥈', '🥉'][i] || i + 1}</td><td>${esc(r.name)}${r.me ? ' <small>(you)</small>' : ''}</td><td>${r.xp}</td><td>${r.stars}</td><td>${r.duels_won}/${r.duels_played}</td></tr>`).join('')}</table>`
        : '';
    } catch { if (!out.isConnected) return; out.innerHTML = unavailableBoard(); out.querySelector('.lbretry').onclick = render; }
  };
  render();
}
