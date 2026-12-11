// Simulation Lab: every interactive model in the courses (sim, lab and curve-fit steps) in one workspace.
// Left: the model list by course and world. Centre: the model itself (the same renderer the lessons use).
// Right: what it models, the challenge check, the explanation once solved, and a link to its lesson.
import { STEP_TYPES } from './steps.js';
import { rich } from '../engine/tex.js';

const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const strip = (h) => String(h || '').replace(/<[^>]+>/g, '').replace(/\$([^$]*)\$/g, '$1').replace(/\\[a-z]+/gi, '').replace(/\s+/g, ' ').trim();
const KIND = { sim: 'Simulation', lab: 'Interactive lab', fit: 'Curve fit' };

export function models(courses) {
  return courses.flatMap((c) => c.worlds.flatMap((w) => w.levels.flatMap((l) => l.steps.filter((s) => ['sim', 'lab', 'fit'].includes(s.type)).map((s, i) => ({ id: `${l.id}:${i}`, course: c, world: w, level: l, step: s, title: s.title || strip(s.q).split(/[.?:]/)[0].slice(0, 70) || l.title })))));
}

export function runSimLab(root, { courses, header, bindTop, levelOpen }) {
  const all = models(courses);
  let cur = all.find((m) => location.hash.split('/')[2] === m.id) || all[0];
  root.innerHTML = `${header()}<section class="slab">
    <aside class="slist" aria-label="Models">${courses.filter((c) => all.some((m) => m.course === c)).map((c) => `<h4>${esc(c.code)}</h4>${all.filter((m) => m.course === c).map((m) => `<button class="sitem" data-id="${m.id}"><span>${m.world.icon}</span><span><b>${esc(m.title)}</b><small>${KIND[m.step.type]} · World ${m.world.num}</small></span></button>`).join('')}`).join('')}</aside>
    <main class="smain"></main>
    <aside class="sinfo"></aside></section>`;
  bindTop();
  const main = root.querySelector('.smain'), info = root.querySelector('.sinfo');
  function show(m) {
    cur = m;
    root.querySelectorAll('.sitem').forEach((b) => b.classList.toggle('on', b.dataset.id === m.id));
    const ctx = { ready: () => {}, submit: () => {} };
    const r = STEP_TYPES[m.step.type](m.step, ctx);
    main.innerHTML = `<div class="shead"><small>${esc(m.course.code)} · World ${m.world.num}: ${esc(m.world.name)}</small><h2>${esc(m.title)}</h2></div>`;
    main.appendChild(r.el);
    requestAnimationFrame(() => r.after?.());
    const open = levelOpen(m.world, m.level);
    info.innerHTML = `<section><h4>About this model</h4><p class="small">${KIND[m.step.type]} from the lesson <b>${esc(m.level.title)}</b>.</p>
        ${open ? `<a class="btn ghost sm" href="#/play/${m.level.id}">Open the lesson</a>` : '<p class="small muted">The lesson is still locked on your map; the model is free to explore here.</p>'}</section>
      <section><h4>Challenge</h4><p class="small">Set the controls to meet the target in the task, then check.</p><button class="btn primary sm schk">Check</button><div class="sres"></div></section>`;
    info.querySelector('.schk').onclick = () => {
      const res = r.check(), box = info.querySelector('.sres');
      box.innerHTML = res.ok ? `<div class="wsexp"><b>Target met</b>${m.step.explain ? rich(m.step.explain) : ''}</div>` : `<div class="wshint">${res.msg ? rich(res.msg) : 'Not yet. Keep adjusting.'}</div>`;
    };
    history.replaceState(null, '', `#/simlab/${m.id}`);
  }
  root.querySelectorAll('.sitem').forEach((b) => { b.onclick = () => show(all.find((m) => m.id === b.dataset.id)); });
  if (cur) show(cur); else main.innerHTML = '<p class="muted">No models yet.</p>';
}
