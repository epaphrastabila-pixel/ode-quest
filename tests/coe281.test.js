// COE 281 content checks: every program in the course compiles and runs in engine/c.js, every model
// solution passes its own checker, every starter fails it, generators always make valid questions,
// and (when gcc is installed) the runner's output for every program matches real gcc.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readdirSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { courses } from '../js/content/index.js';
import { run, compile } from '../js/engine/c.js';
import { judge, testsFor } from '../js/modes/code.js';

const course = courses.find((c) => c.id === 'coe281');
const seeded = (s) => () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
const allSteps = [];
for (const w of course.worlds) {
  for (const l of w.levels) l.steps.forEach((s, i) => allSteps.push({ where: `${l.id}#${i}`, s }));
  (w.drills || []).forEach((s, i) => allSteps.push({ where: `${w.id}-drill#${i}`, s }));
}
const unesc = (t) => t.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const snippets = [];
for (const { where, s } of allSteps) if (s.type === 'learn') for (const m of s.html.matchAll(/<pre class="c">([\s\S]*?)<\/pre>/g)) {
  let src = unesc(m[1]);
  if (!/\bmain\s*\(/.test(src)) src = `#include <stdio.h>\n#include <string.h>\n\nint main() {\n${src}\nreturn 0;\n}\n`;
  else if (!/#include/.test(src)) src = '#include <stdio.h>\n' + src;
  snippets.push({ where, src });
}
const codeSteps = allSteps.filter(({ s }) => s.type === 'code');

test('course is registered with 11 worlds and unique ids', () => {
  assert.equal(course.worlds.length, 11);
  const ids = new Set();
  for (const c of courses) for (const w of c.worlds) for (const x of [w.id, ...w.levels.map((l) => l.id), ...w.flashcards.map((f) => f.id)]) {
    assert.ok(!ids.has(x), `duplicate id ${x}`); ids.add(x);
  }
  for (const w of course.worlds) assert.ok(w.levels.some((l) => l.type === 'boss'), `${w.id} has a boss`);
});

test('every lesson code example compiles and runs', () => {
  assert.ok(snippets.length > 30);
  for (const { where, src } of snippets) {
    const rs = ['', '25\ny\n', '1234\n', '7 2\n'].map((stdin) => run(src, { stdin, now: 1700000000 }));
    assert.ok(rs.some((r) => !r.error), `${where}: ${rs[1].error?.msg}\n${src}`);
  }
});

test('every predict step runs cleanly', () => {
  for (const { where, s } of allSteps) if (s.type === 'predict') {
    const r = run(s.code, { stdin: s.stdin || '', now: 1700000000 });
    assert.ok(!r.error, `${where}: ${r.error?.msg}`);
    assert.ok(r.out.length > 0, `${where}: prints nothing`);
  }
});

test('every model solution passes its checker; every starter fails it', () => {
  assert.ok(codeSteps.length >= 25);
  for (const { where, s } of codeSteps) {
    for (let seed = 1; seed <= 3; seed++) {
      const res = judge(s, s.solution, seeded(seed * 7919));
      assert.ok(res.ok, `${where} solution fails: ${res.compile?.msg || res.rule || JSON.stringify(res.results.filter((x) => !x.pass).map((x) => [x.stdin, x.got.error?.msg, x.got.out]))} ${JSON.stringify(res.bugs || [])}`);
    }
    assert.ok(!judge(s, s.starter, seeded(5)).ok, `${where} starter already passes`);
  }
});

test('every project level ends with a checked program', () => {
  for (const w of course.worlds) for (const l of w.levels) if (l.type === 'project') assert.ok(l.steps.some((s) => s.type === 'code'), l.id);
  assert.ok(course.worlds.slice(1).every((w) => w.levels.some((l) => l.type === 'project') || w.id === 'c10'));
});

test('generators always produce runnable questions (200 seeds)', () => {
  const gens = allSteps.filter(({ s }) => s.type === 'gen');
  assert.ok(gens.length > 20);
  for (const { where, s } of gens) for (let seed = 1; seed <= 200; seed++) {
    const q = s.make(seeded(seed));
    if (q.type === 'predict') { const r = run(q.code, { now: 1700000000 }); assert.ok(!r.error && r.out, `${where} seed ${seed}: ${r.error?.msg}\n${q.code}`); assert.ok(!r.warnings.some((w) => w.level === 'bug'), `${where} seed ${seed} bug warning\n${q.code}`); }
    else if (q.type === 'input') assert.ok(Number.isFinite(q.num), `${where} seed ${seed}: ${q.show}`);
  }
});

// ---------- gcc cross-check: what the student sees must be what a real compiler prints
let gcc = false;
try { execFileSync('gcc', ['--version']); gcc = true; } catch { /* no gcc */ }
test('outputs match real gcc', { skip: !gcc && 'gcc not installed' }, () => {
  const dir = mkdtempSync(join(tmpdir(), 'coe281-'));
  const progs = [];
  for (const { where, s } of codeSteps) for (const t of testsFor(s, seeded(3))) progs.push({ where, src: s.solution, stdin: t.stdin || '' });
  for (const { where, s } of allSteps) if (s.type === 'predict') progs.push({ where, src: s.code, stdin: s.stdin || '' });
  for (const { where, s } of allSteps) if (s.type === 'gen') for (let seed = 1; seed <= 8; seed++) { const q = s.make(seeded(seed)); const src = q.code || (q.q.match(/<pre[^>]*>([\s\S]*?)<\/pre>/) || [])[1]; if (src) progs.push({ where: `${where}/${seed}`, src: q.code ? src : unesc(src.replace(/<[^>]+>/g, '')), stdin: '' }); }
  if (existsSync('tests/cprogs')) for (const f of readdirSync('tests/cprogs')) if (f.endsWith('.c')) progs.push({ where: f, src: readFileSync(join('tests/cprogs', f), 'utf8'), stdin: existsSync(join('tests/cprogs', f.replace('.c', '.in'))) ? readFileSync(join('tests/cprogs', f.replace('.c', '.in')), 'utf8') : '' });
  const seen = new Set(); let n = 0;
  for (const p of progs) {
    const key = p.src + '\0' + p.stdin; if (seen.has(key)) continue; seen.add(key);
    const c = join(dir, `p${n}.c`), exe = join(dir, `p${n++}`);
    writeFileSync(c, p.src);
    execFileSync('gcc', ['-std=gnu11', '-w', '-o', exe, c, '-lm']);
    const want = execFileSync(exe, { input: p.stdin }).toString();
    const got = run(p.src, { stdin: p.stdin, now: 1700000000 });
    assert.equal(got.out, want, `${p.where} differs from gcc\n${p.src}\nstdin: ${JSON.stringify(p.stdin)}`);
  }
  assert.ok(n > 100, `checked ${n} programs`);
});
void compile;
