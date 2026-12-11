// A world's level path: numbered nodes along a winding route with three stars under each, a progress ring,
// a star total and a level information panel. Everything is read from the course data (titles, lesson headings,
// step types) and the saved progress (store.level records); nothing here creates or changes progress.
import { icon } from './icons.js';
import { rich } from '../engine/tex.js';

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
export function levelPath(world, levels, recs, states, { fresh = new Set(), last = null, rewardText = '' } = {}) {
  const X = [20, 50, 80, 50], ROW = 150, n = levels.length + 1, H = n * ROW;
  const pos = (i) => [X[i % 4], i * ROW + ROW / 2];
  const d = Array.from({ length: n }, (_, i) => pos(i)).map(([x, y], i, a) => (i ? `C${a[i - 1][0]} ${a[i - 1][1] + ROW / 2} ${x} ${y - ROW / 2} ${x} ${y}` : `M${x} ${y}`)).join('');
  const doneUpTo = recs.reduce((k, r, i) => (r?.done ? i + 1 : k), 0);
  const nodes = levels.map((l, i) => {
    const st = states[i], r = recs[i], [x, y] = pos(i), locked = st === 'locked', lp = st === 'progress' && last?.total ? ` · step ${last.step + 1} of ${last.total}` : '';
    const label = `Level ${i + 1}: ${l.title}. ${STATUS[st]}${lp}. ${r?.stars || 0} of 3 stars.${locked ? ` Unlocks after level ${i}.` : ''}`;
    return `<button type="button" class="lvn ${st} ${l.type} ${x > 60 ? 'lft' : 'rgt'}" style="left:${x}%;top:${y}px" data-i="${i}" aria-label="${esc(label)}"${locked ? ' aria-disabled="true"' : ''}>
      <span class="lorb"><span class="lnum">${locked ? icon('lock') : st === 'done' || st === 'perfect' ? icon('check') : i + 1}</span><span class="ltype" title="${TYPE_NAME[l.type]}">${icon(TYPE_IC[l.type] || 'play')}</span></span>
      ${starRow(r?.stars || 0, { animate: fresh.has(l.id) })}
      <span class="lcard"><small>Level ${i + 1} · ${TYPE_NAME[l.type]}</small><b>${esc(l.title)}</b><em class="lst">${locked ? `${icon('lock')} Locked` : st === 'next' ? `${icon('play')} Recommended next` : st === 'progress' ? `In progress${lp}` : STATUS[st]}</em></span></button>`;
  }).join('');
  const [gx, gy] = pos(levels.length), clear = doneUpTo === levels.length && levels.every((_, i) => recs[i]?.done);
  return `<div class="lpath" style="--wc:${world.color};height:${H}px" role="list" aria-label="Levels in ${esc(world.name)}">
    <svg class="lline" viewBox="0 0 100 ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" class="lbase"/><path d="${d}" class="ldone" pathLength="100" style="stroke-dasharray:${((doneUpTo / (n - 1)) * 100).toFixed(1)} 1000"/></svg>
    ${nodes}
    <div class="lvn goal ${clear ? 'done' : ''} ${gx > 60 ? 'lft' : 'rgt'}" style="left:${gx}%;top:${gy}px"><span class="lorb"><span class="lnum">${icon('trophy')}</span></span><span class="lcard"><small>World reward</small><b>${clear ? 'World cleared' : 'Clear the world'}</b><em class="lst">${rewardText}</em></span></div></div>`;
}

/** The big ring: completed / total levels, with % underneath. celebrate = the world was just completed. */
export function levelRing(done, total, { from = done, celebrate = false } = {}) {
  const p = total ? (done / total) * 100 : 0, p0 = total ? (from / total) * 100 : 0, pct = Math.round(p * 10) / 10;
  return `<div class="lring${done === total && total ? ' full' : ''}${celebrate ? ' celebrate' : ''}" role="img" aria-label="${done} of ${total} levels completed, ${pct}%">
    <svg viewBox="0 0 120 120" aria-hidden="true"><circle class="lr-t" cx="60" cy="60" r="52"/><circle class="lr-f${done ? '' : ' zero'}" cx="60" cy="60" r="52" pathLength="100" style="--p:${p.toFixed(2)};--p0:${p0.toFixed(2)}"/></svg>
    <div><b>${done}/${total}</b><small>Levels completed</small></div>${celebrate ? '<span class="dgburst" aria-hidden="true">' + Array.from({ length: 12 }, (_, i) => `<i style="--a:${i * 30}deg"></i>`).join('') + '</span>' : ''}</div>
    <p class="lrpct">${pct}% of this world${done === total && total ? ' · complete!' : ''}</p>`;
}

/** The information panel for one level. href = where Start/Continue goes (null when locked). */
export function levelPanel(world, level, i, st, rec, { href = null, prev = null, last = null } = {}) {
  const m = levelMeta(level), stars = rec?.stars || 0, locked = st === 'locked';
  const act = locked ? `<p class="lpreq">${icon('lock')} <span><b>Locked.</b> Complete Level ${i}: “${esc(prev?.title || '')}” to unlock this level.</span></p>`
    : `<a class="btn primary lpgo" href="${href}">${icon('play')} ${st === 'progress' ? `Continue from step ${(last?.step || 0) + 1}` : rec?.done ? (stars < 3 ? 'Replay for more stars' : 'Replay') : 'Start level'}</a>`;
  return `<div class="lphead" style="--wc:${world.color}"><small>Level ${i + 1} of ${world.levels.length} · ${TYPE_NAME[level.type]}</small><h3>${esc(level.title)}</h3>
      <span class="lpst ${st}">${locked ? icon('lock') : st === 'done' || st === 'perfect' ? icon('check') : icon('play')} ${STATUS[st]}${st === 'progress' && last?.total ? ` · step ${last.step + 1} of ${last.total}` : ''}</span></div>
    ${level.desc ? `<p class="lpdesc">${rich(level.desc)}</p>` : ''}
    <div class="lpstars">${starRow(stars, { size: 'big' })}<div><b>${stars}/3 stars earned</b><small>Earn up to ${m.maxXP} XP${m.boss ? ` · ${m.hearts} hearts` : ''}</small></div></div>
    <h4>How to earn stars</h4><ol class="lprule">${m.stars.map((t, k) => `<li class="${k < stars ? 'got' : ''}"><span>${'★'.repeat(k + 1)}</span>${esc(t)}${k < stars ? ` ${icon('check')}` : ''}</li>`).join('')}</ol>
    <p class="lpnote">Stars are kept: replaying can only raise them.</p>
    ${m.objectives.length ? `<h4>What you'll learn</h4><ul class="lpobj">${m.objectives.map((o) => `<li>${rich(o)}</li>`).join('')}</ul>` : ''}
    <h4>Activities</h4><p class="lpact">${esc(m.activities.join(' · '))}</p>
    ${act}`;
}
