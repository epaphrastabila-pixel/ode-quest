// Helpers + question generators for COE 281 (C Programming). Every answer is computed by running the
// program in engine/c.js (which is checked against gcc in the tests), never typed in by hand.
import { run } from '../../engine/c.js';
import { codeBlock } from '../../modes/code.js';
import { pick, int, shuffle, mcq } from '../../engine/discrete.js';

export const r = String.raw;
const escH = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** a code example in a lesson (gets a "▶ Try it yourself" button). Use as C`...` */
export const C = (s, ...v) => `<pre class="c">${escH(String.raw(s, ...v).replace(/^\n/, '').replace(/\n\s*$/, ''))}</pre>`;
/** inline code */
export const k = (s) => `<code>${escH(s)}</code>`;
/** a full program from a body (lines are indented for you) */
export const main = (body, inc = '#include <stdio.h>') => `${inc}\n\nint main() {\n${body.replace(/^\n/, '').replace(/\s+$/, '').split('\n').map((l) => (l ? '    ' + l : l)).join('\n')}\n    return 0;\n}\n`;
export const outOf = (src, stdin = '') => run(src, { stdin, now: 1700000000 }).out;
/** "line by line" table: rows of [code, explanation] */
export const lines = (rows) => `<table class="ct"><tr><th>Line</th><th>What it does</th></tr>${rows.map(([c, e]) => `<tr><td><code>${escH(c)}</code></td><td>${e}</td></tr>`).join('')}</table>`;
/** predict-the-output step */
export const predict = (code, extra = {}) => ({ type: 'predict', code, ...extra });
/** a memory picture: boxes [name, value, sub?] */
export const mem = (cells) => `<div class="mem">${cells.map(([a, b, c]) => `<span>${b}<small>${a}${c ? ' · ' + c : ''}</small></span>`).join('')}</div>`;

// ---------------------------------------------------------------- generators (drills & bosses)
const show = (src) => codeBlock(src);
const numQ = (src, q, extra = {}) => {
  const out = outOf(src).trim();
  return { type: 'input', q: `${q}${show(src)}`, prefix: 'Answer:', num: +out, show: out, ...extra };
};
const W = ['Kumasi', 'Accra', 'Tamale', 'Ho', 'KNUST', 'banku', 'fufu', 'kenkey', 'Ama', 'Kofi', 'Yaw', 'Esi', 'level', 'radar', 'COE', 'program'];

/** integer arithmetic: / and % and precedence */
export const gArith = () => ({ type: 'gen', make: (rand) => {
  const a = int(rand, 7, 40), b = int(rand, 2, 9), c = int(rand, 2, 6);
  const e = pick(rand, [`${a} / ${b}`, `${a} % ${b}`, `${a} / ${b} * ${b}`, `${a} - ${a} / ${b} * ${b}`, `${a} + ${b} * ${c}`, `(${a} + ${b}) * ${c}`, `${a} % ${b} + ${c} * 2`, `-${a} / ${b}`, `-${a} % ${b}`, `${a} / ${b} / ${c}`, `${a} * ${c} % ${b}`, `${a} > ${b} * ${c}`, `(${a} % 2 == 0) + ${c}`]);
  return numQ(main(`int x = ${e};\nprintf("%d", x);`), 'What does this print? (Remember: int / int throws away the decimals.)', { explain: `C does * / % first (left to right), then + −. Whole-number division cuts off the decimal part: ${a} / ${b} = ${Math.trunc(a / b)}, and ${a} % ${b} is the remainder ${a % b}.` });
} });

/** ++ and -- (prefix vs postfix) */
export const gIncDec = () => ({ type: 'gen', make: (rand) => {
  const x = int(rand, 2, 9), v = pick(rand, ['x++', '++x', 'x--', '--x']), m = int(rand, 2, 4);
  const src = main(`int x = ${x};\nint y = ${v} * ${m};\nprintf("%d %d", x, y);`);
  return { type: 'predict', code: src, q: 'What does this print?', explain: `${v.startsWith('x') ? 'Postfix: the OLD value of x is used, then x changes.' : 'Prefix: x changes FIRST, then the new value is used.'}` };
} });

/** for / while loops: predict the sequence */
export const gLoop = () => ({ type: 'gen', make: (rand) => {
  const kind = pick(rand, ['for', 'while', 'do', 'mul', 'down']);
  let src;
  const a = int(rand, 0, 5), b = a + int(rand, 3, 7), s = int(rand, 1, 3);
  if (kind === 'for') src = main(`for (int i = ${a}; i < ${b}; i += ${s}) {\n    printf("%d ", i);\n}`);
  else if (kind === 'while') src = main(`int n = ${b};\nwhile (n > ${a}) {\n    n -= ${s};\n    printf("%d ", n);\n}`);
  else if (kind === 'do') src = main(`int m = ${b};\ndo {\n    printf("%d ", m);\n    m++;\n} while (m < ${pick(rand, [a, b + 2])});`);
  else if (kind === 'mul') src = main(`for (int c = 1; c < ${pick(rand, [10, 20, 30, 50])}; c *= ${pick(rand, [2, 3])}) {\n    printf("%d ", c);\n}`);
  else src = main(`int b = ${b};\nwhile (b >= ${a + 1}) {\n    printf("%d ", b);\n    b--;\n}`);
  return { type: 'predict', code: src, q: 'What does this loop print?', explain: 'Trace it: write the variable value, check the condition, run the body, update. Press 👣 to watch each step.' };
} });

/** how many times does a loop run */
export const gLoopCount = () => ({ type: 'gen', make: (rand) => {
  const a = int(rand, 0, 4), b = a + int(rand, 4, 12), s = int(rand, 1, 4), op = pick(rand, ['<', '<=']);
  const src = main(`int count = 0;\nfor (int i = ${a}; i ${op} ${b}; i += ${s}) {\n    count++;\n}\nprintf("%d", count);`);
  return numQ(src, 'How many times does the loop body run? (The program prints count.)');
} });

/** if / else-if ladder with a random number */
export const gIf = () => ({ type: 'gen', make: (rand) => {
  const x = int(rand, -5, 100);
  const kind = pick(rand, ['grade', 'sign', 'nested']);
  let src;
  if (kind === 'grade') src = main(`int score = ${x};\nif (score >= 70) printf("A");\nelse if (score >= 60) printf("B");\nelse if (score >= 50) printf("C");\nelse if (score >= 40) printf("D");\nelse printf("F");`);
  else if (kind === 'sign') src = main(`int n = ${x - 50};\nif (n < 0) printf("negative");\nelse if (n > 0) printf("positive");\nelse printf("zero");`);
  else src = main(`int x = ${x};\nif (x % 2 == 0) {\n    if (x > 50) printf("big even");\n    else printf("small even");\n} else {\n    printf("odd");\n}`);
  return { type: 'predict', code: src, q: 'What does this print?', explain: 'Only the FIRST true condition in an if / else-if chain runs; the rest are skipped.' };
} });

/** switch with or without break */
export const gSwitch = () => ({ type: 'gen', make: (rand) => {
  const v = int(rand, 1, 4), br = rand() < 0.5;
  const b = br ? ' break;' : '';
  const src = main(`int choice = ${v};\nswitch (choice) {\n    case 1: printf("one ");${b}\n    case 2: printf("two ");${b}\n    case 3: printf("three ");${b}\n    default: printf("other ");\n}`);
  return { type: 'predict', code: src, q: `What does this print?${br ? '' : ' (Look carefully: are there any breaks?)'}`, explain: br ? 'The matching case runs until break.' : 'No break: after the matching case, it FALLS THROUGH and runs every case below it.' };
} });

/** functions: return values, nesting */
export const gFunc = () => ({ type: 'gen', make: (rand) => {
  const a = int(rand, 2, 5), b = int(rand, 1, 6), x = int(rand, 1, 5), y = int(rand, 1, 5);
  const body = pick(rand, [`return a * ${a} + b;`, `return (a + b) * ${a};`, `return a - b * ${a};`, `if (a > b) return a;\n    return b;`]);
  const src = `#include <stdio.h>\n\nint f(int a, int b) {\n    ${body}\n}\n\nint main() {\n    printf("%d", f(${x}, f(${y}, ${b})));\n    return 0;\n}\n`;
  return numQ(src, 'What does this print? (Work out the inner call first.)', { explain: 'The inner call f(…) runs first and its return value becomes an argument of the outer call.' });
} });

/** static vs normal local variable */
export const gStatic = () => ({ type: 'gen', make: (rand) => {
  const n = int(rand, 3, 5), st = rand() < 0.6, step = int(rand, 1, 3);
  const src = `#include <stdio.h>\n\nint counter() {\n    ${st ? 'static ' : ''}int c = 0;\n    c += ${step};\n    return c;\n}\n\nint main() {\n    for (int i = 0; i < ${n}; i++) {\n        printf("%d ", counter());\n    }\n    return 0;\n}\n`;
  return { type: 'predict', code: src, q: 'What does this print?', explain: st ? 'A static local is created once and KEEPS its value between calls.' : 'A normal local is created fresh (c = 0) every time the function is called.' };
} });

/** recursion */
export const gRec = () => ({ type: 'gen', make: (rand) => {
  const kind = pick(rand, ['sum', 'pow', 'fact', 'fib', 'digits']);
  const n = kind === 'fib' ? int(rand, 4, 9) : kind === 'fact' ? int(rand, 3, 6) : kind === 'digits' ? int(rand, 100, 99999) : int(rand, 3, 8);
  const fns = {
    sum: 'int f(int n) {\n    if (n == 0) return 0;\n    return n + f(n - 1);\n}',
    pow: 'int f(int n) {\n    if (n == 0) return 1;\n    return 2 * f(n - 1);\n}',
    fact: 'int f(int n) {\n    if (n <= 1) return 1;\n    return n * f(n - 1);\n}',
    fib: 'int f(int n) {\n    if (n == 0 || n == 1) return n;\n    return f(n - 1) + f(n - 2);\n}',
    digits: 'int f(int n) {\n    if (n < 10) return n;\n    return n % 10 + f(n / 10);\n}',
  };
  const src = `#include <stdio.h>\n\n${fns[kind]}\n\nint main() {\n    printf("%d", f(${n}));\n    return 0;\n}\n`;
  return numQ(src, 'What does this print? (Unroll the recursion down to the base case.)', { explain: 'Each call waits for the smaller call to return; the base case stops the chain.' });
} });

/** arrays */
export const gArray = () => ({ type: 'gen', make: (rand) => {
  const n = int(rand, 4, 6), a = Array.from({ length: n }, () => int(rand, 1, 20));
  const kind = pick(rand, ['sum', 'max', 'idx', 'even', 'last']);
  const init = `int a[${n}] = {${a.join(', ')}};\n`;
  const body = {
    sum: 'int s = 0;\nfor (int i = 0; i < ' + n + '; i++) {\n    s += a[i];\n}\nprintf("%d", s);',
    max: 'int m = a[0];\nfor (int i = 1; i < ' + n + '; i++) {\n    if (a[i] > m) m = a[i];\n}\nprintf("%d", m);',
    idx: `printf("%d", a[${int(rand, 0, n - 1)}] + a[${int(rand, 0, n - 1)}]);`,
    even: 'int c = 0;\nfor (int i = 0; i < ' + n + '; i++) {\n    if (a[i] % 2 == 0) c++;\n}\nprintf("%d", c);',
    last: `printf("%d", a[${n} - 1] * 2);`,
  }[kind];
  return numQ(main(init + body), 'What does this print? (Indexes start at 0!)');
} });

/** 2-D arrays */
export const g2D = () => ({ type: 'gen', make: (rand) => {
  const R = int(rand, 2, 3), Cc = int(rand, 3, 4), v = Array.from({ length: R * Cc }, () => int(rand, 0, 9));
  const i = int(rand, 0, R - 1), j = int(rand, 0, Cc - 1), flat = rand() < 0.4;
  const init = flat ? v.join(', ') : Array.from({ length: R }, (_, r) => `{${v.slice(r * Cc, r * Cc + Cc).join(', ')}}`).join(', ');
  return numQ(main(`int m[${R}][${Cc}] = {${init}};\nprintf("%d", m[${i}][${j}]);`), `What does this print? (m[row][column], counting from 0)`, { explain: 'Rows are filled first: the first ' + Cc + ' values go into row 0, the next ' + Cc + ' into row 1, …' });
} });

/** pointers */
export const gPtr = () => ({ type: 'gen', make: (rand) => {
  const a = int(rand, 2, 30), d = int(rand, 1, 9), kind = pick(rand, ['add', 'swap', 'arr', 'two']);
  let src;
  if (kind === 'add') src = main(`int a = ${a};\nint *p = &a;\n*p = *p + ${d};\nprintf("%d", a);`);
  else if (kind === 'two') src = main(`int a = ${a}, b = ${d};\nint *p = &a;\np = &b;\n*p = *p * 2;\nprintf("%d", a + b);`);
  else if (kind === 'arr') { const v = [int(rand, 1, 9), int(rand, 1, 9), int(rand, 1, 9), int(rand, 1, 9)]; const s = int(rand, 0, 2); src = main(`int x[4] = {${v.join(', ')}};\nint *p = x + ${s};\nprintf("%d", *(p + 1) + *p);`); }
  else src = `#include <stdio.h>\n\nvoid change(int *n) {\n    *n = *n + ${d};\n}\n\nint main() {\n    int a = ${a};\n    change(&a);\n    change(&a);\n    printf("%d", a);\n    return 0;\n}\n`;
  return numQ(src, 'What does this print? (*p means “the box p points to”.)');
} });

/** strings */
export const gStr = () => ({ type: 'gen', make: (rand) => {
  const w = pick(rand, W), w2 = pick(rand, W.filter((x) => x !== w)), kind = pick(rand, ['len', 'char', 'cat', 'cmp', 'loop']);
  let src, q = 'What does this print?';
  if (kind === 'len') src = main(`char s[30] = "${w}";\nprintf("%lu", strlen(s));`, '#include <stdio.h>\n#include <string.h>');
  else if (kind === 'char') { const i = int(rand, 0, w.length - 1); src = main(`char s[] = "${w}";\nprintf("%c", s[${i}]);`); }
  else if (kind === 'cat') src = main(`char s[40] = "${w}";\nstrcat(s, "${w2}");\nprintf("%s %lu", s, strlen(s));`, '#include <stdio.h>\n#include <string.h>');
  else if (kind === 'cmp') src = main(`if (strcmp("${w}", "${w2}") < 0) printf("${w} first");\nelse printf("${w2} first");`, '#include <stdio.h>\n#include <string.h>');
  else { src = main(`char s[] = "${w}";\nint n = 0;\nfor (int i = 0; s[i] != '\\0'; i++) {\n    if (s[i] == 'a' || s[i] == 'e' || s[i] == 'i' || s[i] == 'o' || s[i] == 'u') n++;\n}\nprintf("%d", n);`); q = 'What does this print? (It counts small-letter vowels.)'; }
  return { type: 'predict', code: src, q, explain: 'A string is a char array ending with the hidden \\0. strlen counts the characters before \\0.' };
} });

/** printf formatting */
export const gFormat = () => ({ type: 'gen', make: (rand) => {
  const v = int(rand, 1, 999) / pick(rand, [4, 8, 10, 100]), n = int(rand, 1, 99);
  const fmt = pick(rand, ['%.2f', '%.1f', '%6.2f', '%f', '%.0f', '%e', '%g']), fi = pick(rand, ['%5d', '%-5d', '%05d', '%d']);
  const src = main(`float price = ${v};\nint qty = ${n};\nprintf("[${fmt}] [${fi}]", price, qty);`);
  return { type: 'predict', code: src, q: 'What does this print, exactly? (Spaces count. The [ ] show where each value starts and ends.)', explain: '%.2f = 2 decimals (rounded). A number before the dot is the minimum WIDTH (padded with spaces on the left; - pads on the right; 0 pads with zeros).' };
} });

/** type casting */
export const gCast = () => ({ type: 'gen', make: (rand) => {
  const a = int(rand, 3, 25), b = int(rand, 2, 7);
  const e = pick(rand, [[`float y = ${a} / ${b};`, '%f'], [`float y = (float) ${a} / ${b};`, '%f'], [`int y = ${a} / ${b}.0;`, '%d'], [`float y = ${a} / (float) ${b};`, '%.2f'], [`int y = (int) ${a}.9 + ${b};`, '%d'], [`double y = ${a} / ${b} * 1.0;`, '%.1f']]);
  return { type: 'predict', code: main(`${e[0]}\nprintf("${e[1]}", y);`), q: 'What does this print?', explain: 'int / int is done FIRST as whole-number division; the decimals are lost before the value is stored. A cast (float) on one side makes it a decimal division.' };
} });

/** relational / logical */
export const gLogic = () => ({ type: 'gen', make: (rand) => {
  const a = int(rand, 1, 9), b = int(rand, 1, 9), c = int(rand, 1, 9);
  const e = pick(rand, [`(a > b) && (c > b)`, `(a == b) || (c < a)`, `!(a < b)`, `a > b || b > c && c > a`, `(a != c) + (b >= a)`, `!a + !0`, `a % 2 == 0 && b % 2 == 1`]);
  return numQ(main(`int a = ${a}, b = ${b}, c = ${c};\nprintf("%d", ${e});`), 'What does this print? (true is 1, false is 0)', { explain: '&& is done before ||. A comparison gives 1 (true) or 0 (false); ! turns 0 into 1 and anything else into 0.' });
} });

/** sizeof */
export const gSizeof = () => ({ type: 'gen', make: (rand) => {
  const t = pick(rand, [['int', 4], ['char', 1], ['double', 8], ['float', 4]]), n = int(rand, 2, 12);
  const kind = pick(rand, ['arr', 'len', 'type']);
  const src = kind === 'arr' ? main(`${t[0]} a[${n}];\nprintf("%lu", sizeof(a));`) : kind === 'len' ? main(`${t[0]} a[${n}];\nprintf("%lu", sizeof(a) / sizeof(a[0]));`) : main(`printf("%lu", sizeof(${t[0]}) * ${n});`);
  return numQ(src, 'What does this print? (Sizes as on a normal 64-bit PC with gcc.)', { explain: 'char = 1 byte, int = 4, float = 4, double = 8. sizeof(array) = number of elements × size of one element.' });
} });

/** chars are small numbers */
export const gChar = () => ({ type: 'gen', make: (rand) => {
  const c = pick(rand, ['A', 'B', 'K', 'a', 'm', 'z', '0', '5']), d = int(rand, 1, 5);
  const e = pick(rand, [`printf("%c", '${c}' + ${d});`, `printf("%d", '${c}');`, `printf("%c", '${c}' - ${Math.min(d, 1)});`, `char x = '${c}';\nprintf("%d", x - '0');`]);
  return { type: 'predict', code: main(e), q: 'What does this print? (A char is a small number: \'A\' = 65, \'a\' = 97, \'0\' = 48.)' };
} });

export { pick, int, shuffle, mcq };
