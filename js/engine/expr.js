// Math expression parser, evaluator and equivalence checker (no dependencies).
// Accepts student-style input: 5/4e^(-x), 10sin2x - 2cos 2x, (y-t)/y^2, ln(t) - y, sqrt(3)...

const FNS = {
  sin: Math.sin, cos: Math.cos, tan: Math.tan, sec: (x) => 1 / Math.cos(x), csc: (x) => 1 / Math.sin(x),
  cot: (x) => 1 / Math.tan(x), exp: Math.exp, ln: Math.log, log: Math.log, sqrt: Math.sqrt, abs: Math.abs,
  arctan: Math.atan, arcsin: Math.asin, arccos: Math.acos, atan: Math.atan, asin: Math.asin, acos: Math.acos, sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh,
};

export class ExprError extends Error {}

function normalize(s) {
  return s
    .replace(/[−–—]/g, '-').replace(/[×·∙]/g, '*').replace(/÷/g, '/')
    .replace(/π/g, 'pi').replace(/√/g, 'sqrt').replace(/²/g, '^2').replace(/³/g, '^3')
    .replace(/\*\*/g, '^').replace(/[[{]/g, '(').replace(/[\]}]/g, ')');
}

function tokenize(src, vars) {
  const s = normalize(src);
  const names = [...Object.keys(FNS), 'pi', ...vars].sort((a, b) => b.length - a.length);
  const toks = [];
  let i = 0, sp = false;
  const push = (tk) => { tk.sp = sp; sp = false; toks.push(tk); };
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) { i++; sp = true; continue; }
    if (/[0-9.]/.test(c)) {
      const m = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i));
      if (!m) throw new ExprError(`Unexpected "${c}"`);
      push({ t: 'num', v: parseFloat(m[0]) }); i += m[0].length; continue;
    }
    if (/[A-Za-z]/.test(c)) {
      const rest = s.slice(i);
      const nm = names.find((n) => rest.startsWith(n));
      if (nm) {
        if (FNS[nm]) push({ t: 'fn', v: nm });
        else if (nm === 'pi') push({ t: 'num', v: Math.PI, s: 'pi' });
        else push({ t: 'var', v: nm });
        i += nm.length; continue;
      }
      if (c === 'e') { push({ t: 'num', v: Math.E, s: 'e' }); i++; continue; }
      const allowed = vars.length ? `Use only: ${vars.join(', ')}` : 'This answer should be a number';
      throw new ExprError(`Unknown symbol "${c}". ${allowed}`);
    }
    if ('+-*/^()'.includes(c)) { push({ t: c }); i++; continue; }
    throw new ExprError(`Unexpected character "${c}"`);
  }
  // insert implicit multiplication: 2x, x(…), )(, 3sin x, x y
  const out = [];
  for (let k = 0; k < toks.length; k++) {
    const a = toks[k - 1], b = toks[k];
    if (a && ['num', 'var', ')'].includes(a.t) && ['num', 'var', 'fn', '('].includes(b.t)) out.push({ t: '*', implicit: true });
    out.push(b);
  }
  return out;
}

export function parse(src, vars = []) {
  if (!src || !src.trim()) throw new ExprError('Type an answer first');
  const toks = tokenize(src, vars);
  let p = 0;
  const peek = () => toks[p];
  const eat = (t) => (toks[p]?.t === t ? (p++, true) : false);
  // implicit product that continues an argument/exponent: "e^2x", "sin 2x".
  // Stops at a space ("e^t y" = e^t·y) and before a new function ("sin2x cos2x").
  const implicitNext = () => peek()?.t === '*' && peek().implicit && toks[p + 1] && toks[p + 1].t !== 'fn' && !toks[p + 1].sp;

  function expr() {
    let a = term();
    while (peek() && (peek().t === '+' || peek().t === '-')) { const op = toks[p++].t; a = { k: 'bin', op, a, b: term() }; }
    return a;
  }
  function term() {
    let a = unary();
    while (peek() && (peek().t === '*' || peek().t === '/')) { const op = toks[p++].t; a = { k: 'bin', op, a, b: unary() }; }
    return a;
  }
  function unary() {
    if (eat('-')) return { k: 'neg', a: unary() };
    if (eat('+')) return unary();
    return power();
  }
  function exponent() { // e^2x means e^(2x); e^(2)x means e^2·x
    const paren = peek()?.t === '(';
    let e = unary();
    if (paren) return e;
    while (implicitNext()) { p++; e = { k: 'bin', op: '*', a: e, b: power() }; }
    return e;
  }
  function power() {
    const base = primary();
    if (eat('^')) return { k: 'bin', op: '^', a: base, b: exponent() };
    return base;
  }
  function primary() {
    const tk = toks[p++];
    if (!tk) throw new ExprError('Your answer ends too early');
    if (tk.t === 'num') return { k: 'num', v: tk.v, s: tk.s };
    if (tk.t === 'var') return { k: 'var', v: tk.v };
    if (tk.t === '(') {
      const e = expr();
      if (!eat(')')) throw new ExprError('Missing closing bracket )');
      return e;
    }
    if (tk.t === 'fn') {
      let pw = null;
      if (eat('^')) { pw = unary(); if (peek()?.implicit) p++; } // sin^2 x
      let arg;
      if (peek()?.t === '(') { p++; arg = expr(); if (!eat(')')) throw new ExprError('Missing closing bracket )'); }
      else {
        if (!peek()) throw new ExprError(`${tk.v} needs something after it`);
        arg = power();
        while (tk.v !== 'sqrt' && implicitNext()) { p++; arg = { k: 'bin', op: '*', a: arg, b: power() }; }
      }
      // sin^-1 x, tan^-1 x mean the INVERSE function (standard notation), not 1/sin x
      const INV = { sin: 'arcsin', cos: 'arccos', tan: 'arctan' };
      if (pw && pw.k === 'neg' && pw.a.k === 'num' && pw.a.v === 1 && INV[tk.v]) return { k: 'fn', f: INV[tk.v], a: arg };
      const node = { k: 'fn', f: tk.v, a: arg };
      return pw ? { k: 'bin', op: '^', a: node, b: pw } : node;
    }
    throw new ExprError(`Unexpected "${tk.t}"`);
  }
  const tree = expr();
  if (p < toks.length) throw new ExprError(`Unexpected "${toks[p].t === 'num' ? toks[p].v : toks[p].v || toks[p].t}"`);
  return tree;
}

export function evaluate(node, env = {}) {
  switch (node.k) {
    case 'num': return node.v;
    case 'var': return env[node.v];
    case 'neg': return -evaluate(node.a, env);
    case 'fn': return FNS[node.f](evaluate(node.a, env));
    case 'bin': {
      const a = evaluate(node.a, env), b = evaluate(node.b, env);
      switch (node.op) { case '+': return a + b; case '-': return a - b; case '*': return a * b; case '/': return a / b; default: return Math.pow(a, b); }
    }
  }
  return NaN;
}

export function compile(src, vars = []) {
  const tree = parse(src, vars);
  return (env) => evaluate(tree, env);
}

// ---- TeX preview of what the student typed ----
const PREC = { '+': 1, '-': 1, '*': 2, '/': 2, neg: 2, '^': 3 };
function fmtNum(n) {
  if (n.s === 'pi') return '\\pi';
  if (n.s === 'e') return 'e';
  return String(n.v);
}
function varTex(v) { const m = /^([A-Za-z]+)(\d+)$/.exec(v); return m ? `${m[1]}_{${m[2]}}` : v; }
export function toTex(node, parentPrec = 0) {
  const wrap = (s, prec) => (prec < parentPrec ? `\\left(${s}\\right)` : s);
  switch (node.k) {
    case 'num': return fmtNum(node);
    case 'var': return varTex(node.v);
    case 'neg': return wrap(`-${toTex(node.a, PREC.neg + 1)}`, PREC.neg);
    case 'fn':
      if (node.f === 'sqrt') return `\\sqrt{${toTex(node.a)}}`;
      if (node.f === 'abs') return `\\left|${toTex(node.a)}\\right|`;
      if (/^a(sin|cos|tan)$/.test(node.f)) return `\\${node.f.slice(1)}^{-1}\\left(${toTex(node.a)}\\right)`;
      if (/^arc(sin|cos|tan)$/.test(node.f)) return `\\${node.f.slice(3)}^{-1}\\left(${toTex(node.a)}\\right)`;
      return `\\${node.f}\\left(${toTex(node.a)}\\right)`;
    case 'bin': {
      const { op } = node;
      if (op === '/') return wrap(`\\frac{${toTex(node.a)}}{${toTex(node.b)}}`, PREC['/']);
      if (op === '^') {
        const base = toTex(node.a, node.a.k === 'fn' ? 4 : PREC['^'] + 1);
        return wrap(`${base}^{${toTex(node.b)}}`, PREC['^']);
      }
      if (op === '*') {
        const a = toTex(node.a, PREC['*']), b = toTex(node.b, PREC['*'] + 1);
        const needDot = /^[\d.]/.test(b) || /^-/.test(b);
        return wrap(`${a}${needDot ? ' \\cdot ' : ''}${b}`, PREC['*']);
      }
      return wrap(`${toTex(node.a, PREC[op])} ${op} ${toTex(node.b, PREC[op] + 1)}`, PREC[op]);
    }
  }
  return '?';
}

// ---- Checking ----
function closeEnough(a, b, rel = 1e-6, abs = 1e-8) {
  return Math.abs(a - b) <= Math.max(abs, rel * Math.max(1, Math.abs(a), Math.abs(b)));
}

// Seeded random so checks are reproducible.
function rng(seed = 12345) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }

/** Are two expressions equal as functions? Compares at many random points. */
export function equivalent(userSrc, answerSrc, vars = [], { ranges = {}, rel = 1e-6 } = {}) {
  const u = parse(userSrc, vars), a = parse(answerSrc, vars);
  const rand = rng(987);
  let valid = 0;
  for (let k = 0; k < 40 && valid < 10; k++) {
    const env = {};
    for (const v of vars) { const [lo, hi] = ranges[v] || [0.3, 2.3]; env[v] = lo + (hi - lo) * rand(); }
    const av = evaluate(a, env);
    if (!Number.isFinite(av)) continue;
    const uv = evaluate(u, env);
    if (!Number.isFinite(uv) || !closeEnough(uv, av, rel)) return false;
    valid++;
  }
  return valid >= 4;
}

/** Evaluate a numeric answer like "7/4", "ln(1.25)" or "10/sin(sqrt3 pi/2)". */
export function numberValue(src) {
  // scientific notation for number answers: 1.5e10, 4.3E-3, 2.2 x 10^5 (not used in symbolic expressions)
  src = String(src).replace(/(\d(?:\.\d*)?|\.\d+)[eE]([+-]?\d+)(?![\d.])/g, '($1*10^($2))').replace(/(\d)\s*[xX]\s*10\s*\^/g, '$1*10^');
  const v = evaluate(parse(src, []), {});
  if (!Number.isFinite(v)) throw new ExprError('That does not give a finite number');
  return v;
}

/** Money as people write it: "GHS 28,800", "GH₵500", "(400)" for −400. Returns a plain number string for the parser. */
export function cleanMoney(src) {
  let s = String(src).trim().replace(/GHS|GH₵|GHC|₵/gi, '').trim();
  s = s.replace(/\d{1,3}(?:[, ]\d{3})+(?!\d)/g, (m) => m.replace(/[, ]/g, ''));
  const neg = /^\(\s*(\d+(?:\.\d+)?)\s*\)$/.exec(s); // accountants' brackets
  return neg ? `-${neg[1]}` : s;
}

export function numberMatches(src, target, { tol, rel } = {}) {
  const v = numberValue(src);
  if (tol !== undefined) return Math.abs(v - target) <= tol;
  // a step's own `rel` is a true relative tolerance (engineering answers span many orders of magnitude)
  if (rel !== undefined) return Math.abs(v - target) <= rel * Math.abs(target) + 1e-15;
  return closeEnough(v, target, 1e-4, 1e-9);
}
