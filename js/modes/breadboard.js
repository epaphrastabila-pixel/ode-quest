// Breadboard simulator. A 30-column board with the usual connectivity (each column's a–e holes are one strip,
// f–j another; the four rails run the full length), a DC supply wired to the top rails (top − rail = ground),
// and parts placed by tapping holes. Every change is solved by engine/circuit.js (MNA + Newton–Raphson).
// createBoard() is used by the Electronics Lab (#/elab) and by 'circuit' steps in EE 271 lessons.
import { solve } from '../engine/circuit.js';

const COLS = 30, SX = 18, X0 = 34;
const ROWS = 'abcdefghij';
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const RY = { 'T+': 22, 'T-': 40, 'B+': 304, 'B-': 322 };
const rowY = (r) => (r < 5 ? 84 + r * SX : 102 + r * SX + 12);
/** hole id → [x, y] */
export function holeXY(h) {
  const m = /^([TB][+-])(\d+)$/.exec(h);
  if (m) return [X0 + (+m[2] - 1) * SX, RY[m[1]]];
  const r = ROWS.indexOf(h[0]), c = +h.slice(1);
  return [X0 + (c - 1) * SX, rowY(r)];
}
/** hole id → electrical node before wires: strips and rails */
export function holeNode(h) {
  const m = /^([TB][+-])\d+$/.exec(h);
  if (m) return m[1] === 'T-' ? '0' : m[1];
  const r = ROWS.indexOf(h[0]), c = +h.slice(1);
  return `${c}${r < 5 ? 'top' : 'bot'}`;
}
const allHoles = () => {
  const out = [];
  for (const rail of ['T+', 'T-', 'B+', 'B-']) for (let c = 1; c <= COLS; c++) if ((c - 1) % 6 !== 5) out.push(`${rail}${c}`);
  for (const r of ROWS) for (let c = 1; c <= COLS; c++) out.push(`${r}${c}`);
  return out;
};
export const PART_INFO = {
  W: { name: 'Wire', pins: ['end', 'end'] },
  R: { name: 'Resistor', pins: ['a', 'b'] },
  LED: { name: 'LED', pins: ['anode (+, long leg)', 'cathode (−)'] },
  D: { name: 'Diode', pins: ['anode', 'cathode (band)'] },
  SW: { name: 'Switch', pins: ['a', 'b'] },
  NPN: { name: 'NPN transistor', pins: ['collector', 'base', 'emitter'] },
  POT: { name: 'Potentiometer', pins: ['end A', 'wiper', 'end B'] },
  VM: { name: 'Voltmeter', pins: ['red (+)', 'black (−)'] },
};
const RVALS = [10, 47, 100, 220, 330, 470, 680, 1000, 2200, 4700, 10000, 22000, 47000, 100000];
const LEDC = { red: '#ef4444', yellow: '#facc15', green: '#22c55e', blue: '#3b82f6', white: '#e5e7eb' };
export const fmt = (v, u) => { const a = Math.abs(v); if (!Number.isFinite(v)) return '—'; const [k, p] = a >= 1e6 ? [1e-6, 'M'] : a >= 1e3 ? [1e-3, 'k'] : a >= 1 || a === 0 ? [1, ''] : a >= 1e-3 ? [1e3, 'm'] : a >= 1e-6 ? [1e6, 'µ'] : [1e9, 'n']; return `${+(v * k).toPrecision(3)} ${p}${u}`; };
const BANDS = ['#111', '#7c3f1d', '#dc2626', '#f97316', '#facc15', '#16a34a', '#2563eb', '#7c3aed', '#6b7280', '#f5f5f5'];
const bandsFor = (R) => { const e = Math.floor(Math.log10(R)) - 1, d = Math.round(R / 10 ** e); return [Math.floor(d / 10), d % 10, Math.max(0, e)].map((k) => BANDS[k]); };

/** Build the circuit-solver netlist for a set of board parts and a supply voltage. */
export function netlist(parts, supply) {
  const parent = new Map(), find = (n) => { while (parent.has(n) && parent.get(n) !== n) n = parent.get(n); return n; };
  const union = (a, b) => { a = find(a); b = find(b); if (a === b) return; if (b === '0') [a, b] = [b, a]; parent.set(b, a); parent.set(a, a); };
  for (const p of parts) if (p.type === 'W') union(holeNode(p.holes[0]), holeNode(p.holes[1]));
  const N = (h) => find(holeNode(h));
  const out = [{ id: 'SUPPLY', type: 'V', pins: { p: N('T+1'), n: '0' }, V: supply }];
  for (const p of parts) {
    const [a, b, c] = p.holes.map(N);
    if (p.type === 'R') out.push({ id: p.id, type: 'R', pins: { a, b }, R: p.R });
    else if (p.type === 'LED') out.push({ id: p.id, type: 'D', pins: { a, k: b }, model: `led-${p.color || 'red'}` });
    else if (p.type === 'D') out.push({ id: p.id, type: 'D', pins: { a, k: b }, model: 'si' });
    else if (p.type === 'SW') out.push({ id: p.id, type: 'SW', pins: { a, b }, closed: !!p.closed });
    else if (p.type === 'NPN') out.push({ id: p.id, type: 'NPN', pins: { c: a, b, e: c }, beta: p.beta || 100 });
    else if (p.type === 'POT') out.push({ id: p.id, type: 'POT', pins: { a, w: b, b: c }, R: p.R || 10000, pos: p.pos ?? 0.5 });
    else if (p.type === 'VM') out.push({ id: p.id, type: 'VM', pins: { a, b } });
  }
  return { parts: out, node: N };
}
/** Solve a board: {ok, error, v, parts, node(hole)} */
export function simulate(parts, supply) {
  const nl = netlist(parts, supply);
  const r = solve(nl.parts);
  return { ...r, node: nl.node, netParts: nl.parts };
}

let uid = 0;
/** opts: { parts, supply, tools (list of part types allowed), onChange(result) } */
export function createBoard(opts = {}) {
  const tools = opts.tools || ['W', 'R', 'LED', 'D', 'SW', 'NPN', 'POT', 'VM'];
  let parts = (opts.parts || []).map((p) => ({ ...p, id: p.id || `P${++uid}` }));
  let supply = opts.supply ?? 5, tool = 'select', pending = [], sel = null, probe = null, res = null, view = 'board';
  const el = document.createElement('div'); el.className = 'bb';
  el.innerHTML = `<div class="bbtools" role="toolbar" aria-label="Breadboard tools">
      <button data-t="select" class="on">Select</button>${tools.map((t) => `<button data-t="${t}">${PART_INFO[t].name}</button>`).join('')}<button data-t="probe">Probe</button>
      <span class="bbsep"></span><button data-a="view">Schematic</button><button data-a="reset">Reset</button></div>
    <div class="bbmain"><div class="bbwrap"><div class="bbstage"></div><p class="bbhint"></p></div>
      <aside class="bbside"><div class="bbsupply"><label>Supply <b class="bbsv"></b><input type="range" min="0" max="12" step="0.5" value="${supply}" aria-label="Supply voltage"></label></div><div class="bbinsp"></div><div class="bbread"></div></aside></div>`;
  const stage = el.querySelector('.bbstage'), hint = el.querySelector('.bbhint'), insp = el.querySelector('.bbinsp'), read = el.querySelector('.bbread');
  const holes = allHoles();
  const hintFor = () => {
    if (tool === 'select') return 'Tap a part to inspect it. Tap a switch to flip it.';
    if (tool === 'probe') return 'Tap any hole to measure its voltage to ground (the top − rail).';
    const info = PART_INFO[tool]; return `${info.name}: tap a hole for the ${info.pins[pending.length]}.`;
  };
  const partSVG = (p) => {
    const pts = p.holes.map(holeXY), [x1, y1] = pts[0], [x2, y2] = pts[1], mx = (x1 + x2) / 2, my = (y1 + y2) / 2, ang = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
    const r = res?.parts?.[p.id], on = sel === p.id ? ' sel' : '';
    const legs = pts.map(([x, y]) => `<line x1="${x}" y1="${y}" x2="${pts.length === 3 ? pts.reduce((a, q) => a + q[0], 0) / 3 : mx}" y2="${pts.length === 3 ? pts.reduce((a, q) => a + q[1], 0) / 3 - 10 : my}" class="leg"/>`).join('');
    if (p.type === 'W') return `<g class="part wire${on}" data-id="${p.id}"><path d="M${x1} ${y1}Q${mx} ${Math.min(y1, y2) - 26} ${x2} ${y2}" stroke="${p.color || '#2563eb'}" class="wirep"/></g>`;
    if (p.type === 'R') { const b = bandsFor(p.R); return `<g class="part${on}" data-id="${p.id}">${legs}<g transform="translate(${mx} ${my}) rotate(${ang})"><rect x="-13" y="-5" width="26" height="10" rx="4" fill="#e7c99a" stroke="#a07d4a"/>${b.map((c, i) => `<rect x="${-8 + i * 5}" y="-5" width="2.6" height="10" fill="${c}"/>`).join('')}<rect x="8" y="-5" width="2.6" height="10" fill="#d4a017"/></g></g>`; }
    if (p.type === 'LED') { const c = LEDC[p.color || 'red'], i = Math.max(0, r?.i || 0), g = Math.min(1, i / 0.015); return `<g class="part${on}" data-id="${p.id}">${legs}<circle cx="${mx}" cy="${my}" r="${8 + g * 14}" fill="${c}" opacity="${(g * 0.45).toFixed(2)}" class="glow"/><circle cx="${mx}" cy="${my}" r="7" fill="${c}" opacity="${0.55 + g * 0.45}" stroke="#0003"/><circle cx="${mx - 2}" cy="${my - 2.5}" r="2" fill="#fff" opacity=".6"/>${i > 0.03 ? `<text x="${mx}" y="${my - 12}" class="warn">!</text>` : ''}</g>`; }
    if (p.type === 'D') return `<g class="part${on}" data-id="${p.id}">${legs}<g transform="translate(${mx} ${my}) rotate(${ang})"><rect x="-10" y="-4" width="20" height="8" rx="2" fill="#1f2937"/><rect x="5" y="-4" width="3" height="8" fill="#d1d5db"/></g></g>`;
    if (p.type === 'SW') return `<g class="part sw${on}" data-id="${p.id}">${legs}<rect x="${mx - 10}" y="${my - 7}" width="20" height="14" rx="3" fill="#334155"/><rect x="${mx + (p.closed ? 0 : -8)}" y="${my - 5}" width="8" height="10" rx="2" fill="${p.closed ? '#22c55e' : '#94a3b8'}"/></g>`;
    if (p.type === 'NPN') { const cx = pts.reduce((a, q) => a + q[0], 0) / 3, cy = pts.reduce((a, q) => a + q[1], 0) / 3 - 10; return `<g class="part${on}" data-id="${p.id}">${legs}<path d="M${cx - 9} ${cy + 5}V${cy - 3}a9 9 0 0 1 18 0V${cy + 5}z" fill="#1f2937"/><text x="${cx}" y="${cy + 2}" class="lbl">NPN</text>${pts.map(([x, y], i) => `<text x="${x}" y="${y + 13}" class="pin">${'CBE'[i]}</text>`).join('')}</g>`; }
    if (p.type === 'POT') { const cx = pts.reduce((a, q) => a + q[0], 0) / 3, cy = pts.reduce((a, q) => a + q[1], 0) / 3 - 10, a = -135 + 270 * (p.pos ?? 0.5); return `<g class="part${on}" data-id="${p.id}">${legs}<rect x="${cx - 10}" y="${cy - 10}" width="20" height="20" rx="3" fill="#2563eb"/><circle cx="${cx}" cy="${cy}" r="6" fill="#e5e7eb"/><line x1="${cx}" y1="${cy}" x2="${cx + 6 * Math.sin((a * Math.PI) / 180)}" y2="${cy - 6 * Math.cos((a * Math.PI) / 180)}" stroke="#111" stroke-width="2"/></g>`; }
    if (p.type === 'VM') return `<g class="part vm${on}" data-id="${p.id}"><line x1="${x1}" y1="${y1}" x2="${mx}" y2="${my - 22}" stroke="#dc2626" stroke-width="2"/><line x1="${x2}" y1="${y2}" x2="${mx}" y2="${my - 22}" stroke="#111" stroke-width="2"/><rect x="${mx - 26}" y="${my - 38}" width="52" height="18" rx="4" fill="#fef9c3" stroke="#a16207"/><text x="${mx}" y="${my - 25}" class="vmr">${r ? fmt(r.vd, 'V') : '—'}</text></g>`;
    return '';
  };
  const boardSVG = () => {
    const used = new Set(parts.flatMap((p) => p.holes));
    return `<svg class="bbsvg" viewBox="0 0 600 340" role="img" aria-label="Breadboard with ${parts.length} parts">
      <rect x="6" y="6" width="588" height="328" rx="10" fill="#f4f1ea" stroke="#d6d0c2"/>
      <line x1="${X0 - 8}" y1="${RY['T+'] - 9}" x2="${X0 + (COLS - 1) * SX + 8}" y2="${RY['T+'] - 9}" stroke="#dc2626" stroke-width="2"/><line x1="${X0 - 8}" y1="${RY['T-'] + 9}" x2="${X0 + (COLS - 1) * SX + 8}" y2="${RY['T-'] + 9}" stroke="#2563eb" stroke-width="2"/>
      <line x1="${X0 - 8}" y1="${RY['B+'] - 9}" x2="${X0 + (COLS - 1) * SX + 8}" y2="${RY['B+'] - 9}" stroke="#dc2626" stroke-width="2"/><line x1="${X0 - 8}" y1="${RY['B-'] + 9}" x2="${X0 + (COLS - 1) * SX + 8}" y2="${RY['B-'] + 9}" stroke="#2563eb" stroke-width="2"/>
      <text x="16" y="${RY['T+'] + 4}" class="rl">+</text><text x="16" y="${RY['T-'] + 4}" class="rl">−</text><text x="16" y="${RY['B+'] + 4}" class="rl">+</text><text x="16" y="${RY['B-'] + 4}" class="rl">−</text>
      <rect x="20" y="${rowY(4) + 12}" width="560" height="12" fill="#e7e2d6"/>
      ${[...ROWS].map((r, i) => `<text x="20" y="${rowY(i) + 4}" class="rl">${r}</text>`).join('')}
      ${Array.from({ length: COLS }, (_, c) => (c % 5 === 0 ? `<text x="${X0 + c * SX}" y="${rowY(0) - 10}" class="cl">${c + 1}</text>` : '')).join('')}
      ${holes.map((h) => { const [x, y] = holeXY(h); return `<rect class="hole${used.has(h) ? ' used' : ''}${pending.includes(h) ? ' pend' : ''}${probe === h ? ' probe' : ''}" data-h="${h}" x="${x - 4}" y="${y - 4}" width="8" height="8" rx="1.5"/>`; }).join('')}
      <g class="bat"><rect x="526" y="2" width="62" height="22" rx="5" fill="#111827"/><text x="557" y="17" class="batt">${supply} V DC</text></g>
      ${parts.map(partSVG).join('')}
      ${probe && res?.ok ? (() => { const [x, y] = holeXY(probe); return `<g class="probetip"><rect x="${x + 6}" y="${y - 26}" width="64" height="18" rx="4"/><text x="${x + 38}" y="${y - 13}">${fmt(res.v[res.node(probe)] ?? 0, 'V')}</text></g>`; })() : ''}</svg>`;
  };
  const schematicSVG = () => {
    if (!res?.netParts) return '<p class="muted small">Nothing to draw yet.</p>';
    const nodes = [...new Set(res.netParts.flatMap((p) => Object.values(p.pins)))].sort((a, b) => (a === '0' ? 1 : b === '0' ? -1 : (res.v[b] ?? 0) - (res.v[a] ?? 0)));
    const Y = Object.fromEntries(nodes.map((n, i) => [n, 30 + i * 46])), W = 90 + res.netParts.length * 70, H = 50 + nodes.length * 46;
    const sym = (p, x) => {
      const pins = p.pins, label = `<text x="${x + 12}" y="__Y" class="sl">${esc(p.id === 'SUPPLY' ? `${p.V} V` : p.type === 'R' ? fmt(p.R, 'Ω') : p.type === 'D' ? (p.model === 'si' ? 'D' : 'LED') : p.type)}</text>`;
      if (p.type === 'NPN') { const yc = Y[pins.c], ye = Y[pins.e], yb = Y[pins.b], ym = (yc + ye) / 2; return `<line x1="${x}" y1="${yc}" x2="${x}" y2="${ym - 10}"/><line x1="${x}" y1="${ye}" x2="${x}" y2="${ym + 10}"/><line x1="${x - 8}" y1="${ym - 12}" x2="${x - 8}" y2="${ym + 12}" stroke-width="3"/><line x1="${x - 8}" y1="${ym - 5}" x2="${x}" y2="${ym - 10}"/><line x1="${x - 8}" y1="${ym + 5}" x2="${x}" y2="${ym + 10}"/><path d="M${x - 3} ${ym + 10}l3 0l-1 -3z" fill="currentColor"/><line x1="${x - 8}" y1="${ym}" x2="${x - 24}" y2="${ym}"/><line x1="${x - 24}" y1="${ym}" x2="${x - 24}" y2="${yb}"/><circle cx="${x - 24}" cy="${yb}" r="2.5" fill="currentColor"/>${label.replace('__Y', ym)}`; }
      if (p.type === 'POT') { const ya = Y[pins.a], yb = Y[pins.b], yw = Y[pins.w], ym = (ya + yb) / 2; return `<line x1="${x}" y1="${ya}" x2="${x}" y2="${yb}"/><rect x="${x - 5}" y="${ym - 14}" width="10" height="28" fill="var(--card)"/><path d="M${x + 16} ${ym}h-9l4 -3m-4 3l4 3"/><line x1="${x + 16}" y1="${ym}" x2="${x + 16}" y2="${yw}"/><circle cx="${x + 16}" cy="${yw}" r="2.5" fill="currentColor"/>${label.replace('__Y', ym - 18)}`; }
      const [n1, n2] = Object.values(pins), y1 = Y[n1], y2 = Y[n2], ym = (y1 + y2) / 2, up = y1 <= y2 ? 1 : -1;
      const body = p.type === 'R' ? `<rect x="${x - 5}" y="${ym - 14}" width="10" height="28" fill="var(--card)"/>`
        : p.type === 'D' ? `<path d="M${x - 8} ${ym - 6 * up}h16l-8 ${12 * up}z" fill="${p.model === 'si' ? 'currentColor' : LEDC[p.model.slice(4)]}"/><line x1="${x - 8}" y1="${ym + 6 * up}" x2="${x + 8}" y2="${ym + 6 * up}"/>`
        : p.type === 'V' ? `<line x1="${x - 10}" y1="${ym - 3}" x2="${x + 10}" y2="${ym - 3}"/><line x1="${x - 5}" y1="${ym + 3}" x2="${x + 5}" y2="${ym + 3}" stroke-width="3"/>`
        : p.type === 'SW' ? `<line x1="${x}" y1="${ym - 10}" x2="${p.closed ? x : x + 9}" y2="${ym + 10}" stroke="var(--card)" stroke-width="6"/><line x1="${x}" y1="${ym - 10}" x2="${p.closed ? x : x + 9}" y2="${ym + 8}"/>`
        : `<circle cx="${x}" cy="${ym}" r="9" fill="var(--card)"/><text x="${x}" y="${ym + 4}" class="sm">V</text>`;
      const gap = p.type === 'V' ? 3 : p.type === 'SW' ? 10 : 0;
      return `<line x1="${x}" y1="${y1}" x2="${x}" y2="${ym - gap * up}"/><line x1="${x}" y1="${ym + gap * up}" x2="${x}" y2="${y2}"/>${body}<circle cx="${x}" cy="${y1}" r="2.5" fill="currentColor"/><circle cx="${x}" cy="${y2}" r="2.5" fill="currentColor"/>${label.replace('__Y', ym + 4)}`;
    };
    return `<svg class="schem" viewBox="0 0 ${W} ${H}" role="img" aria-label="Schematic generated from the breadboard">
      ${nodes.map((n) => `<line x1="40" y1="${Y[n]}" x2="${W - 10}" y2="${Y[n]}" class="bus${n === '0' ? ' gnd' : ''}"/><text x="4" y="${Y[n] + 4}" class="nl">${n === '0' ? 'GND' : n === 'T+' ? 'VCC' : esc(n)}</text><text x="${W - 12}" y="${Y[n] - 5}" class="nv">${fmt(res.v[n] ?? 0, 'V')}</text>`).join('')}
      ${res.netParts.map((p, i) => `<g class="sp">${sym(p, 80 + i * 70)}</g>`).join('')}</svg>`;
  };
  const issues = () => {
    const out = [];
    if (res && !res.ok) out.push(res.error);
    for (const p of parts) {
      if (p.type !== 'W' && p.type !== 'VM' && p.holes.length === 2 && holeNode(p.holes[0]) === holeNode(p.holes[1])) out.push(`${PART_INFO[p.type].name} ${p.id}: both legs are in the same connected strip, so it is shorted out.`);
      const r = res?.parts?.[p.id]; if (!r) continue;
      if (p.type === 'LED' && r.i > 0.03) out.push(`LED ${p.id}: ${fmt(r.i, 'A')} is above about 20–30 mA. A real LED would burn out; add a series resistor.`);
      if (p.type === 'LED' && r.i < -1e-6) out.push(`LED ${p.id}: reverse biased. Swap its legs (anode to the higher voltage).`);
      if (p.type === 'R' && Math.abs(r.p) > 0.25) out.push(`Resistor ${p.id}: dissipates ${fmt(Math.abs(r.p), 'W')}, more than a ¼ W resistor can take.`);
    }
    if (res?.parts?.SUPPLY && Math.abs(res.parts.SUPPLY.i) > 1) out.push(`The supply is delivering ${fmt(res.parts.SUPPLY.i, 'A')}: that is a short circuit.`);
    return out;
  };
  const inspector = () => {
    const p = parts.find((x) => x.id === sel);
    if (!p) { insp.innerHTML = `<h4>Parts</h4><p class="small muted">${parts.length ? `${parts.length} on the board.` : 'The board is empty. Choose a part above, then tap holes to place it.'}</p>`; return; }
    const r = res?.parts?.[p.id], info = PART_INFO[p.type];
    const fields = p.type === 'R' ? `<label>Resistance <select data-k="R">${RVALS.map((v) => `<option value="${v}" ${v === p.R ? 'selected' : ''}>${fmt(v, 'Ω')}</option>`).join('')}</select></label>`
      : p.type === 'LED' ? `<label>Colour <select data-k="color">${Object.keys(LEDC).map((c) => `<option ${c === (p.color || 'red') ? 'selected' : ''}>${c}</option>`).join('')}</select></label>`
      : p.type === 'NPN' ? `<label>β (current gain) <input data-k="beta" type="number" min="10" max="500" value="${p.beta || 100}"></label>`
      : p.type === 'POT' ? `<label>Wiper position <input data-k="pos" type="range" min="0" max="1" step="0.01" value="${p.pos ?? 0.5}"></label><label>Track <select data-k="R">${[1000, 10000, 100000].map((v) => `<option value="${v}" ${v === (p.R || 10000) ? 'selected' : ''}>${fmt(v, 'Ω')}</option>`).join('')}</select></label>`
      : p.type === 'SW' ? `<label><input data-k="closed" type="checkbox" ${p.closed ? 'checked' : ''}> Closed</label>` : '';
    const rows = !r ? '' : p.type === 'NPN' ? `<tr><td>I<sub>C</sub></td><td>${fmt(r.ic, 'A')}</td></tr><tr><td>I<sub>B</sub></td><td>${fmt(r.ib, 'A')}</td></tr><tr><td>V<sub>BE</sub></td><td>${fmt(r.vbe, 'V')}</td></tr><tr><td>V<sub>CE</sub></td><td>${fmt(r.vce, 'V')}</td></tr><tr><td>Region</td><td>${r.region}</td></tr>`
      : p.type === 'VM' ? `<tr><td>Reading</td><td>${fmt(r.vd, 'V')}</td></tr>` : `<tr><td>Current</td><td>${fmt(r.i, 'A')}</td></tr><tr><td>Voltage</td><td>${fmt(r.vd, 'V')}</td></tr><tr><td>Power</td><td>${fmt(Math.abs(r.p), 'W')}</td></tr>`;
    insp.innerHTML = `<h4>${info.name} ${p.id}</h4><p class="small muted">${p.holes.map((h, i) => `${info.pins[i]}: ${h}`).join(' · ')}</p>${fields}<table class="bbt">${rows}</table><button class="btn ghost sm" data-a="del">Remove</button>`;
    insp.querySelectorAll('[data-k]').forEach((f) => { f.oninput = f.onchange = () => { const k = f.dataset.k; p[k] = f.type === 'checkbox' ? f.checked : k === 'color' ? f.value : +f.value; run(); }; });
    insp.querySelector('[data-a=del]').onclick = () => { parts = parts.filter((x) => x !== p); sel = null; run(); };
  };
  function draw() {
    el.querySelector('.bbsv').textContent = `${supply} V`;
    el.querySelectorAll('.bbtools [data-t]').forEach((b) => b.classList.toggle('on', b.dataset.t === tool));
    el.querySelector('[data-a=view]').textContent = view === 'board' ? 'Schematic' : 'Board';
    stage.innerHTML = view === 'board' ? boardSVG() : schematicSVG();
    hint.textContent = view === 'board' ? hintFor() : 'Schematic drawn automatically from your board: each horizontal line is one node, labelled with its voltage.';
    inspector();
    const iss = issues();
    read.innerHTML = `<h4>Readings</h4>${res?.ok ? `<p class="small">Supply current: <b>${fmt(res.parts.SUPPLY.i, 'A')}</b> · power <b>${fmt(res.parts.SUPPLY.p, 'W')}</b></p>` : ''}${iss.length ? `<ul class="bbiss">${iss.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '<p class="small muted">No problems found.</p>'}`;
  }
  function run() { res = simulate(parts, supply); draw(); opts.onChange?.(res, api); }
  el.querySelector('.bbtools').addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.t) { tool = b.dataset.t; pending = []; if (tool !== 'probe') probe = null; draw(); return; }
    if (b.dataset.a === 'view') { view = view === 'board' ? 'schem' : 'board'; draw(); }
    if (b.dataset.a === 'reset') { parts = (opts.parts || []).map((p) => ({ ...p })); sel = null; pending = []; probe = null; run(); }
  });
  el.querySelector('.bbsupply input').oninput = (e) => { supply = +e.target.value; run(); };
  stage.addEventListener('click', (e) => {
    const h = e.target.closest('.hole')?.dataset.h, partEl = e.target.closest('.part');
    if (tool === 'probe' && h) { probe = h; draw(); return; }
    if (tool === 'select' || (!h && partEl)) {
      if (partEl) { const p = parts.find((x) => x.id === partEl.dataset.id); if (p?.type === 'SW' && sel === p.id) p.closed = !p.closed; sel = p?.id || null; run(); }
      return;
    }
    if (!h || pending.includes(h)) return;
    pending.push(h);
    const need = PART_INFO[tool].pins.length;
    if (pending.length === need) {
      const p = { id: `${tool === 'W' ? 'W' : tool === 'LED' ? 'L' : tool === 'POT' ? 'P' : tool === 'NPN' ? 'Q' : tool === 'VM' ? 'M' : tool === 'SW' ? 'S' : tool}${++uid}`, type: tool, holes: pending };
      if (tool === 'R') p.R = 330; if (tool === 'LED') p.color = 'red'; if (tool === 'NPN') p.beta = 100; if (tool === 'POT') { p.R = 10000; p.pos = 0.5; } if (tool === 'W') p.color = ['#2563eb', '#16a34a', '#f59e0b', '#dc2626'][uid % 4];
      parts.push(p); pending = []; sel = p.id; run();
    } else draw();
  });
  const api = {
    el,
    get parts() { return parts; },
    get supply() { return supply; },
    result: () => res,
    load(list, v) { parts = list.map((p) => ({ ...p, holes: [...p.holes], id: p.id || `P${++uid}` })); if (v !== undefined) supply = v; sel = null; pending = []; run(); },
    lock() { el.classList.add('locked'); },
  };
  el.__board = api;
  run();
  return api;
}
