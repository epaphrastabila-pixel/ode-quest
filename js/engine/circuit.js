// DC circuit solver: Modified Nodal Analysis with Newton–Raphson for the non-linear parts.
// Parts (pins name nodes; node '0' is ground):
//   R   {pins:{a,b}, R}                 resistor (ohms)
//   V   {pins:{p,n}, V}                 ideal DC voltage source
//   D   {pins:{a,k}, model}             diode / LED (Shockley): model = 'si' | 'led-red' | 'led-green' | 'led-blue' | {Is, n}
//   SW  {pins:{a,b}, closed}            switch
//   POT {pins:{a,w,b}, R, pos}          potentiometer, wiper at pos (0..1) from a
//   NPN {pins:{c,b,e}, beta}            bipolar transistor (Ebers–Moll transport model)
//   VM  {pins:{a,b}}                    ideal voltmeter (reads v(a)-v(b), draws no current)
// solve() returns {ok, v:{node: volts}, parts:{id:{i, vd, p, ...}}, iterations} or {ok:false, error}.
export const VT = 0.025852; // thermal voltage at 300 K
// Exponential that turns linear above `crit` (where the junction would carry ~10 A) so Newton steps stay finite.
const sexp = (x, crit = 40) => (x > crit ? Math.exp(crit) * (1 + x - crit) : Math.exp(x));
const dsexp = (x, crit = 40) => (x > crit ? Math.exp(crit) : Math.exp(x));
const critFor = (Is) => Math.log(10 / Is);
/** Diode models. LEDs are fitted so the forward drop at 10 mA is about the stated colour's typical value. */
const VF10 = { 'led-red': 1.8, 'led-yellow': 2.0, 'led-green': 2.1, 'led-blue': 3.0, 'led-white': 3.1 };
export function diodeModel(m) {
  if (m && typeof m === 'object') return { Is: m.Is, n: m.n || 1 };
  if (VF10[m]) { const n = 2; return { Is: 0.01 / Math.exp(VF10[m] / (n * VT)), n }; }
  return { Is: 1e-14, n: 1 }; // silicon: about 0.69 V at 10 mA
}
const GMIN = 1e-12;

function gauss(A, b) {
  const n = b.length;
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    if (Math.abs(A[p][c]) < 1e-18) return null;
    [A[c], A[p]] = [A[p], A[c]]; [b[c], b[p]] = [b[p], b[c]];
    for (let r = c + 1; r < n; r++) { const f = A[r][c] / A[c][c]; if (!f) continue; for (let k = c; k < n; k++) A[r][k] -= f * A[c][k]; b[r] -= f * b[c]; }
  }
  const x = new Array(n).fill(0);
  for (let r = n - 1; r >= 0; r--) { let s = b[r]; for (let k = r + 1; k < n; k++) s -= A[r][k] * x[k]; x[r] = s / A[r][r]; }
  return x;
}

export function solve(parts, { maxIter = 300, tol = 1e-9 } = {}) {
  const nodes = new Map([['0', -1]]);
  const node = (n) => { n = String(n ?? '0'); if (!nodes.has(n)) nodes.set(n, nodes.size - 1); return nodes.get(n); };
  for (const p of parts) for (const k of Object.keys(p.pins)) node(p.pins[k]);
  const N = nodes.size - 1, srcs = parts.filter((p) => p.type === 'V'), M = N + srcs.length;
  if (!N) return { ok: true, v: { 0: 0 }, parts: Object.fromEntries(parts.map((p) => [p.id, { i: 0, vd: 0, p: 0 }])), iterations: 0 };
  let x = new Array(M).fill(0);
  const V = (n) => { const i = nodes.get(String(n ?? '0')); return i < 0 ? 0 : x[i]; };
  const junctions = (p) => {
    if (p.type === 'D') { const m = diodeModel(p.model), vd = V(p.pins.a) - V(p.pins.k), a = vd / (m.n * VT), k = critFor(m.Is); return { m, vd, I: m.Is * (sexp(a, k) - 1), G: (m.Is / (m.n * VT)) * dsexp(a, k) }; }
    if (p.type === 'NPN') {
      const Is = p.Is || 1e-14, bf = p.beta || 100, br = p.betaR || 1, vbe = V(p.pins.b) - V(p.pins.e), vbc = V(p.pins.b) - V(p.pins.c);
      const k = critFor(Is), ef = sexp(vbe / VT, k), er = sexp(vbc / VT, k), def = dsexp(vbe / VT, k) / VT, der = dsexp(vbc / VT, k) / VT;
      const Ic = Is * (ef - er) - (Is / br) * (er - 1), Ib = (Is / bf) * (ef - 1) + (Is / br) * (er - 1);
      // partial derivatives w.r.t. vbe and vbc
      const dIc = [Is * def, -Is * der - (Is / br) * der], dIb = [(Is / bf) * def, (Is / br) * der];
      return { vbe, vbc, Ic, Ib, dIc, dIb };
    }
    return null;
  };
  let it = 0, conv = false;
  for (; it < maxIter && !conv; it++) {
    const A = Array.from({ length: M }, () => new Array(M).fill(0)), b = new Array(M).fill(0);
    const g = (n1, n2, G) => { const i = nodes.get(String(n1)), j = nodes.get(String(n2)); if (i >= 0) A[i][i] += G; if (j >= 0) A[j][j] += G; if (i >= 0 && j >= 0) { A[i][j] -= G; A[j][i] -= G; } };
    const cur = (n1, n2, I) => { const i = nodes.get(String(n1)), j = nodes.get(String(n2)); if (i >= 0) b[i] -= I; if (j >= 0) b[j] += I; }; // current I flowing n1 -> n2 through the part
    for (let i = 0; i < N; i++) A[i][i] += GMIN;
    srcs.forEach((p, k) => { const r = N + k, i = nodes.get(String(p.pins.p)), j = nodes.get(String(p.pins.n)); if (i >= 0) { A[i][r] += 1; A[r][i] += 1; } if (j >= 0) { A[j][r] -= 1; A[r][j] -= 1; } b[r] = p.V; });
    for (const p of parts) {
      if (p.type === 'R') g(p.pins.a, p.pins.b, 1 / Math.max(1e-6, p.R));
      else if (p.type === 'SW') g(p.pins.a, p.pins.b, p.closed ? 1e3 : 1e-12);
      else if (p.type === 'POT') { const R = Math.max(1, p.R), t = Math.min(1, Math.max(0, p.pos ?? 0.5)); g(p.pins.a, p.pins.w, 1 / Math.max(1e-3, R * t)); g(p.pins.w, p.pins.b, 1 / Math.max(1e-3, R * (1 - t))); }
      else if (p.type === 'D') { const j = junctions(p); g(p.pins.a, p.pins.k, j.G); cur(p.pins.a, p.pins.k, j.I - j.G * j.vd); }
      else if (p.type === 'NPN') {
        const j = junctions(p), { c, b: bb, e } = p.pins;
        // Linearise: Ic(vbe, vbc) and Ib(vbe, vbc); vbe = vb - ve, vbc = vb - vc. Ic flows c -> e inside, Ib flows b -> e.
        const idx = (n) => nodes.get(String(n));
        const stampI = (from, I0, d) => {
          // current I = I0 + d0*(Δvbe) + d1*(Δvbc) leaves node `from` and enters e
          const ieq = I0 - d[0] * j.vbe - d[1] * j.vbc;
          const coef = [[bb, d[0] + d[1]], [e, -d[0]], [c, -d[1]]];
          for (const [nd, k] of coef) { const col = idx(nd); if (col < 0) continue; const rf = idx(from), re = idx(e); if (rf >= 0) A[rf][col] += k; if (re >= 0) A[re][col] -= k; }
          cur(from, e, ieq);
        };
        stampI(c, j.Ic, j.dIc); stampI(bb, j.Ib, j.dIb);
      }
    }
    const nx = gauss(A, b);
    if (!nx || nx.some((v) => !Number.isFinite(v))) return { ok: false, error: 'The circuit has no solution (check for a short across a source, or two sources in parallel).' };
    // damping: limit node-voltage steps so the exponentials converge
    let maxd = 0;
    for (let i = 0; i < M; i++) { let d = nx[i] - x[i]; if (i < N && Math.abs(d) > 0.6 && parts.some((p) => p.type === 'D' || p.type === 'NPN')) d = Math.sign(d) * 0.6; x[i] += d; maxd = Math.max(maxd, Math.abs(d)); }
    conv = maxd < tol + 1e-7 * Math.max(1, ...x.map(Math.abs));
  }
  const v = { 0: 0 }; for (const [n, i] of nodes) if (i >= 0) v[n] = x[i];
  const out = {};
  srcs.forEach((p, k) => { const i = -x[N + k]; out[p.id] = { i, vd: p.V, p: p.V * i }; }); // i = current delivered out of the + terminal
  for (const p of parts) {
    if (p.type === 'R') { const vd = V(p.pins.a) - V(p.pins.b), i = vd / Math.max(1e-6, p.R); out[p.id] = { i, vd, p: vd * i }; }
    else if (p.type === 'SW') { const vd = V(p.pins.a) - V(p.pins.b), i = vd * (p.closed ? 1e3 : 1e-12); out[p.id] = { i, vd, p: vd * i }; }
    else if (p.type === 'POT') { const R = Math.max(1, p.R), t = Math.min(1, Math.max(0, p.pos ?? 0.5)), i = (V(p.pins.a) - V(p.pins.w)) / Math.max(1e-3, R * t); out[p.id] = { i, vd: V(p.pins.a) - V(p.pins.b), vw: V(p.pins.w), p: 0 }; }
    else if (p.type === 'D') { const j = junctions(p); out[p.id] = { i: j.I, vd: j.vd, p: j.I * j.vd }; }
    else if (p.type === 'NPN') { const j = junctions(p), vce = V(p.pins.c) - V(p.pins.e); out[p.id] = { i: j.Ic, ic: j.Ic, ib: j.Ib, ie: j.Ic + j.Ib, vbe: j.vbe, vce, p: j.Ic * vce + j.Ib * j.vbe, region: j.vbe < 0.5 ? 'cut-off' : vce < 0.2 ? 'saturation' : 'active' }; }
    else if (p.type === 'VM') out[p.id] = { i: 0, vd: V(p.pins.a) - V(p.pins.b), p: 0 };
  }
  return conv ? { ok: true, v, parts: out, iterations: it } : { ok: false, error: 'The solver did not converge.', v, parts: out, iterations: it };
}
