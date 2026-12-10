// Differential test: run each tests/cprogs/*.c with gcc and with js/engine/c.js; outputs must match.
import { run } from '../js/engine/c.js';
import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync, readdirSync, mkdtempSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
const dir = new URL('../tests/cprogs/', import.meta.url).pathname;
const tmp = mkdtempSync(join(tmpdir(), 'cdiff-'));
let bad = 0;
for (const f of readdirSync(dir).filter((f) => f.endsWith('.c')).sort()) {
  const src = readFileSync(dir + f, 'utf8'), inp = existsSync(dir + f.replace(/\.c$/, '.in')) ? readFileSync(dir + f.replace(/\.c$/, '.in'), 'utf8') : '';
  execFileSync('gcc', ['-w', '-o', join(tmp, 'a'), dir + f, '-lm']);
  let want; try { want = execFileSync(join(tmp, 'a'), { input: inp }).toString(); } catch (e) { want = e.stdout.toString(); }
  const r = run(src, { stdin: inp, now: 0 });
  if (r.error) { console.log(`ERR ${f}: line ${r.error.line}: ${r.error.msg}`); bad++; continue; }
  if (r.out === want) { console.log(`ok  ${f}${r.warnings.length ? `  (${r.warnings.length} warnings)` : ''}`); continue; }
  bad++; console.log(`DIFF ${f}`);
  const a = want.split('\n'), b = r.out.split('\n');
  for (let i = 0; i < Math.max(a.length, b.length); i++) if (a[i] !== b[i]) console.log(`  line ${i + 1}\n    gcc: ${JSON.stringify(a[i])}\n    js : ${JSON.stringify(b[i])}`);
}
process.exit(bad ? 1 : 0);
