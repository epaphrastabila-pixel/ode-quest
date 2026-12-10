// Question generators for COE 253. Each returns a step built from random data, so drills and bosses can
// ask questions the student has never seen. Every answer is computed by engine/discrete.js, never typed in.
import {
  pick, int, shuffle, mcq, V, NOT, AND, OR, IMP, IFF, XOR, evalF, texF, varsOf, column, equivalentF, classify, richFormula, randFormula, pushNot,
  setTex, union, inter, minus, symdiff, randSet, sortNum, pairTex, properties, why, randRelation, randIntFunction,
} from '../../engine/discrete.js';

const TF = (b) => (b ? 'True' : 'False');
const m = (s) => `$${s}$`;

// ---------- English statements for conditionals (p, q, not-p, not-q) ----------
const PQ = [
  ['it rains', 'the match is postponed', 'it does not rain', 'the match is not postponed'],
  ['you study', 'you pass COE 253', 'you do not study', 'you do not pass COE 253'],
  ['the light is red', 'the trotro stops', 'the light is not red', 'the trotro does not stop'],
  ['n is divisible by 6', 'n is even', 'n is not divisible by 6', 'n is not even'],
  ['the ECG power goes off', 'the hostel generator runs', 'the ECG power does not go off', 'the hostel generator does not run'],
  ['a shape is a square', 'it has four sides', 'a shape is not a square', 'it does not have four sides'],
  ['your MoMo PIN is wrong', 'the payment fails', 'your MoMo PIN is not wrong', 'the payment does not fail'],
  ['x > 3', 'x^2 > 9', 'x \\le 3', 'x^2 \\le 9'],
];
const say = (s) => (/[\\^<>=]/.test(s) ? `$${s}$` : s);
const cond = (a, b) => `If ${say(a)}, then ${say(b)}.`;

export const gConverse = () => ({ type: 'gen', make: (rand) => {
  const [p, q, np, nq] = pick(rand, PQ), want = pick(rand, ['contrapositive', 'converse', 'inverse']);
  const forms = { contrapositive: cond(nq, np), converse: cond(q, p), inverse: cond(np, nq) };
  return mcq(`Statement: “${cond(p, q)}” Which is its <b>${want}</b>?`, forms[want], [...Object.values(forms).filter((f) => f !== forms[want]), cond(nq, p)],
    { explain: `Converse $q \\to p$ · Inverse $\\lnot p \\to \\lnot q$ · Contrapositive $\\lnot q \\to \\lnot p$. Only the <b>contrapositive</b> is equivalent to the original.` });
} });

// "necessary / sufficient / only if / whenever / unless" → If … then …
const FORMS = [
  [(p, q) => `${say(q)} is necessary for ${say(p)}.`, 'pq'], [(p, q) => `${say(p)} is sufficient for ${say(q)}.`, 'pq'],
  [(p, q) => `${say(p)} only if ${say(q)}.`, 'pq'], [(p, q) => `${say(q)} whenever ${say(p)}.`, 'pq'],
  [(p, q) => `${say(q)} if ${say(p)}.`, 'pq'], [(p, q) => `${say(q)} provided that ${say(p)}.`, 'pq'],
  [(p, q) => `${say(p)} implies ${say(q)}.`, 'pq'], [(p, q) => `${say(q)} follows from ${say(p)}.`, 'pq'],
];
export const gIfThen = () => ({ type: 'gen', make: (rand) => {
  const [p, q, np, nq] = pick(rand, PQ), [f] = pick(rand, FORMS), s = f(p, q);
  return mcq(`Write in the form “If …, then …”: <i>${s.charAt(0).toUpperCase() + s.slice(1)}</i>`, cond(p, q), [cond(q, p), cond(np, nq)],
    { explain: `Find the <b>condition</b> (the “if” part / what is sufficient) and the <b>result</b> (the necessary part). “$p$ only if $q$” and “$q$ is necessary for $p$” both mean $p \\to q$.` });
} });

export const gEvalRow = (vars = ['p', 'q', 'r']) => ({ type: 'gen', make: (rand) => {
  const f = richFormula(rand, vars, 2), env = Object.fromEntries(vars.map((v) => [v, rand() < 0.5]));
  return { type: 'mcq', q: `If ${vars.map((v) => `$${v}$ is ${env[v] ? 'T' : 'F'}`).join(', ')}, what is the truth value of $${texF(f)}$?`, options: ['True', 'False'], answer: evalF(f, env) ? 0 : 1, keep: true,
    explain: 'Work from the inside out. Remember: $a \\to b$ is false <b>only</b> when $a$ is T and $b$ is F; $a \\leftrightarrow b$ is T when they match; $a \\oplus b$ is T when they differ.' };
} });

export const gTruthTable = (vars = ['p', 'q'], depth = 2) => ({ type: 'gen', make: (rand) => {
  const f = richFormula(rand, vars, depth);
  const given = f.a && f.b && !f.a.v && vars.length > 1 ? [f.a, ...(f.b.v ? [] : [f.b])] : [];
  return { type: 'tt', vars, f, given, q: `Complete the truth table of $${texF(f)}$.${given.length ? ' Helper columns are filled in for you.' : ''}`, hint: '$\\to$ is F only for T → F.' };
} });

const TAUTS = [IMP(AND(V('p'), V('q')), V('p')), OR(V('p'), NOT(V('p'))), IMP(AND(IMP(V('p'), V('q')), V('p')), V('q')), IMP(AND(IMP(V('p'), V('q')), NOT(V('q'))), NOT(V('p'))),
  IMP(V('p'), OR(V('p'), V('q'))), IFF(IMP(V('p'), V('q')), IMP(NOT(V('q')), NOT(V('p')))), IMP(AND(OR(V('p'), V('q')), NOT(V('p'))), V('q'))];
const CONTRAS = [AND(V('p'), NOT(V('p'))), AND(IMP(V('p'), V('q')), AND(V('p'), NOT(V('q')))), IFF(V('p'), NOT(V('p'))), NOT(IMP(V('p'), OR(V('p'), V('q'))))];
export const gClassify = () => ({ type: 'gen', make: (rand) => {
  const r = rand(), f = r < 0.35 ? pick(rand, TAUTS) : r < 0.6 ? pick(rand, CONTRAS) : richFormula(rand, ['p', 'q'], 2);
  const c = classify(f);
  return { type: 'mcq', q: `$${texF(f)}$ is a…`, options: ['tautology', 'contradiction', 'contingency'], answer: ['tautology', 'contradiction', 'contingency'].indexOf(c), keep: true,
    explain: `Its truth-table column is ${column(f).map((b) => (b ? 'T' : 'F')).join(', ')}. All T = tautology, all F = contradiction, mixed = contingency.` };
} });

export const gNegate = () => ({ type: 'gen', make: (rand) => {
  const a = pick(rand, [V('p'), NOT(V('p'))]), b = pick(rand, [V('q'), NOT(V('q'))]);
  const f = pick(rand, [AND(a, b), OR(a, b), IMP(a, b)]);
  const right = pushNot(f);
  const wrongs = [f.op === 'imp' ? IMP(pushNot(a), pushNot(b)) : { ...f, a: pushNot(a), b: pushNot(b) }, IMP(b, a), f.op === 'and' ? AND(pushNot(a), pushNot(b)) : OR(pushNot(a), pushNot(b)), AND(a, pushNot(b)), OR(pushNot(a), b)]
    .filter((w) => !equivalentF(w, NOT(f))).map((w) => m(texF(w)));
  return mcq(`Which is equivalent to $\\lnot(${texF(f)})$?`, m(texF(right)), [...new Set(wrongs)].slice(0, 3),
    { explain: `De Morgan: $\\lnot(a \\land b) \\equiv \\lnot a \\lor \\lnot b$, $\\lnot(a \\lor b) \\equiv \\lnot a \\land \\lnot b$. And $\\lnot(a \\to b) \\equiv a \\land \\lnot b$ (the only way an implication fails).` });
} });

export const gEquivalent = () => ({ type: 'gen', make: (rand) => {
  for (let tries = 0; ; tries++) {
    const f = richFormula(rand, ['p', 'q'], 2), g = tries > 40 ? IMP(NOT(V('q')), NOT(V('p'))) : randFormula(rand, ['p', 'q'], 2), same = equivalentF(f, g);
    if (tries <= 40 && !same && rand() < 0.5) continue;
    if (tries <= 40 && varsOf(g).length < 2) continue;
    return { type: 'mcq', q: `Are $${texF(f)}$ and $${texF(g)}$ logically equivalent?`, options: ['Yes', 'No'], answer: same ? 0 : 1, keep: true,
      explain: `Columns: $${texF(f)}$ → ${column(f, ['p', 'q']).map((b) => (b ? 'T' : 'F')).join('')}, $${texF(g)}$ → ${column(g, ['p', 'q']).map((b) => (b ? 'T' : 'F')).join('')}. Equivalent means identical columns.` };
  }
} });

// argument forms with names: [premises builder, conclusion, valid, name]
const ARGS = [
  [(p, q) => [cond(p, q), `${say(p)}.`], (p, q) => say(q), true, 'Modus ponens'],
  [(p, q, np, nq) => [cond(p, q), `${say(nq)}.`], (p, q, np) => say(np), true, 'Modus tollens'],
  [(p, q) => [cond(p, q), `${say(q)}.`], (p) => say(p), false, 'Fallacy: affirming the conclusion'],
  [(p, q, np) => [cond(p, q), `${say(np)}.`], (p, q, np, nq) => say(nq), false, 'Fallacy: denying the hypothesis'],
  [(p, q, np) => [`${say(p)} or ${say(q)}.`, `${say(np)}.`], (p, q) => say(q), true, 'Disjunctive syllogism'],
];
export const gArgument = () => ({ type: 'gen', make: (rand) => {
  const ph = pick(rand, PQ), [pre, con, valid, name] = pick(rand, ARGS);
  return { type: 'mcq', q: `Is this argument valid?<br>${pre(...ph).map((s) => `• ${s.charAt(0).toUpperCase() + s.slice(1)}`).join('<br>')}<br>∴ ${con(...ph)}`, options: ['Valid', 'Invalid'], answer: valid ? 0 : 1, keep: true,
    explain: `${name}. ${valid ? 'Whenever all premises are true, the conclusion must be true.' : 'The premises can all be true while the conclusion is false, so it is a fallacy.'}` };
} });

// ---------- quantifiers on a finite domain ----------
const PRED = [
  ['x \\text{ is even}', (x) => x % 2 === 0], ['x > 2', (x) => x > 2], ['x^2 \\le 9', (x) => x * x <= 9], ['x \\text{ is prime}', (x) => [2, 3, 5, 7, 11, 13].includes(x)],
  ['x + 1 > 0', (x) => x + 1 > 0], ['x^2 = x', (x) => x * x === x], ['3 \\mid x', (x) => x % 3 === 0],
];
export const gQuant = () => ({ type: 'gen', make: (rand) => {
  const D = pick(rand, [[1, 2, 3, 4], [0, 1, 2, 3], [-2, -1, 0, 1, 2], [2, 3, 5, 7]]), [pt, pf] = pick(rand, PRED), q = pick(rand, ['\\forall', '\\exists']);
  const truth = q === '\\forall' ? D.every(pf) : D.some(pf);
  const wit = q === '\\forall' ? D.find((x) => !pf(x)) : D.find(pf);
  return { type: 'mcq', q: `Domain $D = ${setTex(D)}$. Truth value of $${q} x\\,(${pt})$?`, options: ['True', 'False'], answer: truth ? 0 : 1, keep: true,
    explain: q === '\\forall' ? (truth ? 'Every element works.' : `Counterexample: $x = ${wit}$.`) : (truth ? `Witness: $x = ${wit}$.` : 'No element works.') };
} });
export const gNested = () => ({ type: 'gen', make: (rand) => {
  const D = pick(rand, [[0, 1, 2], [1, 2, 3], [-1, 0, 1]]);
  const [t, P] = pick(rand, [['x + y = 0', (x, y) => x + y === 0], ['x \\le y', (x, y) => x <= y], ['x \\ne y', (x, y) => x !== y], ['xy = 0', (x, y) => x * y === 0], ['x + y \\ge 2', (x, y) => x + y >= 2]]);
  const kind = pick(rand, ['AE', 'EA', 'AA', 'EE']);
  const val = { AE: D.every((x) => D.some((y) => P(x, y))), EA: D.some((x) => D.every((y) => P(x, y))), AA: D.every((x) => D.every((y) => P(x, y))), EE: D.some((x) => D.some((y) => P(x, y))) }[kind];
  const qt = { AE: '\\forall x\\,\\exists y', EA: '\\exists x\\,\\forall y', AA: '\\forall x\\,\\forall y', EE: '\\exists x\\,\\exists y' }[kind];
  return { type: 'mcq', q: `$x, y \\in ${setTex(D)}$. Truth value of $${qt}\\,(${t})$?`, options: ['True', 'False'], answer: val ? 0 : 1, keep: true,
    explain: '$\\forall x\\exists y$: for <b>each</b> $x$ you may pick a different $y$. $\\exists x\\forall y$: <b>one</b> $x$ must work against every $y$. Order matters!' };
} });
export const gNegQuant = () => ({ type: 'gen', make: (rand) => {
  const [P, Q] = pick(rand, [['S(x)', 'P(x)'], ['B(x)', 'R(x)'], ['E(x)', 'F(x)']]);
  const forms = [
    [`\\forall x\\,(${P} \\to ${Q})`, `\\exists x\\,(${P} \\land \\lnot ${Q})`, [`\\forall x\\,(${P} \\to \\lnot ${Q})`, `\\exists x\\,(${P} \\to \\lnot ${Q})`, `\\forall x\\,\\lnot ${Q}`]],
    [`\\exists x\\,(${P} \\land ${Q})`, `\\forall x\\,(\\lnot ${P} \\lor \\lnot ${Q})`, [`\\exists x\\,(\\lnot ${P} \\land \\lnot ${Q})`, `\\forall x\\,(\\lnot ${P} \\land \\lnot ${Q})`, `\\exists x\\,\\lnot(${P} \\land ${Q})`]],
    [`\\forall x\\,\\exists y\\,L(x,y)`, `\\exists x\\,\\forall y\\,\\lnot L(x,y)`, [`\\forall x\\,\\exists y\\,\\lnot L(x,y)`, `\\exists x\\,\\exists y\\,\\lnot L(x,y)`, `\\exists y\\,\\forall x\\,\\lnot L(x,y)`]],
    [`\\forall x\\,${P}`, `\\exists x\\,\\lnot ${P}`, [`\\forall x\\,\\lnot ${P}`, `\\lnot \\exists x\\,${P}`, `\\exists x\\,${P}`]],
  ];
  const [s, right, wrongs] = pick(rand, forms);
  return mcq(`The negation of $${s}$ is…`, m(right), wrongs.map(m), { explain: 'Flip every quantifier ($\\forall \\leftrightarrow \\exists$) and push the $\\lnot$ inside. $\\lnot(p \\to q) \\equiv p \\land \\lnot q$.' });
} });

// ---------- proofs ----------
const THMS = [['n is odd', 'n^2 is odd'], ['n is even', 'n + 1 is odd'], ['3n + 2 is odd', 'n is odd'], ['n^2 is even', 'n is even'], ['x is rational', 'x/2 is rational'], ['7x + 9 is even', 'x is odd']];
export const gProofMethod = () => ({ type: 'gen', make: (rand) => {
  const [p, q] = pick(rand, THMS), meth = pick(rand, ['direct', 'contraposition', 'contradiction']);
  const ans = { direct: [`Assume $${p}$; prove $${q}$`], contraposition: [`Assume $\\lnot(${q})$; prove $\\lnot(${p})$`], contradiction: [`Assume $${p}$ and $\\lnot(${q})$; derive a contradiction`] };
  const others = [`Assume $${q}$; prove $${p}$`, ...Object.entries(ans).filter(([k]) => k !== meth).map(([, v]) => v[0])];
  return mcq(`Theorem: “if $${p}$, then $${q}$”. In a proof by <b>${meth}</b>, you…`, ans[meth][0], others,
    { explain: 'Direct: $p \\Rightarrow q$. Contraposition: $\\lnot q \\Rightarrow \\lnot p$. Contradiction: $p \\land \\lnot q \\Rightarrow$ impossible. Assuming $q$ and proving $p$ proves the converse: a classic mistake.' });
} });

// ---------- sets ----------
const U10 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const OPS = [['\\cup', union, 'in A or B (or both)'], ['\\cap', inter, 'in both'], ['-', minus, 'in A but not B'], ['\\oplus', symdiff, 'in exactly one of them']];
export const gSetOp = () => ({ type: 'gen', make: (rand) => {
  for (let tries = 0; ; tries++) {
    const A = tries > 40 ? [1, 2, 3] : randSet(rand, U10, 3, 5), B = tries > 40 ? [3, 4] : randSet(rand, U10, 3, 5), [s, fn, words] = tries > 40 ? OPS[0] : pick(rand, OPS), r = fn(A, B);
    if (!r.length || r.length > 8) continue;
    return { type: 'input', q: `$A = ${setTex(A)}$, $B = ${setTex(B)}$. List the elements of $A ${s} B$ (separate with commas).`, prefix: `$A ${s} B =$`, set: r, show: m(setTex(r)), explain: `Elements ${words}.` };
  }
} });
export const gComplement = () => ({ type: 'gen', make: (rand) => {
  const A = randSet(rand, U10, 4, 7), B = randSet(rand, U10, 3, 6), which = pick(rand, ['A^c', '(A \\cup B)^c', '(A \\cap B)^c']);
  const r = which === 'A^c' ? minus(U10, A) : which === '(A \\cup B)^c' ? minus(U10, union(A, B)) : minus(U10, inter(A, B));
  if (!r.length) return gSetOp().make(rand);
  return { type: 'input', q: `$U = \\{1, 2, \\dots, 10\\}$, $A = ${setTex(A)}$, $B = ${setTex(B)}$. Find $${which}$.`, prefix: `$${which} =$`, set: r, show: m(setTex(r)),
    explain: which === 'A^c' ? 'Everything in $U$ that is not in $A$.' : 'Tip (De Morgan): $(A \\cup B)^c = A^c \\cap B^c$ and $(A \\cap B)^c = A^c \\cup B^c$.' };
} });
export const gIncExc = () => ({ type: 'gen', make: (rand) => {
  const both = int(rand, 5, 25), a = both + int(rand, 3, 40), b = both + int(rand, 3, 40), ask = pick(rand, ['union', 'onlyA', 'exactly']);
  const ctx = pick(rand, [['Python', 'MATLAB'], ['football', 'volleyball'], ['COE 253', 'MATH 251']]);
  const val = { union: a + b - both, onlyA: a - both, exactly: a + b - 2 * both }[ask];
  const qq = { union: `take ${ctx[0]} or ${ctx[1]} (or both)`, onlyA: `take ${ctx[0]} only`, exactly: `take exactly one of the two` }[ask];
  return { type: 'input', q: `${a} students take ${ctx[0]}, ${b} take ${ctx[1]}, and ${both} take both. How many ${qq}?`, prefix: 'answer =', num: val, show: String(val),
    explain: `$|A \\cup B| = |A| + |B| - |A \\cap B| = ${a} + ${b} - ${both} = ${a + b - both}$. Only A: $${a} - ${both} = ${a - both}$. Exactly one: $${a - both} + ${b - both} = ${a + b - 2 * both}$.` };
} });
export const gCount = () => ({ type: 'gen', make: (rand) => {
  const n = int(rand, 2, 6), k = int(rand, 2, 4), kind = pick(rand, ['P', 'x', 'PP', 'xP']);
  const v = { P: 2 ** n, x: n * k, PP: 2 ** (2 ** n), xP: 2 ** (n * k) }[kind];
  if (v > 1e6) return { type: 'input', q: `$|A| = ${n}$. How many subsets does $A$ have?`, prefix: '$|P(A)| =$', num: 2 ** n, show: String(2 ** n), explain: '$|P(A)| = 2^{|A|}$' };
  const q = { P: `$|A| = ${n}$. Find $|P(A)|$.`, x: `$|A| = ${n}$ and $|B| = ${k}$. Find $|A \\times B|$.`, PP: `$|A| = ${n}$. Find $|P(P(A))|$.`, xP: `$|A| = ${n}$ and $|B| = ${k}$. Find $|P(A \\times B)|$.` }[kind];
  return { type: 'input', q, prefix: 'answer =', num: v, show: String(v), explain: '$|P(S)| = 2^{|S|}$ and $|A \\times B| = |A|\\cdot|B|$.' };
} });
export const gMembership = () => ({ type: 'gen', make: (rand) => {
  const a = int(rand, 1, 4), b = a + int(rand, 1, 3);
  const S = `\\{${a}, \\{${b}\\}, \\varnothing\\}`;
  const items = [[`${a} \\in S`, true], [`\\{${a}\\} \\subseteq S`, true], [`${b} \\in S`, false], [`\\{${b}\\} \\in S`, true], [`\\{${b}\\} \\subseteq S`, false], [`\\varnothing \\in S`, true], [`\\varnothing \\subseteq S`, true], [`\\{\\varnothing\\} \\subseteq S`, true], [`${a} \\subseteq S`, false]];
  const [s, val] = pick(rand, items);
  return { type: 'mcq', q: `$S = ${S}$. True or false: $\\;${s}$`, options: ['True', 'False'], answer: val ? 0 : 1, keep: true,
    explain: '$\\in$ asks “is it one of the listed items?”. $\\subseteq$ asks “is every element of the left set listed in $S$?”. $\\{b\\}$ is listed as an item, but $b$ alone is not.' };
} });

// ---------- relations ----------
export const gRelProps = () => ({ type: 'gen', make: (rand) => {
  const A = pick(rand, [[1, 2, 3], [1, 2, 3], [1, 2, 3, 4]]), R = randRelation(rand, A, A.length > 3 ? 0.25 : 0.35), P = properties(R, A);
  return { type: 'sort', q: `On $A = ${setTex(A)}$: $\\;R = ${pairTex(R)}$. Which properties does $R$ have?`, buckets: ['Yes', 'No'],
    items: ['reflexive', 'symmetric', 'antisymmetric', 'transitive'].map((k) => [k[0].toUpperCase() + k.slice(1), P[k] ? 0 : 1]),
    explain: ['reflexive', 'symmetric', 'antisymmetric', 'transitive'].map((k) => `<b>${k}</b> ${P[k] ? '✓' : '✗'}: ${why(k, R, A)}`).join('<br>') };
} });
export const gModClass = () => ({ type: 'gen', make: (rand) => {
  const mm = int(rand, 3, 6), r = int(rand, 0, mm - 1), x = r + mm * int(rand, 2, 9);
  const wrong = [r + 1, r + mm + 1, x + 1].map((w) => `${w}`);
  return mcq(`For congruence modulo $${mm}$ on $\\mathbb Z$, which number is in the same equivalence class as $${r}$?`, `${x}`, wrong.filter((w) => ((+w - r) % mm + mm) % mm !== 0),
    { explain: `$[${r}] = \\{\\dots, ${r - mm}, ${r}, ${r + mm}, ${r + 2 * mm}, \\dots\\}$: numbers whose difference from ${r} is a multiple of ${mm}. There are exactly ${mm} classes.` });
} });

// ---------- functions ----------
const FN_OPTS = ['one-to-one and onto (bijective)', 'one-to-one but not onto', 'onto but not one-to-one', 'neither'];
export const gFunction = () => ({ type: 'gen', make: (rand) => {
  const f = randIntFunction(rand), idx = f.one ? (f.onto ? 0 : 1) : f.onto ? 2 : 3;
  const D = { Z: '\\mathbb Z', N: '\\mathbb N', R: '\\mathbb R' };
  return { type: 'mcq', q: `$${f.tex}$, from $${D[f.dom]}$ to $${D[f.cod]}$. The function is…`, options: FN_OPTS, answer: idx, keep: true,
    explain: `One-to-one? ${f.one ? 'Yes' : 'No'}: ${f.w1}. Onto? ${f.onto ? 'Yes' : 'No'}: ${f.w2}.` };
} });
export const gFloor = () => ({ type: 'gen', make: (rand) => {
  const x = (int(rand, -90, 90) / 10) || 2.5, fl = pick(rand, [true, false]), v = fl ? Math.floor(x) : Math.ceil(x);
  return { type: 'input', q: `Evaluate $${fl ? `\\lfloor ${x} \\rfloor` : `\\lceil ${x} \\rceil`}$.`, prefix: '=', num: v, show: String(v),
    explain: `${fl ? 'Floor: the greatest integer $\\le x$, so go <b>down</b> the number line' : 'Ceiling: the least integer $\\ge x$, so go <b>up</b> the number line'}${x < 0 ? '. Careful with negatives: down means more negative.' : '.'}` };
} });
export const gCompose = () => ({ type: 'gen', make: (rand) => {
  const a = int(rand, 2, 4), b = int(rand, -5, 5), c = int(rand, 1, 3), k = int(rand, -3, 4), which = pick(rand, ['gf', 'fg']);
  const f = (x) => a * x + b, g = (x) => x * x + c;
  const v = which === 'gf' ? g(f(k)) : f(g(k));
  return { type: 'input', q: `$f(x) = ${a}x ${b < 0 ? '-' : '+'} ${Math.abs(b)}$ and $g(x) = x^2 + ${c}$. Find $(${which === 'gf' ? 'g \\circ f' : 'f \\circ g'})(${k})$.`, prefix: '=', num: v, show: String(v),
    explain: `$(${which === 'gf' ? 'g \\circ f' : 'f \\circ g'})(${k}) = ${which === 'gf' ? `g(f(${k})) = g(${f(k)})` : `f(g(${k})) = f(${g(k)})`} = ${v}$. Work from the <b>inside</b> out: the right-hand function acts first.` };
} });
export const gInverse = () => ({ type: 'gen', make: (rand) => {
  const a = int(rand, 2, 5), b = int(rand, -7, 7) || 3, y = a * int(rand, -4, 6) + b;
  return { type: 'input', q: `$f(x) = ${a}x ${b < 0 ? '-' : '+'} ${Math.abs(b)}$ is a bijection on $\\mathbb R$. Find $f^{-1}(${y})$.`, prefix: '$f^{-1} =$', num: (y - b) / a, show: String((y - b) / a),
    explain: `$f^{-1}(y) = \\frac{y ${b < 0 ? '+' : '-'} ${Math.abs(b)}}{${a}}$: undo the steps in reverse order.` };
} });

// ---------- sequences & sums ----------
export const gSeq = () => ({ type: 'gen', make: (rand) => {
  const kind = pick(rand, ['ap', 'gp', 'rec', 'fib']);
  if (kind === 'ap') { const a = int(rand, -5, 9), d = int(rand, -4, 6) || 2, n = int(rand, 5, 20); return { type: 'input', q: `Arithmetic progression $${a}, ${a + d}, ${a + 2 * d}, \\dots$ (first term $a_0 = ${a}$). Find $a_{${n}}$.`, prefix: `$a_{${n}} =$`, num: a + n * d, show: String(a + n * d), explain: `$a_n = a + nd = ${a} + ${n}(${d})$` }; }
  if (kind === 'gp') { const a = int(rand, 1, 5), r = pick(rand, [2, 3, -2]), n = int(rand, 3, 7); return { type: 'input', q: `Geometric progression $${a}, ${a * r}, ${a * r * r}, \\dots$ ($a_0 = ${a}$). Find $a_{${n}}$.`, prefix: `$a_{${n}} =$`, num: a * r ** n, show: String(a * r ** n), explain: `$a_n = ar^n = ${a}\\cdot(${r})^{${n}}$` }; }
  if (kind === 'rec') { const c = int(rand, 2, 3), d = int(rand, -3, 4), a0 = int(rand, 1, 4); let x = a0; for (let i = 0; i < 3; i++) x = c * x + d; return { type: 'input', q: `$a_n = ${c}a_{n-1} ${d < 0 ? '-' : '+'} ${Math.abs(d)}$ with $a_0 = ${a0}$. Find $a_3$.`, prefix: '$a_3 =$', num: x, show: String(x), explain: 'Apply the rule three times: $a_1$, then $a_2$, then $a_3$.' }; }
  const f0 = int(rand, 0, 3), f1 = int(rand, 1, 4); const s = [f0, f1]; for (let i = 2; i <= 6; i++) s.push(s[i - 1] + s[i - 2]);
  return { type: 'input', q: `$f_n = f_{n-1} + f_{n-2}$ with $f_0 = ${f0}$, $f_1 = ${f1}$. Find $f_6$.`, prefix: '$f_6 =$', num: s[6], show: String(s[6]), explain: `Terms: ${s.join(', ')}` };
} });
export const gSum = () => ({ type: 'gen', make: (rand) => {
  const kind = pick(rand, ['lin', 'sq', 'geo', 'alt']);
  if (kind === 'lin') { const a = int(rand, 1, 4), b = int(rand, -3, 5), lo = int(rand, 0, 3), hi = lo + int(rand, 3, 6); let s = 0; for (let j = lo; j <= hi; j++) s += a * j + b; return { type: 'input', q: `Evaluate $\\sum_{j=${lo}}^{${hi}} (${a}j ${b < 0 ? '-' : '+'} ${Math.abs(b)})$.`, prefix: '=', num: s, show: String(s), explain: `There are ${hi - lo + 1} terms (upper − lower + 1). Add them, or use $\\sum (aj + b) = a\\sum j + b\\cdot(\\text{count})$.` }; }
  if (kind === 'sq') { const n = int(rand, 3, 8); return { type: 'input', q: `Evaluate $\\sum_{j=1}^{${n}} j^2$.`, prefix: '=', num: (n * (n + 1) * (2 * n + 1)) / 6, show: String((n * (n + 1) * (2 * n + 1)) / 6), explain: `$\\frac{n(n+1)(2n+1)}{6}$ with $n = ${n}$` }; }
  if (kind === 'geo') { const a = int(rand, 1, 3), r = pick(rand, [2, 3]), n = int(rand, 3, 6), s = (a * (r ** (n + 1) - 1)) / (r - 1); return { type: 'input', q: `Evaluate $\\sum_{j=0}^{${n}} ${a === 1 ? '' : a + '\\cdot '}${r}^j$.`, prefix: '=', num: s, show: String(s), explain: `Geometric series: $\\frac{ar^{n+1} - a}{r - 1} = \\frac{${a}\\cdot ${r}^{${n + 1}} - ${a}}{${r - 1}}$` }; }
  const lo = int(rand, 0, 4), hi = lo + int(rand, 3, 7); let s = 0; for (let k = lo; k <= hi; k++) s += (-1) ** k;
  return { type: 'input', q: `Evaluate $\\sum_{k=${lo}}^{${hi}} (-1)^k$.`, prefix: '=', num: s, show: String(s), explain: 'Pairs $+1, -1$ cancel. An odd number of terms leaves the first one.' };
} });

// ---------- induction ----------
const IND = [
  ['1 + 2 + \\dots + n', 'n(n+1)/2', (n) => (n * (n + 1)) / 2, '(k+1)', 1],
  ['1 + 3 + \\dots + (2n-1)', 'n^2', (n) => n * n, '(2k+1)', 1],
  ['1^2 + 2^2 + \\dots + n^2', 'n(n+1)(2n+1)/6', (n) => (n * (n + 1) * (2 * n + 1)) / 6, '(k+1)^2', 1],
  ['1 + 2 + 2^2 + \\dots + 2^n', '2^{n+1} - 1', (n) => 2 ** (n + 1) - 1, '2^{k+1}', 0],
  ['1^3 + 2^3 + \\dots + n^3', 'n^2(n+1)^2/4', (n) => (n * n * (n + 1) ** 2) / 4, '(k+1)^3', 1],
];
export const gInduction = () => ({ type: 'gen', make: (rand) => {
  const [lhs, rhs, f, add, base] = pick(rand, IND), kind = pick(rand, ['base', 'add', 'val']);
  if (kind === 'base') return { type: 'input', q: `To prove $${lhs} = ${rhs}$ by induction (for $n \\ge ${base}$), the basis step checks $n = ${base}$. What is the right-hand side there?`, prefix: 'RHS =', num: f(base), show: String(f(base)), explain: 'The basis step: show both sides agree at the smallest $n$.' };
  if (kind === 'add') return mcq(`Inductive step for $${lhs} = ${rhs}$: assuming $P(k)$, what term do you add to both sides to reach $P(k+1)$?`, m(add), [m(add.replace(/k\+1/g, 'k')), m(add.replace(/k\+1/g, 'k+2')), m('2(k+1)')],
    { explain: 'The next term of the left-hand side: replace $n$ by $k+1$ in the general term.' });
  const n = int(rand, 4, 9); return { type: 'input', q: `Check the formula numerically: $${lhs} = ${rhs}$ at $n = ${n}$ gives…`, prefix: '=', num: f(n), show: String(f(n)), explain: 'Plugging in numbers is a good sanity check before an induction proof, but it is <b>not</b> a proof.' };
} });

// ---------- asymptotics ----------
export const gBigO = () => ({ type: 'gen', make: (rand) => {
  const terms = shuffle(rand, [[`${int(rand, 2, 9)}n^3`, 'n^3', 6], [`${int(rand, 2, 90)}n^2`, 'n^2', 4], [`${int(rand, 2, 500)}n\\log n`, 'n\\log n', 3], [`${int(rand, 10, 9000)}`, '1', 0], [`${int(rand, 2, 5)}\\cdot 2^n`, '2^n', 8], [`${int(rand, 2, 50)}n`, 'n', 2]]).slice(0, 3);
  const top = [...terms].sort((x, y) => y[2] - x[2])[0];
  return mcq(`$f(n) = ${terms.map((t) => t[0]).join(' + ')}$. Then $f(n) = \\Theta(\\,?\\,)$`, m(top[1]), ['n^3', 'n^2', 'n\\log n', '1', '2^n', 'n'].filter((x) => x !== top[1]).slice(0, 3).map(m),
    { explain: 'Keep the fastest-growing term and drop its constant. Ladder: $1 < \\log n < n < n\\log n < n^2 < n^3 < 2^n < n! < n^n$.' });
} });
