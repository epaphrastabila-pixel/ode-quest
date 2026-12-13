// Floating-island adventure map. Four layers: environment (sky, ocean, stars, clouds) → geography (island
// SVG art + bridges) → destinations (world buttons) → interface (controls, tooltip, panels).
// All progress comes from the existing store/unlock rules passed in via ctx; positions come from content/maps.js.
import { resolveMap } from '../content/maps.js';
import { store, levelInfo } from '../engine/store.js';
import { badges } from '../engine/badges.js';
import { isMuted, setMuted, sfx } from '../engine/sfx.js';
import { icon } from '../ui/icons.js';
import { mount3D, webglOK } from './map3d.js';
import { portrait, character, dialogue } from '../ui/characters.js';

const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const PREF = 'odequest.mapprefs';
const prefs = () => { try { return { motion: true, labels: true, lite: false, ...JSON.parse(localStorage.getItem(PREF) || '{}') }; } catch { return { motion: true, labels: true }; } };
const savePrefs = (p) => { try { localStorage.setItem(PREF, JSON.stringify(p)); } catch { /* private mode */ } };
const rng = (seed) => { let s = 0; for (const c of seed) s = (s * 31 + c.charCodeAt(0)) >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
const TYPE_LABEL = { quest: 'lessons', puzzle: 'step puzzles', sim: 'simulations', mission: 'missions', boss: 'boss battle', project: 'coding project', lab: 'lab' };

// ---------------------------------------------------------------- island artwork (pure SVG strings)
const tree = (x, y, s, c) => `<g class="atree" style="transform-origin:${x}px ${y}px"><rect x="${x - 2 * s}" y="${y - 6 * s}" width="${4 * s}" height="${8 * s}" fill="#6b4226"/><circle cx="${x}" cy="${y - 12 * s}" r="${9 * s}" fill="${c}"/><circle cx="${x - 3 * s}" cy="${y - 15 * s}" r="${4 * s}" fill="#fff" opacity=".18"/></g>`;
const ART = {
  trees: (r, W, H, s) => Array.from({ length: 6 }, () => tree(W * (0.12 + r() * 0.76), H * (0.36 + r() * 0.3), 0.9 + r() * 0.6, r() < 0.5 ? '#15803d' : '#16a34a')).join(''),
  mountains: (r, W, H) => { const x = W * (0.55 + r() * 0.3), y = H * 0.48, m = 40 + r() * 20; return `<path d="M${x - m} ${y}L${x} ${y - m * 1.3}L${x + m} ${y}Z" fill="#78716c"/><path d="M${x} ${y - m * 1.3}L${x + m} ${y}H${x + 4}Z" fill="#57534e"/><path d="M${x - m * 0.28} ${y - m * 0.95}L${x} ${y - m * 1.3}L${x + m * 0.28} ${y - m * 0.95}L${x + 6} ${y - m * 0.85}Z" fill="#f8fafc"/>`; },
  crystals: (r, W, H) => Array.from({ length: 3 }, (_, i) => { const x = W * (0.15 + r() * 0.7), y = H * (0.42 + r() * 0.2), h = 14 + r() * 12; return `<g class="acrys" style="animation-delay:${i * 0.7}s"><path d="M${x} ${y - h}L${x + 6} ${y - h * 0.3}L${x} ${y}L${x - 6} ${y - h * 0.3}Z" fill="#c4b5fd"/><path d="M${x} ${y - h}L${x + 6} ${y - h * 0.3}L${x} ${y}Z" fill="#8b5cf6"/></g>`; }).join(''),
  observatory: (r, W, H) => { const x = W * (0.25 + r() * 0.5), y = H * 0.5; return `<rect x="${x - 18}" y="${y - 22}" width="36" height="24" fill="#e2e8f0"/><rect x="${x - 18}" y="${y - 22}" width="10" height="24" fill="#cbd5e1"/><path d="M${x - 20} ${y - 22}a20 18 0 0 1 40 0z" fill="#6366f1"/><rect x="${x + 2}" y="${y - 44}" width="6" height="18" fill="#312e81" transform="rotate(30 ${x + 5} ${y - 30})"/><rect class="alight" x="${x - 5}" y="${y - 14}" width="8" height="8" fill="#fde68a"/>`; },
  towers: (r, W, H) => Array.from({ length: 2 }, () => { const x = W * (0.2 + r() * 0.6), y = H * 0.5, h = 34 + r() * 22; return `<rect x="${x - 9}" y="${y - h}" width="18" height="${h}" fill="#e2e8f0"/><rect x="${x - 9}" y="${y - h}" width="6" height="${h}" fill="#cbd5e1"/><path d="M${x - 12} ${y - h}L${x} ${y - h - 16}L${x + 12} ${y - h}Z" fill="#0d9488"/><rect class="alight" x="${x - 3}" y="${y - h + 10}" width="6" height="7" fill="#fde68a"/>`; }).join(''),
  gates: (r, W, H) => { const x = W * (0.3 + r() * 0.4), y = H * 0.55; return `<path d="M${x - 22} ${y}V${y - 28}a22 22 0 0 1 44 0V${y}h-8V${y - 26}a14 14 0 0 0-28 0V${y}z" fill="#94a3b8"/><path d="M${x - 22} ${y - 28}a22 22 0 0 1 22-22v8a14 14 0 0 0-14 14z" fill="#cbd5e1"/>`; },
  city: (r, W, H) => Array.from({ length: 4 }, (_, i) => { const x = W * (0.18 + i * 0.18 + r() * 0.06), y = H * 0.52, h = 26 + r() * 40, w = 16 + r() * 8; let win = ''; for (let k = 8; k < h - 4; k += 9) win += `<rect class="alight" style="animation-delay:${(r() * 4).toFixed(1)}s" x="${x - w / 2 + 4}" y="${y - h + k}" width="${w - 8}" height="3" fill="#67e8f9" opacity=".8"/>`; return `<rect x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}" fill="#1e293b"/><rect x="${x - w / 2}" y="${y - h}" width="4" height="${h}" fill="#334155"/>${win}`; }).join(''),
  circuits: (r, W, H) => Array.from({ length: 4 }, () => { const x = W * (0.12 + r() * 0.7), y = H * (0.42 + r() * 0.22), d = 20 + r() * 30; return `<path d="M${x} ${y}h${d}v${-8}h${d / 2}" stroke="#a5f3fc" stroke-width="2" fill="none" opacity=".7"/><circle cx="${x + d * 1.5}" cy="${y - 8}" r="3" fill="#22d3ee" class="alight"/>`; }).join(''),
  symbols: () => '',
};
function islandSVG(s) {
  const r = rng(s.id + s.name), W = s.w, H = s.h * 1.7, cx = W / 2, cy = s.h * 0.45, rx = W * 0.47, ry = s.h * 0.3;
  const pts = Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2, j = 0.88 + r() * 0.14; return [cx + Math.cos(a) * rx * j, cy + Math.sin(a) * ry * j]; });
  const top = 'M' + pts.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L') + 'Z';
  const under = `M${cx - rx} ${cy}` + Array.from({ length: 9 }, (_, i) => { const t = (i + 1) / 10, x = cx - rx + t * rx * 2; return `L${x.toFixed(1)} ${(cy + ry * 0.6 + Math.sin(t * Math.PI) * s.h * (0.65 + r() * 0.35)).toFixed(1)}`; }).join('') + `L${cx + rx} ${cy}Z`;
  const strata = Array.from({ length: 3 }, (_, i) => `<path d="M${cx - rx * (0.8 - i * 0.2)} ${cy + ry * 0.9 + i * s.h * 0.18}Q${cx} ${cy + ry * 1.3 + i * s.h * 0.2} ${cx + rx * (0.8 - i * 0.2)} ${cy + ry * 0.9 + i * s.h * 0.18}" stroke="#000" stroke-opacity=".15" stroke-width="3" fill="none"/>`).join('');
  const art = (s.art || []).map((a) => (ART[a] ? ART[a](r, W, s.h) : '')).join('');
  return `<svg viewBox="0 0 ${W} ${H.toFixed(0)}" width="${W}" height="${H.toFixed(0)}" aria-hidden="true">
    <ellipse cx="${cx}" cy="${H * 0.97}" rx="${rx * 0.6}" ry="10" fill="#000" opacity=".18"/>
    <path d="${under}" fill="${s.side}"/>${strata}<path d="${under}" fill="url(#ashade)"/>
    <path d="${top}" fill="${s.side}" transform="translate(0 10)"/><path d="${top}" fill="${s.top}"/>
    <path d="${top}" fill="none" stroke="${s.rim}" stroke-width="4" opacity=".8"/>${art}</svg>`;
}
const DECO = { math: ['∫', 'π', 'Σ', '∂', '√', 'dy/dx'], logic: ['∧', '∨', '¬', '→', '∀', '∃'], tech: ['{ }', ';', '01', '<>', '&&', '#'], comms: ['((•))', 'dB', '01', 'SNR', 'λ', '∿'], money: ['₵', 'Dr', 'Cr', '%', '=', 'Σ'] };
function envSVG(m) {
  const r = rng('env' + m.env.deco), { w: W, h: H, env: e } = m;
  const stars = Array.from({ length: e.stars }, (_, i) => `<circle class="astar" style="animation-delay:${(r() * 4).toFixed(1)}s" cx="${(r() * W).toFixed(0)}" cy="${(r() * H * 0.45).toFixed(0)}" r="${(0.8 + r() * 1.8).toFixed(1)}" fill="#fff"/>`).join('');
  const clouds = Array.from({ length: e.clouds }, (_, i) => { const y = 60 + r() * H * 0.5, x = r() * W; return `<g class="acloud" style="animation-duration:${(60 + r() * 60) / e.speed}s;animation-delay:-${(r() * 60).toFixed(0)}s"><ellipse cx="${x}" cy="${y}" rx="70" ry="18" fill="#fff" opacity=".22"/><ellipse cx="${x + 30}" cy="${y - 10}" rx="40" ry="16" fill="#fff" opacity=".22"/></g>`; }).join('');
  const glyphs = DECO[e.deco].map((g, i) => `<text class="aglyph" style="animation-delay:${i}s" x="${(80 + r() * (W - 160)).toFixed(0)}" y="${(H * 0.12 + r() * H * 0.7).toFixed(0)}" font-size="${(22 + r() * 18).toFixed(0)}" fill="#fff" opacity=".12">${esc(g)}</text>`).join('');
  return `<svg class="aenv" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><defs>
    <linearGradient id="asky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${e.sky[0]}"/><stop offset=".55" stop-color="${e.sky[1]}"/><stop offset="1" stop-color="${e.sky[2]}"/></linearGradient>
    <linearGradient id="asea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${e.ocean[0]}"/><stop offset="1" stop-color="${e.ocean[1]}"/></linearGradient>
    <linearGradient id="ashade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".12"/><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>
    <pattern id="awave" width="120" height="40" patternUnits="userSpaceOnUse"><path d="M0 20q30-14 60 0t60 0" stroke="#fff" stroke-opacity=".18" stroke-width="3" fill="none"/></pattern></defs>
    <rect width="${W}" height="${H}" fill="url(#asky)"/>${stars}${glyphs}
    <rect y="${H * 0.5}" width="${W}" height="${H * 0.5}" fill="url(#asea)" opacity="${0.55 + 0.35 * e.light}"/>
    <rect class="awaves" x="-120" y="${H * 0.5}" width="${W + 240}" height="${H * 0.5}" fill="url(#awave)"/>${clouds}</svg>`;
}

// ---------------------------------------------------------------- the screen
export function runMap(root, ctx) {
  const { course, worldUnlocked, worldDone, worldStars, header, bindTop, go } = ctx;
  const m = resolveMap(course), P = prefs();
  const info = (w) => {
    const recs = w.levels.map((l) => store.level(l.id)), done = recs.filter((x) => x?.done).length, stars = worldStars(w), max = w.levels.length * 3;
    const open = worldUnlocked(w), state = w.comingSoon ? 'soon' : !open ? 'locked' : worldDone(w) ? (stars === max ? 'perfect' : 'done') : done ? 'progress' : 'avail';
    const next = w.levels.find((l) => !store.level(l.id)?.done);
    return { done, stars, max, state, next };
  };
  const bridges = m.dests.slice(1).map((d, i) => { const a = m.dests[i]; const mx = (a.x + d.x) / 2, my = Math.min(a.y, d.y) - 60; return `<path d="M${a.x} ${a.y + 20}Q${mx} ${my} ${d.x} ${d.y + 20}" class="abridge${info(d.world).state === 'locked' ? ' off' : ''}"/>`; }).join('');
  const label = { avail: 'Available', progress: 'In progress', done: 'Completed', perfect: 'Perfect!', locked: 'Locked', soon: 'Coming soon' };
  const destHtml = (d, pos) => { const w = d.world, f = info(w); return `<button type="button" class="adest ${f.state}" data-w="${w.id}" style="${pos ? `left:${d.x}px;top:${d.y}px;z-index:${20 + d.island.z};` : ''}--wc:${w.color}" aria-label="World ${w.num}: ${esc(w.name)}. ${label[f.state]}${f.max ? `, ${f.stars} of ${f.max} stars` : ''}">
        <span class="aorb">${f.state === 'locked' || f.state === 'soon' ? '🔒' : w.icon}${f.state === 'done' || f.state === 'perfect' ? '<i class="acheck">✓</i>' : ''}</span>
        <span class="alabel"><b>${w.num}</b> ${esc(w.name)}<small>${f.max ? `${'★'.repeat(Math.round((f.stars / f.max) * 3))}${'☆'.repeat(3 - Math.round((f.stars / f.max) * 3))} · ${label[f.state]}` : label[f.state]}</small></span></button>`; };
  root.innerHTML = `${header('#/')}<div class="amap${P.motion ? '' : ' still'}${P.labels ? '' : ' nolabels'}" style="--light:${m.env.light}">
    <div class="aview" tabindex="-1"><div class="astage" style="width:${m.w}px;height:${m.h}px">
      ${envSVG(m)}
      <svg class="abridges" viewBox="0 0 ${m.w} ${m.h}" aria-hidden="true">${bridges}</svg>
      ${m.islands.map((s) => `<button type="button" class="aisl" data-is="${s.id}" aria-label="Region: ${esc(s.name)}" style="left:${s.x - s.w / 2}px;top:${s.y - s.h * 0.45}px;width:${s.w}px;z-index:${s.z};--rot:${s.rot}deg;--amp:${s.float[0]}px;--dur:${s.float[1] / m.env.speed}s">${islandSVG(s)}<span class="aisname">${esc(s.name)}</span></button>`).join('')}
      ${m.dests.map((d) => destHtml(d, true)).join('')}
    </div></div>
    <div class="atip" role="tooltip" hidden></div>
    <div class="acourse"><a href="#/courses">${esc(course.code)} · ${esc(course.title)} ▾</a></div>
    <button class="actl tl" data-p="ach" aria-label="Achievements">${icon('trophy')}</button>
    <button class="actl tr" data-p="inv" aria-label="Rewards and inventory">${icon('bag')}</button>
    <button class="actl bl" data-p="set" aria-label="Map settings">${icon('settings')}</button>
    <button class="actl br" data-p="jour" aria-label="Learning journal">${icon('journal')}</button>
    <button class="aback" hidden>${icon('map')} Show all islands</button>
    <div class="azoom"><button data-z="1" aria-label="Zoom in">+</button><button data-z="-1" aria-label="Zoom out">−</button><button data-z="0" aria-label="Reset view">${icon('compass')}</button></div>
    <aside class="apanel" role="dialog" aria-modal="false" hidden><button class="aclose" aria-label="Close">${icon('close')}</button><div class="abody"></div></aside>
  </div>`;
  bindTop();
  const map = root.querySelector('.amap'), view = map.querySelector('.aview'), stage = map.querySelector('.astage'), tip = map.querySelector('.atip'), panel = map.querySelector('.apanel'), body = panel.querySelector('.abody');

  // ---- pan & zoom: stage transform = translate(x,y) scale(s); fit = "cover" so phones fill the screen
  let fit = 1, s = 1, x = 0, y = 0;
  const clamp = () => { const vw = view.clientWidth, vh = view.clientHeight, sw = m.w * s, sh = m.h * s; x = sw <= vw ? (vw - sw) / 2 : Math.min(0, Math.max(vw - sw, x)); y = sh <= vh ? (vh - sh) / 2 : Math.min(0, Math.max(vh - sh, y)); };
  const apply = () => { clamp(); stage.style.transform = `translate(${x}px,${y}px) scale(${s})`; stage.style.setProperty('--k', Math.min(1.9, Math.max(1, 0.8 / s)).toFixed(3)); };
  const zoomAt = (ns, px, py) => { ns = Math.min(fit * m.zoom.max, Math.max(fit * m.zoom.min, ns)); x = px - ((px - x) * ns) / s; y = py - ((py - y) * ns) / s; s = ns; apply(); };
  const reset = () => { const vw = view.clientWidth, vh = view.clientHeight; fit = Math.max(vw / m.w, vh / m.h); s = fit; x = vw / 2 - m.start[0] * s; y = vh / 2 - m.start[1] * s; apply(); };
  const focusOn = (px, py) => { x = view.clientWidth / 2 - px * s; y = view.clientHeight / 2 - py * s; apply(); };
  reset();
  // coming back from a world: centre on it and mark it, so the student keeps their place on the map
  const here = ctx.focusWorld && m.dests.find((d) => d.world.id === ctx.focusWorld);
  if (here) { focusOn(here.x, here.y); map.querySelector(`.adest[data-w="${here.world.id}"]`)?.classList.add('here'); }
  const ro = new ResizeObserver(() => { const old = fit; fit = Math.max(view.clientWidth / m.w, view.clientHeight / m.h); s *= fit / old; apply(); }); ro.observe(view);
  const pts = new Map(); let moved = 0, pinch = 0;
  view.addEventListener('pointerdown', (e) => { pts.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
  view.addEventListener('pointermove', (e) => {
    if (!pts.has(e.pointerId)) return;
    const [px, py] = pts.get(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), rc = view.getBoundingClientRect(); zoomAt(s * (d / pinch), (a[0] + b[0]) / 2 - rc.left, (a[1] + b[1]) / 2 - rc.top); pinch = d; moved = 99; return; }
    moved += Math.abs(e.clientX - px) + Math.abs(e.clientY - py);
    if (moved > 6) { if (!view.hasPointerCapture(e.pointerId)) view.setPointerCapture(e.pointerId); x += e.clientX - px; y += e.clientY - py; apply(); }
  });
  const up = (e) => pts.delete(e.pointerId); view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
  view.addEventListener('click', (e) => { if (moved > 6) { e.stopPropagation(); e.preventDefault(); } }, true); // a drag is not a click
  view.addEventListener('wheel', (e) => { e.preventDefault(); const rc = view.getBoundingClientRect(); zoomAt(s * (e.deltaY < 0 ? 1.12 : 1 / 1.12), e.clientX - rc.left, e.clientY - rc.top); }, { passive: false });
  map.querySelector('.azoom').onclick = (e) => { const z = e.target.closest('button')?.dataset.z; if (z === undefined) return; if (api3) { api3[z === '0' ? 'reset' : 'zoom'](+z); return; } if (z === '0') reset(); else zoomAt(s * (z === '1' ? 1.25 : 0.8), view.clientWidth / 2, view.clientHeight / 2); };

  // ---- tooltip
  const showTip = (el, html) => { tip.innerHTML = html; tip.hidden = false; const r = el.getBoundingClientRect(), mr = map.getBoundingClientRect(); tip.style.left = `${Math.min(mr.width - 230, Math.max(8, r.left - mr.left + r.width / 2 - 110))}px`; tip.style.top = `${Math.max(8, r.top - mr.top - tip.offsetHeight - 8)}px`; };
  const tipFor = (el) => { if (el.dataset.w) { const w = course.worlds.find((v) => v.id === el.dataset.w), f = info(w); return `<b>World ${w.num}: ${esc(w.name)}</b><br>${label[f.state]}${f.max ? ` · ★ ${f.stars}/${f.max} · ${f.done} of ${w.levels.length} quests` : ''}`; } const s2 = m.islands.find((v) => v.id === el.dataset.is); return `<b>${esc(s2.name)}</b><br>${s2.worlds.length} world${s2.worlds.length > 1 ? 's' : ''}`; };
  map.querySelectorAll('.adest,.aisl').forEach((el) => { el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') showTip(el, tipFor(el)); }); el.addEventListener('pointerleave', () => { tip.hidden = true; }); el.addEventListener('focus', () => showTip(el, tipFor(el))); el.addEventListener('blur', () => { tip.hidden = true; }); });

  // ---- panels
  let lastFocus = null;
  const open = (html) => { sfx('whoosh'); lastFocus = document.activeElement; body.innerHTML = html; panel.hidden = false; tip.hidden = true; panel.querySelector('.aclose').focus(); };
  const close = () => { panel.hidden = true; lastFocus?.focus?.(); };
  panel.querySelector('.aclose').onclick = close;
  map.addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (!panel.hidden) close(); else if (api3?.focused()) api3.reset(); } if (e.target === view || e.target === document.body) { const k = { ArrowLeft: [40, 0], ArrowRight: [-40, 0], ArrowUp: [0, 40], ArrowDown: [0, -40] }[e.key]; if (k) { x += k[0]; y += k[1]; apply(); e.preventDefault(); } } });
  const worldPanel = (w) => {
    const f = info(w), types = Object.entries(w.levels.reduce((a, l) => ({ ...a, [l.type]: (a[l.type] || 0) + 1 }), {})).map(([t, n]) => `${n} ${TYPE_LABEL[t] || t}`).join(' · ');
    const prev = course.worlds[w.num - 2];
    let act;
    if (f.state === 'soon') act = '<p class="awarn">This world is coming soon. It is not playable yet.</p>';
    else if (f.state === 'locked') act = `<p class="awarn">🔒 To unlock: finish the last quest of <b>World ${prev.num}: ${esc(prev.name)}</b> (${esc(prev.levels[prev.levels.length - 1].title)}).</p>${worldUnlocked(prev) ? `<a class="btn primary" href="#/w/${prev.id}">Go to World ${prev.num}</a>` : ''}`;
    else act = `<div class="abtns">${f.next ? `<a class="btn primary" href="#/play/${f.next.id}">${f.done ? '▶ Continue' : '▶ Start'}: ${esc(f.next.title)}</a>` : ''}<a class="btn ghost" href="#/w/${w.id}">Open world</a>${w.drills?.length ? `<a class="btn ghost" href="#/drill/${w.id}">🎲 Practice drill</a>` : ''}</div>`;
    open(`<div class="ahead" style="--wc:${w.color}"><span>${w.icon}</span><div><small>World ${w.num} · ${label[f.state]}</small><h2>${esc(w.name)}</h2></div></div>
      <p>${esc(w.blurb)}</p>
      <div class="astats"><div><b>${w.levels.length}</b><span>quests</span></div><div><b>${f.done}</b><span>completed</span></div><div><b>${f.stars}/${f.max}</b><span>stars</span></div></div>
      <div class="dbar"><i style="width:${f.max ? (f.stars / f.max) * 100 : 0}%"></i></div>
      <p class="small muted">Activities: ${types || '—'}</p>${act}`);
  };
  map.querySelectorAll('.adest').forEach((b) => { b.onclick = () => worldPanel(course.worlds.find((w) => w.id === b.dataset.w)); });
  const islandPanel = (s2) => {
    const ws = s2.worlds.map((id) => course.worlds.find((v) => v.id === id)).filter(Boolean), xpMax = ws.reduce((a, w) => a + w.levels.length * 60, 0), xpGot = ws.reduce((a, w) => a + w.levels.reduce((b, l) => { const r = store.level(l.id); return b + (r?.done ? 30 + r.stars * 10 : 0); }, 0), 0);
    const goals = ws.flatMap((w) => w.levels.flatMap((l) => (l.steps || []).filter((st) => st.type === 'learn').map((st) => (/<h3>(.*?)<\/h3>/.exec(st.html || '') || [])[1]).filter(Boolean))).filter((t, i, a) => a.indexOf(t) === i).slice(0, 6);
    open(`<div class="ahead"><span>${icon('map')}</span><div><small>${esc(course.code)} · location${s2.guide ? ` · guide: ${esc(s2.guide)}` : ''}</small><h2>${esc(s2.name)}</h2></div></div>
      ${s2.intro ? `<p>${esc(s2.intro)}</p>` : ''}
      ${character(s2.guide) ? (() => { const w0 = ws.find((w) => ['avail', 'progress'].includes(info(w).state)) || ws[0], f0 = info(w0); return `<div class="aguide">${portrait(s2.guide)}<div><b>${esc(s2.guide)}</b><small>${esc(character(s2.guide).role)}</small><p>${esc(dialogue(w0, f0.next, f0.done)[f0.next ? 1 : 0])}</p></div></div>`; })() : ''}
      <div class="astats"><div><b>${ws.length}</b><span>world${ws.length > 1 ? 's' : ''}</span></div><div><b>${xpGot}</b><span>XP earned</span></div><div><b>${xpMax}</b><span>XP available</span></div></div>
      ${goals.length ? `<h3 class="ah3">What you'll learn</h3><ul class="agoals">${goals.map((g) => `<li>${g}</li>`).join('')}</ul>` : ''}
      <h3 class="ah3">Worlds here</h3><ul class="alist">${ws.map((w) => { const f = info(w); return `<li><button class="linkish" data-w="${w.id}">${f.state === 'locked' ? icon('lock') : w.icon} World ${w.num}: ${esc(w.name)}</button> <small>${label[f.state]}${f.max ? ` · ★ ${f.stars}/${f.max}` : ''}</small></li>`; }).join('')}</ul>`);
    body.querySelectorAll('[data-w]').forEach((x2) => { x2.onclick = () => worldPanel(course.worlds.find((w) => w.id === x2.dataset.w)); });
  };
  map.querySelectorAll('.aisl').forEach((b) => { b.onclick = () => { const s2 = m.islands.find((v) => v.id === b.dataset.is); focusOn(s2.x, s2.y); islandPanel(s2); }; });

  const st = store.get(), L = levelInfo(st.xp);
  const PANELS = {
    ach: () => { const b = badges(st, ctx.allWorlds); return `<h2>Achievements</h2><p class="muted small">${b.filter((x2) => x2.got).length} of ${b.length} earned</p><div class="dbadges">${b.map((x2) => `<div class="dbadge${x2.got ? '' : ' locked'}"><div class="dic">${icon(x2.icon)}</div><b>${x2.title}</b><small>${x2.got ? x2.desc : `${x2.desc} · ${x2.have}/${x2.need}`}</small><span class="drar">${x2.rarity}</span></div>`).join('')}</div>`; },
    inv: () => { const tot = course.worlds.reduce((a, w) => a + worldStars(w), 0); return `<h2>Rewards</h2><div class="astats"><div><b>${st.xp}</b><span>XP</span></div><div><b>${L.level}</b><span>level</span></div><div><b>🔥 ${st.streak.count}</b><span>streak</span></div><div><b>★ ${tot}</b><span>stars here</span></div></div><div class="dbar"><i style="width:${L.frac * 100}%"></i></div><p class="small muted">${L.into}/${L.need} XP to level ${L.level + 1}.</p><p class="awarn">🛍️ The reward shop and collectible items are not built yet. Your XP and stars are saved and will count when it opens.</p>`; },
    set: () => `<h2>Map settings</h2><p class="muted small">These only change the map on this device.</p>
      <label class="arow"><input type="checkbox" data-pref="motion" ${P.motion ? 'checked' : ''}> Animations (waves, clouds, floating islands)</label>
      <label class="arow"><input type="checkbox" data-pref="labels" ${P.labels ? 'checked' : ''}> Show world names on the map</label>
      <label class="arow"><input type="checkbox" data-pref="lite" ${P.lite ? 'checked' : ''}> Lite map (flat 2D, for slower phones)</label>
      <label class="arow"><input type="checkbox" data-pref="sound" ${isMuted() ? '' : 'checked'}> Sound effects</label>
      <button class="btn ghost" data-act="reset">⌖ Reset the view</button>`,
    jour: () => `<h2>Learning journal</h2><ul class="alist">${course.worlds.map((w) => { const f = info(w), mm = store.mastery(w.id); return `<li><span>${f.state === 'locked' ? '🔒' : w.icon} <b>${w.num}. ${esc(w.name)}</b></span><small>${f.done}/${w.levels.length} levels · ★ ${f.stars}/${f.max}${mm === null ? '' : ` · accuracy ${Math.round(mm * 100)}%`}</small></li>`; }).join('')}</ul><a class="btn ghost" href="#/cards">🃏 Review flashcards</a>`,
  };
  map.querySelectorAll('.actl').forEach((b) => { b.onclick = () => {
    open(PANELS[b.dataset.p]());
    body.querySelectorAll('[data-pref]').forEach((c) => { c.onchange = () => { if (c.dataset.pref === 'sound') { setMuted(!c.checked); return; } P[c.dataset.pref] = c.checked; savePrefs(P); if (c.dataset.pref === 'lite') { cleanup(); runMap(root, ctx); return; } map.classList.toggle('still', !P.motion); map.classList.toggle('nolabels', !P.labels); }; });
    const r2 = body.querySelector('[data-act=reset]'); if (r2) r2.onclick = () => { resetView(); close(); };
  }; });
  // ---- real-time 3D layer (Three.js), falling back to the 2.5D map above when unsupported or chosen off
  let api3 = null;
  const resetView = () => (api3 ? api3.reset() : reset());
  const back = map.querySelector('.aback');
  back.onclick = () => { api3?.reset(); close(); };
  const want3d = (ctx.mode === '3d' || (ctx.mode !== '2d' && !P.lite && !new URLSearchParams(location.search).has('static') && (navigator.deviceMemory ?? 8) >= 3)) && webglOK();
  const ready = !want3d ? Promise.resolve(null) : (async () => {
    const v3 = document.createElement('div'); v3.className = 'a3view'; view.after(v3);
    try {
      api3 = await mount3D(v3, m, { esc, still: !P.motion, info, labelHtml: (d) => destHtml(d, false),
        onIsland: (s2) => islandPanel(s2), onWorld: (w) => worldPanel(w), onFocus: (s2) => { back.hidden = !s2; } });
      view.remove(); map.classList.add('is3d');
      v3.querySelectorAll('.adest').forEach((b) => { b.onclick = () => worldPanel(course.worlds.find((w) => w.id === b.dataset.w)); });
      if (here) { api3.focus(here.island.id); v3.querySelector(`.adest[data-w="${here.world.id}"]`)?.classList.add('here'); }
      return api3;
    } catch (e) { v3.remove(); api3 = null; console.warn('3D map unavailable, using 2D', e); return null; }
  })();
  ctx.on3d?.(ready);
  const cleanup = () => { ro.disconnect(); api3?.dispose(); };
  void go;
  return cleanup;
}
