// A world's level path: numbered nodes along a winding route with three stars under each, a progress ring,
// a star total and a level information panel. Everything is read from the course data (titles, lesson headings,
// step types) and the saved progress (store.level records); nothing here creates or changes progress.
import { icon } from './icons.js';
import { rich } from '../engine/tex.js';
import { building, sceneLayer } from './village.js';

const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const strip = (h) => String(h || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(); // keeps $…$ math for rich()
export const TYPE_NAME = { quest: 'Lesson', puzzle: 'Step puzzle', sim: 'Simulation', mission: 'Real-world mission', boss: 'Boss battle', project: 'Project: build & run', lab: 'Coding lab' };
const TYPE_IC = { quest: 'book', puzzle: 'layers', sim: 'flask', mission: 'compass', boss: 'swords', project: 'code', lab: 'chip' };
// what each step type asks the student to do (js/modes/steps.js)
const STEP_NAME = {
  learn: ['lesson card', 'lesson cards'], mcq: ['multiple-choice question', 'multiple-choice questions'], input: ['typed-answer question', 'typed-answer questions'],
  mn: ['M dx + N dy identification', 'M dx + N dy identifications'], sort: ['sorting task', 'sorting tasks'], fit: ['curve-fitting task', 'curve-fitting tasks'],
  sim: ['simulation', 'simulations'], lab: ['interactive lab', 'interactive labs'], order: ['put-in-order task', 'put-in-order tasks'], tt: ['truth table', 'truth tables'],
  gen: ['freshly generated question', 'freshly generated questions'], predict: ['predict-the-output task', 'predict-the-output tasks'], code: ['coding challenge', 'coding challenges'],
  circuit: ['breadboard build', 'breadboard builds'],
};

/** Facts about a level, all derived from its content. */
export function levelMeta(level) {
  const counts = {};
  level.steps.forEach((s) => { counts[s.type] = (counts[s.type] || 0) + 1; });
  const graded = level.steps.filter((s) => s.type !== 'learn').length;
  const boss = level.type === 'boss';
  const objectives = [...new Set(level.steps.filter((s) => s.type === 'learn').map((s) => strip((/<h3>(.*?)<\/h3>/.exec(s.html || '') || [])[1])).filter(Boolean))];
  const activities = Object.entries(counts).map(([t, n]) => `${n} ${(STEP_NAME[t] || [t, t])[n === 1 ? 0 : 1]}`);
  // XP as awarded by the runner: 10 per question right first time (5 on a later try) + 20 for finishing (50 for a boss)
  const maxXP = graded * 10 + (boss ? 50 : 20);
  const stars = boss
    ? [`Win the battle`, `Win with at least 2 hearts left`, `Win with at least 3 hearts left`]
    : [`Finish every step`, `Finish with at most 2 mistakes`, `Finish with no mistakes`];
  return { graded, objectives, activities, maxXP, stars, boss, hearts: level.hearts || 3 };
}

/**
 * The state of each level. recs[i] = store.level(id); open(i) = unlocked; last = store.get().last
 * → 'done' | 'perfect' | 'progress' | 'next' | 'avail' | 'locked'
 */
export function levelStates(levels, recs, open, last) {
  const next = levels.findIndex((l, i) => open(i) && !recs[i]?.done);
  return levels.map((l, i) => {
    const r = recs[i];
    if (r?.done) return r.stars >= 3 ? 'perfect' : 'done';
    if (!open(i)) return 'locked';
    if (last?.id === l.id && last.step > 0 && l.type !== 'boss') return 'progress';
    return i === next ? 'next' : 'avail';
  });
}
const STATUS = { done: 'Completed', perfect: 'Completed · all stars', progress: 'In progress', next: 'Recommended next', avail: 'Available', locked: 'Locked' };
export const statusText = (st) => STATUS[st];

const starRow = (n, { animate = false, size = '' } = {}) => `<span class="lstars ${size}" role="img" aria-label="${n} of 3 stars earned">${[1, 2, 3].map((k) => `<i class="${k <= n ? 'on' : ''}${animate && k <= n ? ' pop' : ''}" style="${animate ? `animation-delay:${0.25 + (k - 1) * 0.28}s` : ''}">★</i>`).join('')}</span>`;

/** The winding path. fresh = level ids whose stars were earned since this screen was last seen (they animate in). */
export function levelPath(world, levels, recs, states, { fresh = new Set(), last = null, scene = null } = {}) {
  const X = [20, 50, 80, 50], ROW = 150, n = levels.length, H = n * ROW;
  const pos = (i) => [X[i % 4], i * ROW + ROW / 2];
  const d = Array.from({ length: n }, (_, i) => pos(i)).map(([x, y], i, a) => (i ? `C${a[i - 1][0]} ${a[i - 1][1] + ROW / 2} ${x} ${y - ROW / 2} ${x} ${y}` : `M${x} ${y}`)).join('');
  const doneUpTo = recs.reduce((k, r, i) => (r?.done ? i + 1 : k), 0);
  const nodes = levels.map((l, i) => {
    const st = states[i], r = recs[i], [x, y] = pos(i), locked = st === 'locked', lp = st === 'progress' && last?.total ? ` · step ${last.step + 1} of ${last.total}` : '';
    const label = `Quest ${i + 1}: ${l.title}. ${STATUS[st]}${lp}. ${r?.stars || 0} of 3 stars.${locked ? ` Unlocks after quest ${i}.` : ''}`;
    const place = scene?.places[i];
    return `<button type="button" class="lvn ${st} ${l.type} ${x > 60 ? 'lft' : 'rgt'}${place ? ' bld' : ''}" style="left:${x}%;top:${y}px" data-i="${i}" aria-label="${esc(place ? `${place[1]}. ${label}` : label)}"${locked ? ' aria-disabled="true"' : ''}>
      ${place ? `<span class="lbld">${building(place[0])}</span>` : ''}<span class="lorb"><span class="lnum">${locked ? icon('lock') : st === 'done' || st === 'perfect' ? icon('check') : i + 1}</span><span class="ltype" title="${TYPE_NAME[l.type]}">${icon(TYPE_IC[l.type] || 'play')}</span></span>
      ${starRow(r?.stars || 0, { animate: fresh.has(l.id) })}
      <span class="lcard"><small>Quest ${i + 1} · ${place ? `${esc(place[1])} · ` : ''}${TYPE_NAME[l.type]}</small><b>${esc(l.title)}</b><em class="lst">${locked ? `${icon('lock')} Locked` : st === 'next' ? `${icon('play')} Recommended next` : st === 'progress' ? `In progress${lp}` : STATUS[st]}</em></span></button>`;
  }).join('');
  return `<div class="lpath${scene ? ' scene' : ''}" style="--wc:${world.color};height:${H}px" role="list" aria-label="Quests in ${esc(world.name)}${scene ? `, the places of ${esc(scene.village)}` : ''}">
    ${scene ? sceneLayer(H) : ''}
    <svg class="lline" viewBox="0 0 100 ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" class="lbase"/><path d="${d}" class="ldone" pathLength="100" style="stroke-dasharray:${((Math.max(0, doneUpTo - 1) / Math.max(1, n - 1)) * 100).toFixed(1)} 1000"/></svg>
    ${nodes}</div>`;
}

/** The big ring: completed / total levels, with % underneath. celebrate = the world was just completed. */
export function levelRing(done, total, { from = done, celebrate = false } = {}) {
  const p = total ? (done / total) * 100 : 0, p0 = total ? (from / total) * 100 : 0, pct = Math.round(p * 10) / 10;
  return `<div class="lring${done === total && total ? ' full' : ''}${celebrate ? ' celebrate' : ''}" role="img" aria-label="${done} of ${total} quests completed, ${pct}%">
    <svg viewBox="0 0 120 120" aria-hidden="true"><circle class="lr-t" cx="60" cy="60" r="52"/><circle class="lr-f${done ? '' : ' zero'}" cx="60" cy="60" r="52" pathLength="100" style="--p:${p.toFixed(2)};--p0:${p0.toFixed(2)}"/></svg>
    <div><b>${done}/${total}</b><small>Quests completed</small></div>${celebrate ? '<span class="dgburst" aria-hidden="true">' + Array.from({ length: 12 }, (_, i) => `<i style="--a:${i * 30}deg"></i>`).join('') + '</span>' : ''}</div>
    <p class="lrpct"><b>${done} of ${total} Quests Completed</b><span>${pct}% of this world${done === total && total ? ' · complete!' : ''}</span></p>`;
}

/** The information panel for one level. href = where Start/Continue goes (null when locked). */
export function levelPanel(world, level, i, st, rec, { href = null, prev = null, last = null, place = null } = {}) {
  const m = levelMeta(level), stars = rec?.stars || 0, locked = st === 'locked';
  const act = locked ? `<p class="lpreq">${icon('lock')} <span><b>Locked.</b> Complete Quest ${i}: “${esc(prev?.title || '')}” to unlock this quest.</span></p>`
    : `<a class="btn primary lpgo" href="${href}">${icon('play')} ${st === 'progress' ? `CONTINUE QUEST · step ${(last?.step || 0) + 1}` : rec?.done ? (stars < 3 ? 'Replay for more stars' : 'Replay') : 'START QUEST'}</a>`;
  const [fic, fname] = FORMAT[level.type] || ['book', 'Lesson'];
  return `<div class="lphead" style="--wc:${world.color}">${place ? `<div class="lpplace">${building(place[0])}<span>${esc(place[1])}</span></div>` : ''}<small>Quest ${i + 1} of ${world.levels.length} · ${TYPE_NAME[level.type]}</small><h3>${esc(level.title)}</h3>
      <span class="lpst ${st}">${locked ? icon('lock') : st === 'done' || st === 'perfect' ? icon('check') : icon('play')} ${STATUS[st]}${st === 'progress' && last?.total ? ` · step ${last.step + 1} of ${last.total}` : ''}</span></div>
    ${level.desc ? `<p class="lpdesc">${rich(level.desc)}</p>` : ''}
    <div class="qc-meta lpchips"><span>${icon('clock')} ~${estimateMinutes(level)} mins</span><span>${icon(fic)} ${fname}</span></div>
    <div class="lpstars">${starRow(stars, { size: 'big' })}<div><b>${stars}/3 stars earned</b><small>Earn up to ${m.maxXP} XP${m.boss ? ` · ${m.hearts} hearts` : ''}</small></div></div>
    <h4>How to earn stars</h4><ol class="lprule">${m.stars.map((t, k) => `<li class="${k < stars ? 'got' : ''}"><span>${'★'.repeat(k + 1)}</span>${esc(t)}${k < stars ? ` ${icon('check')}` : ''}</li>`).join('')}</ol>
    <p class="lpnote">Stars are kept: replaying can only raise them.</p>
    ${m.objectives.length ? `<h4>What you'll learn</h4><ul class="lpobj">${m.objectives.map((o) => `<li>${rich(o)}</li>`).join('')}</ul>` : ''}
    <h4>Activities</h4><p class="lpact">${esc(m.activities.join(' · '))}</p>
    ${act}`;
}

// ---------- quest card ----------
// rough minutes per step, by what the step asks (reading a card is quicker than writing a program)
const MIN = { learn: 1, mcq: 0.7, input: 1.5, mn: 1.5, sort: 1.5, fit: 1.5, sim: 2, lab: 2, order: 1, tt: 2, gen: 1, predict: 1.5, code: 4, circuit: 3 };
export const estimateMinutes = (level) => Math.max(5, Math.round(level.steps.reduce((a, s) => a + (MIN[s.type] || 1), 0) / 5) * 5);
// the format icon follows the level type (there are no video lectures in the courses, so no camera icon)
const FORMAT = { quest: ['book', 'Reading lesson'], puzzle: ['layers', 'Step-by-step challenge'], sim: ['flask', 'Interactive simulation'], mission: ['compass', 'Real-world mission'], boss: ['swords', 'Boss battle'], project: ['code', 'Programming project'], lab: ['code', 'Coding lab'] };

/**
 * The quest card for the recommended level (or the cleared state). art = subject illustration HTML.
 * st = its state; earned = { stars, max, unlocked: world|null } for the cleared card.
 */
export function questCard(world, level, i, st, { art = '', href = '', last = null, earned = null, place = null, village = '' } = {}) {
  if (!level) {
    return `<section class="qcard2 cleared" style="--wc:${world.color}"><div class="qc-art">${art}<span class="qc-badge">${icon('trophy')}</span></div>
      <div class="qc-body"><small>${esc(world.source || `World ${world.num}`)}</small><h3>World cleared!</h3>
      <p class="qc-hook">You completed every quest in ${esc(world.name)}.</p>
      <div class="qc-meta"><span>${icon('star')} ${earned.stars}/${earned.max} stars</span>${earned.unlocked ? `<span>${icon('map')} Unlocked World ${earned.unlocked.num}: ${esc(earned.unlocked.name)}</span>` : ''}</div>
      <div class="qc-btns">${earned.unlocked ? `<a class="btn primary qc-go" href="#/w/${earned.unlocked.id}">${icon('play')} GO TO WORLD ${earned.unlocked.num}</a>` : ''}${earned.stars < earned.max ? `<span class="muted small">Replay levels to collect the remaining ${earned.max - earned.stars} stars.</span>` : ''}</div></div></section>`;
  }
  const [fic, fname] = FORMAT[level.type] || ['book', 'Lesson'], cont = st === 'progress';
  return `<section class="qcard2" style="--wc:${world.color}"><div class="qc-art">${art}<span class="qc-badge" title="${fname}">${icon(fic)}</span></div>
    <div class="qc-body">${place ? `<span class="qc-place">${esc(village)} · ${esc(place[1])}${i === 0 ? ': where every explorer gets their first briefing' : ''}</span>` : ''}<small>${i === 0 ? esc(world.source || `World ${world.num}`) : `Quest ${i + 1} of ${world.levels.length} · ${esc(world.source || '')}`}</small><h3>${esc(level.title)}</h3>
    <p class="qc-hook">${rich(level.desc || '')}</p>
    <div class="qc-meta"><span title="Estimated from the steps in this level">${icon('clock')} ~${estimateMinutes(level)} mins</span><span>${icon(fic)} ${fname}</span><span>${icon('star')} 3 stars to earn</span>${cont && last?.total ? `<span>${icon('play')} Step ${last.step + 1} of ${last.total}</span>` : ''}</div>
    <div class="qc-btns"><a class="btn primary qc-go" href="${href}">${icon('play')} ${cont ? 'CONTINUE QUEST' : 'START QUEST'}</a></div></div></section>`;
}

// ---------- world reward: chest, Explorer badge, next world ----------
/** A treasure chest. state: 'locked' | 'opening' (just earned) | 'open' */
export function chestSVG(state) {
  return `<svg class="chest ${state}" viewBox="0 0 160 140" aria-hidden="true">
    <defs><linearGradient id="chw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a5b2e"/><stop offset="1" stop-color="#5b3217"/></linearGradient>
      <linearGradient id="chm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fde68a"/><stop offset=".5" stop-color="#d4a017"/><stop offset="1" stop-color="#8a5a00"/></linearGradient>
      <radialGradient id="chg"><stop offset="0" stop-color="#fef3c7" stop-opacity=".95"/><stop offset="1" stop-color="#fde68a" stop-opacity="0"/></radialGradient></defs>
    <ellipse class="ch-glow" cx="80" cy="78" rx="78" ry="60" fill="url(#chg)"/>
    <ellipse cx="80" cy="128" rx="58" ry="8" fill="rgba(15,22,48,.25)"/>
    <g class="ch-rays"><path d="M80 70L60 0h40z" fill="#fde68a" opacity=".5"/><path d="M80 70L20 18l18-14z" fill="#fde68a" opacity=".35"/><path d="M80 70L140 18l-18-14z" fill="#fde68a" opacity=".35"/></g>
    <g class="ch-gold"><circle cx="64" cy="70" r="7" fill="url(#chm)"/><circle cx="80" cy="66" r="8" fill="url(#chm)"/><circle cx="96" cy="70" r="7" fill="url(#chm)"/><path d="M74 60l6-10 6 10z" fill="#38bdf8"/></g>
    <g class="ch-body"><rect x="26" y="68" width="108" height="56" rx="6" fill="url(#chw)"/>
      <path d="M30 84h100M30 100h100" stroke="#3f220e" stroke-width="1.5" opacity=".5"/>
      <rect x="22" y="66" width="116" height="9" rx="3" fill="url(#chm)"/><rect x="22" y="116" width="116" height="9" rx="3" fill="url(#chm)"/>
      <rect x="40" y="66" width="10" height="58" fill="url(#chm)"/><rect x="110" y="66" width="10" height="58" fill="url(#chm)"/>
      <path d="M58 106c6-6 14-6 22 0s16 6 22 0" fill="none" stroke="#d4a017" stroke-width="1.6" opacity=".7"/>
      <rect x="68" y="78" width="24" height="28" rx="4" fill="url(#chm)" stroke="#8a5a00" stroke-width="1.5"/>
      <circle cx="80" cy="89" r="4" fill="#3f220e"/><path d="M78 91h4l1 8h-6z" fill="#3f220e"/></g>
    <g class="ch-lid"><path d="M26 68V50c0-20 24-32 54-32s54 12 54 32v18z" fill="url(#chw)"/>
      <path d="M30 44c10-12 30-18 50-18s40 6 50 18" fill="none" stroke="#3f220e" stroke-width="1.5" opacity=".5"/>
      <path d="M22 70V50c0-23 26-36 58-36s58 13 58 36v20h-8V50c0-18-22-28-50-28S30 32 30 50v20z" fill="url(#chm)"/>
      <path d="M40 66V36c6-6 8-8 10-9v39zM110 66V27c2 1 4 3 10 9v30z" fill="url(#chm)"/>
      <path d="M62 40c6-5 12-6 18-6s12 1 18 6" fill="none" stroke="#fde68a" stroke-width="1.4" opacity=".8"/></g>
    <g class="ch-spark"><path d="M30 30l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#fde68a"/><path d="M134 40l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z" fill="#fde68a"/><path d="M118 10l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z" fill="#fff"/></g></svg>`;
}

/** A miniature of the next world's real island (its map colours and name), faded with a padlock while locked. */
export function islandPreview(island, env, world, open) {
  const sky = env?.sky || ['#1e1b4b', '#4338ca', '#a78bfa'], sea = env?.ocean || ['#3b82f6', '#1e3a8a'];
  return `<span class="npv${open ? ' open' : ''}"><svg viewBox="0 0 220 130" aria-hidden="true"><defs><linearGradient id="npsea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[1]}"/><stop offset=".5" stop-color="${sea[0]}"/><stop offset="1" stop-color="${sea[1]}"/></linearGradient></defs>
    <rect width="220" height="130" fill="url(#npsea)"/><path d="M0 100q20-6 40 0t40 0 40 0 40 0 40 0 40 0" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="2"/>
    <ellipse cx="110" cy="80" rx="70" ry="20" fill="${island?.side || '#7c5a3a'}"/><path d="M60 86Q110 128 160 86z" fill="${island?.side || '#7c5a3a'}"/>
    <ellipse cx="110" cy="70" rx="76" ry="22" fill="${island?.top || '#4ade80'}" stroke="${island?.rim || '#bbf7d0'}" stroke-width="3"/>
    <circle cx="110" cy="64" r="15" fill="#fff" stroke="${world.color}" stroke-width="4"/><text x="110" y="70" text-anchor="middle" font-size="16" font-weight="800" fill="#0f1a3d">${world.num}</text></svg>
    ${open ? '' : `<span class="npl">${icon('lock')}</span>`}</span>`;
}

/**
 * The reward row under the path. explorer = the Explorer badge object from badges(); at = its earned time (or null).
 * doneN/total = this world's levels; nw = next world (or null); its island + map env for the preview.
 */
export function rewardRow(world, { doneN, total, explorer, at, nw, nwOpen, island, env, medalHTML, opening }) {
  const clear = doneN === total, chestState = clear ? (opening ? 'opening' : 'open') : 'locked';
  const badgeLine = explorer.got ? `Earned ${at ? new Date(at).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) : 'earlier'}` : `Unlock by completing ${esc(world.name)}`;
  return `<section class="wreward" style="--wc:${world.color}" aria-label="World completion reward">
    <button type="button" class="wr-chest ${chestState}" data-r="chest" aria-label="World completion reward: ${clear ? 'opened' : `locked, ${total - doneN} quest${total - doneN === 1 ? '' : 's'} to go`}">
      ${chestSVG(chestState)}<span class="wr-t"><small>World completion reward</small><b>${clear ? 'Chest opened!' : 'Treasure chest'}</b><em>${clear ? `${icon('check')} World cleared` : `${icon('lock')} ${doneN} of ${total} quests · ${total - doneN} to go`}</em></span></button>
    <button type="button" class="wr-badge${explorer.got ? ' got' : ''}${explorer.got && opening ? ' pop' : ''}" data-r="badge" aria-label="Explorer badge: ${explorer.got ? 'earned' : 'locked'}">
      ${medalHTML}<span class="wr-t"><small>Badge</small><b>Explorer</b><em>${explorer.got ? icon('check') : icon('lock')} ${badgeLine}</em>${explorer.got ? '' : `<span class="dbar"><i style="width:${(doneN / total) * 100}%"></i></span>`}</span></button>
    ${nw ? `<button type="button" class="wr-next${nwOpen ? ' open' : ''}" data-r="next" aria-label="${nwOpen ? 'Now open' : 'Coming next'}: World ${nw.num}, ${esc(nw.name)}${nwOpen ? '' : ', locked'}">
      ${islandPreview(island, env, nw, nwOpen)}<span class="wr-t"><small>${nwOpen ? 'Now open' : 'Coming next'}</small><b>World ${nw.num} — ${esc(nw.name)}</b><em>${nwOpen ? `${icon('play')} Ready to explore` : `Complete ${esc(world.name)} to discover your next adventure.`}</em></span></button>`
    : `<div class="wr-next end"><span class="wr-t"><small>Final world</small><b>The end of the course map</b><em>Clearing this world completes the course.</em></span></div>`}
  </section>`;
}

/** Panel text for the chest / badge / next world. */
export function rewardPanel(kind, world, { doneN, total, remaining, explorer, at, nw, nwOpen, island, stars, max }) {
  if (kind === 'chest') {
    const clear = doneN === total;
    return `<div class="lphead" style="--wc:${world.color}"><small>World completion reward</small><h3>${clear ? 'Chest opened!' : 'Treasure chest'}</h3><span class="lpst ${clear ? 'done' : 'locked'}">${clear ? icon('check') : icon('lock')} ${clear ? 'Unlocked' : `${doneN} of ${total} quests completed`}</span></div>
      <h4>${clear ? 'Rewards earned' : 'What it holds'}</h4><ul class="lpobj">
        ${nw ? `<li>${clear ? 'Unlocked' : 'Unlocks'} <b>World ${nw.num}: ${esc(nw.name)}</b></li>` : '<li>Completes the course map</li>'}
        <li>${explorer.got && !clear ? 'The <b>Explorer</b> badge (already earned in another world)' : `${clear ? 'Earned' : 'Earns'} the <b>Explorer</b> badge`}</li>
        <li>${stars}/${max} stars collected in this world</li></ul>
      ${clear ? '' : `<h4>To unlock it</h4><ul class="lpobj">${remaining.map((l) => `<li>Complete “${esc(l.title)}”</li>`).join('')}</ul>`}
      ${clear && nw ? `<a class="btn primary lpgo" href="#/w/${nw.id}">${icon('play')} Go to World ${nw.num}</a>` : ''}`;
  }
  if (kind === 'badge') {
    return `<div class="lphead"><small>Achievement · ${esc(explorer.rarity)}</small><h3>Explorer</h3><span class="lpst ${explorer.got ? 'done' : 'locked'}">${explorer.got ? icon('check') : icon('lock')} ${explorer.got ? `Earned ${at ? new Date(at).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : 'earlier'}` : 'Locked'}</span></div>
      <p class="lpdesc">${esc(explorer.desc)}. Completing every quest in any world earns it${explorer.got ? '' : `: ${esc(world.name)} is ${doneN}/${total} of the way there`}.</p>
      <p class="lpnote">It appears in your achievement collection on the dashboard.</p>`;
  }
  return `<div class="lphead" style="--wc:${nw.color}"><small>${nwOpen ? 'Now open' : 'Coming next'}${island ? ` · ${esc(island.name)}` : ''}</small><h3>World ${nw.num} — ${esc(nw.name)}</h3><span class="lpst ${nwOpen ? 'next' : 'locked'}">${nwOpen ? icon('play') : icon('lock')} ${nwOpen ? 'Available' : 'Locked'}</span></div>
    <p class="lpdesc">${rich(nw.blurb)}</p>${nw.source ? `<h4>Learning theme</h4><p class="lpact">${esc(nw.source)}</p>` : ''}
    <h4>${nwOpen ? 'Quests' : 'To unlock it'}</h4><p class="lpact">${nwOpen ? `${nw.levels.length} quests waiting` : `Complete every quest in ${esc(world.name)} (${total - doneN} to go).`}</p>
    ${nwOpen ? `<a class="btn primary lpgo" href="#/w/${nw.id}">${icon('play')} Explore World ${nw.num}</a>` : `<p class="lpreq">${icon('lock')} <span>Locked until ${esc(world.name)} is cleared.</span></p>`}`;
}
