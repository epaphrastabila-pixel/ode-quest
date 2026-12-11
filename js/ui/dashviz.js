// Dashboard visuals, all drawn from saved progress: study activity line chart, exam-readiness rings,
// the badge collection + next achievement, a lightweight SVG mini-map of the archipelago, and shared tooltips.
// Pure string builders (plus bindTips/countUp for behaviour) so app.js stays a layout file.
import { icon } from './icons.js';

const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const f1 = (n) => (Math.round(n * 10) / 10).toString();
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const fmtDate = (t) => { const d = new Date(t); return `${d.getDate()} ${MON[d.getMonth()]}${d.getFullYear() === new Date().getFullYear() ? '' : ` ${d.getFullYear()}`}`; };
const mins = (s) => { const m = Math.round(s / 60); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`; };

/** A section that failed to draw says so (and offers a reload) instead of breaking the dashboard. */
export function safe(fn, what) {
  try { return fn(); } catch (e) {
    console.warn(`${what} unavailable`, e);
    return `<div class="dunavail">${icon('globe')}<div><b>${esc(what)} is unavailable right now.</b><span>Your progress is saved. Reload to try again.</span></div><button class="btn ghost" onclick="location.reload()">Reload</button></div>`;
  }
}

// ---------- tooltips: any element with data-tip (already-escaped HTML) ----------
let tipEl = null;
export function bindTips(root) {
  if (!tipEl) { tipEl = document.createElement('div'); tipEl.className = 'dtip'; tipEl.setAttribute('role', 'tooltip'); tipEl.hidden = true; document.body.appendChild(tipEl); }
  const show = (el) => {
    tipEl.innerHTML = el.dataset.tip; tipEl.hidden = false;
    const r = el.getBoundingClientRect(), w = tipEl.offsetWidth, h = tipEl.offsetHeight;
    const top = r.top - h - 10 > 4 ? r.top - h - 10 : r.bottom + 10;
    tipEl.style.left = `${Math.max(6, Math.min(innerWidth - w - 6, r.left + r.width / 2 - w / 2))}px`; tipEl.style.top = `${top}px`;
  };
  const hide = () => { tipEl.hidden = true; };
  root.querySelectorAll('[data-tip]').forEach((el) => {
    el.addEventListener('pointerenter', () => show(el)); el.addEventListener('pointerleave', hide);
    el.addEventListener('focus', () => show(el)); el.addEventListener('blur', hide);
  });
  addEventListener('hashchange', hide, { once: true }); addEventListener('scroll', hide, { passive: true, once: true });
}

/** Animate numbers from their previous value (data-from) to their real value (data-count). */
export function countUp(root) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('static');
  root.querySelectorAll('[data-count]').forEach((el) => {
    const to = +el.dataset.count, from = +(el.dataset.from || 0), fmt = (v) => Math.round(v).toLocaleString() + (el.dataset.suffix || '');
    if (still || from >= to) { el.textContent = fmt(to); return; }
    el.classList.add('dbump'); const t0 = performance.now(), D = 900;
    const step = (t) => { const k = Math.min(1, (t - t0) / D), e = 1 - (1 - k) ** 3; el.textContent = fmt(from + (to - from) * e); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
}

// ---------- 1. study activity ----------
// monotone cubic through the points (never dips below zero between two days)
function smoothPath(P) {
  if (P.length < 2) return '';
  const n = P.length, d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0]));
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < n - 1; i++) if (d[i] === 0) { m[i] = 0; m[i + 1] = 0; } else { const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b; if (s > 9) { const t = 3 / Math.sqrt(s); m[i] = t * a * d[i]; m[i + 1] = t * b * d[i]; } }
  let s = `M${f1(P[0][0])} ${f1(P[0][1])}`;
  for (let i = 0; i < n - 1; i++) { const h = (P[i + 1][0] - P[i][0]) / 3; s += `C${f1(P[i][0] + h)} ${f1(P[i][1] + m[i] * h)} ${f1(P[i + 1][0] - h)} ${f1(P[i + 1][1] - m[i + 1] * h)} ${f1(P[i + 1][0])} ${f1(P[i + 1][1])}`; }
  return s;
}
const nice = (v) => { const p = 10 ** Math.floor(Math.log10(v)), k = v / p; return (k <= 1 ? 1 : k <= 2 ? 2 : k <= 5 ? 5 : 10) * p; };

/** days: [{day:'YYYY-MM-DD', xp, levels, secs}] oldest first (store.week). opts.fresh: today just grew since the last visit.
 *  The SVG stretches to the card (lines keep their width); labels and points are HTML on top so they stay crisp on phones. */
export function studyChart(days, { fresh = false, cta = '#/' } = {}) {
  const W = 700, H = 200, L = 6, R = 10, T = 14, B = 6, pw = W - L - R, ph = H - T - B, n = days.length;
  const any = days.some((d) => d.xp || d.secs), max = nice(Math.max(40, ...days.map((d) => d.xp)));
  const x = (i) => L + (pw * i) / (n - 1), y = (v) => T + ph - (v / max) * ph, px = (v) => `${f1((v / W) * 100)}%`, py = (v) => `${f1((v / H) * 100)}%`;
  const P = days.map((d, i) => [x(i), y(d.xp)]);
  const grid = [0.25, 0.5, 0.75, 1].map((k) => `<line class="cg" x1="${L}" x2="${W - R}" y1="${f1(y(max * k))}" y2="${f1(y(max * k))}"/>`).join('');
  const colW = pw / (n - 1);
  const hits = days.map((d, i) => {
    const dt = new Date(d.day + 'T12:00:00'), when = `${DAYS[dt.getDay()]} ${fmtDate(dt)}`;
    const tip = any ? `<b>${when}</b><br>${d.xp} XP earned<br>${d.secs ? mins(d.secs) : 'No time'} learning<br>${d.levels} activit${d.levels === 1 ? 'y' : 'ies'} completed` : `<b>${when}</b><br>No activity yet. Let's change that!`;
    return `<rect class="chit" tabindex="0" x="${f1(Math.max(0, x(i) - colW / 2))}" y="0" width="${f1(colW)}" height="${H}" data-tip="${esc(tip)}"/>`;
  }).join('');
  const line = smoothPath(P), area = any ? `${line}L${f1(x(n - 1))} ${f1(y(0))}L${L} ${f1(y(0))}Z` : '';
  const svg = `<svg class="schart${any ? '' : ' empty'}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${any ? `XP earned on each of the last 7 days: ${days.map((d) => d.xp).join(', ')}` : 'No study activity recorded yet'}">
    <defs><linearGradient id="sca" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6d5dfc" stop-opacity=".35"/><stop offset="1" stop-color="#6d5dfc" stop-opacity="0"/></linearGradient></defs>
    ${grid}<line class="cbase" x1="${L}" x2="${W - R}" y1="${y(0)}" y2="${y(0)}"/>
    ${any ? `<path class="carea" d="${area}"/><path class="cline" d="${line}" pathLength="100"/>` : ''}${hits}</svg>`;
  const ylab = any ? [0.5, 1].map((k) => `<span class="cy" style="top:${py(y(max * k))}">${max * k} XP</span>`).join('') : '';
  const dots = any ? P.map(([cx, cy], i) => `<i class="cpt${days[i].xp ? '' : ' zero'}${i === n - 1 ? ' today' : ''}${fresh && i === n - 1 ? ' fresh' : ''}" style="left:${px(cx)};top:${py(cy)};animation-delay:${(0.15 + i * 0.1).toFixed(2)}s"></i>`).join('') : '';
  const xlab = days.map((d, i) => { const dt = new Date(d.day + 'T12:00:00'); return `<span class="${i === n - 1 ? 'today' : ''}" style="left:${px(x(i))}">${i === n - 1 ? 'Today' : DAYS[dt.getDay()]}</span>`; }).join('');
  const plot = `<div class="scplot">${svg}<div class="scover" aria-hidden="true">${ylab}${dots}</div></div><div class="scx" aria-hidden="true">${xlab}</div>`;
  if (any) return `<div class="scwrap">${plot}</div>`;
  return `<div class="scwrap">${plot}<div class="scempty"><b>No activity yet. Let's change that!</b><span>Each lesson you finish plots your XP and study time here.</span><a class="btn primary" href="${cta}">${icon('play')} Start learning</a></div></div>`;
}

// ---------- streak ----------
export const STREAK_MILESTONES = [3, 7, 14, 30];
const flameTier = (n) => (n <= 0 ? 'off' : n === 1 ? 'lit' : n < 7 ? 'warm' : n < 14 ? 'hot' : n < 30 ? 'blaze' : 'legend');
/**
 * sn = store.streakNow(); week = store.week(7); opts.ignite: the streak just started; opts.milestone: a milestone reached
 * today that this screen has not celebrated yet (number) and the badge it earned (title). Status is always spelled out in
 * words, never by colour alone.
 */
export function streakCard(sn, week, { ignite = false, milestone = 0, badge = '' } = {}) {
  const n = sn.count, tier = flameTier(n), next = STREAK_MILESTONES.find((m) => m > n);
  const title = n ? `${n}-day streak${n === 1 ? '!' : ''}` : 'Start your streak today!';
  const status = !n ? 'Complete a learning activity to begin your journey.' : sn.today ? `${icon('check')} Today counted${next ? ` · ${next - n} day${next - n === 1 ? '' : 's'} to your ${next}-day milestone` : ' · legendary consistency'}` : `Not yet today: earn XP before midnight to keep it${next ? ` · ${next - n} to ${next} days` : ''}`;
  const D = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const dots = week.map((d, i) => { const dt = new Date(d.day + 'T12:00:00'), on = d.xp > 0; return `<span class="sk-d${on ? ' on' : ''}${i === week.length - 1 ? ' today' : ''}" title="${fmtDate(dt)}: ${on ? `learned (${d.xp} XP)` : 'no learning'}"><i>${on ? icon('check') : ''}</i>${D[dt.getDay()]}</span>`; }).join('');
  return `<div class="dcard dstat streak ${tier}${ignite ? ' ignite' : ''}${milestone ? ' milestone' : ''}" title="A learning day is any day you earn XP (answers, levels, flashcard reviews, duels), counted on your device's calendar. Missing a whole day ends the streak.${sn.best > n ? ` Best: ${sn.best} days.` : ''}">
    <div class="sk-top"><span class="sk-flame" role="img" aria-label="${n ? `Streak active, ${n} day${n === 1 ? '' : 's'}` : 'No active streak'}"><svg viewBox="0 0 48 60" aria-hidden="true"><path class="f1" d="M24 2c4 10 18 18 18 34a18 18 0 0 1-36 0c0-8 4-14 8-18 0 6 2 10 6 12-2-12 0-20 4-28z"/><path class="f2" d="M24 24c3 6 10 10 10 18a10 10 0 0 1-20 0c0-5 3-8 5-10 0 4 2 6 4 7-1-6 0-11 1-15z"/></svg>${milestone ? '<span class="sk-spark" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span>' : ''}</span>
      <div><b>${title}</b><span class="sk-st">${status}</span></div></div>
    <div class="sk-week" aria-label="Learning days this week">${dots}</div>
    ${milestone ? `<div class="sk-toast" role="status">${icon('trophy')} ${milestone}-day milestone reached!${badge ? ` <b>${esc(badge)}</b> earned.` : ''}</div>` : ''}</div>`;
}

// ---------- daily goal ring ----------
/**
 * tx = XP earned today (real), goal = daily target. from = what this screen showed last time today, so the number
 * rolls up from there and the ring fills from there. Above the goal the ring stays full and a gold inner arc shows the extra.
 */
export function dailyGoal(tx, goal, { from = 0, resetIn = 0 } = {}) {
  const f = Math.min(1, tx / goal), f0 = Math.min(1, from / goal), over = Math.max(0, tx - goal), o = Math.min(1, over / goal);
  const state = !tx ? 'zero' : tx >= goal ? 'done' : f >= 0.75 ? 'near' : 'some';
  const msg = { zero: 'Your daily adventure starts here!', some: "You're making progress! Keep going.", near: "Almost there! You're close to your daily goal.", done: 'Daily goal completed!' }[state];
  const celebrate = tx >= goal && from < goal;
  const h = Math.floor(resetIn / 3600e3), mm = Math.floor((resetIn % 3600e3) / 60000);
  const sub = state === 'done' ? (over ? `+${over} XP beyond today's goal` : 'Every extra XP still counts.') : `${goal - tx} XP to go${resetIn ? ` · resets in ${h ? `${h} h ` : ''}${mm} min` : ''}`;
  return `<div class="dgoal ${state}${celebrate ? ' celebrate' : ''}" title="XP earned today (resets at midnight on your device's clock). Earn ${goal} XP to complete the goal.">
    <div class="dgring"><svg viewBox="0 0 80 80" aria-hidden="true"><circle class="gt" cx="40" cy="40" r="34"/><circle class="gf${f ? '' : ' zero'}" cx="40" cy="40" r="34" pathLength="100" style="--p:${f1(f * 100)};--p0:${f1(f0 * 100)}"/>${over ? `<circle class="go" cx="40" cy="40" r="26" pathLength="100" style="--p:${f1(o * 100)}"/>` : ''}</svg>
      <div><b data-count="${tx}" data-from="${from}">${tx}</b><small>XP today</small></div>${celebrate ? '<span class="dgburst" aria-hidden="true">' + Array.from({ length: 10 }, (_, i) => `<i style="--a:${i * 36}deg"></i>`).join('') + '</span>' : ''}</div>
    <div class="dgtxt"><span>Daily Goal — ${goal} XP</span><b>${state === 'done' ? `${icon('check')} ` : ''}${msg}</b><small>${sub}</small></div></div>`;
}

// ---------- 2. exam readiness rings ----------
/**
 * rows: [{ w, state: 'locked'|'soon'|'avail'|'progress'|'done'|'perfect', done, total, acc: 0..1|null, need: text }]
 */
export function radar(rows) {
  const ST = { locked: 'Locked', soon: 'Coming soon', avail: 'Ready to start', progress: 'In progress', done: 'Completed', perfect: 'Mastered' };
  return `<div class="rrgrid">${rows.map((r) => {
    const pct = r.total ? Math.round((r.done / r.total) * 100) : 0, locked = r.state === 'locked' || r.state === 'soon';
    const sub = locked ? ST[r.state] : r.state === 'avail' ? 'Ready to start' : `${ST[r.state]}${r.acc !== null ? ` · ${Math.round(r.acc * 100)}% first-try` : ''}`;
    const tip = `<b>World ${r.w.num}: ${esc(r.w.name)}</b><br>${locked ? esc(r.need) : `${r.done} of ${r.total} quests completed (${pct}%)${r.acc !== null ? `<br>${Math.round(r.acc * 100)}% of questions right first try` : '<br>No questions answered yet'}`}`;
    const tag = locked ? 'div' : 'a';
    return `<${tag} class="rr ${r.state}" ${locked ? 'tabindex="0"' : `href="#/w/${r.w.id}"`} style="--wc:${r.w.color}" data-tip="${esc(tip)}">
      <span class="rring"><svg viewBox="0 0 64 64" aria-hidden="true"><circle class="rr-t" cx="32" cy="32" r="27"/><circle class="rr-f${locked || !pct ? ' zero' : ''}" cx="32" cy="32" r="27" pathLength="100" style="--p:${locked ? 0 : pct}"/></svg>
        <span class="rr-c">${locked ? icon('lock') : r.state === 'done' || r.state === 'perfect' ? icon('check') : `<span>${pct}<small>%</small></span>`}</span><span class="rr-n">${r.w.num}</span></span>
      <b>${esc(r.w.name)}</b><small>${esc(sub)}</small>${locked && r.state === 'locked' ? `<em>${esc(r.need)}</em>` : ''}</${tag}>`;
  }).join('')}</div>`;
}

// ---------- 3. badges ----------
const RARITY = { Common: ['#60a5fa', '#2563eb'], Rare: ['#34d399', '#047857'], Epic: ['#a78bfa', '#6d28d9'], Legendary: ['#fcd34d', '#b45309'] };
export const medal = (b, cls = '') => { const [a, c] = RARITY[b.rarity] || RARITY.Common; return `<span class="bmed ${cls}" style="--ba:${a};--bc:${c}"><span class="bhex">${icon(b.icon)}</span>${b.got ? '' : `<i class="block">${icon('lock')}</i>`}</span>`; };
const progressText = (b) => `${b.have.toLocaleString()} / ${b.need.toLocaleString()} ${b.unit || ''}`.trim();

/** list = badges(); at(title) = earned timestamp (0 = before dates were kept, null = unknown); popped = titles to reveal */
export function badgeShelf(list, { at = () => null, popped = [] } = {}) {
  return `<div class="bshelf">${list.map((b) => {
    const t = b.got ? at(b.title) : null, when = b.got ? (t ? `Earned ${fmtDate(t)}` : 'Earned earlier') : progressText(b);
    const tip = `<b>${esc(b.title)}</b> · ${b.rarity}<br>${esc(b.desc)}<br>${b.got ? when : `Locked: ${progressText(b)}`}`;
    return `<div class="bitem${b.got ? ' got' : ' locked'}${popped.includes(b.title) ? ' pop' : ''}" tabindex="0" data-tip="${esc(tip)}">${medal(b)}<b>${esc(b.title)}</b><small>${esc(b.desc)}</small><span class="bwhen">${esc(when)}</span></div>`;
  }).join('')}</div>`;
}

export function nextAchievement(b, href) {
  if (!b) return `<div class="bnext all">${icon('trophy')}<div><b>Every achievement earned.</b><span>A legendary collection. Keep your streak alive and help classmates in duels.</span></div></div>`;
  return `<div class="bnext"><small>Next achievement</small><div class="bnrow">${medal(b, 'sm')}<div><b>${esc(b.title)}</b><span>${esc(b.desc)}</span></div>${href ? `<a class="btn ghost" href="${href}">Go</a>` : ''}</div>
    <div class="bnbar"><div class="dbar"><i style="width:${(b.have / b.need) * 100}%"></i></div><small>${esc(progressText(b))}</small></div></div>`;
}

// ---------- 4. mini-map ----------
/**
 * m = resolveMap(course); info(w) → { state, done, total, stars, max }; opts: { next: world|null, lastIsland: id|null, fresh: Set of world ids, isNew, title }
 */
export function miniMap(m, info, { next = null, lastIsland = null, fresh = new Set(), isNew = false, summary = '' } = {}) {
  const [o1, o2] = m.env?.ocean || ['#3b82f6', '#1e3a8a'], sky = m.env?.sky || ['#1e1b4b', '#4338ca', '#a78bfa'];
  const islands = m.islands.map((s, i) => {
    const rx = s.w / 2, ry = s.h * 0.32;
    return `<g class="mi${s.id === lastIsland ? ' last' : ''}" style="animation-delay:-${(i * 1.3).toFixed(1)}s">
      <g transform="rotate(${s.rot || 0} ${s.x} ${s.y})">
        <ellipse cx="${s.x}" cy="${s.y + ry * 0.55}" rx="${rx * 0.92}" ry="${ry * 1.05}" fill="${s.side || '#7c5a3a'}"/>
        <path d="M${s.x - rx * 0.6} ${s.y + ry * 1.2}Q${s.x} ${s.y + ry * 3.1} ${s.x + rx * 0.6} ${s.y + ry * 1.2}Z" fill="${s.side || '#7c5a3a'}" opacity=".85"/>
        <ellipse cx="${s.x}" cy="${s.y}" rx="${rx}" ry="${ry}" fill="${s.top || '#4ade80'}" stroke="${s.rim || '#bbf7d0'}" stroke-width="6"/>
        ${s.id === lastIsland ? `<ellipse class="milast" cx="${s.x}" cy="${s.y}" rx="${rx + 18}" ry="${ry + 14}"/>` : ''}
      </g>
      <text class="miname" x="${s.x}" y="${s.y + ry + 62}">${esc(s.name)}</text></g>`;
  }).join('');
  const bridges = m.dests.slice(1).map((d, i) => { const a = m.dests[i], open = !['locked', 'soon'].includes(info(d.world).state); return `<path class="mbr${open ? '' : ' off'}" d="M${a.x} ${a.y}Q${(a.x + d.x) / 2} ${Math.min(a.y, d.y) - 90} ${d.x} ${d.y}"/>`; }).join('');
  const dests = m.dests.map((d) => {
    const w = d.world, f = info(w), st = f.state, isNext = next && next.id === w.id, locked = st === 'locked' || st === 'soon';
    const tip = `<b>World ${w.num}: ${esc(w.name)}</b><br>${esc(d.island.name)}<br>${locked ? (st === 'soon' ? 'Coming soon' : 'Locked: clear the world before it') : `${f.done} of ${f.total} quests · ★ ${f.stars}/${f.max}`}${isNext ? '<br><b>Recommended next</b>' : ''}`;
    const glyph = st === 'done' || st === 'perfect' ? '✓' : locked ? '' : w.num;
    return `<a href="#/map" class="md ${st}${isNext ? ' next' : ''}${isNew && isNext ? ' first' : ''}" data-tip="${esc(tip)}" aria-label="World ${w.num}: ${esc(w.name)}">
      ${isNext ? `<circle class="mdpulse" cx="${d.x}" cy="${d.y}" r="34"/>` : ''}
      <circle class="mdo" cx="${d.x}" cy="${d.y}" r="30" style="--wc:${w.color}"/>
      ${locked ? `<path class="mdlock" d="M${d.x - 11} ${d.y - 2}h22v17h-22zM${d.x - 7} ${d.y - 2}v-6a7 7 0 0 1 14 0v6"/>` : `<text class="mdt" x="${d.x}" y="${d.y + 11}">${glyph}</text>`}
      ${fresh.has(w.id) ? `<g class="mdnew"><rect x="${d.x + 14}" y="${d.y - 58}" width="70" height="34" rx="17"/><text x="${d.x + 49}" y="${d.y - 34}">NEW</text></g>` : ''}
      ${isNext && !isNew ? `<g class="mdflag"><rect x="${d.x - 50}" y="${d.y + 38}" width="100" height="34" rx="17"/><text x="${d.x}" y="${d.y + 62}">NEXT</text></g>` : ''}</a>`;
  }).join('');
  const nd = next && m.dests.find((d) => d.world.id === next.id);
  const welcome = isNew && nd ? `<g class="mdwel"><rect x="${nd.x - 190}" y="${nd.y - 118}" width="380" height="58" rx="29"/><text x="${nd.x}" y="${nd.y - 80}">Your adventure awaits.</text></g>` : '';
  const clouds = [0, 1, 2].map((i) => `<g class="mcl" style="animation-delay:-${i * 14}s"><ellipse cx="${200 + i * 520}" cy="${120 + (i % 2) * 90}" rx="120" ry="34"/><ellipse cx="${260 + i * 520}" cy="${104 + (i % 2) * 90}" rx="80" ry="30"/></g>`).join('');
  // fit the view to what is drawn (islands, their names, markers and the welcome label) so nothing is cropped
  const xs = [], ys = [];
  m.islands.forEach((s) => { xs.push(s.x - s.w / 2, s.x + s.w / 2); ys.push(s.y - s.h * 0.32 - 10, s.y + s.h * 0.32 + 80); });
  m.dests.forEach((d) => { xs.push(d.x - 60, d.x + 90); ys.push(d.y - 70, d.y + 80); });
  if (welcome && nd) { xs.push(nd.x - 200, nd.x + 200); ys.push(nd.y - 130); }
  const P = 30, vx = Math.min(...xs) - P, vy = Math.min(...ys) - P, vw = Math.max(...xs) - vx + P, vh = Math.max(...ys) - vy + P;
  const legend = [['done', 'Completed'], ['progress', 'In progress'], ['avail', 'Available'], ['locked', 'Locked']].map(([k, t]) => `<span><i class="lg ${k}"></i>${t}</span>`).join('');
  return `<div class="mmap" style="--sea1:${sky[1]};--sea2:${o1};--sea3:${o2}">
    <div class="mmside">${summary}<div class="mmleg">${legend}</div><a class="btn primary mmgo" href="#/map">${icon('map')} EXPLORE MAP</a></div>
    <div class="mmsvg"><svg viewBox="${vx} ${vy} ${vw} ${vh}" preserveAspectRatio="xMidYMid meet" role="group" aria-label="Archipelago preview: hover a world for its progress, click to open the full map">
      <defs><linearGradient id="mmsea" gradientUnits="userSpaceOnUse" x1="0" y1="${vy}" x2="0" y2="${vy + vh}"><stop offset="0" stop-color="${sky[1]}"/><stop offset=".45" stop-color="${o1}"/><stop offset="1" stop-color="${o2}"/></linearGradient>
        <radialGradient id="mmglow"><stop offset="0" stop-color="#fde68a" stop-opacity=".9"/><stop offset="1" stop-color="#fde68a" stop-opacity="0"/></radialGradient></defs>
      <rect x="${vx - 2000}" y="${vy - 2000}" width="${vw + 4000}" height="${vh + 4000}" fill="url(#mmsea)"/>
      ${[0, 1, 2, 3].map((i) => `<path class="mwave" style="animation-delay:-${i * 2}s" d="M0 ${300 + i * 190}q100 -22 200 0t200 0t200 0t200 0t200 0t200 0t200 0t200 0"/>`).join('')}
      ${nd ? `<circle class="mdglow" cx="${nd.x}" cy="${nd.y}" r="${isNew ? 150 : 110}" fill="url(#mmglow)"/>` : ''}
      ${bridges}${islands}${dests}${welcome}${clouds}
    </svg></div></div>`;
}
