// C playground UI: editor (highlighted, line numbers, phone symbol bar), live console that pauses for
// scanf input, plain-English problem list, and a step-through viewer that explains each line.
// Also the 'code' (write a program, checked by tests) and 'predict' (what does it print?) step types.
import { run, compile, CErr, normalizeOut, looseOut } from '../engine/c.js';
import { rich } from '../engine/tex.js';
import { sfx } from '../engine/sfx.js';

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const h = (html) => { const d = document.createElement('div'); d.innerHTML = html; return d.firstElementChild; };
const KWS = new Set('auto break case const continue default do else enum extern for goto if inline register restrict return sizeof static struct switch typedef union volatile while'.split(' '));
const TYPES = new Set('void char short int long float double signed unsigned bool size_t FILE _Bool'.split(' '));

export function highlight(src) {
  const re = /(\/\*[\s\S]*?\*\/|\/\/[^\n]*)|(^[ \t]*#[^\n]*)|("(?:\\.|[^"\\\n])*"?)|('(?:\\.|[^'\\\n])*'?)|(\b\d+\.?\d*(?:[eE][+-]?\d+)?[fFuUlL]*\b|\b0[xX][0-9a-fA-F]+\b)|([A-Za-z_]\w*)(?=\s*\()|([A-Za-z_]\w*)|([\s\S])/gm;
  let out = '', m;
  while ((m = re.exec(src))) {
    const [all, com, pre, str, chr, num, fn, id] = m;
    if (com) out += `<i class="hc">${esc(com)}</i>`;
    else if (pre) out += `<i class="hp">${esc(pre).replace(/(&lt;[^&]*&gt;)/, '<i class="hs">$1</i>')}</i>`;
    else if (str) out += `<i class="hs">${esc(str).replace(/(\\.|%[-+ #0]*\d*(?:\.\d+)?(?:hh|h|ll|l|L|z)?[diouxXfFeEgGcsp%])/g, '<b>$1</b>')}</i>`;
    else if (chr) out += `<i class="hs">${esc(chr)}</i>`;
    else if (num) out += `<i class="hn">${esc(num)}</i>`;
    else if (fn) out += KWS.has(fn) ? `<i class="hk">${fn}</i>` : TYPES.has(fn) ? `<i class="ht">${fn}</i>` : `<i class="hf">${fn}</i>`;
    else if (id) out += KWS.has(id) ? `<i class="hk">${id}</i>` : TYPES.has(id) ? `<i class="ht">${id}</i>` : esc(id);
    else out += esc(all);
  }
  return out;
}
export const codeBlock = (src, cls = '') => `<pre class="cview ${cls}">${highlight(src.replace(/\n$/, ''))}</pre>`;

// ---------------------------------------------------------------- editor
const KEYS = ['⇥', '{', '}', '(', ')', ';', '"', "'", '%', '&', '*', '[', ']', '<', '>', '=', '+', '-', '/', '\\n', '#', '!', '|', ',', 'printf', 'scanf', 'for', 'if'];
const SNIP = { printf: 'printf("", );', scanf: 'scanf("%d", &);', for: 'for (int i = 0; i < n; i++) {\n    \n}', if: 'if () {\n    \n}' };
export function editor(initial, { onChange, readOnly = false, minLines = 8 } = {}) {
  const el = h(`<div class="ced${readOnly ? ' ro' : ''}">
      <div class="cedin"><pre class="gut" aria-hidden="true"></pre><div class="cedw"><pre class="hl" aria-hidden="true"></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="C code"${readOnly ? ' readonly' : ''}></textarea></div></div>
      ${readOnly ? '' : `<div class="ckeys">${KEYS.map((k) => `<button type="button" data-k="${esc(k)}">${esc(k)}</button>`).join('')}</div>`}
    </div>`);
  const ta = el.querySelector('textarea'), hl = el.querySelector('.hl'), gut = el.querySelector('.gut');
  let marks = {};
  ta.value = initial;
  function paint() {
    const lines = ta.value.split('\n');
    hl.innerHTML = highlight(ta.value).split('\n').map((l, i) => `<span class="ln${marks[i + 1] ? ' ' + marks[i + 1] : ''}">${l || ' '}</span>`).join('\n') + '\n';
    gut.textContent = Array.from({ length: Math.max(lines.length, minLines) }, (_, i) => i + 1).join('\n');
    ta.style.height = hl.style.height = `${Math.max(lines.length, minLines) * 1.5 + 1.2}em`;
  }
  ta.addEventListener('input', () => { marks = {}; paint(); onChange?.(ta.value); });
  ta.addEventListener('keydown', (e) => {
    if (readOnly) return;
    if (e.key === 'Tab') { e.preventDefault(); insert('    '); }
    else if (e.key === 'Enter') {
      e.preventDefault();
      const before = ta.value.slice(0, ta.selectionStart), cur = before.split('\n').pop();
      let ind = cur.match(/^\s*/)[0]; if (/[{:]\s*$/.test(cur) && !/^\s*(case|default)\b.*:\s*$/.test(cur) || /\{\s*$/.test(cur)) ind += '    ';
      insert('\n' + ind);
    } else if (e.key === '}') {
      const before = ta.value.slice(0, ta.selectionStart), cur = before.split('\n').pop();
      if (/^\s+$/.test(cur)) { e.preventDefault(); const s = ta.selectionStart; ta.setRangeText(cur.slice(4) + '}', s - cur.length, s, 'end'); ta.dispatchEvent(new Event('input')); }
    }
  });
  function insert(text) {
    const s = ta.selectionStart, e = ta.selectionEnd;
    ta.setRangeText(text, s, e, 'end');
    const hole = text.indexOf('");') >= 0 && text.startsWith('printf') ? s + 8 : text.startsWith('scanf') ? s + 14 : text.startsWith('if (') ? s + 4 : text.startsWith('for (') ? s + 20 : -1;
    if (hole >= 0) ta.setSelectionRange(hole, hole);
    ta.dispatchEvent(new Event('input')); ta.focus();
  }
  el.querySelectorAll('.ckeys button').forEach((b) => b.addEventListener('mousedown', (e) => e.preventDefault()));
  el.querySelectorAll('.ckeys button').forEach((b) => b.addEventListener('click', () => {
    const k = b.dataset.k;
    if (k === '⇥') return insert('    ');
    if (k === '\\n') return insert('\\n');
    if (SNIP[k]) { const ind = ta.value.slice(0, ta.selectionStart).split('\n').pop().match(/^\s*/)[0]; return insert(SNIP[k].replace(/\n/g, '\n' + ind)); }
    insert(k);
  }));
  paint();
  return {
    el, ta,
    get value() { return ta.value; },
    set value(v) { ta.value = v; marks = {}; paint(); onChange?.(v); },
    mark(m) { marks = m; paint(); },
    goLine(n) { const lines = ta.value.split('\n'); const pos = lines.slice(0, n - 1).join('\n').length + (n > 1 ? 1 : 0); ta.focus(); ta.setSelectionRange(pos, pos + (lines[n - 1] || '').length); el.querySelector(`.hl .ln:nth-child(${n})`)?.scrollIntoView?.({ block: 'center', behavior: 'smooth' }); },
  };
}

// ---------------------------------------------------------------- problems list
export function issuesHtml(res, { onlyBugs = false } = {}) {
  const items = [];
  if (res.error) {
    const kind = { compile: '🛑 Compile error', runtime: '💥 Runtime error', timeout: '⏱ Stopped' }[res.error.kind] || '🛑 Error';
    items.push(`<div class="iss err" data-line="${res.error.line || ''}"><b>${kind}${res.error.line ? ` on line ${res.error.line}` : ''}:</b> ${esc(res.error.msg)}${res.error.hint ? `<div class="ih">💡 ${esc(res.error.hint)}</div>` : ''}</div>`);
  }
  for (const w of res.warnings || []) {
    if (onlyBugs && w.level !== 'bug') continue;
    items.push(`<div class="iss ${w.level === 'bug' ? 'bug' : 'warn'}" data-line="${w.line || ''}"><b>${w.level === 'bug' ? '🐞 Bug' : '⚠️ Warning'}${w.line ? ` (line ${w.line})` : ''}:</b> ${esc(w.msg)}${w.hint ? `<div class="ih">💡 ${esc(w.hint)}</div>` : ''}</div>`);
  }
  return items.join('');
}
const markLines = (res) => { const m = {}; for (const w of res.warnings || []) if (w.line) m[w.line] = w.level === 'bug' ? 'lbug' : 'lwarn'; if (res.error?.line) m[res.error.line] = 'lerr'; return m; };

// ---------------------------------------------------------------- playground (editor + console + stepper)
export function playground(initial, { id, onChange, title, compact = false, ide = false } = {}) {
  const key = id ? `odequest.code.${id}` : null;
  let saved = null; try { saved = key && localStorage.getItem(key); } catch { /* private mode */ }
  const el = h(ide ? `<div class="cpg ide">
      <div class="cpgL">${title ? `<div class="cpgt">${esc(title)}<small>Ctrl+Enter runs</small></div>` : ''}<div class="cpged"></div>
        <div class="cpgbar"><button type="button" class="btn primary run">▶ Run</button><button type="button" class="btn ghost step" title="Run one line at a time and see every variable">Step through</button><span class="grow"></span><button type="button" class="btn ghost reset" title="Put back the starting code">⟲ Reset</button></div></div>
      <div class="cpgR"><div class="ptabs" role="tablist"><button role="tab" data-p="term" class="on">Console</button><button role="tab" data-p="stepper">Debugger</button><button role="tab" data-p="cpgiss">Problems <b class="pcount" hidden></b></button></div>
        <div class="ppanes"><div class="term"><div class="thead">Console</div><pre class="tout"><span class="muted">Press ▶ Run. If the program reads input, type it here when asked.</span></pre></div><div class="stepper" hidden><p class="small muted">Press “Step through” to run your program one line at a time, with every variable shown.</p></div><div class="cpgiss" hidden></div></div></div>
    </div>` : `<div class="cpg${compact ? ' compact' : ''}">
      ${title ? `<div class="cpgt">${esc(title)}</div>` : ''}
      <div class="cpged"></div>
      <div class="cpgbar">
        <button type="button" class="btn primary run">▶ Run</button>
        <button type="button" class="btn ghost step" title="Run one line at a time and see every variable">👣 Step through</button>
        <span class="grow"></span>
        <button type="button" class="btn ghost reset" title="Put back the starting code">⟲</button>
      </div>
      <div class="cpgiss"></div>
      <div class="term" hidden></div>
      <div class="stepper" hidden></div>
    </div>`);
  const ed = editor(saved ?? initial, { onChange: (v) => { try { if (key) localStorage.setItem(key, v); } catch { /* ignore */ } onChange?.(v); } });
  el.querySelector('.cpged').appendChild(ed.el);
  const term = el.querySelector('.term'), iss = el.querySelector('.cpgiss'), stepper = el.querySelector('.stepper');
  let session = null;
  const tab = (name) => { if (!ide) return; el.querySelectorAll('.ptabs [data-p]').forEach((b) => b.classList.toggle('on', b.dataset.p === name)); for (const k of ['term', 'stepper', 'cpgiss']) el.querySelector(`.ppanes > .${k}`).hidden = k !== name; };
  if (ide) {
    el.querySelectorAll('.ptabs [data-p]').forEach((b) => { b.onclick = () => tab(b.dataset.p); });
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); el.querySelector('.run').click(); } });
  }
  iss.addEventListener('click', (e) => { const d = e.target.closest('[data-line]'); if (d && +d.dataset.line) ed.goLine(+d.dataset.line); });
  el.querySelector('.reset').onclick = () => { if (ed.value === initial || confirm('Put back the starting code? Your changes will be lost.')) { ed.value = initial; iss.innerHTML = ''; if (ide) tab('term'); else { term.hidden = true; stepper.hidden = true; } } };

  function showIssues(res) {
    iss.innerHTML = issuesHtml(res); ed.mark(markLines(res));
    if (ide) { const n = iss.querySelectorAll('.iss').length, c = el.querySelector('.pcount'); c.hidden = !n; c.textContent = n; if (!iss.innerHTML.trim()) iss.innerHTML = '<p class="small muted">No problems found.</p>'; }
  }
  function renderTerm(res, stdin) {
    term.hidden = false; stepper.hidden = true; tab('term');
    let html = '', last = 0;
    for (const e of res.echo) { html += esc(res.out.slice(last, e.at)) + `<span class="tin">${esc(e.text)}</span>\n`; last = e.at; }
    html += esc(res.out.slice(last));
    let tail = '';
    if (res.needInput) tail = `<span class="tinwrap"><input class="tinput" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="type here, then Enter ⏎"></span>`;
    else if (res.error) tail = `<div class="tend bad">${res.error.kind === 'compile' ? '🛑 The program did not compile (see above).' : res.error.kind === 'timeout' ? '⏱ Stopped: it ran too long.' : `💥 The program crashed on line ${res.error.line}.`}</div>`;
    else tail = `<div class="tend">✔ Program finished${res.exitCode ? ` (exit code ${res.exitCode})` : ''}.</div>`;
    term.innerHTML = `<div class="thead">Output${stdin ? ' · <small>green = what you typed</small>' : ''}</div><pre class="tout">${html}${tail}</pre>`;
    const inp = term.querySelector('.tinput');
    if (inp) {
      inp.focus({ preventScroll: true });
      inp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); session.stdin += inp.value + '\n'; go(); }
        if (e.key === 'd' && e.ctrlKey) { e.preventDefault(); session.eof = true; go(); }
      });
    }
  }
  function go() {
    const res = run(ed.value, { interactive: true, stdin: session.stdin, eof: session.eof, now: session.now });
    session.last = res;
    showIssues(res); renderTerm(res, session.stdin);
    return res;
  }
  el.querySelector('.run').onclick = () => { session = { stdin: '', now: Math.floor(Date.now() / 1000) }; go(); };
  el.querySelector('.step').onclick = () => {
    const usesInput = /\b(scanf|getchar|gets|fgets)\s*\(/.test(ed.value);
    const stdin = session?.stdin || '';
    if (usesInput && !stdin) {
      stepper.hidden = false; term.hidden = true; tab('stepper');
      stepper.innerHTML = `<div class="stin"><b>This program reads input.</b> Type what the user would type (one value per line), then press Start.<textarea class="stinput" rows="3" placeholder="e.g.&#10;5&#10;7"></textarea><button type="button" class="btn primary stgo">Start stepping</button></div>`;
      stepper.querySelector('.stgo').onclick = () => startStep(stepper.querySelector('.stinput').value.replace(/\n?$/, '\n'));
      stepper.querySelector('.stinput').focus();
      return;
    }
    startStep(stdin);
  };
  function startStep(stdin) {
    const res = run(ed.value, { stdin, trace: true, now: session?.now ?? 0 });
    showIssues(res);
    if (res.error?.kind === 'compile') { if (ide) tab('cpgiss'); else { stepper.hidden = true; term.hidden = true; } return; }
    term.hidden = true; stepper.hidden = false; tab('stepper');
    stepView(stepper, ed.value, res);
  }
  return { el, editor: ed, get code() { return ed.value; }, set code(v) { ed.value = v; }, runNow: () => el.querySelector('.run').click() };
}

// ---------------------------------------------------------------- step-through viewer
function describe(a, b, lines) {
  const code = (lines[a.line - 1] || '').trim();
  const parts = [];
  if (a.note) parts.push(a.note);
  if (b) {
    const prevVals = new Map();
    a.frames.forEach((f, fi) => f.vars.forEach((v) => prevVals.set(`${fi}:${v.name}`, v)));
    (a.globals || []).forEach((v) => prevVals.set(`g:${v.name}`, v));
    const ch = [];
    const scan = (v, k) => { const o = prevVals.get(k); if (!o) { if (b.frames.length >= a.frames.length || k.startsWith('g')) ch.push(v.val === '?' ? `New variable <b>${esc(v.name)}</b> (${esc(v.type)}) is created. It has no value yet (<b>?</b> = garbage).` : `New variable <b>${esc(v.name)}</b> (${esc(v.type)}) is created with the value <b>${esc(v.val)}</b>.`); } else if (o.val !== v.val) ch.push(`<b>${esc(v.name)}</b> changes from ${esc(o.val)} to <b>${esc(v.val)}</b>.`); };
    if (b.frames.length === a.frames.length) b.frames.forEach((f, fi) => f.vars.forEach((v) => scan(v, `${fi}:${v.name}`)));
    (b.globals || []).forEach((v) => scan(v, `g:${v.name}`));
    parts.push(...ch);
  }
  return { code, html: parts.map((p) => (p.startsWith('<') || p.includes('<b>') ? p : esc(p))).join('<br>') };
}
export function stepView(host, src, res) {
  const snaps = res.trace.snaps, lines = src.split('\n');
  const dec = new TextDecoder();
  const outAt = (i) => dec.decode(new Uint8Array(res.trace.outBytes.slice(0, snaps[i].out)));
  let i = 0;
  host.innerHTML = `<div class="stp">
      <div class="stpctl"><button type="button" class="btn ghost first" title="Start">⏮</button><button type="button" class="btn ghost prev">◀ Back</button><span class="stpn"></span><button type="button" class="btn primary nxt">Next ▶</button><button type="button" class="btn ghost last" title="End">⏭</button></div>
      <input type="range" class="stpr" min="0" max="${snaps.length - 1}" value="0">
      <div class="stpexp"></div>
      <div class="stpgrid"><div class="stpcode"></div><div><div class="stpvars"></div><div class="stpout"></div></div></div>
      ${snaps.length >= 1500 ? '<div class="small muted">The step view shows the first 1500 steps.</div>' : ''}
      ${res.error ? `<div class="iss err"><b>${res.error.kind === 'timeout' ? '⏱' : '💥'} ${esc(res.error.msg)}</b>${res.error.hint ? `<div class="ih">💡 ${esc(res.error.hint)}</div>` : ''}</div>` : ''}
    </div>`;
  const $ = (s) => host.querySelector(s);
  const codeLines = highlight(src).split('\n');
  function draw() {
    const a = snaps[i], b = snaps[i + 1];
    $('.stpn').textContent = `Step ${i + 1} of ${snaps.length}`;
    $('.stpr').value = i;
    const d = describe(a, b, lines);
    const nextLine = b ? b.line : null;
    $('.stpexp').innerHTML = a.kind === 'end' ? `<b>🏁 ${esc(a.note || 'The program ends.')}</b>` : `<div class="stpline">Line ${a.line}: <code>${esc(d.code)}</code></div>${d.html ? `<div>${d.html}</div>` : ''}${b && b.out > a.out ? `<div>🖨 Prints <code class="pr">${esc(dec.decode(new Uint8Array(res.trace.outBytes.slice(a.out, b.out)))).replace(/\n/g, '<span class="nl">↵</span>\n').replace(/\t/g, '<span class="nl">⇥</span>\t')}</code></div>` : ''}${nextLine && a.kind !== 'end' ? `<div class="small muted">Next: line ${nextLine}</div>` : ''}`;
    $('.stpcode').innerHTML = `<pre class="cview">${codeLines.map((l, k) => `<span class="ln${k + 1 === a.line ? ' cur' : ''}"><em>${k + 1}</em>${l || ' '}</span>`).join('\n')}</pre>`;
    $('.stpcode .cur')?.scrollIntoView?.({ block: 'nearest' });
    const fr = a.frames.map((f) => `<div class="fr"><div class="frn">${esc(f.name)}()</div>${f.vars.length ? f.vars.map((v) => `<div class="vr"><span class="vt">${esc(v.type)}</span> <b>${esc(v.name)}</b> <span class="vv${v.val === '?' ? ' unk' : ''}">${esc(v.val)}</span></div>`).join('') : '<div class="small muted">no variables yet</div>'}</div>`).join('');
    const gl = (a.globals || []).length ? `<div class="fr glob"><div class="frn">global</div>${a.globals.map((v) => `<div class="vr"><span class="vt">${esc(v.type)}</span> <b>${esc(v.name)}</b> <span class="vv">${esc(v.val)}</span></div>`).join('')}</div>` : '';
    $('.stpvars').innerHTML = `<div class="small muted">Memory (variables)</div>${gl}${fr || '<div class="small muted">—</div>'}`;
    $('.stpout').innerHTML = `<div class="small muted">Output so far</div><pre class="tout">${esc(outAt(i)) || ' '}</pre>`;
    $('.prev').disabled = $('.first').disabled = i === 0; $('.nxt').disabled = $('.last').disabled = i >= snaps.length - 1;
  }
  $('.first').onclick = () => { i = 0; draw(); };
  $('.prev').onclick = () => { if (i > 0) i--; draw(); };
  $('.nxt').onclick = () => { if (i < snaps.length - 1) i++; draw(); };
  $('.last').onclick = () => { i = snaps.length - 1; draw(); };
  $('.stpr').oninput = (e) => { i = +e.target.value; draw(); };
  draw();
}

// ---------------------------------------------------------------- checking a program against tests
export function testsFor(step, rand = Math.random) {
  const list = (step.tests || [{ stdin: '' }]).map((t, k) => ({ ...t, name: t.name || `Test ${k + 1}` }));
  if (step.gen) for (let k = 0; k < (step.genCount || 3); k++) list.push({ stdin: step.gen(rand), name: `Surprise test ${k + 1}`, hidden: true });
  return list;
}
const strip = (src) => src.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '').replace(/"(?:\\.|[^"\\])*"/g, '""').replace(/'(?:\\.|[^'\\])*'/g, "''");
export function judge(step, code, rand = Math.random) {
  let prog;
  try { prog = compile(code); } catch (e) { if (e instanceof CErr) return { ok: false, compile: { msg: e.message, line: e.line, hint: e.hint }, results: [] }; throw e; }
  const bare = strip(code);
  for (const [re, msg] of step.mustUse || []) if (!re.test(bare)) return { ok: false, rule: msg, results: [] };
  for (const [re, msg] of step.forbid || []) if (re.test(bare)) return { ok: false, rule: msg, results: [] };
  const sol = compile(step.solution);
  const results = [];
  for (const t of testsFor(step, rand)) {
    const want = t.out ?? run(sol, { stdin: t.stdin, now: 1700000000 }).out;
    const got = run(prog, { stdin: t.stdin, now: 1700000000, maxMs: 2500 });
    let pass;
    if (got.error) pass = false;
    else if (t.check) pass = t.check(got.out, t.stdin) === true;
    else if (step.loose) pass = looseOut(got.out) === looseOut(want);
    else if (step.anyPrompt || (t.stdin && step.anyPrompt !== false)) {
      const W = normalizeOut(want).split('\n').filter((l) => l.trim()), G = normalizeOut(got.out).split('\n');
      let j = 0; for (const g of G) if (j < W.length && (g === W[j] || g.endsWith(W[j]))) j++;
      pass = j === W.length;
    } else pass = normalizeOut(got.out) === normalizeOut(want);
    results.push({ ...t, want, got, pass });
  }
  const bugs = (results.find((r) => r.got.warnings?.length)?.got.warnings || prog.warnings).filter((w) => w.level === 'bug');
  return { ok: results.every((r) => r.pass) && !bugs.length, results, bugs };
}
function firstDiff(want, got) {
  const W = normalizeOut(want).split('\n'), G = normalizeOut(got).split('\n');
  for (let i = 0; i < Math.max(W.length, G.length); i++) if (W[i] !== G[i]) {
    const w = W[i], g = G[i];
    let why = '';
    if (g === undefined) why = 'Your output is missing this line.';
    else if (w === undefined) why = 'Your output has an extra line here.';
    else if (w.replace(/\s/g, '') === g.replace(/\s/g, '')) why = 'Only the spaces/tabs are different.';
    else if (w.toLowerCase() === g.toLowerCase()) why = 'Only CAPITAL/small letters are different.';
    else if (/\d/.test(w) && w.replace(/[\d.\-]+/g, '#') === g.replace(/[\d.\-]+/g, '#')) why = 'The text is right but a number is different.';
    return { line: i + 1, w, g, why };
  }
  return null;
}
export function resultsHtml(res) {
  if (res.compile) return `<div class="iss err"><b>🛑 Compile error on line ${res.compile.line}:</b> ${esc(res.compile.msg)}${res.compile.hint ? `<div class="ih">💡 ${esc(res.compile.hint)}</div>` : ''}</div>`;
  if (res.rule) return `<div class="iss bug"><b>📏 Rule:</b> ${esc(res.rule)}</div>`;
  const rows = res.results.map((r) => {
    let detail = '';
    if (!r.pass) {
      if (r.got.error) detail = `<div class="iss err">${r.got.error.kind === 'timeout' ? '⏱' : '💥'} ${esc(r.got.error.msg)}${r.got.error.line ? ` (line ${r.got.error.line})` : ''}${r.got.error.hint ? `<div class="ih">💡 ${esc(r.got.error.hint)}</div>` : ''}</div>`;
      else { const d = firstDiff(r.want, r.got.out); if (d) detail = `<div class="tdiff">First difference, output line ${d.line}:<br>expected: <code>${esc(d.w ?? '(nothing)')}</code><br>yours:&nbsp;&nbsp;&nbsp;&nbsp;<code>${esc(d.g ?? '(nothing)')}</code>${d.why ? `<br>💡 ${d.why}` : ''}</div>`; }
    }
    return `<details class="tres ${r.pass ? 'pass' : 'fail'}"${r.pass ? '' : ' open'}><summary>${r.pass ? '✅' : '❌'} ${esc(r.name)}${r.stdin ? ` <small>input: ${esc(r.stdin.trim().replace(/\n/g, ' ⏎ ').slice(0, 40))}</small>` : ''}</summary>
      ${detail}<div class="tcols"><div><div class="small muted">Expected</div><pre class="tout">${esc(r.want)}</pre></div><div><div class="small muted">Your program</div><pre class="tout">${esc(r.got.out)}</pre></div></div></details>`;
  }).join('');
  const bugs = res.bugs?.length ? `<div class="iss bug"><b>🐞 Still a bug, even though the output may look right:</b> ${esc(res.bugs[0].msg)} (line ${res.bugs[0].line})${res.bugs[0].hint ? `<div class="ih">💡 ${esc(res.bugs[0].hint)}</div>` : ''}<div class="ih">On a real computer this line can print garbage or crash.</div></div>` : '';
  return `<div class="tsum">${res.results.filter((r) => r.pass).length} / ${res.results.length} tests passed</div>${bugs}${rows}`;
}

// ---------------------------------------------------------------- step types
export function codeStep(step, ctx) {
  const el = h(`<div class="cstep"><div class="q">${rich(step.q)}</div>${step.io ? `<div class="cio">${step.io}</div>` : ''}<div class="pgw"></div><div class="cres"></div>${step.hints?.length ? '<button type="button" class="btn ghost hintb">💡 Hint</button><div class="hints"></div>' : ''}</div>`);
  const pg = playground(step.starter ?? '#include <stdio.h>\n\nint main() {\n    \n    return 0;\n}\n', { id: step.id, onChange: () => ctx.ready(true) });
  el.querySelector('.pgw').appendChild(pg.el);
  let hintN = 0;
  el.querySelector('.hintb')?.addEventListener('click', () => { if (hintN < step.hints.length) el.querySelector('.hints').insertAdjacentHTML('beforeend', `<div class="tip">${rich(step.hints[hintN++])}</div>`); if (hintN >= step.hints.length) el.querySelector('.hintb').disabled = true; });
  setTimeout(() => ctx.ready(true));
  const cres = el.querySelector('.cres');
  return {
    el, playground: pg,
    check() {
      const r = judge(step, pg.code);
      cres.innerHTML = resultsHtml(r);
      if (!r.ok) {
        const n = r.results.filter((x) => !x.pass).length;
        return { ok: false, msg: r.compile ? 'Fix the compile error first (red box above).' : r.rule ? r.rule : r.bugs?.length && !n ? 'All outputs match, but there is a bug to fix (see 🐞 above).' : `${n} test${n > 1 ? 's' : ''} failed. Open the red ones above to compare your output with the expected output.` };
      }
      return { ok: true };
    },
    lock() {}, reset() { ctx.ready(true); },
    reveal() { pg.code = step.solution; cres.innerHTML = ''; },
    answer: codeBlock(step.solution),
  };
}

export function predictStep(step, ctx) {
  const res = run(step.code, { stdin: step.stdin || '', now: 1700000000 });
  const actual = res.out;
  const el = h(`<div class="pstep"><div class="q">${rich(step.q || 'What does this program print?')}</div>${codeBlock(step.code)}${step.stdin ? `<div class="small muted">The user types: <code>${esc(step.stdin.trim().replace(/\n/g, ' ⏎ '))}</code></div>` : ''}
    <label class="small muted">Type the exact output${/\n./.test(actual.trim()) ? ' (use Enter for new lines)' : ''}:</label>
    <textarea class="pin" rows="${Math.min(6, Math.max(1, actual.trim().split('\n').length))}" spellcheck="false" autocapitalize="off" placeholder="output…"></textarea>
    <div class="pafter"></div></div>`);
  const ta = el.querySelector('.pin'), after = el.querySelector('.pafter');
  ta.addEventListener('input', () => ctx.ready(ta.value.trim().length > 0));
  ta.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !/\n./.test(actual.trim())) { e.preventDefault(); ctx.submit(); } });
  const showRun = () => {
    after.innerHTML = `<div class="small muted">Real output${/\t/.test(actual) ? ' (⇥ = tab)' : ''}:</div><pre class="tout">${esc(actual).replace(/\t/g, '<span class="nl">⇥</span>\t')}</pre><button type="button" class="btn ghost stepb">👣 Step through it line by line</button><div class="stepper"></div>`;
    after.querySelector('.stepb').onclick = () => { after.querySelector('.stepb').remove(); stepView(after.querySelector('.stepper'), step.code, run(step.code, { stdin: step.stdin || '', trace: true, now: 1700000000 })); };
  };
  return {
    el,
    check() { const ok = looseOut(ta.value) === looseOut(actual); if (!ok) showRun(); return { ok, msg: ok ? null : 'Compare with the real output below, then step through to see why.' }; },
    lock() { ta.readOnly = true; }, reset() { ta.readOnly = false; after.innerHTML = ''; ctx.ready(ta.value.trim().length > 0); },
    reveal() { ta.value = actual; showRun(); },
    after: () => ta.focus({ preventScroll: true }),
    answer: `<pre class="tout">${esc(actual)}</pre>`,
    actual,
  };
}

// "▶ Try it" buttons on code shown in lessons
export function enhanceCode(container) {
  container.querySelectorAll('pre.c').forEach((pre) => {
    const src = pre.textContent.replace(/\n$/, '');
    const wrap = h(`<div class="tryw">${codeBlock(src)}<div class="trybar"><button type="button" class="btn ghost tryb">▶ Try it yourself</button></div><div class="tryhost"></div></div>`);
    pre.replaceWith(wrap);
    wrap.querySelector('.tryb').onclick = () => {
      const host = wrap.querySelector('.tryhost');
      if (host.firstChild) { host.innerHTML = ''; wrap.querySelector('.cview').hidden = false; wrap.querySelector('.tryb').textContent = '▶ Try it yourself'; return; }
      const full = /\bmain\s*\(/.test(src) ? src : `#include <stdio.h>\n\nint main() {\n${src.split('\n').map((l) => '    ' + l).join('\n')}\n    return 0;\n}`;
      const pg = playground(full, { compact: true });
      host.appendChild(pg.el); wrap.querySelector('.cview').hidden = true; wrap.querySelector('.tryb').textContent = '✕ Close';
      pg.runNow();
    };
  });
}
export { sfx };
