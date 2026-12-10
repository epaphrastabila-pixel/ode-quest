// Discrete-maths engine: random logic formulas, sets, relations and integer functions, with exact checkers.
// Used by practice drills ("gen" steps) so students meet NEW questions every time, not memorised ones.

// ---------- random helpers (rand() ∈ [0,1), e.g. Math.random or a seeded rng) ----------
export const pick = (rand, arr) => arr[Math.floor(rand() * arr.length)];
export const int = (rand, lo, hi) => lo + Math.floor(rand() * (hi - lo + 1));
export function shuffle(rand, arr) { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
/** an mcq step whose first option is right; options are de-duplicated (the runner shuffles them) */
export function mcq(q, right, wrongs, extra = {}) {
  const opts = [right, ...wrongs.filter((w, i) => w !== right && wrongs.indexOf(w) === i)];
  return { type: 'mcq', q, options: opts, answer: 0, ...extra };
}

// ============================== LOGIC ==============================
// AST: { v: 'p' } | { op: 'not', a } | { op: 'and'|'or'|'imp'|'iff'|'xor', a, b }
export const V = (v) => ({ v });
export const NOT = (a) => ({ op: 'not', a });
export const AND = (a, b) => ({ op: 'and', a, b });
export const OR = (a, b) => ({ op: 'or', a, b });
export const IMP = (a, b) => ({ op: 'imp', a, b });
export const IFF = (a, b) => ({ op: 'iff', a, b });
export const XOR = (a, b) => ({ op: 'xor', a, b });
const SYM = { and: '\\land', or: '\\lor', imp: '\\to', iff: '\\leftrightarrow', xor: '\\oplus' };

export function evalF(f, env) {
  if (f.v) return !!env[f.v];
  const a = evalF(f.a, env);
  if (f.op === 'not') return !a;
  const b = evalF(f.b, env);
  return { and: a && b, or: a || b, imp: !a || b, iff: a === b, xor: a !== b }[f.op];
}
export function texF(f, top = true) {
  if (f.v) return f.v;
  if (f.op === 'not') return `\\lnot ${f.a.v ? f.a.v : texF(f.a, false)}`;
  const s = `${texF(f.a, false)} ${SYM[f.op]} ${texF(f.b, false)}`;
  return top ? s : `(${s})`;
}
export const varsOf = (f, s = new Set()) => { if (f.v) s.add(f.v); else { varsOf(f.a, s); if (f.b) varsOf(f.b, s); } return [...s].sort(); };
/** rows in textbook order: TT, TF, FT, FF (p is the slowest-changing column) */
export function rows(vars) {
  const out = [];
  for (let i = 0; i < 2 ** vars.length; i++) out.push(Object.fromEntries(vars.map((v, k) => [v, !((i >> (vars.length - 1 - k)) & 1)])));
  return out;
}
export const column = (f, vars = varsOf(f)) => rows(vars).map((r) => evalF(f, r));
export function equivalentF(f, g) { const vs = [...new Set([...varsOf(f), ...varsOf(g)])].sort(); return rows(vs).every((r) => evalF(f, r) === evalF(g, r)); }
export function classify(f) { const c = column(f); return c.every(Boolean) ? 'tautology' : c.some(Boolean) ? 'contingency' : 'contradiction'; }

export function randFormula(rand, vars = ['p', 'q'], depth = 2) {
  if (depth === 0 || rand() < 0.25) { const v = V(pick(rand, vars)); return rand() < 0.3 ? NOT(v) : v; }
  if (rand() < 0.15) return NOT(randFormula(rand, vars, depth - 1));
  const op = pick(rand, ['and', 'or', 'imp', 'imp', 'iff', 'xor']);
  let a = randFormula(rand, vars, depth - 1), b = randFormula(rand, vars, depth - 1);
  if (texF(a) === texF(b)) b = NOT(b);
  return { op, a, b };
}
/** a random formula that uses every variable (so the truth table is interesting) */
export function richFormula(rand, vars = ['p', 'q'], depth = 2) {
  for (let i = 0; i < 50; i++) { const f = randFormula(rand, vars, depth); if (varsOf(f).length === vars.length && f.op && f.op !== 'not') return f; }
  return IMP(V(vars[0]), vars[1] ? V(vars[1]) : NOT(V(vars[0])));
}
export const negateF = (f) => NOT(f);
/** "nice" English-free negation using De Morgan / implication rules, one step deep (for teaching) */
export function pushNot(f) {
  if (f.v) return NOT(f);
  if (f.op === 'not') return f.a;
  if (f.op === 'and') return OR(pushNot(f.a), pushNot(f.b));
  if (f.op === 'or') return AND(pushNot(f.a), pushNot(f.b));
  if (f.op === 'imp') return AND(f.a, pushNot(f.b));
  if (f.op === 'iff') return XOR(f.a, f.b);
  if (f.op === 'xor') return IFF(f.a, f.b);
  return NOT(f);
}

// ============================== SETS ==============================
export const sortNum = (a) => [...new Set(a)].sort((x, y) => x - y);
export const setTex = (a) => (a.length ? `\\{${sortNum(a).join(', ')}\\}` : '\\varnothing');
export const union = (a, b) => sortNum([...a, ...b]);
export const inter = (a, b) => sortNum(a.filter((x) => b.includes(x)));
export const minus = (a, b) => sortNum(a.filter((x) => !b.includes(x)));
export const symdiff = (a, b) => union(minus(a, b), minus(b, a));
export const sameSet = (a, b) => setTex(a) === setTex(b);
export function randSet(rand, universe, min = 2, max = 5) { const n = int(rand, min, Math.min(max, universe.length)); return sortNum(shuffle(rand, universe).slice(0, n)); }
export function powerSet(a) { const out = [[]]; for (const x of a) { const n = out.length; for (let i = 0; i < n; i++) out.push([...out[i], x]); } return out; }

// ============================== RELATIONS ==============================
export const pairTex = (R) => (R.length ? `\\{${R.map(([a, b]) => `(${a},${b})`).join(', ')}\\}` : '\\varnothing');
const has = (R, a, b) => R.some(([x, y]) => x === a && y === b);
export const reflexive = (R, A) => A.every((a) => has(R, a, a));
export const symmetric = (R) => R.every(([a, b]) => has(R, b, a));
export const antisymmetric = (R) => R.every(([a, b]) => a === b || !has(R, b, a));
export const transitive = (R) => R.every(([a, b]) => R.every(([c, d]) => c !== b || has(R, a, d)));
export function properties(R, A) { return { reflexive: reflexive(R, A), symmetric: symmetric(R), antisymmetric: antisymmetric(R), transitive: transitive(R) }; }
/** a short reason a property FAILS (or "holds") — the kind of justification an exam expects */
export function why(prop, R, A) {
  if (prop === 'reflexive') { const m = A.find((a) => !has(R, a, a)); return m === undefined ? `every $(a,a)$ is present` : `$(${m},${m})$ is missing`; }
  if (prop === 'symmetric') { const p = R.find(([a, b]) => !has(R, b, a)); return p ? `$(${p[0]},${p[1]})$ is in but $(${p[1]},${p[0]})$ is not` : 'every pair has its mirror'; }
  if (prop === 'antisymmetric') { const p = R.find(([a, b]) => a !== b && has(R, b, a)); return p ? `both $(${p[0]},${p[1]})$ and $(${p[1]},${p[0]})$ with $${p[0]} \\ne ${p[1]}$` : 'no pair $(a,b),(b,a)$ with $a \\ne b$'; }
  for (const [a, b] of R) for (const [c, d] of R) if (c === b && !has(R, a, d)) return `$(${a},${b})$ and $(${b},${d})$ are in but $(${a},${d})$ is not`;
  return R.length ? 'every chain $(a,b),(b,c)$ has its shortcut $(a,c)$' : 'nothing to check (vacuously true)';
}
export function randRelation(rand, A, density = 0.35) {
  const R = [];
  for (const a of A) for (const b of A) if (rand() < (a === b ? 0.55 : density)) R.push([a, b]);
  return R.length ? R : [[A[0], A[1]]];
}

// ============================== FUNCTIONS (integer maps) ==============================
// Each family: tex, domain/codomain, f(n), and the exact answers with a reason. Parameters are randomised.
export function randIntFunction(rand) {
  const a = int(rand, 2, 5), b = int(rand, -6, 6) || 1;
  const fams = [
    () => ({ tex: `f(n) = n ${b < 0 ? '-' : '+'} ${Math.abs(b)}`, dom: 'Z', cod: 'Z', one: true, onto: true, w1: `$n_1 ${b < 0 ? '-' : '+'} ${Math.abs(b)} = n_2 ${b < 0 ? '-' : '+'} ${Math.abs(b)} \\Rightarrow n_1 = n_2$`, w2: `any $m$ comes from $n = m ${b < 0 ? '+' : '-'} ${Math.abs(b)}$` }),
    () => ({ tex: `f(n) = ${a}n`, dom: 'Z', cod: 'Z', one: true, onto: false, w1: `$${a}n_1 = ${a}n_2 \\Rightarrow n_1 = n_2$`, w2: `$1$ is not a multiple of ${a}, so nothing maps to 1` }),
    () => ({ tex: `f(n) = ${a}n ${b < 0 ? '-' : '+'} ${Math.abs(b)}`, dom: 'Z', cod: 'Z', one: true, onto: false, w1: 'a non-vertical straight line never repeats a value', w2: `only numbers $\\equiv ${((b % a) + a) % a} \\pmod{${a}}$ are hit` }),
    () => ({ tex: `f(n) = n^2`, dom: 'Z', cod: 'Z', one: false, onto: false, w1: '$f(-1) = f(1) = 1$', w2: 'negative numbers (and 2, 3, 5…) are never squares' }),
    () => ({ tex: `f(n) = n^3`, dom: 'Z', cod: 'Z', one: true, onto: false, w1: 'cubing is strictly increasing', w2: '$2$ is not a perfect cube' }),
    () => ({ tex: `f(n) = \\lfloor n/2 \\rfloor`, dom: 'Z', cod: 'Z', one: false, onto: true, w1: '$f(0) = f(1) = 0$', w2: 'any $m$ comes from $n = 2m$' }),
    () => ({ tex: `f(n) = \\lceil n/${a} \\rceil`, dom: 'Z', cod: 'Z', one: false, onto: true, w1: `$f(1) = f(2) = 1$`, w2: `any $m$ comes from $n = ${a}m$` }),
    () => ({ tex: `f(n) = 2\\lfloor n/2 \\rfloor`, dom: 'Z', cod: 'Z', one: false, onto: false, w1: '$f(0) = f(1) = 0$', w2: 'every output is even, so odd numbers are never hit' }),
    () => ({ tex: `f(n) = |n|`, dom: 'Z', cod: 'Z', one: false, onto: false, w1: '$f(-2) = f(2)$', w2: 'negative numbers are never hit' }),
    () => ({ tex: `f(n) = -n`, dom: 'Z', cod: 'Z', one: true, onto: true, w1: '$-n_1 = -n_2 \\Rightarrow n_1 = n_2$', w2: 'any $m$ comes from $n = -m$' }),
    () => ({ tex: `f(n) = n^2 + 1`, dom: 'N', cod: 'N', one: true, onto: false, w1: 'on $\\mathbb N$ squaring is increasing', w2: '$0$ and $3$ are never hit' }),
    () => ({ tex: `f(x) = \\lceil ${a}x - 1 \\rceil`, dom: 'R', cod: 'Z', one: false, onto: true, w1: `$f(0.1) = f(0.15)$`, w2: `any integer $m$ comes from $x = \\frac{m+1}{${a}}$` }),
  ];
  return pick(rand, fams)();
}
