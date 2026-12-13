// Renderers for each step type. Each returns { el, check(), answer, after?() }.
// check() → { ok, msg } ; ctx.ready(bool) enables the Check button.
import { createBoard } from './breadboard.js';
import { rich, tex } from '../engine/tex.js';
import { parse, toTex, equivalent, numberMatches, cleanMoney, ExprError } from '../engine/expr.js';
import { plot } from '../engine/plot.js';
import { rows as ttRows, evalF, texF } from '../engine/discrete.js';
import { codeStep, predictStep, enhanceCode } from './code.js';

const h = (html) => { const d = document.createElement('div'); d.innerHTML = html; return d; };
const cooling = (p, t) => p.Tm + (p.T0 - p.Tm) * Math.exp(-p.k * t);

function plotBox(spec) {
  const wrap = h('<canvas class="plot"></canvas>');
  const canvas = wrap.firstChild;
  const draw = (s = spec) => plot(canvas, s);
  return { el: wrap, canvas, draw };
}

// ---------- learn ----------
function learn(step) {
  const el = h(`<div class="learn">${rich(step.html)}</div>`);
  enhanceCode(el);
  let after;
  if (step.plot) { const p = plotBox(step.plot); el.appendChild(p.el); after = () => p.draw(); }
  if (step.career) {
    el.insertAdjacentHTML('beforeend', `<div class="careers">${step.career.map((c) => `<div class="career"><b>💼 ${c.role}</b><span>${rich(c.text)}</span></div>`).join('')}</div>`);
  }
  return { el, after, auto: true };
}

// ---------- multiple choice ----------
function mcq(step, ctx) {
  // Options are shuffled on every showing (authors list the right answer first), except natural orders:
  // Yes/No lists, pure numbers, or step.keep. data-i always holds the ORIGINAL option index.
  const natural = step.keep || step.options.every((o) => /^\s*(-?\d+(\.\d+)?|yes|no)\s*$/i.test(o));
  const order = step.options.map((_, i) => i);
  if (!natural) for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  const el = h(`<div class="q">${rich(step.q)}</div><div class="options">${order.map((i, pos) => `<button class="opt" data-i="${i}"><span class="key">${'ABCD'[pos] || pos + 1}</span><span>${rich(step.options[i])}</span></button>`).join('')}</div>`);
  let sel = null;
  const btns = [...el.querySelectorAll('.opt')];
  const btnFor = (i) => btns.find((b) => +b.dataset.i === i);
  btns.forEach((b) => b.addEventListener('click', () => {
    if (el.classList.contains('locked')) return;
    btns.forEach((x) => x.classList.remove('sel')); b.classList.add('sel'); sel = +b.dataset.i; ctx.ready(true);
  }));
  return {
    el,
    keys: (k) => { const i = 'abcd1234'.indexOf(k.toLowerCase()) % 4; if (i >= 0 && btns[i]) btns[i].click(); },
    check() {
      const ok = sel === step.answer;
      btnFor(sel)?.classList.add(ok ? 'right' : 'wrong');
      return { ok, msg: ok ? null : step.why?.[sel] };
    },
    reveal() { btnFor(step.answer)?.classList.add('right'); el.classList.add('locked'); },
    /** lifelines: hide wrong options (n = how many to remove) */
    eliminate(n) { const wrong = btns.filter((b) => +b.dataset.i !== step.answer && !b.disabled).sort(() => Math.random() - 0.5).slice(0, n); wrong.forEach((b) => { b.disabled = true; b.classList.add('gone'); b.classList.remove('sel'); if (sel === +b.dataset.i) { sel = null; ctx.ready(false); } }); return wrong.length; },
    lock() { el.classList.add('locked'); },
    reset() { el.classList.remove('locked'); btns.forEach((x) => x.classList.remove('sel', 'wrong')); sel = null; ctx.ready(false); },
    answer: rich(step.options[step.answer]),
  };
}

// ---------- typed math answer ----------
function mathInput(label, vars, ctx, onEnter, clean = (v) => v) {
  const el = h(`<div class="minput"><label>${rich(label || '')}</label><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" inputmode="text" placeholder="type here…"><div class="preview"></div></div>`);
  const input = el.querySelector('input'), prev = el.querySelector('.preview');
  input.addEventListener('input', () => {
    const v = clean(input.value);
    if (!v.trim()) { prev.innerHTML = ''; ctx.ready(false); return; }
    try { prev.innerHTML = `reads as: <span class="math">${tex(toTex(parse(v, vars)))}</span>`; prev.classList.remove('err'); }
    catch (e) { prev.textContent = e instanceof ExprError ? e.message : 'Cannot read that yet'; prev.classList.add('err'); }
    ctx.ready(true);
  });
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') onEnter(); });
  return { el, input };
}

const KEYPAD = ['x', 't', 'y', '^', '(', ')', '/', 'e^(', 'sin(', 'cos(', 'ln(', 'sqrt(', 'pi'];
function keypad(input, vars) {
  const keys = KEYPAD.filter((k) => !/^[xty]$/.test(k) || vars.includes(k)).concat(vars.filter((v) => !'xty'.includes(v)));
  const el = h(`<div class="keypad">${keys.map((k) => `<button type="button" data-k="${k}">${k === 'sqrt(' ? '√' : k === 'pi' ? 'π' : k}</button>`).join('')}<button type="button" data-k="⌫">⌫</button></div>`);
  el.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
    const k = b.dataset.k, s = input.selectionStart ?? input.value.length;
    if (k === '⌫') { if (s > 0) { input.value = input.value.slice(0, s - 1) + input.value.slice(s); input.setSelectionRange(s - 1, s - 1); } }
    else { input.value = input.value.slice(0, s) + k + input.value.slice(input.selectionEnd ?? s); input.setSelectionRange(s + k.length, s + k.length); }
    input.dispatchEvent(new Event('input')); input.focus();
  }));
  return el;
}

function input(step, ctx) {
  const vars = step.vars || [];
  const el = h(`<div class="q">${rich(step.q)}</div>`);
  const clean = step.money ? cleanMoney : (v) => v;
  const mi = mathInput(step.prefix, vars, ctx, () => ctx.submit(), clean);
  el.appendChild(mi.el);
  if (vars.length) el.appendChild(keypad(mi.input, vars));
  return {
    el,
    after: () => mi.input.focus(),
    check() {
      const v = clean(mi.input.value);
      try {
        let ok;
        if (step.expr) ok = equivalent(v, step.expr, vars, { ranges: step.ranges });
        else if (step.set) {
          const got = v.split(/[,;]|\band\b/).map((x) => x.trim()).filter(Boolean);
          const want = [...step.set];
          ok = step.ordered ? got.length === want.length && got.every((g, i) => numberMatches(g, want[i], { tol: step.tol })) : got.length === want.length && got.every((g) => { const k = want.findIndex((n) => numberMatches(g, n, { tol: step.tol })); if (k < 0) return false; want.splice(k, 1); return true; });
          if (!ok && got.length !== step.set.length) return { ok: false, retryable: got.length < step.set.length, msg: `Enter ${step.set.length} values separated by commas.` };
        }
        else if (step.nums) ok = step.nums.some((n) => numberMatches(v, n, { tol: step.tol, rel: step.rel }));
        else ok = numberMatches(v, step.num, { tol: step.tol, rel: step.rel });
        return { ok, msg: ok ? null : step.hint };
      } catch (e) {
        return { ok: false, retryable: true, msg: e instanceof ExprError ? `⚠️ ${e.message}` : 'Could not read your answer' };
      }
    },
    lock() { mi.input.disabled = true; },
    reset() { mi.input.disabled = false; mi.input.select(); },
    answer: rich(step.show),
  };
}

// ---------- M dt + N dy = 0 ----------
function mn(step, ctx) {
  const vars = step.vars;
  const el = h(`<div class="q">${rich(step.q)}</div><div class="mnrow"></div>`);
  const row = el.querySelector('.mnrow');
  const parts = {};
  const upd = () => ctx.ready(parts.M.input.value.trim() && parts.N.input.value.trim());
  for (const k of ['M', 'N']) {
    parts[k] = mathInput(`$${k}(t,y) =$`, vars, { ready: upd }, () => ctx.submit());
    row.appendChild(parts[k].el);
  }
  row.insertAdjacentHTML('beforeend', `<div class="mnform">${rich(r`$M\,dt + N\,dy = 0$`)}</div>`);
  return {
    el,
    after: () => parts.M.input.focus(),
    check() {
      try {
        const M = parts.M.input.value, N = parts.N.input.value;
        parse(M, vars); parse(N, vars);
        const ok = equivalent(`(${M})/(-(${N}))`, step.f, vars);
        return { ok, msg: ok ? null : step.hint };
      } catch (e) { return { ok: false, retryable: true, msg: `⚠️ ${e.message}` }; }
    },
    lock() { parts.M.input.disabled = parts.N.input.disabled = true; },
    reset() { parts.M.input.disabled = parts.N.input.disabled = false; },
    answer: rich(step.show),
  };
}
const r = String.raw;

// ---------- sort into buckets ----------
function sort(step, ctx) {
  const el = h(`<div class="q">${rich(step.q)}</div><div class="sort">${step.items.map(([t], i) => `<div class="sitem" data-i="${i}"><div class="stext">${rich(t)}</div><div class="sbtns">${step.buckets.map((b, j) => `<button data-j="${j}">${b}</button>`).join('')}</div></div>`).join('')}</div>`);
  const pick = new Array(step.items.length).fill(null);
  el.querySelectorAll('.sitem').forEach((row) => {
    const i = +row.dataset.i;
    row.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
      if (el.classList.contains('locked')) return;
      pick[i] = +b.dataset.j; row.classList.remove('wrong', 'right');
      row.querySelectorAll('button').forEach((x) => x.classList.toggle('sel', x === b));
      ctx.ready(pick.every((p) => p !== null));
    }));
  });
  const rows = [...el.querySelectorAll('.sitem')];
  return {
    el,
    check() {
      let wrong = 0;
      rows.forEach((row, i) => { const ok = pick[i] === step.items[i][1]; row.classList.toggle('wrong', !ok); row.classList.toggle('right', ok); if (!ok) wrong++; });
      return { ok: wrong === 0, msg: wrong ? `${wrong} item${wrong > 1 ? 's are' : ' is'} in the wrong group (marked red).` : null };
    },
    lock() { el.classList.add('locked'); },
    reset() { el.classList.remove('locked'); },
    reveal() {
      rows.forEach((row, i) => { row.querySelectorAll('button').forEach((x) => x.classList.toggle('sel', +x.dataset.j === step.items[i][1])); row.classList.remove('wrong'); row.classList.add('right'); });
      el.classList.add('locked');
    },
    answer: 'See the correct groups above.',
  };
}

// ---------- fit a curve through a point with a slider ----------
function fit(step, ctx) {
  const [min, max, inc, init] = step.C;
  const el = h(`<div class="q">${rich(step.q)}</div><div class="slider"><label>${rich('$C =$')} <b class="cval"></b></label><input type="range" min="${min}" max="${max}" step="${inc}" value="${init}"></div>`);
  const p = plotBox(); el.appendChild(p.el);
  const range = el.querySelector('input'), cval = el.querySelector('.cval');
  const [tx, ty] = step.target;
  const draw = () => {
    const C = +range.value; cval.textContent = (Math.round(C * 1000) / 1000).toString();
    const hit = Math.abs(step.family(tx, C) - ty) <= step.tol;
    p.draw({ ...step.view, curves: [{ f: (x) => step.family(x, C), color: hit ? '#34d399' : '#5eead4', width: 3 }], points: [{ x: tx, y: ty, label: `(${tx}, ${ty})`, color: hit ? '#34d399' : '#fbbf24' }] });
  };
  range.addEventListener('input', draw);
  ctx.ready(true);
  return {
    el, after: draw,
    check() { const ok = Math.abs(step.family(tx, +range.value) - ty) <= step.tol; return { ok, msg: ok ? null : 'The curve misses the point. Keep adjusting C.' }; },
    lock() { range.disabled = true; }, reset() { range.disabled = false; },
    answer: rich(step.explain),
  };
}

// ---------- simulation ----------
const SIM_LABELS = { T0: r`$T_0$ (°C)`, Tm: r`$T_m$ (°C)`, k: r`$k$ (per min)` };
function sim(step, ctx) {
  const p = { ...step.params };
  const el = h(`<div class="q">${rich(step.q)}</div><div class="simctl"></div><div class="readout"></div>`);
  const ctl = el.querySelector('.simctl'), out = el.querySelector('.readout');
  const pb = plotBox(); pb.el.classList.add('tall'); el.insertBefore(pb.el, out);
  for (const key of Object.keys(p)) {
    const c = step.controls[key];
    if (c) {
      const row = h(`<div class="slider"><label>${rich(SIM_LABELS[key])} <b></b></label><input type="range" min="${c[0]}" max="${c[1]}" step="${c[2]}" value="${p[key]}"></div>`);
      row.querySelector('input').addEventListener('input', (e) => { p[key] = +e.target.value; draw(); });
      ctl.appendChild(row);
    } else ctl.insertAdjacentHTML('beforeend', `<div class="fixed">${rich(SIM_LABELS[key])} = <b>${p[key]}</b> <span class="lock">🔒</span></div>`);
  }
  const { t: tt, T: TT } = step.target;
  function draw() {
    ctl.querySelectorAll('.slider').forEach((row) => { const inp = row.querySelector('input'); row.querySelector('b').textContent = inp.value; });
    const val = cooling(p, tt), hit = step.check(p);
    pb.draw({ xmin: 0, xmax: 60, ymin: 0, ymax: 100, xlabel: 't (min)', ylabel: 'T (°C)',
      hlines: [{ y: p.Tm, color: '#94a3b8', label: `room ${p.Tm} °C` }],
      curves: [{ f: (t) => cooling(p, t), color: hit ? '#34d399' : '#f97316', width: 3 }],
      points: [{ x: tt, y: TT, color: '#fbbf24', label: `target ${TT} °C` }, { x: tt, y: val, color: hit ? '#34d399' : '#f87171', r: 4 }] });
    out.innerHTML = `At <b>t = ${tt} min</b>: T = <b class="${hit ? 'good' : ''}">${val.toFixed(1)} °C</b> &nbsp;(target ${TT} ± 1)`;
  }
  ctx.ready(true);
  return {
    el, after: draw,
    check() { const ok = step.check(p); return { ok, msg: ok ? null : step.hint }; },
    lock() { el.querySelectorAll('input').forEach((i) => (i.disabled = true)); },
    reset() { el.querySelectorAll('input').forEach((i) => (i.disabled = false)); },
    answer: rich(step.explain),
  };
}

// ---------- generic lab: sliders -> plot + readout (spec supplies view(p), readout(p), check(p)) ----------
function lab(step, ctx) {
  const p = { ...step.params };
  const el = h(`<div class="q">${rich(step.q)}</div><div class="simctl"></div><div class="readout"></div>`);
  const ctl = el.querySelector('.simctl'), out = el.querySelector('.readout');
  const pb = plotBox(); pb.el.classList.add('tall'); el.insertBefore(pb.el, out);
  const label = (k) => (step.labels && step.labels[k]) || `$${k}$`;
  for (const key of Object.keys(p)) {
    const c = step.controls[key];
    if (c) {
      const row = h(`<div class="slider"><label>${rich(label(key))} <b></b></label><input type="range" min="${c[0]}" max="${c[1]}" step="${c[2]}" value="${p[key]}"></div>`);
      row.querySelector('input').addEventListener('input', (e) => { p[key] = +e.target.value; draw(); });
      ctl.appendChild(row);
    } else if (!(step.hide || []).includes(key)) ctl.insertAdjacentHTML('beforeend', `<div class="fixed">${rich(label(key))} = <b>${p[key]}</b> <span class="lock">🔒</span></div>`);
  }
  function draw() {
    ctl.querySelectorAll('.slider').forEach((row) => { row.querySelector('b').textContent = row.querySelector('input').value; });
    const hit = step.check(p);
    pb.draw(step.view(p, hit));
    out.innerHTML = step.readout(p, hit);
  }
  ctx.ready(true);
  return {
    el, after: draw,
    check() { const ok = step.check(p); return { ok, msg: ok ? null : step.hint }; },
    lock() { el.querySelectorAll('input').forEach((i) => (i.disabled = true)); },
    reset() { el.querySelectorAll('input').forEach((i) => (i.disabled = false)); },
    answer: rich(step.explain),
  };
}

// ---------- order: tap the items in the right sequence (authors list them in the correct order; shown shuffled) ----------
function order(step, ctx) {
  const n = step.items.length, idx = [...Array(n).keys()];
  do { for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; } } while (n > 1 && idx.every((v, i) => v === i));
  const el = h(`<div class="q">${rich(step.q)}</div>${step.ends ? `<div class="oends"><span>${rich(step.ends[0])}</span><span>${rich(step.ends[1])}</span></div>` : ''}<div class="order">${idx.map((i) => `<button class="oitem" data-i="${i}"><em class="orank"></em><span>${rich(step.items[i])}</span></button>`).join('')}</div><div class="small muted ohint">Tap them in order. Tap a numbered one to undo from there.</div>`);
  let seq = [];
  const btns = [...el.querySelectorAll('.oitem')];
  const paint = () => btns.forEach((b) => { const r = seq.indexOf(+b.dataset.i); b.querySelector('.orank').textContent = r >= 0 ? r + 1 : ''; b.classList.toggle('picked', r >= 0); });
  btns.forEach((b) => b.addEventListener('click', () => {
    if (el.classList.contains('locked')) return;
    const i = +b.dataset.i, r = seq.indexOf(i);
    seq = r >= 0 ? seq.slice(0, r) : [...seq, i];
    btns.forEach((x) => x.classList.remove('wrong', 'right'));
    paint(); ctx.ready(seq.length === n);
  }));
  return {
    el,
    check() {
      let firstBad = -1;
      seq.forEach((i, r) => { const ok = i === r; const b = btns.find((x) => +x.dataset.i === i); b.classList.toggle('right', ok); b.classList.toggle('wrong', !ok); if (!ok && firstBad < 0) firstBad = r; });
      return { ok: firstBad < 0, msg: firstBad < 0 ? null : `Position ${firstBad + 1} onward is not right (marked red).` };
    },
    lock() { el.classList.add('locked'); },
    reset() { el.classList.remove('locked'); },
    reveal() { seq = [...Array(n).keys()]; paint(); btns.forEach((b) => { b.classList.remove('wrong'); b.classList.add('right'); }); el.classList.add('locked'); },
    answer: rich(step.explain || step.items.join(' &lt; ')),
  };
}

// ---------- tt: fill in a truth table. step.f is a formula AST (engine/discrete.js); step.given: helper columns shown filled ----------
function tt(step, ctx) {
  const vars = step.vars, R = ttRows(vars), given = step.given || [];
  const want = R.map((r) => evalF(step.f, r)), pickd = R.map(() => null);
  const T = (b) => (b ? 'T' : 'F');
  const el = h(`<div class="q">${rich(step.q || 'Complete the last column (tap a cell to switch T / F).')}</div>
    <div class="ttwrap"><table class="tt"><tr>${vars.map((v) => `<th>${tex(v)}</th>`).join('')}${given.map((g) => `<th class="g">${tex(texF(g))}</th>`).join('')}<th class="goal">${tex(step.label || texF(step.f))}</th></tr>
    ${R.map((r, i) => `<tr>${vars.map((v) => `<td>${T(r[v])}</td>`).join('')}${given.map((g) => `<td class="g">${T(evalF(g, r))}</td>`).join('')}<td><button class="ttc" data-i="${i}">?</button></td></tr>`).join('')}</table></div>`);
  const cells = [...el.querySelectorAll('.ttc')];
  cells.forEach((c) => c.addEventListener('click', () => {
    if (el.classList.contains('locked')) return;
    const i = +c.dataset.i; pickd[i] = pickd[i] === null ? true : !pickd[i];
    c.textContent = T(pickd[i]); c.classList.remove('wrong', 'right'); c.classList.toggle('isT', pickd[i]);
    ctx.ready(pickd.every((x) => x !== null));
  }));
  const paint = () => cells.forEach((c, i) => { const ok = pickd[i] === want[i]; c.classList.toggle('right', ok); c.classList.toggle('wrong', !ok); });
  return {
    el,
    check() { paint(); const bad = pickd.filter((x, i) => x !== want[i]).length; return { ok: !bad, msg: bad ? `${bad} row${bad > 1 ? 's are' : ' is'} wrong (red). ${step.hint || ''}` : null }; },
    lock() { el.classList.add('locked'); },
    reset() { el.classList.remove('locked'); },
    reveal() { want.forEach((w, i) => { pickd[i] = w; cells[i].textContent = T(w); cells[i].classList.toggle('isT', w); }); paint(); el.classList.add('locked'); },
    answer: rich(step.explain || `Column: ${want.map(T).join(', ')}`),
  };
}

/** Build a circuit on the breadboard; step.goal(result, board) → {ok, msg}. */
function circuit(step, ctx) {
  const el = h(`<div class="q">${rich(step.q)}</div>`);
  const board = createBoard({ parts: step.parts || [], supply: step.supply ?? 5, tools: step.tools });
  el.appendChild(board.el);
  return {
    el,
    after: () => ctx.ready(true),
    check() { const r = board.result(); if (!r?.ok) return { ok: false, retryable: true, msg: r?.error || 'The circuit could not be solved.' }; return step.goal(r, board); },
    lock() { board.lock(); },
    reset() {},
    reveal() { if (step.solution) board.load(step.solution, step.supply); },
    answer: rich(step.show || 'See the example circuit now on the board.'),
  };
}

export const STEP_TYPES = { learn, mcq, input, mn, sort, fit, sim, lab, order, tt, code: codeStep, predict: predictStep, circuit };
/** 'gen' steps create a fresh question: step.make(rand) returns a normal step */
export const resolveStep = (s, rand = Math.random) => (s.type === 'gen' ? { ...s.make(rand), generated: true } : s);
