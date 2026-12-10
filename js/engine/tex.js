// Tiny TeX-like math renderer (no dependencies).
// Supports \frac, \sqrt, ^, _, \text, \left/\right, greek letters and common symbols.

const SYM = {
  pi: 'π', alpha: 'α', beta: 'β', gamma: 'γ', theta: 'θ', lambda: 'λ', mu: 'μ', phi: 'φ',
  varphi: 'ϕ', rho: 'ρ', sigma: 'σ', omega: 'ω', tau: 'τ', Delta: 'Δ', partial: '∂', infty: '∞',
  cdot: '·', times: '×', neq: '≠', ne: '≠', le: '≤', leq: '≤', ge: '≥', geq: '≥', to: '→',
  rightarrow: '→', Rightarrow: '⇒', approx: '≈', int: '∫', pm: '±', quad: ' ',
  qquad: '  ', ',': ' ', ';': ' ', ' ': ' ', '!': '', ldots: '…', dots: '…', cdots: '⋯', vdots: '⋮', mid: '|', Leftrightarrow: '⇔', implies: '⇒', sim: '~',
  // logic, sets, relations (discrete maths)
  land: '∧', wedge: '∧', lor: '∨', vee: '∨', lnot: '¬', neg: '¬', oplus: '⊕', leftrightarrow: '↔', Leftarrow: '⇐', iff: '⟺', vdash: '⊢', models: '⊨',
  forall: '∀', exists: '∃', nexists: '∄', therefore: '∴', because: '∵', top: '⊤', bot: '⊥',
  cap: '∩', cup: '∪', bigcap: '⋂', bigcup: '⋃', subseteq: '⊆', subset: '⊂', supseteq: '⊇', supset: '⊃', subsetneq: '⊊', notin: '∉', ni: '∋',
  varnothing: '∅', emptyset: '∅', setminus: '∖', equiv: '≡', nmid: '∤', parallel: '∥', preceq: '≼', preccurlyeq: '≼', prec: '≺', succeq: '≽',
  lfloor: '⌊', rfloor: '⌋', lceil: '⌈', rceil: '⌉', langle: '⟨', rangle: '⟩', mapsto: '↦', leftarrow: '←', ast: '∗', star: '⋆', cong: '≅', propto: '∝', ll: '≪', gg: '≫',
  sum: '<span class="bigop">∑</span>', prod: '<span class="bigop">∏</span>', Sigma: 'Σ', Theta: 'Θ', Lambda: 'Λ', Pi: 'Π', Gamma: 'Γ', Phi: 'Φ', Psi: 'Ψ', nabla: '∇', zeta: 'ζ', chi: 'χ', iota: 'ι', upsilon: 'υ', vartheta: 'ϑ', varrho: 'ϱ',
  checkmark: '✓', varepsilon: 'ε', epsilon: 'ε', hbar: 'ħ', psi: 'ψ', xi: 'ξ', eta: 'η', nu: 'ν', kappa: 'κ', Omega: 'Ω', square: '□', triangle: '△', prime: '′', in: '∈', circ: '°', degree: '°',
};
const FN = new Set(['det', 'lim', 'sin', 'cos', 'tan', 'sec', 'csc', 'cot', 'ln', 'log', 'exp', 'arctan', 'arcsin', 'sinh', 'cosh', 'tanh']);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function tex(src) {
  let i = 0;
  const cmdName = () => {
    const m = /^[A-Za-z]+/.exec(src.slice(i));
    if (m) { i += m[0].length; return m[0]; }
    return src[i++];
  };
  const rawArg = () => {
    while (src[i] === ' ') i++;
    if (src[i] !== '{') return src[i++] ?? '';
    let depth = 0; const start = ++i;
    for (; i < src.length; i++) {
      if (src[i] === '{') depth++;
      else if (src[i] === '}') { if (depth === 0) break; depth--; }
    }
    const t = src.slice(start, i); i++; return t;
  };
  const arg = () => {
    while (src[i] === ' ') i++;
    if (src[i] === '{') { i++; const r = seq('}'); i++; return r; }
    if (src[i] === '\\') { i++; return command(cmdName()); }
    return atom(src[i++] ?? '');
  };
  function command(name) {
    if (name === 'frac' || name === 'dfrac' || name === 'tfrac') {
      const a = arg(), b = arg();
      return `<span class="frac"><span class="num">${a}</span><span class="den">${b}</span></span>`;
    }
    if (name === 'begin') {
      const env = rawArg(), endTag = `\\end{${env}}`, j = src.indexOf(endTag, i);
      const body = src.slice(i, j < 0 ? src.length : j); i = j < 0 ? src.length : j + endTag.length;
      const rows = body.split(/\\\\/).map((r) => r.trim()).filter((r) => r.length);
      const cols = Math.max(1, ...rows.map((r) => r.split('&').length));
      const cells = rows.map((r) => { const cs = r.split('&'); while (cs.length < cols) cs.push(''); return cs.map((c) => `<span class="mc">${tex(c.trim())}</span>`).join(''); }).join('');
      const kind = env === 'vmatrix' ? 'vm' : env === 'bmatrix' ? 'bm' : 'pm';
      return `<span class="mat ${kind}"><span class="mg" style="grid-template-columns:repeat(${cols},auto)">${cells}</span></span>`;
    }
    if (name === 'mathbf' || name === 'boldsymbol') return `<b>${arg()}</b>`;
    if (name === 'vec') return `<span class="acc">${arg()}\u20d7</span>`;
    if (name === 'dot') return `<span class="acc">${arg()}\u0307</span>`;
    if (name === 'ddot') return `<span class="acc">${arg()}\u0308</span>`;
    if (name === 'mathbb') { const a = rawArg().trim(); return { N: 'ℕ', Z: 'ℤ', Q: 'ℚ', R: 'ℝ', C: 'ℂ', P: 'ℙ' }[a] || `<b>${esc(a)}</b>`; }
    if (name === 'overline' || name === 'bar') return `<span class="ovl">${arg()}</span>`;
    if (name === 'pmod') return ` <span class="tx">(mod ${arg()})</span>`;
    if (name === 'bmod' || name === 'mod') return ' <span class="tx">mod</span> ';
    if (name === 'binom') { const a = arg(), b = arg(); return `<span class="delim">(</span><span class="frac binom"><span class="num">${a}</span><span class="den">${b}</span></span><span class="delim">)</span>`; }
    if (name === 'circ') return /\^\{?\s*\\circ$/.test(src.slice(0, i)) ? '°' : '∘'; // 100^\circ → degrees, g \circ f → composition
    if (name === 'boxed') return `<span class="boxed">${arg()}</span>`;
    if (name === 'sqrt') return `<span class="sqrt"><span class="rad">${arg()}</span></span>`;
    if (name === 'text' || name === 'mathrm' || name === 'textrm') return `<span class="tx">${esc(rawArg())}</span>`;
    if (name === 'left' || name === 'right') {
      const d = src[i++];
      if (d === '\\') { const n = cmdName(); return n === '{' || n === '}' ? n : (SYM[n] ?? ''); }
      return d === '.' ? '' : `<span class="delim">${esc(d)}</span>`;
    }
    if (name === '{' || name === '}') return name;
    if (FN.has(name)) return `<span class="fn">${name}</span>`;
    if (name in SYM) return SYM[name];
    return esc(name);
  }
  function atom(c) {
    if (/[A-Za-z]/.test(c)) return `<i>${c}</i>`;
    if (c === "'") return '′';
    if (c === '-') return '<span class="op">−</span>';
    if ('+=<>'.includes(c)) return `<span class="op">${esc(c)}</span>`;
    if (c === ' ') return '';
    if (c === ',') return ', ';
    return esc(c);
  }
  function seq(stop) {
    let out = '';
    while (i < src.length) {
      const c = src[i];
      if (c === stop) return out;
      if (c === '{') { i++; out += seq('}'); i++; continue; }
      if (c === '^') { i++; out += `<sup>${arg()}</sup>`; continue; }
      if (c === '_') { i++; out += `<sub>${arg()}</sub>`; continue; }
      if (c === '\\') { i++; out += command(cmdName()); continue; }
      i++;
      // unary minus (start of group, after an operator, "(" or ","): no binary spacing
      if (c === '-' && (out === '' || /(class="op">[^<]*<\/span>|\(|\(<\/span>|,\u2009)$/.test(out))) { out += '−'; continue; }
      out += atom(c);
    }
    return out;
  }
  return seq(null);
}

// Render text containing $inline$ and $$display$$ math. Non-math text may contain HTML.
export function rich(str) {
  if (!str) return '';
  return String(str).replace(/\$\$([^$]+)\$\$|\$([^$]+)\$/g, (_, d, inl) =>
    d !== undefined ? `<div class="mathd">${tex(d)}</div>` : `<span class="math">${tex(inl)}</span>`);
}
