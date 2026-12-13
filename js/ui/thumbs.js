// Small subject illustrations for dashboard cards: a slope field with a live solution curve (MATH 251),
// a logic graph (COE 253), a code window (COE 281) and a diode I–V curve (EE 271). Pure SVG + CSS animation.

const f2 = (n) => n.toFixed(1);

/** Slope field of dy/dx = f(x, y) over [-3,3]², with one solution curve drawn by Euler steps. */
export function slopeField({ f = (x, y) => x - y, w = 240, h = 160, n = 11, y0 = 2.4, cls = '' } = {}) {
  const sx = (x) => ((x + 3) / 6) * w, sy = (y) => h - ((y + 3) / 6) * h, L = Math.min(w, h) / n * 0.38;
  let segs = '';
  const rows = Math.max(3, Math.round((n * h) / w));
  for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) {
    const x = -3 + (6 * (i + 0.5)) / n, y = -3 + (6 * (j + 0.5)) / rows, m = f(x, y);
    const a = Math.atan(m * (w / h)), dx = Math.cos(a) * L, dy = Math.sin(a) * L;
    segs += `<line x1="${f2(sx(x) - dx)}" y1="${f2(sy(y) + dy)}" x2="${f2(sx(x) + dx)}" y2="${f2(sy(y) - dy)}"/>`;
  }
  let x = -3, y = y0, d = `M${f2(sx(x))} ${f2(sy(y))}`;
  while (x < 3) { y += f(x, y) * 0.05; x += 0.05; d += `L${f2(sx(x))} ${f2(sy(Math.max(-3.4, Math.min(3.4, y))))}`; }
  return `<svg class="thumb tslope ${cls}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><g class="tfield">${segs}</g>
    <path class="tsol" d="${d}" pathLength="100"/><circle class="tdot" r="4"><animateMotion dur="5s" repeatCount="indefinite" path="${d}"/></circle></svg>`;
}

function logicGraph(cls) {
  const P = [[40, 40], [110, 28], [185, 52], [70, 115], [150, 120], [210, 118]], E = [[0, 1], [1, 2], [0, 3], [1, 4], [3, 4], [2, 5], [4, 5]];
  return `<svg class="thumb tlogic ${cls}" viewBox="0 0 240 160" aria-hidden="true">
    ${E.map(([a, b], i) => `<line class="tedge" style="animation-delay:${i * 0.35}s" x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}"/>`).join('')}
    ${P.map(([x, y], i) => `<circle class="tnode" style="animation-delay:${i * 0.4}s" cx="${x}" cy="${y}" r="11"/><text x="${x}" y="${y + 4}">${['p', 'q', 'r', '∧', '∨', '→'][i]}</text>`).join('')}</svg>`;
}

function codeWindow(cls) {
  const L = [['#include', ' <stdio.h>'], ['int', ' main() {'], ['  printf', '("Hi!");'], ['  return', ' 0;'], ['}', '']];
  return `<svg class="thumb tcode ${cls}" viewBox="0 0 240 160" aria-hidden="true"><rect x="8" y="8" width="224" height="144" rx="12" class="twin"/>
    <circle cx="24" cy="22" r="4" fill="#f87171"/><circle cx="38" cy="22" r="4" fill="#fbbf24"/><circle cx="52" cy="22" r="4" fill="#34d399"/>
    ${L.map(([k, r], i) => `<text class="tline" style="animation-delay:${i * 0.5}s" x="22" y="${52 + i * 20}"><tspan class="tk">${k}</tspan><tspan>${r}</tspan></text>`).join('')}
    <rect class="tcur" x="22" y="${52 + 4 * 20 + 8}" width="9" height="3"/></svg>`;
}

function diodeCurve(cls) {
  const W = 240, H = 160, ox = 30, oy = 130, pts = [];
  for (let v = -1; v <= 0.78; v += 0.02) pts.push([ox + 120 + v * 120, oy - Math.min(118, 1e-6 * (Math.exp(v / 0.04) - 1) * 9000)]);
  const d = 'M' + pts.map(([x, y]) => `${f2(x)} ${f2(y)}`).join('L');
  return `<svg class="thumb tdiode ${cls}" viewBox="0 0 ${W} ${H}" aria-hidden="true"><line class="tax" x1="${ox}" y1="${oy}" x2="${W - 10}" y2="${oy}"/><line class="tax" x1="${ox + 120}" y1="12" x2="${ox + 120}" y2="${H - 8}"/>
    <path class="tsol" d="${d}" pathLength="100"/><circle class="tdot" r="4"><animateMotion dur="4s" repeatCount="indefinite" path="${d}"/></circle>
    <text x="${W - 22}" y="${oy - 6}">V</text><text x="${ox + 126}" y="22">I</text></svg>`;
}

/** COE 261: an analogue wave above the same message as clean digital pulses. */
function signalWave(cls) {
  const W = 240, H = 160, bits = [1, 0, 1, 1, 0, 1, 0, 0, 1, 0];
  let d = ''; for (let x = 0; x <= W; x += 4) d += `${x ? 'L' : 'M'}${x} ${f2(52 + 26 * Math.sin(x / 15) * Math.cos(x / 55))}`;
  let p = `M0 ${bits[0] ? 104 : 136}`; bits.forEach((b, i) => { const y = b ? 104 : 136; p += `V${y}H${(i + 1) * (W / bits.length)}`; });
  return `<svg class="thumb tslope ${cls}" viewBox="0 0 ${W} ${H}" aria-hidden="true"><line class="tax" x1="0" y1="120" x2="${W}" y2="120"/>
    <path class="tsol" d="${d}" pathLength="100"/><path class="tsol" d="${p}" pathLength="100" style="animation-delay:.6s"/><circle class="tdot" r="4"><animateMotion dur="5s" repeatCount="indefinite" path="${d}"/></circle></svg>`;
}

/** ACF 255: a T-account whose two sides finish at the same total. */
function tAccount(cls) {
  const bar = (x, y, w, i) => `<path class="tsol" pathLength="100" d="M${x} ${y}h${w}" style="animation-delay:${(i * 0.25).toFixed(2)}s"/>`;
  return `<svg class="thumb tslope ${cls}" viewBox="0 0 240 160" aria-hidden="true"><line class="tax" x1="24" y1="38" x2="216" y2="38"/><line class="tax" x1="120" y1="38" x2="120" y2="142"/>
    <text x="58" y="28">Dr</text><text x="168" y="28">Cr</text>${bar(36, 58, 70, 0)}${bar(36, 78, 44, 1)}${bar(134, 58, 36, 2)}${bar(134, 78, 58, 3)}${bar(134, 98, 20, 4)}
    <line class="tax" x1="32" y1="118" x2="110" y2="118"/><line class="tax" x1="130" y1="118" x2="208" y2="118"/><line class="tax" x1="32" y1="124" x2="110" y2="124"/><line class="tax" x1="130" y1="124" x2="208" y2="124"/></svg>`;
}

/** The illustration for a course (by id). */
export function courseThumb(courseId, cls = '') {
  if (courseId === 'coe253') return logicGraph(cls);
  if (courseId === 'coe281') return codeWindow(cls);
  if (courseId === 'ee271') return diodeCurve(cls);
  if (courseId === 'coe261') return signalWave(cls);
  if (courseId === 'acf255') return tAccount(cls);
  return slopeField({ cls });
}
