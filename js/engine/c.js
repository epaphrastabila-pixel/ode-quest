// A small, safe C interpreter for teaching (the C99 subset used in COE 281: types, operators,
// printf/scanf, control flow, functions, recursion, arrays, pointers, strings, <string.h>, <math.h>…).
// No dependencies. Programs run on a simulated byte memory, so pointers, sizeof and strings behave
// like real C, while mistakes (out-of-bounds, NULL, uninitialised values, missing &) are explained
// in plain English instead of crashing.
//   compile(src)            → program (throws CErr for compile errors)
//   run(src, opts)          → { out, exitCode, error, needInput, warnings, echo, trace }
// opts: stdin (string), interactive (pause for input), eof, maxSteps, maxMs, now, trace

export class CErr extends Error {
  constructor(msg, line, hint, kind = 'compile') { super(msg); this.line = line; this.hint = hint; this.kind = kind; }
}

// ---------------------------------------------------------------- types
const mk = (k, u = 0) => ({ k, u });
export const T = {
  void: mk('void'), bool: mk('bool', 1), char: mk('char'), uchar: mk('char', 1), short: mk('short'), ushort: mk('short', 1),
  int: mk('int'), uint: mk('int', 1), long: mk('long'), ulong: mk('long', 1), float: mk('float'), double: mk('double'),
};
const SZ = { void: 1, bool: 1, char: 1, short: 2, int: 4, long: 8, float: 4, double: 8, ptr: 8, fn: 1 };
const ptrTo = (t) => ({ k: 'ptr', to: t });
const sizeOf = (t) => (t.k === 'arr' ? (t.n < 0 ? 8 : t.n * sizeOf(t.to)) : SZ[t.k]);
const INTK = new Set(['bool', 'char', 'short', 'int', 'long']);
const isInt = (t) => INTK.has(t.k);
const isFlt = (t) => t.k === 'float' || t.k === 'double';
const isArith = (t) => isInt(t) || isFlt(t);
const isPtr = (t) => t.k === 'ptr' || t.k === 'arr';
const isScalar = (t) => isArith(t) || isPtr(t);
const isCharT = (t) => t.k === 'char';
const dt = (t) => (t.k === 'arr' ? ptrTo(t.to) : t.k === 'fn' ? ptrTo(t) : t); // array/function decay
const promote = (t) => (t.k === 'bool' || t.k === 'char' || t.k === 'short' ? T.int : t);
function uac(a, b) {
  a = promote(dt(a)); b = promote(dt(b));
  if (a.k === 'double' || b.k === 'double') return T.double;
  if (a.k === 'float' || b.k === 'float') return T.float;
  if (a.k === 'long' || b.k === 'long') return (a.k === 'long' && a.u) || (b.k === 'long' && b.u) ? T.ulong : T.long;
  return a.u || b.u ? T.uint : T.int;
}
const sameT = (a, b) => a.k === b.k && !!a.u === !!b.u && (a.k !== 'ptr' && a.k !== 'arr' ? true : sameT(a.to, b.to)) && (a.k !== 'arr' || a.n === b.n);
export function typeName(t) {
  if (!t) return '?';
  const c = t.c ? 'const ' : '';
  switch (t.k) {
    case 'ptr': return t.to.k === 'arr' ? `${typeName(t.to.to)} (*)[${t.to.n}]` : `${typeName(t.to)} *`;
    case 'arr': return `${typeName(t.to)} [${t.n >= 0 ? t.n : ''}]`;
    case 'fn': return `function returning ${typeName(t.ret)}`;
    case 'bool': return 'bool';
    case 'long': return c + (t.u ? 'unsigned long' : 'long');
    default: return c + (t.u ? 'unsigned ' : '') + t.k;
  }
}

// ---------------------------------------------------------------- headers & library
const HEADERS = new Set(['stdio.h', 'stdlib.h', 'string.h', 'math.h', 'ctype.h', 'time.h', 'stdbool.h', 'limits.h', 'float.h', 'stddef.h']);
const BAD_HEADERS = {
  'conio.h': 'conio.h (getch, clrscr) only exists on old Windows/Turbo C compilers. It is not standard C. Remove it and use getchar() instead of getch().',
  iostream: 'iostream is C++, not C. In C use #include <stdio.h> with printf and scanf.',
  'iostream.h': 'iostream is C++, not C. In C use #include <stdio.h> with printf and scanf.',
  'malloc.h': 'Use #include <stdlib.h> for malloc and free.',
  'bits/stdc++.h': 'That is a C++ header. In C include what you need, e.g. #include <stdio.h>.',
};
const CONSTS = {
  NULL: [0, ptrTo(T.void), ['stdio.h', 'stdlib.h', 'string.h', 'stddef.h', 'time.h']], EOF: [-1, T.int, ['stdio.h']],
  RAND_MAX: [2147483647, T.int, ['stdlib.h']], EXIT_SUCCESS: [0, T.int, ['stdlib.h']], EXIT_FAILURE: [1, T.int, ['stdlib.h']],
  INT_MAX: [2147483647, T.int, ['limits.h']], INT_MIN: [-2147483648, T.int, ['limits.h']], UINT_MAX: [4294967295, T.uint, ['limits.h']],
  LONG_MAX: [9223372036854775807, T.long, ['limits.h']], LONG_MIN: [-9223372036854775808, T.long, ['limits.h']],
  CHAR_MAX: [127, T.int, ['limits.h']], CHAR_MIN: [-128, T.int, ['limits.h']], SCHAR_MAX: [127, T.int, ['limits.h']], UCHAR_MAX: [255, T.int, ['limits.h']],
  SHRT_MAX: [32767, T.int, ['limits.h']], SHRT_MIN: [-32768, T.int, ['limits.h']],
  FLT_MAX: [3.4028234663852886e38, T.double, ['float.h']], DBL_MAX: [Number.MAX_VALUE, T.double, ['float.h']], FLT_EPSILON: [1.1920928955078125e-7, T.double, ['float.h']], DBL_EPSILON: [Number.EPSILON, T.double, ['float.h']],
  M_PI: [Math.PI, T.double, ['math.h']], M_E: [Math.E, T.double, ['math.h']], M_SQRT2: [Math.SQRT2, T.double, ['math.h']],
  CLOCKS_PER_SEC: [1000000, T.long, ['time.h']], true: [1, T.int, ['stdbool.h']], false: [0, T.int, ['stdbool.h']],
  stdin: [1, ptrTo(T.void), ['stdio.h']], stdout: [2, ptrTo(T.void), ['stdio.h']], stderr: [3, ptrTo(T.void), ['stdio.h']],
};
const S = ptrTo(T.char), V = ptrTo(T.void), D = T.double;
// name: [header, return type, min args, max args (-1 = any)]
const LIB = {
  printf: ['stdio.h', T.int, 1, -1], scanf: ['stdio.h', T.int, 1, -1], putchar: ['stdio.h', T.int, 1, 1], getchar: ['stdio.h', T.int, 0, 0],
  puts: ['stdio.h', T.int, 1, 1], gets: ['stdio.h', S, 1, 1], fgets: ['stdio.h', S, 3, 3], fputs: ['stdio.h', T.int, 2, 2], fputc: ['stdio.h', T.int, 2, 2], putc: ['stdio.h', T.int, 2, 2], getc: ['stdio.h', T.int, 1, 1], fgetc: ['stdio.h', T.int, 1, 1],
  sprintf: ['stdio.h', T.int, 2, -1], snprintf: ['stdio.h', T.int, 3, -1], fprintf: ['stdio.h', T.int, 2, -1], sscanf: ['stdio.h', T.int, 2, -1], fscanf: ['stdio.h', T.int, 2, -1], fflush: ['stdio.h', T.int, 1, 1],
  abs: ['stdlib.h', T.int, 1, 1], labs: ['stdlib.h', T.long, 1, 1], rand: ['stdlib.h', T.int, 0, 0], srand: ['stdlib.h', T.void, 1, 1], malloc: ['stdlib.h', V, 1, 1], calloc: ['stdlib.h', V, 2, 2],
  realloc: ['stdlib.h', V, 2, 2], free: ['stdlib.h', T.void, 1, 1], exit: ['stdlib.h', T.void, 1, 1], atoi: ['stdlib.h', T.int, 1, 1], atol: ['stdlib.h', T.long, 1, 1], atof: ['stdlib.h', D, 1, 1], system: ['stdlib.h', T.int, 1, 1],
  strlen: ['string.h', T.ulong, 1, 1], strcpy: ['string.h', S, 2, 2], strncpy: ['string.h', S, 3, 3], strcat: ['string.h', S, 2, 2], strncat: ['string.h', S, 3, 3], strcmp: ['string.h', T.int, 2, 2],
  strncmp: ['string.h', T.int, 3, 3], strchr: ['string.h', S, 2, 2], strrchr: ['string.h', S, 2, 2], strstr: ['string.h', S, 2, 2], strcspn: ['string.h', T.ulong, 2, 2], strspn: ['string.h', T.ulong, 2, 2], strpbrk: ['string.h', S, 2, 2], strdup: ['string.h', S, 1, 1], memset: ['string.h', V, 3, 3], memcpy: ['string.h', V, 3, 3],
  strrev: ['string.h', S, 1, 1], strupr: ['string.h', S, 1, 1], strlwr: ['string.h', S, 1, 1],
  sqrt: ['math.h', D, 1, 1], pow: ['math.h', D, 2, 2], fabs: ['math.h', D, 1, 1], floor: ['math.h', D, 1, 1], ceil: ['math.h', D, 1, 1], round: ['math.h', D, 1, 1], trunc: ['math.h', D, 1, 1],
  sin: ['math.h', D, 1, 1], cos: ['math.h', D, 1, 1], tan: ['math.h', D, 1, 1], asin: ['math.h', D, 1, 1], acos: ['math.h', D, 1, 1], atan: ['math.h', D, 1, 1], atan2: ['math.h', D, 2, 2],
  exp: ['math.h', D, 1, 1], log: ['math.h', D, 1, 1], log10: ['math.h', D, 1, 1], log2: ['math.h', D, 1, 1], fmod: ['math.h', D, 2, 2], hypot: ['math.h', D, 2, 2], cbrt: ['math.h', D, 1, 1],
  isdigit: ['ctype.h', T.int, 1, 1], isalpha: ['ctype.h', T.int, 1, 1], isalnum: ['ctype.h', T.int, 1, 1], isspace: ['ctype.h', T.int, 1, 1], isupper: ['ctype.h', T.int, 1, 1],
  islower: ['ctype.h', T.int, 1, 1], ispunct: ['ctype.h', T.int, 1, 1], isxdigit: ['ctype.h', T.int, 1, 1], toupper: ['ctype.h', T.int, 1, 1], tolower: ['ctype.h', T.int, 1, 1],
  time: ['time.h', T.long, 1, 1], clock: ['time.h', T.long, 0, 0],
};
const MATH_ARGS_DOUBLE = new Set(['sqrt', 'pow', 'fabs', 'floor', 'ceil', 'round', 'trunc', 'sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'atan2', 'exp', 'log', 'log10', 'log2', 'fmod', 'hypot', 'cbrt', 'atof']);

const KW = new Set('auto break case char const continue default do double else enum extern float for goto if inline int long register restrict return short signed sizeof static struct switch typedef union unsigned void volatile while _Bool'.split(' '));
const TYPE_KW = new Set('void char short int long float double signed unsigned const volatile static extern register auto inline restrict _Bool struct union enum typedef'.split(' '));
const PUNCT = ['...', '<<=', '>>=', '->', '++', '--', '<<', '>>', '<=', '>=', '==', '!=', '&&', '||', '+=', '-=', '*=', '/=', '%=', '&=', '^=', '|=', '(', ')', '[', ']', '{', '}', ',', ';', ':', '?', '~', '!', '+', '-', '*', '/', '%', '<', '>', '=', '&', '^', '|', '.'];
const utf8 = (s) => [...new TextEncoder().encode(s)];

// ---------------------------------------------------------------- lexer + preprocessor
function readEscape(src, j, line, P) { // src[j] === '\\'
  const c = src[j + 1];
  const simple = { n: 10, t: 9, r: 13, a: 7, b: 8, f: 12, v: 11, '\\': 92, "'": 39, '"': 34, '?': 63 };
  if (c in simple) return [simple[c], j + 2];
  if (/[0-7]/.test(c)) { let k = j + 1, s = ''; while (s.length < 3 && /[0-7]/.test(src[k])) s += src[k++]; return [parseInt(s, 8) & 255, k]; }
  if (c === 'x') { let k = j + 2, s = ''; while (/[0-9a-fA-F]/.test(src[k])) s += src[k++]; if (!s) throw new CErr('\\x must be followed by hex digits, e.g. \\x41', line); return [parseInt(s, 16) & 255, k]; }
  if (c === '\n' || c === undefined) throw new CErr('A backslash \\ at the end of a string', line, 'To print a backslash write \\\\.');
  P.warn(line, `Unknown escape sequence \\${c}: it is printed as just “${c}”`, 'warn', `Valid ones: \\n (new line), \\t (tab), \\\\ (backslash), \\" (quote), \\' and \\0. To print a backslash write \\\\.`);
  return [c.charCodeAt(0) & 255, j + 2];
}

function lex(src, P, baseLine = 1) {
  const out = []; let i = 0, line = baseLine, bol = true;
  const n = src.length;
  const E = (msg, hint, l = line) => new CErr(msg, l, hint);
  while (i < n) {
    const c = src[i];
    if (c === '\n') { i++; line++; bol = true; continue; }
    if (c === ' ' || c === '\t' || c === '\r' || c === '\f' || c === '\v' || c === ' ' || c === '​' || c === '﻿' || c === ' ' || c === ' ') { i++; continue; }
    if (c === '\\' && src[i + 1] === '\n') { i += 2; line++; continue; }
    if (c === '/' && src[i + 1] === '/') { while (i < n && src[i] !== '\n') i++; continue; }
    if (c === '/' && src[i + 1] === '*') {
      const L = line; i += 2;
      while (i < n && !(src[i] === '*' && src[i + 1] === '/')) { if (src[i] === '\n') line++; i++; }
      if (i >= n) throw E('This comment is never closed', 'A comment that starts with /* must end with */.', L);
      i += 2; continue;
    }
    if (c === '#') {
      if (!bol) throw E('# can only be used at the start of a line (as in #include or #define)');
      let j = i, text = ''; const L = line;
      while (j < n && src[j] !== '\n') { if (src[j] === '\\' && src[j + 1] === '\n') { j += 2; line++; continue; } text += src[j++]; }
      directive(text.replace(/\/\*.*?\*\//g, ' ').replace(/\/\/.*$/, '').trim(), L, P);
      i = j; continue;
    }
    bol = false;
    if ('“”„‟″'.includes(c)) throw E(`Curly quotes ${c} are not allowed in C code`, 'This happens when code is copied from slides, WhatsApp or Word. Delete them and type straight double quotes " ".');
    if ('‘’‛′'.includes(c)) throw E(`Curly quote ${c} is not allowed in C code`, "This happens when code is copied from slides or Word. Use a straight single quote ' instead.");
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src[i + 1]))) {
      const m = /^(0[xX][0-9a-fA-F]+|(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)([A-Za-z_0-9]*)/.exec(src.slice(i, i + 100));
      const body = m[1], suf = m[2].toLowerCase(), text = m[0];
      const isF = !/^0x/i.test(body) && /[.eE]/.test(body);
      let tok;
      if (isF) {
        if (suf && suf !== 'f' && suf !== 'l') throw E(`“${text}” is not a valid number`, 'Names cannot start with a digit, and numbers cannot contain letters.');
        const v = parseFloat(body);
        tok = { t: 'num', v: suf === 'f' ? Math.fround(v) : v, ty: suf === 'f' ? T.float : T.double };
      } else {
        if (!/^(u|l|ul|lu|ll|ull|llu)?$/.test(suf)) throw E(`“${text}” is not a valid number or name`, 'A variable name cannot start with a digit (write total1, not 1total).');
        let v;
        if (/^0x/i.test(body)) v = parseInt(body, 16);
        else if (/^0\d/.test(body)) { if (/[89]/.test(body)) throw E(`${body}: a number starting with 0 is octal (base 8), so it cannot contain 8 or 9`, 'Remove the leading zero.'); v = parseInt(body, 8); P.warn(line, `${body} starts with 0, so C reads it as OCTAL (base 8): it equals ${v}`, 'warn', 'Remove the leading 0 if you meant the decimal number.'); }
        else v = parseInt(body, 10);
        const u = suf.includes('u'), l = suf.includes('l');
        const ty = l ? (u ? T.ulong : T.long) : u ? (v > 4294967295 ? T.ulong : T.uint) : v <= 2147483647 ? T.int : (/^0x/i.test(body) && v <= 4294967295 ? T.uint : T.long);
        tok = { t: 'num', v, ty };
      }
      out.push({ ...tok, text, line }); i += text.length; continue;
    }
    if (c === "'" || c === '"') {
      const q = c, L = line; let j = i + 1; const bytes = [];
      while (j < n && src[j] !== q) {
        if (src[j] === '\n') throw E(q === '"' ? 'This string is never closed: the closing " is missing' : "This character is never closed: the closing ' is missing", q === '"' ? 'A string must start and end on the same line: "like this"' : "Write a character like 'A'.", L);
        if (src[j] === '\\') { const [b, nj] = readEscape(src, j, line, P); bytes.push(b); j = nj; continue; }
        if ('“”‘’'.includes(src[j]) && q === '"') { bytes.push(...utf8(src[j])); j++; continue; }
        const cp = src.codePointAt(j), ch = String.fromCodePoint(cp);
        if (cp > 127) { if (q === "'") throw E(`'${ch}' is not a single-byte character`, 'A char holds one plain keyboard (ASCII) character.'); bytes.push(...utf8(ch)); } else bytes.push(cp);
        j += ch.length;
      }
      if (j >= n) throw E(q === '"' ? 'This string is never closed: the closing " is missing' : "This character is never closed: the closing ' is missing", undefined, L);
      const text = src.slice(i, j + 1);
      if (q === "'") {
        if (!bytes.length) throw E("Empty character '' ", "Put exactly one character between single quotes, e.g. 'A' or ' ' (a space).");
        if (bytes.length > 1) throw E(`${text} has ${bytes.length} characters, but single quotes hold ONE character`, `For text use double quotes: "${text.slice(1, -1)}" and a char array or %s.`);
        out.push({ t: 'num', v: (bytes[0] << 24) >> 24, ty: T.int, isChar: true, text, line });
      } else out.push({ t: 'str', bytes, text, line });
      i = j + 1; continue;
    }
    if (/[A-Za-z_]/.test(c)) {
      const m = /^[A-Za-z_]\w*/.exec(src.slice(i, i + 200))[0];
      out.push({ t: KW.has(m) ? 'kw' : 'id', v: m, text: m, line }); i += m.length; continue;
    }
    const p = PUNCT.find((s) => src.startsWith(s, i));
    if (p) { out.push({ t: 'op', v: p, text: p, line }); i += p.length; continue; }
    const hints = { '`': 'Use straight quotes " for strings.', '@': '@ is not used in C.', $: '$ is not used in C names.', '–': 'That is a long dash (–) from Word/slides; use the minus key -.', '—': 'That is a long dash (—); use the minus key -.', '×': 'Use * for multiplication.', '÷': 'Use / for division.', '≤': 'Write <= .', '≥': 'Write >= .', '≠': 'Write != .' };
    throw E(`Unexpected character “${c}”`, hints[c] || 'Remove it: C does not use this symbol.');
  }
  return out;
}

function directive(text, line, P) {
  const m = /^#\s*([A-Za-z]*)\s*(.*)$/.exec(text); if (!m) return;
  const d = m[1], rest = m[2].trim();
  if (d === 'include') {
    const h = /^[<"]\s*([^>"]+?)\s*[>"]$/.exec(rest);
    if (!h) throw new CErr(`Write includes like this: #include <stdio.h>`, line);
    const name = h[1];
    if (BAD_HEADERS[name]) throw new CErr(`#include <${name}> is not available`, line, BAD_HEADERS[name]);
    if (!HEADERS.has(name)) throw new CErr(`Unknown header <${name}>`, line, `Available here: ${[...HEADERS].join(', ')}. Check the spelling (e.g. stdio.h, not studio.h).`);
    if (!/^</.test(rest)) P.warn(line, `Standard headers are usually written with < >: #include <${name}>`, 'warn');
    P.includes.add(name);
  } else if (d === 'define') {
    const f = /^([A-Za-z_]\w*)\(([^)]*)\)\s*(.*)$/.exec(rest);
    if (f) { P.macros.set(f[1], { params: f[2].split(',').map((s) => s.trim()).filter(Boolean), body: lex(f[3], P, line), line }); return; }
    const o = /^([A-Za-z_]\w*)\s*(.*)$/.exec(rest);
    if (!o) throw new CErr('Write a constant like this: #define SIZE 10', line);
    if (/^=/.test(o[2])) P.warn(line, `#define does not use =. Write #define ${o[1]} ${o[2].slice(1).trim()}`, 'bug', `Otherwise ${o[1]} is replaced by “${o[2]}” including the = sign.`);
    if (/;\s*$/.test(o[2])) P.warn(line, `#define should not end with ; (the ; gets pasted wherever ${o[1]} is used)`, 'warn');
    P.macros.set(o[1], { body: lex(o[2], P, line), line });
  } else if (d === 'undef') P.macros.delete(rest);
  else if (d === 'pragma' || d === '') { /* ignored */ } else throw new CErr(`#${d} is not supported in this runner`, line, 'Only #include and #define are used in this course.');
}

function expandMacros(toks, P) {
  const out = [];
  const rec = (list, active) => {
    for (let k = 0; k < list.length; k++) {
      const t = list[k];
      const m = t.t === 'id' && !active.has(t.v) ? P.macros.get(t.v) : null;
      if (!m) { out.push(t); continue; }
      const act = new Set(active).add(t.v);
      if (!m.params) { rec(m.body.map((b) => ({ ...b, line: t.line })), act); continue; }
      if (list[k + 1]?.v !== '(') { out.push(t); continue; }
      const args = [[]]; let depth = 0, j = k + 2;
      for (; j < list.length; j++) {
        const v = list[j].t === 'op' ? list[j].v : null;
        if (v === '(') depth++;
        if (v === ')') { if (!depth) break; depth--; }
        if (v === ',' && !depth) { args.push([]); continue; }
        args[args.length - 1].push(list[j]);
      }
      if (j >= list.length) throw new CErr(`The macro ${t.v}( is never closed`, t.line);
      if (m.params.length !== args.length && !(m.params.length === 0 && args.length === 1 && !args[0].length)) throw new CErr(`Macro ${t.v} needs ${m.params.length} value(s)`, t.line);
      const body = [];
      for (const b of m.body) { const ai = b.t === 'id' ? m.params.indexOf(b.v) : -1; if (ai >= 0) body.push(...args[ai]); else body.push({ ...b, line: t.line }); }
      rec(body.map((b) => ({ ...b, line: t.line })), act);
      k = j;
    }
  };
  rec(toks, new Set());
  return out;
}

// ---------------------------------------------------------------- parser (builds a typed AST)
const MEM = 1 << 22, NULLPAGE = 4096, HEAP0 = 1 << 20, HEAP_END = 3 << 20, STACK0 = 3 << 20, STACK_END = MEM - 64;
const BIN = { '||': 1, '&&': 2, '|': 3, '^': 4, '&': 5, '==': 6, '!=': 6, '<': 7, '>': 7, '<=': 7, '>=': 7, '<<': 8, '>>': 8, '+': 9, '-': 9, '*': 10, '/': 10, '%': 10 };
const ASSIGN = new Set(['=', '+=', '-=', '*=', '/=', '%=', '<<=', '>>=', '&=', '^=', '|=']);
const align8 = (x) => (x + 7) & ~7;

function levenshtein(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

export function compile(src) {
  const warns = [];
  const P = {
    includes: new Set(), macros: new Map(), lines: src.split('\n'),
    warn(line, msg, level = 'warn', hint) { if (!warns.some((w) => w.line === line && w.msg === msg)) warns.push({ line, msg, level, hint }); },
  };
  const toks = expandMacros(lex(src, P), P);
  const lastLine = P.lines.length;
  const userFnNames = new Set(toks.filter((t, i) => t.t === 'id' && toks[i + 1]?.v === '(' && (toks[i - 1]?.t === 'kw' || toks[i - 1]?.v === '*' || (toks[i - 1]?.t === 'id' && toks[i - 2]?.v !== '='))).map((t) => t.v));
  toks.push({ t: 'eof', v: '<end of file>', text: 'the end of the program', line: lastLine });
  let p = 0;
  const peek = (o = 0) => toks[Math.min(p + o, toks.length - 1)];
  const next = () => toks[p++];
  const is = (v, o = 0) => { const t = peek(o); return (t.t === 'op' || t.t === 'kw') && t.v === v; };
  const accept = (v) => (is(v) ? (p++, true) : false);
  const err = (msg, line = peek().line, hint) => new CErr(msg, line, hint);
  const desc = (t) => (t.t === 'eof' ? 'the end of the program' : `“${t.text}”`);
  function expect(v, hint) {
    if (is(v)) return toks[p++];
    const t = peek(), prev = toks[p - 1];
    if (v === ';') throw err(`Missing semicolon ; after ${prev ? desc(prev) : 'this'}`, prev ? prev.line : t.line, hint || 'Every statement in C ends with ; (like a full stop at the end of a sentence).');
    if (v === ')') throw err(`Missing ) : a bracket was opened but not closed before ${desc(t)}`, t.line === prev?.line || !prev ? t.line : prev.line, hint || 'Count your brackets: every ( needs a matching ).');
    if (v === ']') throw err(`Missing ] before ${desc(t)}`, t.line, hint);
    if (v === '(') throw err(`Expected ( after ${prev ? desc(prev) : ''}`, t.line, hint || 'Conditions go in brackets: if (x > 0)');
    if (v === '{') throw err(`Expected { but found ${desc(t)}`, t.line, hint);
    throw err(`Expected “${v}” but found ${desc(t)}`, t.line, hint);
  }

  // memory image built at compile time: globals, statics, string literals
  let dataTop = NULLPAGE + 64;
  const data = { globals: [], literals: [], inits: [] };
  const allocData = (size, name) => { const a = align8(dataTop); dataTop = a + align8(Math.max(size, 1)) + 16; if (dataTop > HEAP0) throw err('Too much global data (arrays too large)'); return a; };
  const litCache = new Map();
  function strNode(bytes, line) {
    const key = bytes.join(',');
    let addr = litCache.get(key);
    if (addr === undefined) { addr = allocData(bytes.length + 1); litCache.set(key, addr); data.literals.push({ addr, bytes, size: bytes.length + 1 }); }
    return { k: 'str', addr, bytes, t: { k: 'arr', to: T.char, n: bytes.length + 1 }, line };
  }

  const scopes = [new Map()];
  const globals = scopes[0];
  const funcs = [];
  let fn = null, blockIds = 0;
  const lookup = (name) => { for (let i = scopes.length - 1; i >= 0; i--) { const s = scopes[i].get(name); if (s) return s; } return null; };
  function declare(sym) {
    const sc = scopes[scopes.length - 1], old = sc.get(sym.name);
    if (old && !(sym.kind === 'var' && old.kind === 'var' && (old.extern || sym.extern) && scopes.length === 1)) {
      throw err(`“${sym.name}” is declared twice in the same place`, sym.line, `It was already declared on line ${old.line}. Use a different name, or remove one declaration.`);
    }
    sc.set(sym.name, sym);
  }
  const hasInc = (h) => P.includes.has(h);
  function requireHeader(name, hs, line) {
    if (hs.some(hasInc)) return;
    P.warn(line, `${name} needs #include <${hs[0]}> at the top of the program`, 'bug', `Add the line #include <${hs[0]}> before main. (gcc 14 refuses to compile without it.)`);
  }

  // ---- types & declarations
  const isTypeStart = (o = 0) => { const t = peek(o); return (t.t === 'kw' && TYPE_KW.has(t.v)) || (t.t === 'id' && ((t.v === 'bool' && hasInc('stdbool.h')) || (t.v === 'size_t' && [...P.includes].length) || (t.v === 'FILE' && hasInc('stdio.h')))); };
  function parseSpecs() {
    let base = null, longs = 0, shorts = 0, sign = null, storage = null, isConst = false, saw = false;
    const line = peek().line;
    for (;;) {
      const t = peek();
      if (t.t === 'kw' && TYPE_KW.has(t.v)) {
        switch (t.v) {
          case 'const': isConst = true; break;
          case 'static': case 'extern': storage = t.v; break;
          case 'typedef': throw err('typedef is not supported in this runner yet');
          case 'struct': case 'union': case 'enum': throw err(`${t.v} is not supported in this runner yet`, line, 'The COE 281 slides (lectures 0–8) do not use it.');
          case 'signed': sign = 's'; break;
          case 'unsigned': sign = 'u'; break;
          case 'short': shorts++; break;
          case 'long': longs++; break;
          case 'int': case 'char': case 'float': case 'double': case 'void': case '_Bool':
            if (base) throw err(`Two types in one declaration: ${base} and ${t.v}`); base = t.v; break;
          default: break; // volatile register auto inline restrict
        }
        saw = true; p++; continue;
      }
      if (t.t === 'id' && !base && ((t.v === 'bool' && hasInc('stdbool.h')) || (t.v === 'size_t' && P.includes.size) || (t.v === 'FILE' && hasInc('stdio.h')))) { base = t.v; saw = true; p++; continue; }
      break;
    }
    if (!saw) return null;
    let ty;
    if (base === 'char') ty = sign === 'u' ? T.uchar : T.char;
    else if (base === 'float') ty = T.float;
    else if (base === 'double') ty = T.double;
    else if (base === 'void') ty = T.void;
    else if (base === '_Bool' || base === 'bool') ty = T.bool;
    else if (base === 'size_t') ty = T.ulong;
    else if (base === 'FILE') ty = T.void;
    else if (base === 'int' || longs || shorts || sign) ty = shorts ? (sign === 'u' ? T.ushort : T.short) : longs ? (sign === 'u' ? T.ulong : T.long) : sign === 'u' ? T.uint : T.int;
    else throw err('A type is missing here (for example int or float)', line);
    if (isConst) ty = { ...ty, c: 1 };
    return { t: ty, storage, line };
  }
  function parseParams() {
    if (accept(')')) return { params: [], noProto: true };
    if (is('void') && is(')', 1)) { p += 2; return { params: [] }; }
    const params = []; let va = false;
    do {
      if (accept('...')) { va = true; break; }
      const sp = parseSpecs();
      if (!sp) throw err(`Expected a parameter type (like int x) but found ${desc(peek())}`, peek().line, peek().t === 'id' ? `Each parameter needs its own type: write (int a, int b), not (a, b) or (int a, b).` : undefined);
      const d = parseDeclarator(sp.t, true, true);
      let pt = d.t;
      if (pt.k === 'arr') { pt = ptrTo(pt.to); pt.wasArray = true; }
      if (pt.k === 'void' && !d.name) throw err('void can only appear alone: (void)');
      params.push({ name: d.name, t: pt, line: d.line });
    } while (accept(','));
    expect(')');
    return { params, va };
  }
  function parseDeclarator(base, abstract = false, inParams = false) {
    let t = base;
    while (accept('*')) { t = ptrTo(t); while (is('const') || is('volatile') || is('restrict')) if (next().v === 'const') t = { ...t, c: 1 }; }
    let name = null; const line = peek().line;
    if (peek().t === 'id') name = next().v;
    else if (is('(') && is('*', 1)) throw err('Function pointers are not supported in this runner yet');
    else if (!abstract) {
      const t2 = peek();
      if (t2.t === 'kw') throw err(`“${t2.v}” is a reserved keyword and cannot be used as a name`, t2.line, 'Pick another name, e.g. myInt, total, value.');
      throw err(`Expected a name here but found ${desc(t2)}`, t2.line);
    }
    const sfx = [];
    for (;;) {
      if (accept('[')) {
        if (accept(']')) sfx.push({ arr: null });
        else { const save = p; let e; try { e = parseAssign(); } catch (x) { if (!inParams) throw x; p = save; while (!is(']') && peek().t !== 'eof') p++; e = null; } expect(']'); sfx.push({ arr: e, any: inParams && !e }); }
      } else if (is('(') && !(abstract && !name)) { p++; sfx.push({ fn: parseParams() }); } else break;
    }
    for (let k = sfx.length - 1; k >= 0; k--) {
      const s = sfx[k];
      if (s.fn) { if (t.k === 'arr') throw err('A function cannot return an array', line); t = { k: 'fn', ret: t, params: s.fn.params, va: s.fn.va, noProto: s.fn.noProto }; continue; }
      let n = -2;
      if (s.arr) {
        const c = constEval(s.arr);
        if (c === null) { if (k !== 0 || inParams) { n = -2; } else n = -1; } else {
          if (!Number.isInteger(c) || c <= 0) throw err(`An array size must be a positive whole number (here it is ${c})`, line);
          if (c > 2e6) throw err(`Array too large: ${c} elements`, line, 'This runner has 4 MB of memory.');
          n = c;
        }
      } else if (s.any) n = -2;
      if (t.k === 'arr' && t.n < 0) throw err('Only the first [ ] of a multi-dimensional array can be left empty', line);
      if (t.k === 'void') throw err('You cannot have an array of void', line);
      t = { k: 'arr', to: t, n, vla: n === -1 ? s.arr : undefined };
    }
    return { name, t, line };
  }
  function parseTypeName() { const sp = parseSpecs(); if (!sp) throw err('Expected a type like int or float'); return parseDeclarator(sp.t, true).t; }

  // ---- constant evaluation (array sizes, case labels, global initialisers)
  function constEval(e) {
    switch (e.k) {
      case 'num': return e.v;
      case 'cast': { const v = constEval(e.e); if (v === null) return null; return isInt(e.t) ? convNum(v, e.t) : isFlt(e.t) ? (e.t.k === 'float' ? Math.fround(v) : v) : null; }
      case 'un': { const v = constEval(e.e); if (v === null) return null; return e.op === '-' ? -v : e.op === '+' ? v : e.op === '!' ? +!v : ~v; }
      case 'bin': {
        const a = constEval(e.a), b = constEval(e.b); if (a === null || b === null) return null;
        if ((e.op === '/' || e.op === '%') && b === 0) return null;
        const r = { '+': a + b, '-': a - b, '*': a * b, '/': isInt(e.t) ? Math.trunc(a / b) : a / b, '%': a % b, '<<': a << b, '>>': a >> b, '&': a & b, '|': a | b, '^': a ^ b }[e.op];
        return isInt(e.t) ? convNum(r, e.t) : r;
      }
      case 'cmp': { const a = constEval(e.a), b = constEval(e.b); if (a === null || b === null) return null; return +{ '==': a === b, '!=': a !== b, '<': a < b, '>': a > b, '<=': a <= b, '>=': a >= b }[e.op]; }
      case 'log': { const a = constEval(e.a), b = constEval(e.b); if (a === null || b === null) return null; return e.op === '&&' ? +(!!a && !!b) : +(!!a || !!b); }
      case 'cond': { const c = constEval(e.c); if (c === null) return null; return constEval(c ? e.a : e.b); }
      default: return null;
    }
  }

  // ---- expression typing helpers
  const nameOf = (e) => (e.k === 'addr' ? `&${nameOf(e.e)}` : e.k === 'var' ? e.sym.name : e.k === 'idx' ? `${nameOf(e.a)}[…]` : e.k === 'deref' ? `*${nameOf(e.e)}` : e.k === 'str' ? `"${String.fromCharCode(...e.bytes.slice(0, 20))}"` : 'this value');
  function conv(e, t, why = 'assign') {
    const from = dt(e.t);
    if (t.k === 'void') return { k: 'cast', e, t, line: e.line };
    if (t.k === 'arr') throw err(`You cannot assign to a whole array`, e.line, 'Fill it element by element, or for text use strcpy(name, "...").');
    if (sameT(from, t) && !(e.t.k === 'arr')) return e;
    if (e.t.k === 'void') throw err(`${nameOf(e)} has no value (it is void)`, e.line, 'A void function does not return anything, so its result cannot be used.');
    if (isArith(t) && isArith(from)) {
      if (isFlt(t) && e.k === 'bin' && e.op === '/' && isInt(e.t)) {
        const a = constEval(e.a), b = constEval(e.b);
        if (!(a !== null && b !== null && b !== 0 && a % b === 0)) P.warn(e.line, `Integer division: ${a !== null && b !== null ? `${a}/${b} = ${Math.trunc(a / b)}` : 'both sides are whole numbers, so the decimals are cut off BEFORE the result becomes a decimal'}`, 'warn', 'If you want the decimals, make one side a decimal: write 3.0 instead of 3, or (float)x / y.');
      }
      return { k: 'cast', e, t, line: e.line };
    }
    if (t.k === 'ptr') {
      if (isPtr(from)) {
        const a = t.to, b = from.to;
        if (!(a.k === 'void' || b.k === 'void' || sameT({ ...a, c: 0 }, { ...b, c: 0 }) || (a.k === b.k && isInt(a) && a.k === 'char'))) P.warn(e.line, `Pointer types do not match: ${typeName(from)} given where ${typeName(t)} is needed`, 'bug', 'A pointer must point to the same type it was declared with (int * holds the address of an int).');
        return { k: 'cast', e, t, line: e.line };
      }
      if (isInt(from)) {
        if (constEval(e) !== 0) P.warn(e.line, why === 'arg' ? `An address (pointer) is needed here, but ${nameOf(e)} is a plain ${typeName(from)}` : `Putting a plain number into a pointer (${typeName(t)})`, 'bug', why === 'arg' ? `Pass the address with &: &${nameOf(e)}` : 'Pointers should hold addresses: p = &x;');
        return { k: 'cast', e, t, line: e.line };
      }
    }
    if (isInt(t) && isPtr(from)) {
      P.warn(e.line, `${nameOf(e)} is an address (${typeName(from)}) but a number (${typeName(t)}) is needed`, 'bug', e.k === 'str' ? 'Text in double quotes is a string. A single character needs single quotes, like \'A\'.' : from.to && from.to.k !== 'void' ? `Use *${nameOf(e)} to get the value it points to.` : undefined);
      return { k: 'cast', e, t, line: e.line };
    }
    throw err(`Cannot convert ${typeName(from)} to ${typeName(t)}`, e.line);
  }
  function requireLvalue(e, what) {
    if (e.k === 'var' || e.k === 'idx' || e.k === 'deref') {
      if (e.t.k === 'arr') throw err(`You cannot ${what} a whole array (${nameOf(e)})`, e.line, e.t.to.k === 'char' ? `To put text into a char array use strcpy(${nameOf(e)}, "text"); from <string.h>.` : 'Change it one element at a time, e.g. with a for loop.');
      if (e.t.c) throw err(`${nameOf(e)} is const (read-only), so you cannot ${what} it`, e.line);
      return;
    }
    if (e.k === 'str') throw err(`You cannot ${what} a string literal`, e.line);
    throw err(`The left side of ${what === 'change' ? '++/--' : '='} must be a variable, but here it is a calculation or a number`, e.line, 'Write the variable first: x = 5; (not 5 = x;). Comparisons use ==.');
  }
  function mkBin(op, a, b, line) {
    const ta = dt(a.t), tb = dt(b.t);
    if (!isScalar(ta) || !isScalar(tb)) throw err(`${op} cannot be used with ${typeName(isScalar(ta) ? tb : ta)}`, line);
    if (op === '&&' || op === '||') {
      for (const x of [a, b]) if (x.k === 'num' && x.v !== 0 && !x.isChar && (a.k === 'cmp' || b.k === 'cmp')) P.warn(line, `${op} with a plain number ${x.v} is always ${op === '||' ? 'true' : 'just that number'}`, 'bug', 'Compare each time: x == 1 || x == 2 (not x == 1 || 2).');
      return { k: 'log', op, a, b, t: T.int, line };
    }
    if (op in { '==': 1, '!=': 1, '<': 1, '>': 1, '<=': 1, '>=': 1 }) {
      if (a.k === 'cmp' && '<><=>='.includes(op) && '<><=>='.includes(a.op)) P.warn(line, `a ${a.op} b ${op} c does not work like maths in C`, 'bug', `(a ${a.op} b) becomes 0 or 1 first, then that is compared with c. Write a ${a.op} b && b ${op} c.`);
      if (isArith(ta) && isArith(tb)) {
        const ct = uac(ta, tb);
        if ((op === '==' || op === '!=') && isFlt(ct) && !(a.k === 'num' && a.v === 0) && !(b.k === 'num' && b.v === 0)) P.warn(line, 'Comparing decimals with == can fail because of tiny rounding errors', 'warn', 'e.g. 0.1 + 0.2 == 0.3 is false. Use fabs(a - b) < 0.0001 instead.');
        return { k: 'cmp', op, a: conv(a, ct), b: conv(b, ct), t: T.int, line };
      }
      if (isPtr(ta) && isPtr(tb)) {
        if ((a.k === 'str' || b.k === 'str') && (op === '==' || op === '!=')) P.warn(line, 'Strings cannot be compared with == (that compares their memory addresses)', 'bug', 'Use strcmp(a, b) == 0 from <string.h>.');
        return { k: 'cmp', op, a, b, t: T.int, line, ptr: true };
      }
      const pe = isPtr(ta) ? b : a;
      if (constEval(pe) !== 0) P.warn(line, `Comparing an address with a plain number`, 'bug', pe.isChar && (a.k === 'str' || b.k === 'str') ? 'Single characters use single quotes and compare with ==; strings use strcmp().' : undefined);
      return { k: 'cmp', op, a, b, t: T.int, line, ptr: true };
    }
    if (op === '+' || op === '-') {
      if (isPtr(ta) && isInt(tb)) { if (ta.to.k === 'void') throw err('Cannot do arithmetic on a void pointer', line); return { k: 'padd', p: a, i: conv(b, T.long), s: op === '+' ? 1 : -1, sz: sizeOf(ta.to), t: ta, line }; }
      if (op === '+' && isInt(ta) && isPtr(tb)) return { k: 'padd', p: b, i: conv(a, T.long), s: 1, sz: sizeOf(tb.to), t: tb, line };
      if (op === '-' && isPtr(ta) && isPtr(tb)) return { k: 'pdiff', a, b, sz: sizeOf(ta.to), t: T.long, line };
    }
    if (!isArith(ta) || !isArith(tb)) {
      const strs = a.k === 'str' || b.k === 'str' || (isPtr(ta) && ta.to.k === 'char') || (isPtr(tb) && tb.to.k === 'char');
      throw err(`${op} cannot be used with ${typeName(isArith(ta) ? tb : ta)}`, line, op === '+' && strs ? 'C cannot join strings with +. Use strcat(dest, src) from <string.h>.' : 'Pointers can only be added to or subtracted from.');
    }
    if (['%', '<<', '>>', '&', '|', '^'].includes(op) && (!isInt(ta) || !isInt(tb))) throw err(`${op} only works with whole numbers (int, char), not ${typeName(isInt(ta) ? tb : ta)}`, line, op === '%' ? 'For the remainder of decimals use fmod(a, b) from <math.h>. Or cast: (int)x % 2.' : undefined);
    if (op === '<<' || op === '>>') { const t = promote(ta); return { k: 'bin', op, a: conv(a, t), b: conv(b, T.int), t, line }; }
    if ((op === '/' || op === '%') && isInt(tb) && constEval(b) === 0) P.warn(line, 'Division by zero', 'bug');
    if (op === '^' && b.k === 'num' && a.k !== 'num') P.warn(line, '^ is NOT “to the power of” in C, it is bitwise XOR', 'warn', 'For powers use pow(x, 2) from <math.h>, or x * x.');
    const t = uac(ta, tb);
    return { k: 'bin', op, a: conv(a, t), b: conv(b, t), t, line };
  }
  function mkUnary(op, e, line) {
    const te = dt(e.t);
    switch (op) {
      case '+': case '-': if (!isArith(te)) throw err(`Unary ${op} needs a number`, line); { const t = promote(te); return { k: 'un', op, e: conv(e, t), t, line }; }
      case '!': if (!isScalar(te)) throw err('! needs a value', line); return { k: 'not', e, t: T.int, line };
      case '~': if (!isInt(te)) throw err('~ only works with whole numbers', line); { const t = promote(te); return { k: 'un', op, e: conv(e, t), t, line }; }
      case '*':
        if (!isPtr(te)) throw err(`* (dereference) needs a pointer, but ${nameOf(e)} is ${typeName(te)}`, line, 'Only pointers can be dereferenced. Did you mean to multiply? Then put a value on both sides of *.');
        if (te.to.k === 'void') throw err('A void pointer cannot be dereferenced', line, 'Cast it first, e.g. *(int *)p (see the void pointer slide).');
        return { k: 'deref', e, t: te.to, line };
      case '&':
        if (e.k === 'fnref') throw err('Function pointers are not supported in this runner yet', line);
        if (e.k !== 'var' && e.k !== 'idx' && e.k !== 'deref' && e.k !== 'str') throw err('& (address of) needs a variable', line, 'You can take &x or &arr[i], but not &(x + 1) or &5.');
        return { k: 'addr', e, t: ptrTo(e.t), line };
    }
  }
  function mkCast(e, t, line) {
    if (t.k === 'void') return { k: 'cast', e, t, line };
    if (!isScalar(t)) throw err(`Cannot cast to ${typeName(t)}`, line);
    const from = dt(e.t);
    if (!isScalar(from)) throw err(`Cannot cast ${typeName(from)}`, line);
    return sameT(from, t) ? e : { k: 'cast', e, t, line, explicit: true };
  }
  function mkIncDec(e, op, pre, line) {
    requireLvalue(e, 'change');
    const t = dt(e.t);
    if (!isScalar(t)) throw err(`${op} needs a number or pointer`, line);
    return { k: 'inc', e, d: op === '++' ? 1 : -1, pre, t: e.t, step: isPtr(t) ? sizeOf(t.to) : 1, line };
  }
  function mkIndex(a, i, line) {
    let ta = dt(a.t), ti = dt(i.t);
    if (isInt(ta) && isPtr(ti)) { [a, i] = [i, a]; [ta, ti] = [ti, ta]; }
    if (!isPtr(ta)) throw err(`${nameOf(a)} is not an array, so [ ] cannot be used on it`, line, a.k === 'var' ? `${a.sym.name} was declared as ${typeName(a.sym.t)} on line ${a.sym.line}. Declare an array like int ${a.sym.name}[10];` : undefined);
    if (!isInt(ti)) throw err('An array index must be a whole number', line, isFlt(ti) ? 'Use an int variable as the index (or cast it: (int)x).' : undefined);
    if (ta.to.k === 'void') throw err('Cannot index a void pointer', line);
    const n = a.t.k === 'arr' && a.t.n > 0 ? a.t.n : null;
    const c = constEval(i);
    if (n !== null && c !== null && (c < 0 || c >= n)) P.warn(line, `${nameOf(a)}[${c}] is outside the array: it has ${n} elements, numbered 0 to ${n - 1}`, 'bug');
    return { k: 'idx', a, i: conv(i, T.long), t: ta.to, n, line };
  }
  function mkCall(f, args, line) {
    if (f.k === 'lib') return mkLibCall(f.name, args, line);
    if (f.k !== 'fnref') throw err(`${nameOf(f)} is not a function, so it cannot be called with ( )`, line, f.k === 'var' && isArith(f.t) ? 'For multiplication write the * sign: 2 * (x + 1).' : undefined);
    const s = f.sym, ft = s.t; s.used = true;
    if (!ft.noProto) {
      if (args.length < ft.params.length || (args.length > ft.params.length && !ft.va)) {
        const sig = ft.params.map((q) => `${typeName(q.t)}${q.name ? ' ' + q.name : ''}`).join(', ') || 'nothing';
        throw err(`${s.name}() needs ${ft.params.length} value${ft.params.length === 1 ? '' : 's'} (${sig}) but you gave ${args.length}`, line);
      }
      args = args.map((a, k) => (k < ft.params.length ? conv(a, ft.params[k].t, 'arg') : defaultPromote(a)));
    } else args = args.map(defaultPromote);
    lintArgs(args, line);
    return { k: 'call', sym: s, args, t: ft.ret, line };
  }
  // undefined behaviour: a variable changed in one argument and used in another (e.g. printf("%d %d", i++, i))
  function varsIn(e, mod, use, inMod = false) {
    if (!e || typeof e !== 'object') return;
    if (e.k === 'var') { (inMod ? mod : use).push(e.sym); return; }
    if (e.k === 'inc') return varsIn(e.e, mod, use, true);
    if (e.k === 'assign' || e.k === 'cassign') { varsIn(e.l, mod, use, true); return varsIn(e.r, mod, use); }
    for (const k of ['a', 'b', 'c', 'e', 'i', 'p', 'l', 'r']) if (e[k] && typeof e[k] === 'object' && e[k].k) varsIn(e[k], mod, use, false);
    if (e.args) e.args.forEach((x) => varsIn(x, mod, use));
  }
  function lintArgs(args, line) {
    const sets = args.map((a) => { const mod = [], use = []; varsIn(a, mod, use); return { mod, use }; });
    for (let i = 0; i < sets.length; i++) for (const v of sets[i].mod) for (let j = 0; j < sets.length; j++) {
      if (i !== j && (sets[j].mod.includes(v) || sets[j].use.includes(v))) { P.warn(line, `${v.name} is changed (++, -- or =) and also used in the same function call: the result is UNDEFINED`, 'bug', `Different compilers give different answers here. Change ${v.name} on its own line first, then print it.`); return; }
    }
  }
  const defaultPromote = (a) => { const t = dt(a.t); return t.k === 'float' ? conv(a, T.double) : isInt(t) && (t.k === 'char' || t.k === 'short' || t.k === 'bool') ? conv(a, T.int) : a; };

  // ---- library calls with compile-time checks of printf/scanf formats
  function parseFormat(bytes) {
    const specs = []; const s = String.fromCharCode(...bytes);
    for (let i = 0; i < s.length; i++) {
      if (s[i] !== '%') continue;
      const m = /^%([-+ #0]*)(\*|\d+)?(?:\.(\*|\d*))?(hh|h|ll|l|L|z|j|t)?([diouxXfFeEgGcspn%]|\[\^?\]?[^\]]*\])?/.exec(s.slice(i));
      i += m[0].length - 1;
      if (m[5] === '%') continue;
      specs.push({ flags: m[1], width: m[2], prec: m[3], len: m[4] || '', conv: m[5] || '?', text: m[0] });
    }
    return specs;
  }
  function checkPrintf(name, args, first, line) {
    const f = args[first - 1];
    if (f.k !== 'str') { if (!(isPtr(dt(f.t)) && dt(f.t).to.k === 'char')) P.warn(line, `The first value given to ${name} must be a string in double quotes`, 'bug', `Example: ${name}("%d\\n", x);`); return; }
    const specs = parseFormat(f.bytes);
    let k = first;
    for (const sp of specs) {
      if (sp.width === '*') k++;
      if (sp.prec === '*') k++;
      const a = args[k++];
      if (sp.conv === '?') { P.warn(line, `“${sp.text}” is not a valid format: % must be followed by d, f, c, s, … (to print % itself write %%)`, 'bug'); continue; }
      if (!a) { P.warn(line, `${name} has more % codes than values: “${sp.text}” has no value to print`, 'bug', 'Each %d, %f, %c, %s needs its own value after the format string, in order.'); return; }
      const t = dt(a.t), c = sp.conv;
      const tn = typeName(a.t.k === 'arr' ? a.t : t);
      if ('dic'.includes(c) || 'ouxX'.includes(c)) {
        if (isFlt(t)) P.warn(line, `${sp.text} expects a whole number, but ${nameOf(a)} is a ${tn}`, 'bug', `Real C prints garbage here. For decimals use %f (or %.2f), or cast: (int)${nameOf(a)}.`);
        else if (isPtr(t)) P.warn(line, `${sp.text} expects a number, but ${nameOf(a)} is ${a.k === 'str' ? 'a string' : `an address (${tn})`}`, 'bug', t.to?.k === 'char' ? 'To print text use %s.' : 'To print an address use %p; to print the value it points to use *.');
        else if (t.k === 'long' && !sp.len.includes('l') && !sp.len.includes('z') && c !== 'c') P.warn(line, `${sp.text} is for int, but ${nameOf(a)} is ${tn}${a.k === 'sizeof' || a.isSize ? ' (sizeof and strlen give size_t)' : ''}`, 'warn', `Use %${sp.len === '' ? 'l' : ''}${c === 'i' ? 'd' : c}${a.isSize ? ' or %zu' : ''} to be exact. Small values still print correctly.`);
      } else if ('fFeEgG'.includes(c)) {
        if (isInt(t)) P.warn(line, `${sp.text} expects a decimal number, but ${nameOf(a)} is ${a.isChar ? 'a char' : `an ${tn}`}`, 'bug', `Real C prints garbage (often 0.000000). Use %d for ints, or convert: (float)${nameOf(a)}.`);
        else if (isPtr(t)) P.warn(line, `${sp.text} expects a decimal number, but ${nameOf(a)} is an address`, 'bug');
      } else if (c === 's') {
        if (!(isPtr(t) && isCharT(t.to))) P.warn(line, `%s expects a string (char array), but ${nameOf(a)} is ${a.isChar ? 'a single character' : `a ${tn}`}`, 'bug', isInt(t) ? 'For one character use %c. For numbers use %d.' : undefined);
      } else if (c === 'p') { if (!isPtr(t)) P.warn(line, `%p expects an address (pointer), but ${nameOf(a)} is ${tn}`, 'bug', `Use &${nameOf(a)} to get its address.`); }
      if (c === 'c' && isPtr(t)) P.warn(line, `%c expects one character, but ${nameOf(a)} is a string`, 'bug', 'Use %s for strings.');
    }
    if (k < args.length) P.warn(line, `${name} has ${args.length - k} more value${args.length - k > 1 ? 's' : ''} than % codes, so ${args.length - k > 1 ? 'they are' : 'it is'} not printed`, 'warn', 'Add a %d / %f / %c / %s in the format for each value.');
  }
  function checkScanf(name, args, first, line) {
    const f = args[first - 1];
    if (f.k !== 'str') return;
    const specs = parseFormat(f.bytes);
    let k = first;
    if (specs.length && /\s$/.test(String.fromCharCode(...f.bytes))) P.warn(line, `Do not end a scanf format with \\n`, 'warn', 'scanf("%d\\n", &x) keeps waiting for more input after the number. Use scanf("%d", &x).');
    for (const sp of specs) {
      if (sp.flags.includes('*')) continue;
      const a = args[k++];
      if (sp.conv === '?') { P.warn(line, `“${sp.text}” is not a valid scanf format`, 'bug'); continue; }
      if (!a) { P.warn(line, `${name} has more % codes than variables`, 'bug', 'Each % code needs a variable address after the format, e.g. scanf("%d %d", &a, &b);'); return; }
      const t = dt(a.t), c = sp.conv[0];
      if (!isPtr(t)) { P.warn(line, `${name} needs the ADDRESS of ${nameOf(a)}: write &${nameOf(a)}`, 'bug', 'Without & scanf does not know where to store the value. Real C usually crashes here (segmentation fault).'); continue; }
      const to = t.to.k === 'arr' ? t.to : t.to;
      const want = 'diouxX'.includes(c) ? (sp.len.includes('l') ? 'long' : sp.len === 'h' ? 'short' : sp.len === 'hh' ? 'char' : 'int') : 'fFeEgG'.includes(c) ? (sp.len === 'l' || sp.len === 'L' ? 'double' : 'float') : c === 'c' ? 'char' : 'str';
      if (want === 'str') {
        if (a.k === 'addr' && a.e.t.k === 'arr' && isCharT(a.e.t.to)) P.warn(line, `For %s give the array name without &: ${nameOf(a.e)}`, 'warn', 'An array name is already an address, so & is not needed (it still works here).');
        else if (!(isCharT(to) || (to.k === 'arr' && isCharT(to.to)))) P.warn(line, `${sp.text} reads text and needs a char array, but ${nameOf(a)} points to ${typeName(to)}`, 'bug', 'Declare char name[50]; and use scanf("%s", name);');
        else if (a.k === 'addr' && isCharT(a.e.t)) P.warn(line, `${sp.text} reads a whole word, but ${nameOf(a.e)} is a single char`, 'bug', 'Use %c for one character, or declare a char array for a word.');
      } else if (to.k !== want) {
        let hint;
        if (want === 'float' && to.k === 'double') hint = `${nameOf(a)} is a double, so use %lf in scanf (printf can use %f).`;
        else if (want === 'double' && to.k === 'float') hint = `${nameOf(a)} is a float, so use %f in scanf (%lf is for double).`;
        else if (want === 'int' && isFlt(to)) hint = `${nameOf(a)} is a ${to.k}: read it with %${to.k === 'double' ? 'lf' : 'f'}.`;
        else if ((want === 'float' || want === 'double') && isInt(to)) hint = `${nameOf(a)} is an ${to.k}: read it with %d.`;
        else if (want === 'char' && to.k === 'int') hint = 'For an int use %d. (%c stores only 1 byte.)';
        else if (want === 'int' && to.k === 'char') hint = 'For a char use %c (or " %c" to skip spaces and Enter).';
        else hint = `Use the code that matches ${typeName(to)}.`;
        if (!(want === 'int' && to.k === 'int') && !(want === 'long' && to.k === 'long')) P.warn(line, `${sp.text} does not match the type of ${nameOf(a).replace(/^&/, '')} (${typeName(to)})`, 'bug', hint);
      }
    }
  }
  function mkLibCall(name, args, line) {
    const [, ret, min, max] = LIB[name];
    if (args.length < min || (max >= 0 && args.length > max)) throw err(`${name}() needs ${min === max ? min : `at least ${min}`} value${min === 1 ? '' : 's'} but you gave ${args.length}`, line);
    if (name === 'printf') checkPrintf(name, args, 1, line);
    if (name === 'sprintf' || name === 'fprintf') checkPrintf(name, args, 2, line);
    if (name === 'snprintf') checkPrintf(name, args, 3, line);
    if (name === 'scanf') checkScanf(name, args, 1, line);
    if (name === 'sscanf' || name === 'fscanf') checkScanf(name, args, 2, line);
    if (name === 'gets') P.warn(line, 'gets() is dangerous and was removed from C in 2011', 'warn', 'It cannot stop the user typing more than the array holds. Use fgets(name, sizeof(name), stdin); instead.');
    if (name === 'fflush' && args[0].k === 'num' && args[0].v === 1) P.warn(line, 'fflush(stdin) is not defined by the C standard (it only works on some Windows compilers)', 'warn', "To skip leftover input use: while (getchar() != '\\n'); or put a space in scanf(\" %c\", &c).");
    if (['strrev', 'strupr', 'strlwr'].includes(name)) P.warn(line, `${name}() is not standard C: it only exists on some Windows compilers`, 'warn', 'gcc on Linux/Mac does not have it. Write your own loop to be safe.');
    if (name === 'system') P.warn(line, 'system(...) runs an operating-system command; it does nothing here', 'warn', 'system("pause") and system("cls") only work on Windows.');
    for (const [k, a] of args.entries()) if (a.t.k === 'void') throw err(`Argument ${k + 1} of ${name}() has no value (void)`, line);
    if (['strcpy', 'strcat', 'strncpy', 'strncat'].includes(name) && args[0].k === 'str') P.warn(line, `The first argument of ${name} must be a char array you own, not a string literal`, 'bug', 'char dest[50] = "Hi"; strcat(dest, " there");');
    const cargs = args.map((a) => (MATH_ARGS_DOUBLE.has(name) && name !== 'atof' ? conv(a, T.double) : isFlt(dt(a.t)) && (name === 'abs' || name === 'putchar' || name === 'toupper' || name === 'tolower' || /^is/.test(name)) ? (P.warn(line, `${name}() expects a whole number${name === 'abs' ? '. For decimals use fabs()' : ''}`, 'warn'), conv(a, T.int)) : a));
    lintArgs(args, line);
    const node = { k: 'lib', name, args: cargs, t: ret, line, types: args.map((a) => dt(a.t)) };
    if (name === 'strlen') node.isSize = true;
    return node;
  }

  // ---- expressions
  function parseExpr() { let e = parseAssign(); while (is(',')) { const line = next().line; const b = parseAssign(); e = { k: 'comma', a: e, b, t: b.t, line }; } return e; }
  function parseAssign() {
    const l = parseCond();
    if (peek().t === 'op' && ASSIGN.has(peek().v)) {
      const t = next(); const op = t.v;
      requireLvalue(l, 'assign to');
      const r = parseAssign();
      if (op === '=') return { k: 'assign', l, r: conv(r, l.t), t: l.t, line: t.line };
      const bop = op.slice(0, -1);
      if (isPtr(dt(l.t)) && (bop === '+' || bop === '-')) { if (!isInt(dt(r.t))) throw err(`${op} on a pointer needs a whole number`, t.line); return { k: 'cassign', l, r: conv(r, T.long), ptr: true, s: bop === '+' ? 1 : -1, sz: sizeOf(dt(l.t).to), t: l.t, line: t.line }; }
      const b = mkBin(bop, { ...l, k: 'var$', t: l.t, line: t.line }, r, t.line);
      return { k: 'cassign', l, op: bop, r: b.b, opT: b.t, t: l.t, line: t.line };
    }
    return l;
  }
  function parseCond() {
    const c = parseBin(1);
    if (!is('?')) return c;
    const line = next().line; const a = parseExpr(); expect(':', 'The ?: operator needs both parts: condition ? valueIfTrue : valueIfFalse'); const b = parseCond();
    const ta = dt(a.t), tb = dt(b.t);
    let t;
    if (isArith(ta) && isArith(tb)) t = uac(ta, tb); else if (isPtr(ta)) t = ta; else if (isPtr(tb)) t = tb; else t = ta;
    return { k: 'cond', c, a: t.k === 'void' ? a : conv(a, t), b: t.k === 'void' ? b : conv(b, t), t, line };
  }
  function parseBin(min) {
    let a = parseUnary();
    for (;;) {
      const t = peek(); const pr = t.t === 'op' ? BIN[t.v] : 0;
      if (!pr || pr < min) return a;
      p++;
      const b = parseBin(pr + 1);
      a = mkBin(t.v, a, b, t.line);
    }
  }
  function parseUnary() {
    const t = peek(), line = t.line;
    if (is('++') || is('--')) { p++; return mkIncDec(parseUnary(), t.v, true, line); }
    if (t.t === 'op' && '+-!~*&'.includes(t.v) && t.v.length === 1) { p++; return mkUnary(t.v, parseCast(), line); }
    if (is('sizeof')) {
      p++;
      if (is('(') && isTypeStart(1)) { p++; const ty = parseTypeName(); expect(')'); return { k: 'num', v: sizeOf(ty), t: T.ulong, isSize: true, line }; }
      const e = parseUnary();
      if (e.t.k === 'arr' && e.t.n === -1) return { k: 'sizeofv', sym: e.sym, t: T.ulong, isSize: true, line };
      if (e.k === 'var' && e.sym.param && e.sym.t.wasArray) P.warn(line, `sizeof(${e.sym.name}) gives the size of a POINTER (8), not of the array`, 'bug', 'Arrays passed to functions become pointers. Pass the length as another parameter.');
      return { k: 'num', v: sizeOf(e.t), t: T.ulong, isSize: true, line };
    }
    return parseCast();
  }
  function parseCast() {
    if (is('(') && isTypeStart(1)) { const line = next().line; const ty = parseTypeName(); expect(')'); return mkCast(parseCast(), ty, line); }
    return parsePostfix();
  }
  function parsePostfix() {
    let e = parsePrimary();
    for (;;) {
      const line = peek().line;
      if (accept('[')) { const i = parseExpr(); expect(']', 'Close the index with ]'); e = mkIndex(e, i, line); }
      else if (is('(')) { p++; const args = []; if (!accept(')')) { do args.push(parseAssign()); while (accept(',')); expect(')'); } e = mkCall(e, args, line); }
      else if (is('++') || is('--')) e = mkIncDec(e, next().v, false, line);
      else if (is('.') || is('->')) throw err('Structures (. and ->) are not supported in this runner yet', line);
      else return e;
    }
  }
  function ident(t) {
    const s = lookup(t.v);
    if (s) { if (s.kind === 'fn') return { k: 'fnref', sym: s, t: s.t, line: t.line }; return { k: 'var', sym: s, t: s.t, line: t.line }; }
    if (t.v in LIB) {
      requireHeader(`${t.v}()`, [LIB[t.v][0]], t.line);
      if (!is('(')) throw err(`${t.v} is a library function: call it with brackets, like ${t.v}(...)`, t.line);
      return { k: 'lib', name: t.v, t: LIB[t.v][1], line: t.line };
    }
    if (t.v in CONSTS) { const [v, ty, hs] = CONSTS[t.v]; requireHeader(t.v, hs, t.line); return { k: 'num', v, t: ty, line: t.line, isNull: t.v === 'NULL' }; }
    if (is('(')) {
      const all = [...LIB_NAMES, ...funcs.map((f) => f.name)];
      const near = userFnNames.has(t.v) ? null : all.find((n) => n.toLowerCase() === t.v.toLowerCase()) || all.find((n) => levenshtein(n, t.v) <= (t.v.length > 4 ? 2 : 1));
      if (near && near in LIB) throw err(`${t.v}() does not exist. Did you mean ${near}()?`, t.line, near.toLowerCase() === t.v.toLowerCase() ? 'C is case-sensitive: everything in the standard library is lowercase.' : undefined);
      P.warn(t.line, `${t.v}() is used before it is declared`, 'warn', `Put the function above main, or add a prototype like int ${t.v}(...); before main.`);
      const sym = { kind: 'fn', name: t.v, t: { k: 'fn', ret: T.int, params: [], noProto: true }, implicit: true, line: t.line };
      globals.set(t.v, sym); funcs.push(sym);
      return { k: 'fnref', sym, t: sym.t, line: t.line };
    }
    const names = [];
    for (const sc of scopes) for (const n of sc.keys()) names.push(n);
    const near = names.find((n) => n.toLowerCase() === t.v.toLowerCase()) || names.find((n) => levenshtein(n, t.v) <= (t.v.length > 4 ? 2 : 1));
    throw err(`“${t.v}” is not declared`, t.line, near ? `Did you mean ${near}?${near.toLowerCase() === t.v.toLowerCase() ? ' C is case-sensitive: Total and total are different names.' : ''}` : `Declare it first, for example: int ${t.v};${/^[A-Z]/.test(t.v) && t.v.length < 3 ? '' : ''}`);
  }
  function parsePrimary() {
    const t = next();
    if (t.t === 'num') return { k: 'num', v: t.v, t: t.ty, line: t.line, isChar: t.isChar };
    if (t.t === 'str') { const bytes = [...t.bytes]; while (peek().t === 'str') bytes.push(...next().bytes); return strNode(bytes, t.line); }
    if (t.t === 'id') return ident(t);
    if (t.t === 'op' && t.v === '(') { const e = parseExpr(); expect(')'); return { ...e, paren: true }; }
    p--;
    if (t.t === 'eof') throw err('The program ended in the middle of a statement', t.line, 'Something is missing, often a ; or a } .');
    if (t.t === 'kw') throw err(`“${t.v}” cannot be used here`, t.line, TYPE_KW.has(t.v) ? 'Declarations go on their own line, e.g. int x = 5;' : t.v === 'else' ? 'else must come straight after the if part (check for a stray ; or a missing }).' : undefined);
    throw err(`Unexpected ${desc(t)}`, t.line, t.v === ')' ? 'There is an extra ) or something is missing before it.' : t.v === ';' ? 'Something is missing before this ; .' : t.v === '}' ? 'Something is missing before this } (often a ; ).' : t.v === '=' ? 'There is nothing on the left of = here.' : undefined);
  }

  // ---- statements
  const condText = (a, b) => toks.slice(a, b).map((t) => t.text).join(' ').replace(/\( /g, '(').replace(/ \)/g, ')').replace(/ ,/g, ',').replace(/ \[ /g, '[').replace(/ \]/g, ']').replace(/ (\+\+|--)/g, '$1');
  function parseCondition(what) {
    expect('(', `${what} needs its condition in brackets: ${what} (x > 0)`);
    const a = p; const c = parseExpr(); const text = condText(a, p);
    expect(')');
    if (c.k === 'assign' && !c.paren) P.warn(c.line, `${what} (${text}) ASSIGNS a value: it does not compare`, 'bug', `To compare use == : ${what} (${text.replace(/([^=!<>])=([^=])/, '$1==$2')})`);
    if (c.k === 'str' || (c.t.k === 'arr')) P.warn(c.line, `This condition is always true (an array or string is never 0)`, 'bug', 'To compare strings use strcmp(a, b) == 0.');
    if (!isScalar(dt(c.t))) throw err(`A condition must be a number or comparison, but this is ${typeName(c.t)}`, c.line);
    return { c, text };
  }
  function emptyBody(what, line) {
    if (is(';') && peek().line === line) P.warn(line, `The ; right after ${what} (...) is an empty ${what === 'if' ? 'if' : 'loop'} body`, what === 'if' || what === 'for' ? 'bug' : 'warn', what === 'if' ? 'The if ends at that ; so the next line ALWAYS runs. Remove the ;' : `The ${what} repeats nothing, then the next line runs once. Remove the ; (unless that is really what you want).`);
  }
  function parseStmt() {
    const t = peek(), line = t.line;
    if (t.t === 'kw') switch (t.v) {
      case 'if': { p++; const { c, text } = parseCondition('if'); emptyBody('if', line); const a = parseStmt(); let b = null; if (accept('else')) b = parseStmt(); return { k: 'if', c, text, a, b, line }; }
      case 'while': { p++; const { c, text } = parseCondition('while'); emptyBody('while', line); fn.loops++; const body = parseStmt(); fn.loops--; return { k: 'while', c, text, body, line }; }
      case 'do': {
        p++; fn.loops++; const body = parseStmt(); fn.loops--;
        if (!accept('while')) throw err('do { ... } must end with while (condition);', peek().line);
        const wl = toks[p - 1].line; const { c, text } = parseCondition('while'); expect(';', 'A do-while ends with a semicolon: } while (x < 5);');
        return { k: 'do', body, c, text, line, wline: wl };
      }
      case 'for': {
        p++; expect('(', 'Write a for loop like this: for (i = 0; i < 5; i++)'); scopes.push(new Map());
        let init = null;
        if (isTypeStart()) { const decls = []; parseLocalDecl(decls); init = { k: 'block', body: decls, labels: new Map(), line }; }
        else if (!accept(';')) { init = { k: 'expr', e: parseExpr(), line }; expect(';', 'A for loop has 3 parts separated by ; : for (start; condition; step)'); }
        const a = p; const c = is(';') ? null : parseExpr(); const text = c ? condText(a, p) : '';
        if (c && c.k === 'assign') P.warn(line, `The condition ${text} ASSIGNS instead of comparing`, 'bug', 'Use == or < > in the middle part of a for loop.');
        expect(';', 'A for loop has 3 parts separated by ; : for (start; condition; step)');
        const ia = p; const inc = is(')') ? null : parseExpr(); const itext = inc ? condText(ia, p) : '';
        expect(')'); emptyBody('for', line);
        fn.loops++; const body = parseStmt(); fn.loops--; scopes.pop();
        return { k: 'for', init, c, text, inc, itext, body, line };
      }
      case 'switch': {
        p++; expect('(', 'Write: switch (variable) { case 1: ... }'); let e = parseExpr(); expect(')');
        const te = dt(e.t);
        if (isFlt(te)) throw err('switch only works with whole numbers and characters, not float/double', line, 'Use if / else if for decimals and ranges.');
        if (isPtr(te)) throw err('switch cannot compare strings', line, 'Use if (strcmp(s, "yes") == 0) ... else if ... instead, or switch on one character s[0].');
        e = conv(e, promote(te));
        if (!is('{')) throw err('switch needs braces { } with case labels inside', peek().line);
        const sw = { cases: new Map(), def: null, block: blockIds + 1, lines: [] };
        fn.switchStack.push(sw); fn.switches++;
        const body = parseBlock();
        fn.switches--; fn.switchStack.pop();
        // fall-through hint
        const marks = [...new Set([...sw.cases.values(), ...(sw.def !== null ? [sw.def] : [])])].sort((x, y) => x - y);
        for (let m = 0; m < marks.length - 1; m++) {
          const last = body.body[marks[m + 1] - 1];
          if (marks[m + 1] > marks[m] && last && !['break', 'return', 'goto', 'continue'].includes(last.k)) P.warn(last.line, 'No break here, so the program falls through into the next case', 'warn', 'Add break; at the end of each case, unless you want the next case to run too.');
        }
        return { k: 'switch', e, body, cases: sw.cases, def: sw.def, line };
      }
      case 'break': p++; if (!fn.loops && !fn.switches) throw err('break can only be used inside a loop or a switch', line); expect(';'); return { k: 'break', line };
      case 'continue': p++; if (!fn.loops) throw err('continue can only be used inside a loop', line); expect(';'); return { k: 'continue', line };
      case 'return': {
        p++; let e = null; if (!is(';')) e = parseExpr(); expect(';');
        const rt = fn.sym.t.ret;
        if (rt.k === 'void' && e) P.warn(line, `${fn.sym.name}() is void, so it should not return a value`, 'warn', `Change it to ${typeName(e.t)} ${fn.sym.name}(...) if it should give back a value.`);
        if (rt.k !== 'void' && !e) P.warn(line, `${fn.sym.name}() should return a ${typeName(rt)} value here`, 'bug');
        return { k: 'return', e: e && rt.k !== 'void' ? conv(e, rt) : null, line };
      }
      case 'goto': { p++; const id = next(); if (id.t !== 'id') throw err('goto needs a label name', line); expect(';'); fn.gotos.push({ name: id.v, line, open: [...fn.blocks] }); return { k: 'goto', name: id.v, line }; }
      case 'else': throw err('else without a matching if', line, 'Check that there is no ; right after if (...) and that the braces { } match.');
      case 'case': case 'default': throw err(`${t.v} must be directly inside a switch { }`, line);
      default: if (TYPE_KW.has(t.v)) throw err('A declaration cannot be the only statement of an if/loop', line, 'Put it inside braces { }, or declare the variable before the if/loop.');
    }
    if (is('{')) return parseBlock();
    if (accept(';')) return { k: 'empty', line };
    if (t.t === 'id' && peek(1).t === 'id') {
      const v = t.v, low = v.toLowerCase();
      if (['int', 'char', 'float', 'double', 'void', 'long', 'short'].includes(low)) throw err(`“${v}” is not a type. C keywords are lowercase: ${low}`, line, 'C is case-sensitive.');
      if (low === 'string') throw err('C has no string type', line, 'Use a char array: char name[50];');
      if (low === 'bool' || low === 'boolean') throw err('To use bool add #include <stdbool.h> at the top', line, 'Or use int with 0 for false and 1 for true.');
      if (low === 'integer') throw err('“integer” is not a C type: use int', line);
      throw err(`“${v}” is not a type or a known name`, line, `Two names in a row (${v} ${peek(1).text}) usually means a misspelled type or a missing operator/semicolon.`);
    }
    const e = parseExpr();
    if (peek().t !== 'op' || peek().v !== ';') {
      const n = peek();
      if (n.line > toks[p - 1].line || n.t === 'eof' || n.v === '}') expect(';');
      throw err(`Expected ; or an operator before ${desc(n)}`, n.line, n.t === 'id' || n.t === 'num' ? 'Two values in a row: maybe a missing operator (like * or +) or a missing ;' : undefined);
    }
    p++;
    if (e.k === 'cmp' && e.op === '==') P.warn(line, 'This line compares with == but does not use the result', 'bug', 'To store a value use a single = .');
    return { k: 'expr', e, line };
  }
  function parseBlock(sameScope = false) {
    const open = expect('{');
    const id = ++blockIds; fn.blocks.push(id);
    if (!sameScope) scopes.push(new Map());
    const body = [], labels = new Map();
    while (!is('}')) {
      if (peek().t === 'eof') throw err(`Missing } : the { on line ${open.line} is never closed`, open.line, 'Every { needs a matching }. Indent your code so you can see which one is missing.');
      parseBlockItem(body, labels, id);
    }
    p++;
    if (!sameScope) scopes.pop();
    fn.blocks.pop();
    return { k: 'block', body, labels, line: open.line };
  }
  function parseBlockItem(body, labels, blockId) {
    for (;;) {
      const t = peek();
      if (t.t === 'id' && is(':', 1)) {
        p += 2; if (fn.labels.has(t.v)) throw err(`The label ${t.v}: is used twice`, t.line);
        fn.labels.set(t.v, { block: blockId, line: t.line }); labels.set(t.v, body.length); continue;
      }
      if (is('case')) {
        p++; const e = parseCond(); const v = constEval(e);
        if (v === null || !isInt(dt(e.t))) throw err('case needs a fixed whole number or character, like case 1: or case \'y\':', t.line, 'Variables and ranges (like case x > 5) are not allowed; use if / else if for those.');
        expect(':', 'A case label ends with a colon: case 1:');
        const sw = fn.switchStack.at(-1);
        if (!sw) throw err('case can only be used inside a switch', t.line);
        if (sw.block !== blockId) throw err('case must be directly inside the switch braces', t.line);
        if (sw.cases.has(v)) throw err(`case ${v} appears twice in this switch`, t.line);
        sw.cases.set(v, body.length); continue;
      }
      if (is('default')) {
        p++; expect(':', 'Write default: with a colon');
        const sw = fn.switchStack.at(-1);
        if (!sw || sw.block !== blockId) throw err('default must be directly inside a switch', t.line);
        if (sw.def !== null) throw err('A switch can have only one default:', t.line);
        sw.def = body.length; continue;
      }
      break;
    }
    if (is('}')) return;
    if (isTypeStart()) { parseLocalDecl(body); return; }
    body.push(parseStmt());
  }

  // ---- initialisers
  function parseInitRaw() {
    if (is('{')) {
      const line = next().line; const list = [];
      while (!is('}')) { list.push(parseInitRaw()); if (!accept(',')) break; }
      expect('}', 'An initializer list looks like {1, 2, 3}');
      return { list, line };
    }
    return { e: parseAssign() };
  }
  function flattenInit(t, raw, line) {
    const ops = [];
    if (t.k !== 'arr') {
      if (raw.list) { if (!raw.list.length) return { ops: [{ off: 0, t, e: { k: 'num', v: 0, t: T.int, line } }] }; return flattenInit(t, raw.list[0], line); }
      return { ops: [{ off: 0, t, e: conv(raw.e, t) }] };
    }
    if (raw.e) {
      if (raw.e.k === 'str' && isCharT(t.to)) return { ops: [strOp(t, raw.e, 0, line)], zero: true, n: raw.e.bytes.length + 1 };
      throw err('To give an array starting values use braces: {1, 2, 3}', line, isCharT(t.to) ? 'Or for text: char name[20] = "Ama";' : undefined);
    }
    const cur = { items: raw.list, i: 0 };
    const used = fillArr(t, 0, cur, ops, line);
    if (cur.i < cur.items.length) throw err(`Too many values: the array holds ${t.n} element${t.n === 1 ? '' : 's'}`, line, `You gave more values than the size in [ ].`);
    return { ops, zero: true, n: used };
  }
  function strOp(t, s, off, line) {
    if (t.n >= 0 && s.bytes.length > t.n) throw err(`The text "${String.fromCharCode(...s.bytes)}" (${s.bytes.length} characters + 1 for '\\0') is too long for a char array of size ${t.n}`, line, `Make the array at least [${s.bytes.length + 1}].`);
    return { off, bytes: s.bytes };
  }
  function fillArr(t, off, cur, ops, line) {
    const es = sizeOf(t.to); let k = 0;
    const lim = t.n >= 0 ? t.n : Infinity;
    for (; k < lim && cur.i < cur.items.length; k++) {
      const it = cur.items[cur.i];
      if (t.to.k === 'arr') {
        if (it.list) { cur.i++; const sub = { items: it.list, i: 0 }; fillArr(t.to, off + k * es, sub, ops, line); if (sub.i < sub.items.length) throw err(`Too many values in one row: each row holds ${t.to.n}`, line); }
        else if (it.e && it.e.k === 'str' && isCharT(t.to.to)) { cur.i++; ops.push(strOp(t.to, it.e, off + k * es, line)); }
        else fillArr(t.to, off + k * es, cur, ops, line);
      } else {
        cur.i++;
        let e = it.e; if (it.list) { if (it.list.length !== 1 || !it.list[0].e) throw err('Too many braces in this initializer', line); e = it.list[0].e; }
        ops.push({ off: off + k * es, t: t.to, e: conv(e, t.to) });
      }
    }
    return k;
  }
  function isConstInit(e) {
    if (constEval(e) !== null || e.k === 'str') return true;
    if (e.k === 'cast') return isConstInit(e.e);
    if (e.k === 'addr') return e.e.k === 'var' ? !e.e.sym.local : e.e.k === 'str';
    if (e.k === 'var' && e.t.k === 'arr' && !e.sym.local) return true;
    if (e.k === 'padd') return isConstInit(e.p) && constEval(e.i) !== null;
    return false;
  }

  function parseLocalDecl(body) {
    const sp = parseSpecs();
    if (accept(';')) return;
    do {
      const d = parseDeclarator(sp.t);
      if (d.t.k === 'fn') { declareFunction(d, sp); continue; }
      if (d.t.k === 'void') throw err(`A variable cannot be void (${d.name})`, d.line, 'void is only for functions that return nothing.');
      const isStatic = sp.storage === 'static' || sp.storage === 'extern';
      const sym = { kind: 'var', name: d.name, t: d.t, line: d.line, local: !isStatic, fnName: fn.sym.name, isStatic };
      if (d.t.k === 'arr' && d.t.n === -1 && isStatic) throw err('A static array needs a fixed size', d.line);
      declare(sym);
      let raw = null;
      if (accept('=')) {
        if (d.t.k === 'arr' && d.t.n === -1) throw err(`${d.name} has a variable size, so it cannot be given starting values`, d.line, 'Fill it with a loop after declaring it.');
        raw = parseInitRaw();
      }
      if (d.t.k === 'arr' && d.t.n === -2) {
        if (!raw) throw err(`The array ${d.name}[] needs a size, e.g. ${d.name}[10]`, d.line, 'You can only leave [ ] empty when you give the values: int a[] = {1, 2, 3};');
        sym.t = d.t = { ...d.t, n: flattenInit({ ...d.t, n: -3 }, raw, d.line).n };
      }
      const init = raw ? flattenInit(d.t, raw, d.line) : null;
      if (isStatic) {
        sym.addr = allocData(sizeOf(d.t));
        data.globals.push(sym);
        if (init) { for (const o of init.ops) if (o.e && !isConstInit(o.e)) throw err('A static variable can only start with a fixed value', d.line); data.inits.push({ sym, init }); }
        body.push({ k: 'decl', sym, line: d.line, isStatic: true });
      } else {
        if (d.t.k === 'arr' && d.t.n === -1) { sym.off = alloc(16, true); sym.vla = d.t.vla; sym.size = 16; }
        else { sym.size = sizeOf(d.t); sym.off = alloc(sym.size); }
        fn.locals.push(sym);
        body.push({ k: 'decl', sym, init, line: d.line });
      }
    } while (accept(','));
    expect(';');
  }
  function alloc(size) { const off = align8(fn.size); fn.size = off + align8(Math.max(1, size)) + 8; return off; }

  function declareFunction(d, sp) {
    const old = globals.get(d.name);
    if (old && old.kind !== 'fn') throw err(`${d.name} is already a variable (line ${old.line})`, d.line);
    if (old) {
      if (old.implicit && !old.defined) {
        if (!(d.t.ret.k === 'int' && !d.t.ret.u)) throw err(`${d.name}() was used on line ${old.line} before being declared, so C assumed it returns int, but it returns ${typeName(d.t.ret)}`, d.line, `Add a prototype before main: ${typeName(d.t.ret)} ${d.name}(...);`);
        old.implicit = false; old.t = d.t; return old;
      }
      const a = old.t, b = d.t;
      const same = sameT(a.ret, b.ret) && (a.noProto || b.noProto || (a.params.length === b.params.length && a.params.every((q, i) => sameT({ ...q.t, c: 0 }, { ...b.params[i].t, c: 0 }))));
      if (!same) throw err(`${d.name}() does not match its earlier declaration on line ${old.line}`, d.line, 'The prototype and the definition must have the same return type and parameter types.');
      if (old.t.noProto && !b.noProto) old.t = b;
      return old;
    }
    if (sp.storage === 'static' && fn) throw err('A function cannot be defined inside another function', d.line);
    const sym = { kind: 'fn', name: d.name, t: d.t, line: d.line, defined: false };
    globals.set(d.name, sym); funcs.push(sym);
    return sym;
  }
  function parseFunctionBody(sym, d) {
    if (sym.defined) throw err(`${sym.name}() is defined twice`, d.line, `It was already defined on line ${sym.defLine}.`);
    if (sym.t.noProto && d.t.noProto) sym.t = d.t;
    else if (!d.t.noProto) sym.t = { ...sym.t, params: d.t.params, noProto: false };
    fn = { sym, size: 8, locals: [], labels: new Map(), gotos: [], loops: 0, switches: 0, blocks: [], switchStack: [] };
    scopes.push(new Map());
    sym.params = [];
    for (const [k, q] of d.t.params.entries()) {
      if (!q.name) throw err(`Parameter ${k + 1} of ${sym.name}() needs a name`, d.line);
      const ps = { kind: 'var', name: q.name, t: q.t, line: q.line, local: true, param: true, fnName: sym.name, size: sizeOf(q.t) };
      ps.off = alloc(ps.size); declare(ps); fn.locals.push(ps); sym.params.push(ps);
    }
    const body = parseBlock(true);
    scopes.pop();
    for (const g of fn.gotos) {
      const l = fn.labels.get(g.name);
      if (!l) throw err(`goto ${g.name}: there is no label “${g.name}:” in this function`, g.line);
      if (!g.open.includes(l.block)) throw err(`goto ${g.name} jumps into the middle of a block`, g.line, 'This runner only supports jumping to a label in the same block or an outer block.');
    }
    Object.assign(sym, { body, frameSize: align8(fn.size) + 8, locals: fn.locals, defined: true, defLine: d.line });
    fn = null;
  }

  // ---- top level
  while (peek().t !== 'eof') {
    const t = peek();
    let sp = parseSpecs();
    if (!sp) {
      if (t.t === 'id' && is('(', 1)) { P.warn(t.line, `${t.v}() has no return type. Write int ${t.v}()`, t.v === 'main' ? 'warn' : 'warn', 'Old C assumed int; modern compilers want it written.'); sp = { t: T.int, storage: null, line: t.line }; }
      else if (t.t === 'id' && peek(1).t === 'id') {
        const low = t.v.toLowerCase();
        if (['int', 'char', 'float', 'double', 'void'].includes(low)) throw err(`“${t.v}” is not a type. C keywords are lowercase: ${low}`, t.line, 'C is case-sensitive.');
        if (low === 'string') throw err('C has no string type', t.line, 'Use a char array: char name[50];');
        throw err(`Unknown type “${t.v}”`, t.line);
      } else throw err(`${desc(t)} cannot be outside a function`, t.line, t.t === 'id' || t.t === 'kw' ? 'Statements must go inside a function, between the { } of main().' : t.v === '}' ? 'There is an extra } here.' : undefined);
    }
    if (accept(';')) continue;
    for (;;) {
      const d = parseDeclarator(sp.t);
      if (d.t.k === 'fn') {
        const sym = declareFunction(d, sp);
        if (is('{')) { parseFunctionBody(sym, d); break; }
      } else {
        if (d.t.k === 'void') throw err(`A variable cannot be void (${d.name})`, d.line);
        const sym = { kind: 'var', name: d.name, t: d.t, line: d.line, local: false, extern: sp.storage === 'extern' };
        const old = globals.get(d.name);
        if (old && old.kind === 'var') { if (!sameT(old.t, d.t)) throw err(`${d.name} is declared again with a different type`, d.line); }
        else declare(sym);
        const target = old && old.kind === 'var' ? old : sym;
        let raw = null;
        if (accept('=')) raw = parseInitRaw();
        if (d.t.k === 'arr' && d.t.n < 0) {
          if (d.t.n === -1) throw err('A global array needs a fixed size (a number or #define constant)', d.line);
          if (!raw) throw err(`The array ${d.name}[] needs a size`, d.line);
          target.t = { ...d.t, n: flattenInit({ ...d.t, n: -3 }, raw, d.line).n };
        }
        if (!target.addr) { target.addr = allocData(sizeOf(target.t)); data.globals.push(target); }
        if (raw) {
          const init = flattenInit(target.t, raw, d.line);
          for (const o of init.ops) if (o.e && !isConstInit(o.e)) throw err(`A global variable can only start with a fixed value (like 0 or 3.14)`, d.line, 'Calculations using other variables or function calls must go inside main().');
          data.inits.push({ sym: target, init });
        }
      }
      if (accept(',')) continue;
      expect(';');
      break;
    }
  }
  const main = globals.get('main');
  if (!main || main.kind !== 'fn' || !main.defined) throw new CErr('There is no main() function', lastLine, 'Every C program starts running at main(). Write: int main() { ... return 0; }');
  if (main.t.ret.k === 'void') P.warn(main.line, 'main should return int: write int main()', 'warn', 'void main() works on some compilers, but standard C says int main() with return 0; at the end.');
  for (const f of funcs) if (f.used && !f.defined) throw new CErr(`${f.name}() is called but its body is never written`, f.line, f.implicit ? `Check the spelling of ${f.name}, or write the function.` : `Write the definition: ${typeName(f.t.ret)} ${f.name}(...) { ... }`);
  return { main, funcs, data, dataTop, warnings: warns, includes: P.includes, lines: P.lines };
}
const LIB_NAMES = Object.keys(LIB);

// ---------------------------------------------------------------- number conversions
function convNum(v, t) {
  switch (t.k) {
    case 'bool': return v ? 1 : 0;
    case 'char': return t.u ? (v | 0) & 255 : ((v | 0) << 24) >> 24;
    case 'short': return t.u ? (v | 0) & 65535 : ((v | 0) << 16) >> 16;
    case 'int': return t.u ? (Number.isFinite(v) ? Math.trunc(v) : 0) >>> 0 : v | 0;
    case 'long': { if (!Number.isFinite(v)) return 0; v = Math.trunc(v); if (Number.isSafeInteger(v) && (!t.u || v >= 0)) return v; return Number(t.u ? BigInt.asUintN(64, BigInt(v)) : BigInt.asIntN(64, BigInt(v))); }
    case 'float': return Math.fround(v);
    case 'double': return v;
    case 'ptr': return Number.isFinite(v) ? Math.trunc(v) >>> 0 : 0;
    default: return v;
  }
}

// ---------------------------------------------------------------- printf number formatting (exact, like glibc)
function exactDigits(x) { // x > 0 finite → { d: significant digits, e: decimal exponent } with x = 0.d × 10^e
  let s = x < 1e21 ? x.toFixed(100) : BigInt(x).toString();
  let [ip, fp = ''] = s.split('.');
  ip = ip.replace(/^0+/, '');
  if (ip) { const d = (ip + fp).replace(/0+$/, ''); return { d, e: ip.length }; }
  const z = fp.match(/^0*/)[0].length;
  if (z >= fp.length) { const [m, ex] = x.toExponential(30).split('e'); return { d: m.replace('.', '').replace(/0+$/, ''), e: +ex + 1 }; }
  return { d: fp.slice(z).replace(/0+$/, ''), e: -z };
}
function roundDigits(D, n) { // keep n significant digits of D, ties to even; returns { d, carry }
  if (n < 0) return { d: '', carry: false };
  if (D.length <= n) return { d: D.padEnd(n, '0'), carry: false };
  let keep = D.slice(0, n); const rest = D.slice(n);
  const up = rest[0] > '5' || (rest[0] === '5' && (/[1-9]/.test(rest.slice(1)) || (n > 0 && +keep[n - 1] % 2 === 1) || (n === 0 && false)));
  if (!up) return { d: keep, carry: false };
  const arr = keep.split('').map(Number); let i = arr.length - 1;
  while (i >= 0) { if (arr[i] < 9) { arr[i]++; break; } arr[i] = 0; i--; }
  if (i < 0) return { d: '1' + arr.join(''), carry: true };
  return { d: arr.join(''), carry: false };
}
function fmtFixed(x, prec) {
  if (x === 0) return prec ? '0.' + '0'.repeat(prec) : '0';
  const { d, e } = exactDigits(x);
  const n = e + prec;
  let r = roundDigits(d, n), ee = e;
  if (n < 0) r = { d: '', carry: false };
  if (n === 0) { const up = d[0] > '5' || (d[0] === '5' && /[1-9]/.test(d.slice(1))); r = up ? { d: '1', carry: true } : { d: '', carry: false }; }
  if (r.carry) ee++;
  let digits = r.d;
  const total = ee + prec;
  digits = digits.padStart(total, '0').slice(-Math.max(total, 0));
  if (total <= 0) digits = '';
  let ip = ee > 0 ? digits.slice(0, ee) : '0';
  const fp = ee > 0 ? digits.slice(ee) : '0'.repeat(Math.min(prec, -ee)) + digits;
  ip = ip.replace(/^0+(?=\d)/, '') || '0';
  return prec ? `${ip}.${fp.padEnd(prec, '0').slice(0, prec)}` : ip;
}
function fmtExp(x, prec, upper) {
  let m, ex;
  if (x === 0) { m = prec ? '0.' + '0'.repeat(prec) : '0'; ex = 0; } else {
    const { d, e } = exactDigits(x);
    const r = roundDigits(d, prec + 1);
    ex = e - 1 + (r.carry ? 1 : 0);
    const dd = r.d.slice(0, prec + 1);
    m = dd[0] + (prec ? '.' + dd.slice(1) : '');
  }
  const es = `${ex < 0 ? '-' : '+'}${String(Math.abs(ex)).padStart(2, '0')}`;
  return `${m}${upper ? 'E' : 'e'}${es}`;
}
function fmtGen(x, prec, alt, upper) {
  const P = prec === 0 ? 1 : prec;
  let X = 0;
  if (x !== 0) { const { d, e } = exactDigits(x); const r = roundDigits(d, P); X = e - 1 + (r.carry ? 1 : 0); }
  let s;
  if (P > X && X >= -4) s = fmtFixed(x, P - 1 - X); else s = fmtExp(x, P - 1, upper);
  if (!alt) {
    if (s.includes('e') || s.includes('E')) { const [m, e] = s.split(/(?=[eE])/); s = (m.includes('.') ? m.replace(/0+$/, '').replace(/\.$/, '') : m) + e; }
    else if (s.includes('.')) s = s.replace(/0+$/, '').replace(/\.$/, '');
  }
  return s;
}
export function formatDouble(conv, v, prec = 6, flags = '') {
  if (!Number.isFinite(v)) { const s = Number.isNaN(v) ? 'nan' : 'inf'; const sg = v < 0 ? '-' : flags.includes('+') ? '+' : ''; return sg + ('FEG'.includes(conv) ? s.toUpperCase() : s); }
  const neg = v < 0 || Object.is(v, -0), a = Math.abs(v);
  let s = conv === 'f' || conv === 'F' ? fmtFixed(a, prec) : conv === 'e' || conv === 'E' ? fmtExp(a, prec, conv === 'E') : fmtGen(a, prec, flags.includes('#'), conv === 'G');
  if (flags.includes('#') && !s.includes('.') && (conv === 'f' || conv === 'F')) s += '.';
  return (neg ? '-' : flags.includes('+') ? '+' : flags.includes(' ') ? ' ' : '') + s;
}

// ---------------------------------------------------------------- runtime
const NEXT = 0, BRK = 1, CNT = 2, RET = 3, GOTO = 4;
class NeedInput { }
class Exit { constructor(code) { this.code = code; } }

export function run(src, opts = {}) {
  let prog;
  try { prog = typeof src === 'string' ? compile(src) : src; } catch (e) {
    if (e instanceof CErr) return { ok: false, out: '', error: { msg: e.message, line: e.line, hint: e.hint, kind: 'compile' }, warnings: [], echo: [], exitCode: null };
    throw e;
  }
  return execute(prog, opts);
}

function execute(prog, opts) {
  const mem = new ArrayBuffer(MEM), dv = new DataView(mem), u8 = new Uint8Array(mem), st = new Uint8Array(MEM);
  const inb = utf8(opts.stdin || ''), interactive = !!opts.interactive, eofGiven = !!opts.eof;
  const maxSteps = opts.maxSteps ?? 3e7, deadline = (typeof performance !== 'undefined' ? performance.now() : Date.now()) + (opts.maxMs ?? 4000);
  const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
  const warnings = prog.warnings.map((w) => ({ ...w }));
  const rwarn = (line, msg, level = 'warn', hint) => { if (!warnings.some((w) => w.msg === msg)) warnings.push({ line, msg, level, hint, runtime: true }); };
  const out = []; const echo = []; let ip = 0, nextEcho = 0;
  let fp = 0, sp = STACK0, steps = 0, line = 0, retVal, gotoLabel = null, heapTop = HEAP0, depth = 0, nextCheck = 100000;
  const frames = [], heap = [];
  const trace = opts.trace ? [] : null; const TRACE_MAX = opts.traceMax || 1500;
  let randState = null;
  const timeNow = Math.floor(opts.now ?? Date.now() / 1000);

  // ---- errors
  const rt = (msg, hint) => new CErr(msg, line, hint, 'runtime');
  function regionAt(a) {
    for (let f = frames.length - 1; f >= 0; f--) {
      const fr = frames[f];
      for (const v of fr.sym.locals) { const base = v.vla ? dv.getUint32(fr.fp + v.off, true) : fr.fp + v.off; const size = v.vla ? dv.getUint32(fr.fp + v.off + 8, true) : sizeOf(v.t); if (a >= base - 8 && a < base + size + 16) return { v, base, size, where: `in ${fr.sym.name}()` }; }
    }
    for (const v of prog.data.globals) { const size = sizeOf(v.t); if (a >= v.addr - 8 && a < v.addr + size + 16) return { v, base: v.addr, size }; }
    for (const h of heap) if (a >= h.addr - 8 && a < h.addr + h.size + 16) return { heap: h, base: h.addr, size: h.size };
    for (const l of prog.data.literals) if (a >= l.addr && a < l.addr + l.size + 8) return { lit: l, base: l.addr, size: l.size };
    return null;
  }
  function fault(a, n, kind) {
    if (a < NULLPAGE && a >= 0) throw rt(`The program tried to ${kind} memory through a NULL pointer (address ${a})`, 'The pointer does not point to any variable yet. Point it somewhere first, e.g. p = &x; or check that malloc/strchr did not return NULL.');
    const r = regionAt(a);
    if (r) {
      if (r.heap?.freed) throw rt(`Using memory after free(): this block was already freed`, 'After free(p), do not use p again (set p = NULL).');
      const name = r.v ? r.v.name : r.heap ? 'the malloc block' : 'the string';
      const el = r.v && r.v.t.k === 'arr' ? sizeOf(r.v.t.to) : 1;
      if (a >= r.base + r.size) {
        const idx = Math.floor((a - r.base) / el);
        throw rt(`Out of bounds: the program tried to ${kind} past the end of ${name}${r.v && r.v.t.k === 'arr' ? ` (element [${idx}], but ${name} has only ${r.v.t.n}: [0] to [${r.v.t.n - 1}])` : ''}`, r.v && r.v.t.k === 'arr' && isCharT(r.v.t.to) ? `A char array of size ${r.v.t.n} fits ${r.v.t.n - 1} characters plus the hidden '\\0'. Make it bigger.` : 'Check loop limits: for an array of size n use i < n, not i <= n.');
      }
      if (a < r.base) throw rt(`Out of bounds: the program tried to ${kind} before the start of ${name} (a negative index)`, 'Indexes start at 0. Check for i - 1 when i is 0.');
    }
    const fr = frames.at(-1);
    if (a >= STACK0 && a < MEM && (!fr || a >= sp)) throw rt(`This pointer points to a variable of a function that has already finished (a dangling pointer)`, 'Local variables disappear when their function returns. Do not return the address of a local variable.');
    throw rt(`The program tried to ${kind} memory it does not own (address ${a})`, 'Usually an uninitialised pointer or an index far outside an array.');
  }
  const warnedUninit = new Set();
  function uninit(a) {
    const r = regionAt(a);
    const key = r?.v ? r.v.name + (r.v.fnName || '') : a;
    if (warnedUninit.has(key)) return;
    warnedUninit.add(key);
    rwarn(line, r?.v ? `${r.v.name} is used before it was given a value` : 'Memory is read before it was given a value', 'bug', r?.v ? `In real C, ${r.v.name} would hold a random garbage value. Give it a starting value, e.g. ${r.v.t.k === 'arr' ? `${r.v.name}[0] = 0 (or = {0} when declaring)` : `${r.v.name} = 0`}.` : 'malloc() memory starts with garbage; use calloc() or fill it first.');
  }
  function R(a, n) { for (let i = 0; i < n; i++) { const s = st[a + i]; if (s !== 2 && s !== 3) { if (s === 1) { uninit(a); return; } fault(a + i, n, 'read'); } } }
  function W(a, n) { for (let i = 0; i < n; i++) { const s = st[a + i]; if (s !== 2) { if (s === 1) st[a + i] = 2; else if (s === 3) throw rt('A string literal cannot be changed', 'char *s = "text"; points to read-only text. To change it, use an array: char s[] = "text";'); else fault(a + i, n, 'write'); } } }

  function loader(t) {
    switch (t.k) {
      case 'bool': return (a) => { R(a, 1); return u8[a]; };
      case 'char': return t.u ? (a) => { R(a, 1); return u8[a]; } : (a) => { R(a, 1); return dv.getInt8(a); };
      case 'short': return t.u ? (a) => { R(a, 2); return dv.getUint16(a, true); } : (a) => { R(a, 2); return dv.getInt16(a, true); };
      case 'int': return t.u ? (a) => { R(a, 4); return dv.getUint32(a, true); } : (a) => { R(a, 4); return dv.getInt32(a, true); };
      case 'long': return t.u ? (a) => { R(a, 8); return Number(dv.getBigUint64(a, true)); } : (a) => { R(a, 8); return Number(dv.getBigInt64(a, true)); };
      case 'float': return (a) => { R(a, 4); return dv.getFloat32(a, true); };
      case 'double': return (a) => { R(a, 8); return dv.getFloat64(a, true); };
      case 'ptr': return (a) => { R(a, 8); return dv.getUint32(a, true); };
      default: throw rt(`Cannot read a value of type ${typeName(t)}`);
    }
  }
  function storer(t) {
    switch (t.k) {
      case 'bool': return (a, v) => { W(a, 1); v = v ? 1 : 0; u8[a] = v; return v; };
      case 'char': return (a, v) => { W(a, 1); v = convNum(v, t); dv.setInt8(a, v); return v; };
      case 'short': return (a, v) => { W(a, 2); v = convNum(v, t); dv.setInt16(a, v, true); return v; };
      case 'int': return t.u ? (a, v) => { W(a, 4); v = convNum(v, t); dv.setUint32(a, v, true); return v; } : (a, v) => { W(a, 4); v |= 0; dv.setInt32(a, v, true); return v; };
      case 'long': return (a, v) => { W(a, 8); v = convNum(v, t); dv.setBigInt64(a, BigInt.asIntN(64, BigInt(v)), true); return v; };
      case 'float': return (a, v) => { W(a, 4); v = Math.fround(v); dv.setFloat32(a, v, true); return v; };
      case 'double': return (a, v) => { W(a, 8); dv.setFloat64(a, v, true); return v; };
      case 'ptr': return (a, v) => { W(a, 8); v = convNum(v, t); dv.setUint32(a, v, true); dv.setUint32(a + 4, 0, true); return v; };
      default: throw rt(`Cannot store a value of type ${typeName(t)}`);
    }
  }
  const ld = (t, a) => loader(t)(a);
  function readStr(a, max = 1e6) { const b = []; for (let i = 0; i < max; i++) { R(a + i, 1); const c = u8[a + i]; if (!c) break; b.push(c); } return b; }
  function writeBytes(a, bytes, nul = true) { for (let i = 0; i < bytes.length; i++) { W(a + i, 1); u8[a + i] = bytes[i]; } if (nul) { W(a + bytes.length, 1); u8[a + bytes.length] = 0; } }
  const emit = (bytes) => { for (const b of bytes) out.push(b); if (out.length > 200000) throw rt('Too much output (over 200 000 characters)', 'Is there an infinite loop that keeps printing?'); };

  function tick() {
    if (++steps < nextCheck) return;
    nextCheck = steps + 100000;
    if (steps > maxSteps || now() > deadline) throw new CErr('Your program ran for too long and was stopped', line, 'This usually means an infinite loop: check that the loop variable changes so the condition eventually becomes false (and that scanf really read a value).', 'timeout');
  }

  // ---- stdin
  function peekc() {
    if (ip < inb.length) { if ((ip === 0 || inb[ip - 1] === 10) && ip >= nextEcho) { echo.push({ at: out.length, ip }); nextEcho = ip + 1; } return inb[ip]; }
    if (interactive && !eofGiven) throw new NeedInput();
    return -1;
  }
  const getc = () => { const c = peekc(); if (c >= 0) ip++; return c; };
  const stdinSrc = { peek: peekc, get: getc };
  const memSrc = (a) => { let i = a; return { peek: () => { R(i, 1); return u8[i] || -1; }, get: () => { R(i, 1); const c = u8[i]; if (!c) return -1; i++; return c; } }; };
  const isspace = (c) => c === 32 || (c >= 9 && c <= 13);

  // ---- printf / scanf
  function cformat(fmt, vals, types, k) {
    const res = [];
    const nextArg = () => { const v = vals[k], t = types[k]; k++; return { v: v ?? 0, t: t || T.int, missing: v === undefined }; };
    for (let i = 0; i < fmt.length; i++) {
      const c = fmt[i];
      if (c !== 37) { res.push(c); continue; }
      const m = /^%([-+ #0]*)(\*|\d+)?(?:\.(\*|\d*))?(hh|h|ll|l|L|z|j|t)?(.)?/.exec(String.fromCharCode(...fmt.slice(i, i + 40)));
      i += m[0].length - 1;
      let flags = m[1], width = m[2] === '*' ? nextArg().v | 0 : m[2] ? +m[2] : 0, prec = m[3] === undefined ? null : m[3] === '*' ? nextArg().v | 0 : +m[3] || 0;
      if (width < 0) { flags += '-'; width = -width; }
      if (prec !== null && prec < 0) prec = null;
      const len = m[4] || '', conv = m[5];
      if (conv === '%') { res.push(37); continue; }
      if (!conv) { res.push(37); continue; }
      let s = '', bytes = null, numeric = false;
      const a = 'diouxXcspfFeEgGaA'.includes(conv) ? nextArg() : null;
      if (a && a.missing) rwarn(line, 'printf printed a value that was never given (more % codes than values)', 'bug');
      switch (conv) {
        case 'd': case 'i': {
          let v = isFlt(a.t) ? Math.trunc(a.v) : a.v;
          v = len === 'hh' ? (v << 24) >> 24 : len === 'h' ? (v << 16) >> 16 : len.includes('l') || len === 'z' || len === 'j' || len === 't' ? convNum(v, T.long) : v | 0;
          let ds = Math.abs(v).toString(); if (v < -9007199254740991) ds = BigInt.asIntN(64, BigInt(v)).toString().replace('-', '');
          if (prec !== null) ds = prec === 0 && v === 0 ? '' : ds.padStart(prec, '0');
          s = (v < 0 ? '-' : flags.includes('+') ? '+' : flags.includes(' ') ? ' ' : '') + ds; numeric = prec === null; break;
        }
        case 'u': case 'o': case 'x': case 'X': {
          let v = isFlt(a.t) ? Math.trunc(a.v) : a.v;
          const big = len.includes('l') || len === 'z' || len === 'j';
          let bv = big ? BigInt.asUintN(64, BigInt(Math.trunc(v))) : BigInt(len === 'hh' ? v & 255 : len === 'h' ? v & 65535 : v >>> 0);
          let ds = bv.toString(conv === 'u' ? 10 : conv === 'o' ? 8 : 16);
          if (conv === 'X') ds = ds.toUpperCase();
          if (prec !== null) ds = prec === 0 && bv === 0n ? '' : ds.padStart(prec, '0');
          if (flags.includes('#') && bv !== 0n) ds = (conv === 'o' ? '0' : conv === 'x' ? '0x' : conv === 'X' ? '0X' : '') + ds;
          s = ds; numeric = prec === null; break;
        }
        case 'c': bytes = [a.v & 255]; break;
        case 's': {
          if (!isPtr(a.t)) throw rt('%s was given a single character or a number instead of a string', 'Use %c for one character and %d for numbers. %s needs a char array.');
          if (a.v === 0) { s = '(null)'; break; }
          bytes = readStr(a.v, prec === null ? 1e6 : prec); break;
        }
        case 'p': s = a.v === 0 ? '(nil)' : '0x' + (0x7ffc00000000 + a.v).toString(16); break;
        case 'f': case 'F': case 'e': case 'E': case 'g': case 'G': case 'a': case 'A':
          s = formatDouble('aA'.includes(conv) ? 'e' : conv, isPtr(a.t) ? 0 : +a.v, prec === null ? 6 : prec, flags); numeric = Number.isFinite(+a.v); break;
        case 'n': k++; continue;
        default: s = m[0];
      }
      if (!bytes) bytes = utf8(s);
      if (bytes.length < width) {
        const padN = width - bytes.length;
        if (flags.includes('-')) bytes = [...bytes, ...Array(padN).fill(32)];
        else if (flags.includes('0') && numeric) {
          const sign = /^[+\- ]/.test(s) ? 1 : 0, pre = /^[+\- ]?0[xX]/.test(s) ? 2 : 0;
          bytes = [...bytes.slice(0, sign + pre), ...Array(padN).fill(48), ...bytes.slice(sign + pre)];
        } else bytes = [...Array(padN).fill(32), ...bytes];
      }
      res.push(...bytes);
    }
    return res;
  }
  function cscan(src, fmt, ptrs, types, k) {
    let assigned = 0, started = false;
    const failEOF = () => (started || assigned ? assigned : -1);
    for (let i = 0; i < fmt.length; i++) {
      const f = fmt[i];
      if (isspace(f)) { for (;;) { const c = src.peek(); if (c < 0 || !isspace(c)) break; src.get(); } continue; }
      if (f !== 37) { const c = src.peek(); if (c < 0) return failEOF(); if (c !== f) return assigned; src.get(); continue; }
      const m = /^%(\*)?(\d+)?(hh|h|ll|l|L|z|j)?(\[\^?\]?[^\]]*\]|.)/.exec(String.fromCharCode(...fmt.slice(i, i + 300)));
      if (!m) return assigned;
      i += m[0].length - 1;
      const suppress = !!m[1], width = m[2] ? +m[2] : Infinity, len = m[3] || '', conv = m[4][0];
      if (conv === '%') { for (;;) { const c = src.peek(); if (c < 0 || !isspace(c)) break; src.get(); } const c = src.peek(); if (c !== 37) return c < 0 ? failEOF() : assigned; src.get(); continue; }
      if (conv !== 'c' && conv !== '[' && conv !== 'n') for (;;) { const c = src.peek(); if (c < 0) return failEOF(); if (!isspace(c)) break; src.get(); }
      const take = (re) => { let s = ''; while (s.length < width) { const c = src.peek(); if (c < 0) break; const ch = String.fromCharCode(c); if (!re(s + ch)) break; s += ch; src.get(); } return s; };
      let val, isStr = false, bytes;
      if ('di'.includes(conv) || conv === 'u') {
        const s = take((x) => /^[+-]?\d*$/.test(x));
        if (!/\d/.test(s)) { return src.peek() < 0 && !started ? failEOF() : assigned; }
        val = parseInt(s, 10);
      } else if (conv === 'x' || conv === 'X') { const s = take((x) => /^[+-]?(0[xX]?)?[0-9a-fA-F]*$/.test(x)); if (!/[0-9a-fA-F]/.test(s.replace(/^[+-]?0[xX]/, ''))) return assigned; val = parseInt(s, 16); }
      else if (conv === 'o') { const s = take((x) => /^[+-]?[0-7]*$/.test(x)); if (!/\d/.test(s)) return assigned; val = parseInt(s, 8); }
      else if ('fFeEgGaA'.includes(conv)) {
        const s = take((x) => /^[+-]?(\d*\.?\d*([eE][+-]?\d*)?|in?f?|na?n?)$/i.test(x));
        if (!/\d|inf|nan/i.test(s)) return src.peek() < 0 && !started ? failEOF() : assigned;
        val = parseFloat(s); if (Number.isNaN(val) && /inf/i.test(s)) val = s.startsWith('-') ? -Infinity : Infinity;
      } else if (conv === 'c') {
        const n = width === Infinity ? 1 : width; bytes = [];
        for (let q = 0; q < n; q++) { const c = src.get(); if (c < 0) break; bytes.push(c); }
        if (!bytes.length) return failEOF();
        isStr = 'c';
      } else if (conv === 's') {
        bytes = []; while (bytes.length < width) { const c = src.peek(); if (c < 0 || isspace(c)) break; bytes.push(src.get()); }
        if (!bytes.length) return failEOF();
        isStr = 's';
      } else if (conv === '[') {
        const body = m[4].slice(1, -1); const neg = body[0] === '^'; const set = neg ? body.slice(1) : body;
        const inSet = (ch) => { for (let q = 0; q < set.length; q++) { if (set[q + 1] === '-' && q + 2 < set.length) { if (ch >= set[q] && ch <= set[q + 2]) return true; q += 2; } else if (ch === set[q]) return true; } return false; };
        bytes = []; while (bytes.length < width) { const c = src.peek(); if (c < 0) break; if (inSet(String.fromCharCode(c)) === neg) break; bytes.push(src.get()); }
        if (!bytes.length) return src.peek() < 0 ? failEOF() : assigned;
        isStr = 's';
      } else if (conv === 'n') { continue; } else return assigned;
      started = true;
      if (suppress) continue;
      const a = ptrs[k], t = types[k]; k++;
      if (a === undefined) { rwarn(line, 'scanf has more % codes than variables', 'bug'); return assigned; }
      if (!t || !isPtr(t)) throw rt('scanf was given a value instead of an address, so it does not know where to store the input', 'Put & before the variable: scanf("%d", &x); (char arrays do not need &).');
      if (a < NULLPAGE) fault(a, 1, 'write');
      const target = t.to.k === 'arr' ? t.to.to : t.to;
      if (isStr) writeBytes(a, bytes, isStr === 's');
      else {
        let st2 = target;
        if (!isArith(st2)) st2 = 'diuxXo'.includes(conv) ? (len.includes('l') ? T.long : T.int) : len === 'l' || len === 'L' ? T.double : T.float;
        storer(st2)(a, isInt(st2) ? convNum(Number.isFinite(val) ? Math.trunc(val) : 0, st2) : val);
      }
      assigned++;
    }
    return assigned;
  }

  // ---- library
  const strlenAt = (a) => { let n = 0; for (;; n++) { R(a + n, 1); if (!u8[a + n]) return n; } };
  function malloc(n, zero) {
    n = Math.max(0, Math.trunc(n));
    const a = align8(heapTop + 8);
    if (a + n + 16 > HEAP_END || n > 2e6) { rwarn(line, `malloc(${n}) failed: out of memory, so it returned NULL`, 'warn'); return 0; }
    heapTop = a + n + 8;
    st.fill(zero ? 2 : 1, a, a + n); if (zero) u8.fill(0, a, a + n);
    heap.push({ addr: a, size: n, freed: false });
    return a;
  }
  function freeBlock(a) {
    if (!a) return;
    const h = heap.find((x) => x.addr === a);
    if (!h) throw rt('free() was given a pointer that did not come from malloc/calloc', 'Only free memory you got from malloc, and pass the exact pointer malloc returned.');
    if (h.freed) throw rt('This block was freed twice (double free)', 'Set the pointer to NULL after free(p).');
    h.freed = true; st.fill(0, h.addr, h.addr + h.size);
  }
  const strchrAt = (a, c, last) => { c &= 255; let found = 0; for (let i = 0; ; i++) { R(a + i, 1); const ch = u8[a + i]; if (ch === c) { if (!last) return a + i; found = a + i; } if (!ch) return found; } };
  function rand() {
    if (!randState) srand(1);
    const r = randState; const i = r.i;
    const v = (r.r[(i - 31 + 34) % 34] + r.r[(i - 3 + 34) % 34]) >>> 0;
    r.r[i % 34] = v; r.i = (i + 1) % 34;
    return v >>> 1;
  }
  function srand(seed) {
    seed = seed >>> 0; if (seed === 0) seed = 1;
    const r = new Array(34); r[0] = seed | 0;
    for (let i = 1; i < 31; i++) { const hi = Math.trunc(r[i - 1] / 127773), lo = r[i - 1] % 127773; let w = 16807 * lo - 2836 * hi; if (w < 0) w += 2147483647; r[i] = w; }
    for (let i = 31; i < 34; i++) r[i] = r[i - 31];
    for (let i = 0; i < 34; i++) r[i] = r[i] >>> 0;
    randState = { r, i: 0 };
    for (let i = 34; i < 344; i++) rand();
  }
  const ctypes = { isdigit: (c) => c >= 48 && c <= 57, isalpha: (c) => (c >= 65 && c <= 90) || (c >= 97 && c <= 122), isupper: (c) => c >= 65 && c <= 90, islower: (c) => c >= 97 && c <= 122, isspace, isxdigit: (c) => /[0-9a-fA-F]/.test(String.fromCharCode(c)), ispunct: (c) => c > 32 && c < 127 && !/[0-9A-Za-z]/.test(String.fromCharCode(c)) };
  ctypes.isalnum = (c) => ctypes.isdigit(c) || ctypes.isalpha(c);
  const strToNum = (a, int) => { const s = String.fromCharCode(...readStr(a, 400)); const m = int ? /^\s*[+-]?\d+/.exec(s) : /^\s*[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?/.exec(s); return m ? (int ? parseInt(m[0], 10) : parseFloat(m[0])) : 0; };
  function libCall(node, g) {
    const name = node.name, types = node.types;
    const A = g;
    const m1 = (f) => () => f(A[0]());
    switch (name) {
      case 'printf': return () => { const v = A.map((f) => f()); const b = cformat(readStr(v[0]), v, types, 1); emit(b); return b.length; };
      case 'fprintf': return () => { const v = A.map((f) => f()); const b = cformat(readStr(v[1]), v, types, 2); emit(b); return b.length; };
      case 'sprintf': return () => { const v = A.map((f) => f()); const b = cformat(readStr(v[1]), v, types, 2); writeBytes(v[0], b); return b.length; };
      case 'snprintf': return () => { const v = A.map((f) => f()); const b = cformat(readStr(v[2]), v, types, 3); const n = v[1]; if (n > 0) writeBytes(v[0], b.slice(0, n - 1)); return b.length; };
      case 'scanf': return () => { const v = A.map((f) => f()); return cscan(stdinSrc, readStr(v[0]), v, types, 1); };
      case 'fscanf': return () => { const v = A.map((f) => f()); return cscan(stdinSrc, readStr(v[1]), v, types, 2); };
      case 'sscanf': return () => { const v = A.map((f) => f()); return cscan(memSrc(v[0]), readStr(v[1]), v, types, 2); };
      case 'putchar': return () => { const c = A[0]() & 255; emit([c]); return c; };
      case 'fputc': case 'putc': return () => { const c = A[0]() & 255; A[1](); emit([c]); return c; };
      case 'getchar': return () => getc();
      case 'getc': case 'fgetc': return () => { A[0](); return getc(); };
      case 'puts': return () => { emit([...readStr(A[0]()), 10]); return 1; };
      case 'fputs': return () => { const s = readStr(A[0]()); A[1](); emit(s); return 1; };
      case 'gets': return () => { const a = A[0](); const b = []; let c = getc(); if (c < 0) return 0; while (c >= 0 && c !== 10) { b.push(c); c = getc(); } writeBytes(a, b); return a; };
      case 'fgets': return () => { const a = A[0](), n = A[1](); A[2](); const b = []; if (n <= 0) return 0; while (b.length < n - 1) { const c = getc(); if (c < 0) break; b.push(c); if (c === 10) break; } if (!b.length) return 0; writeBytes(a, b); return a; };
      case 'fflush': return () => { A[0](); return 0; };
      case 'abs': return m1((x) => Math.abs(x | 0) | 0);
      case 'labs': return m1((x) => Math.abs(x));
      case 'rand': return () => rand();
      case 'srand': return () => { srand(A[0]()); return 0; };
      case 'malloc': return () => malloc(A[0](), false);
      case 'calloc': return () => { const n = A[0]() * A[1](); return malloc(n, true); };
      case 'realloc': return () => { const p = A[0](), n = A[1](); const a = malloc(n, false); if (p) { const h = heap.find((x) => x.addr === p); if (!h || h.freed) throw rt('realloc() was given a pointer that is not from malloc'); const m = Math.min(h.size, n); u8.copyWithin(a, p, p + m); st.copyWithin(a, p, p + m); freeBlock(p); } return a; };
      case 'free': return () => { freeBlock(A[0]()); return 0; };
      case 'exit': return () => { throw new Exit(A[0]() | 0); };
      case 'atoi': return m1((a) => strToNum(a, true) | 0);
      case 'atol': return m1((a) => strToNum(a, true));
      case 'atof': return m1((a) => strToNum(a, false));
      case 'system': return () => { A[0](); return 0; };
      case 'strlen': return m1(strlenAt);
      case 'strcpy': return () => { const d = A[0](), s = A[1](); writeBytes(d, readStr(s)); return d; };
      case 'strncpy': return () => { const d = A[0](), s = A[1](), n = A[2](); const b = readStr(s, n); for (let i = 0; i < n; i++) { W(d + i, 1); u8[d + i] = i < b.length ? b[i] : 0; } return d; };
      case 'strcat': return () => { const d = A[0](), s = A[1](); const b = readStr(s); writeBytes(d + strlenAt(d), b); return d; };
      case 'strncat': return () => { const d = A[0](), s = A[1](), n = A[2](); writeBytes(d + strlenAt(d), readStr(s, n)); return d; };
      case 'strcmp': case 'strncmp': return () => { const a = A[0](), b = A[1](), n = name === 'strncmp' ? A[2]() : Infinity; for (let i = 0; i < n; i++) { R(a + i, 1); R(b + i, 1); const x = u8[a + i], y = u8[b + i]; if (x !== y) return x - y; if (!x) return 0; } return 0; };
      case 'strchr': return () => strchrAt(A[0](), A[1](), false);
      case 'strrchr': return () => strchrAt(A[0](), A[1](), true);
      case 'strstr': return () => { const h = A[0](), nd = readStr(A[1]()); const hs = readStr(h); outer: for (let i = 0; i + nd.length <= hs.length; i++) { for (let j = 0; j < nd.length; j++) if (hs[i + j] !== nd[j]) continue outer; return h + i; } return 0; };
      case 'strcspn': case 'strspn': case 'strpbrk': return () => { const a = A[0](), set = new Set(readStr(A[1]())), b = readStr(a); let i = 0; while (i < b.length && set.has(b[i]) === (name === 'strspn')) i++; return name === 'strpbrk' ? (i < b.length ? a + i : 0) : i; };
      case 'strdup': return () => { const b = readStr(A[0]()); const a = malloc(b.length + 1, false); if (a) writeBytes(a, b); return a; };
      case 'memset': return () => { const d = A[0](), c = A[1]() & 255, n = A[2](); for (let i = 0; i < n; i++) { W(d + i, 1); u8[d + i] = c; } return d; };
      case 'memcpy': return () => { const d = A[0](), s = A[1](), n = A[2](); for (let i = 0; i < n; i++) { R(s + i, 1); W(d + i, 1); u8[d + i] = u8[s + i]; } return d; };
      case 'strrev': return () => { const d = A[0](); const b = readStr(d).reverse(); writeBytes(d, b); return d; };
      case 'strupr': case 'strlwr': return () => { const d = A[0](); const b = readStr(d).map((c) => (name === 'strupr' ? (c >= 97 && c <= 122 ? c - 32 : c) : c >= 65 && c <= 90 ? c + 32 : c)); writeBytes(d, b); return d; };
      case 'sqrt': return m1(Math.sqrt); case 'fabs': return m1(Math.abs); case 'floor': return m1(Math.floor); case 'ceil': return m1(Math.ceil);
      case 'round': return m1((x) => Math.sign(x) * Math.round(Math.abs(x))); case 'trunc': return m1(Math.trunc);
      case 'sin': return m1(Math.sin); case 'cos': return m1(Math.cos); case 'tan': return m1(Math.tan); case 'asin': return m1(Math.asin); case 'acos': return m1(Math.acos); case 'atan': return m1(Math.atan);
      case 'exp': return m1(Math.exp); case 'log': return m1(Math.log); case 'log10': return m1(Math.log10); case 'log2': return m1(Math.log2); case 'cbrt': return m1(Math.cbrt);
      case 'pow': return () => Math.pow(A[0](), A[1]()); case 'atan2': return () => Math.atan2(A[0](), A[1]()); case 'hypot': return () => Math.hypot(A[0](), A[1]());
      case 'fmod': return () => { const a = A[0](), b = A[1](); return a % b; };
      case 'toupper': return m1((c) => (c >= 97 && c <= 122 ? c - 32 : c));
      case 'tolower': return m1((c) => (c >= 65 && c <= 90 ? c + 32 : c));
      case 'time': return () => { const a = A[0](); if (a) storer(T.long)(a, timeNow); return timeNow; };
      case 'clock': return () => Math.round(steps / 10);
      default: if (ctypes[name]) return m1((c) => (ctypes[name](c) ? 1 : 0));
    }
    throw rt(`${name}() is not available`);
  }

  // ---- code generation (AST → closures)
  function varAddr(sym) {
    if (!sym.local) { const a = sym.addr; return () => a; }
    const off = sym.off;
    if (sym.vla) return () => dv.getUint32(fp + off, true);
    return () => fp + off;
  }
  function genL(e, addrOnly = false) {
    switch (e.k) {
      case 'var': return varAddr(e.sym);
      case 'deref': { const p = genR(e.e); return p; }
      case 'str': { const a = e.addr; return () => a; }
      case 'idx': {
        const base = genR(e.a), i = genR(e.i), sz = sizeOf(e.t), n = e.n, lim = addrOnly ? n : n - 1;
        const name = e.a.k === 'var' ? e.a.sym.name : e.a.k === 'idx' ? 'that row' : 'the array';
        if (n === null) return () => base() + i() * sz;
        return () => {
          const b = base(), k = i();
          if (k < 0 || k > lim) throw rt(`Array index out of bounds: ${name}[${k}] does not exist. ${name} has ${n} element${n === 1 ? '' : 's'}, numbered 0 to ${n - 1}`, k === n ? 'Off by one: an array of size n stops at index n-1, so loops should use i < n, not i <= n.' : k < 0 ? 'Indexes cannot be negative.' : 'Check the loop limits and the array size.');
          return b + k * sz;
        };
      }
      case 'var$': return genL({ ...e, k: 'var' });
    }
    throw rt('This expression has no address');
  }
  function genR(e) {
    switch (e.k) {
      case 'num': { const v = e.v; return () => v; }
      case 'str': { const a = e.addr; return () => a; }
      case 'var': case 'idx': case 'deref': {
        const a = genL(e);
        if (e.t.k === 'arr') return a;
        const l = loader(e.t); return () => l(a());
      }
      case 'addr': return genL(e.e, true);
      case 'fnref': throw new CErr(`${e.sym.name} is a function: call it with brackets, ${e.sym.name}(...)`, e.line, undefined, 'compile');
      case 'cast': {
        const f = genR(e.e), t = e.t, from = dt(e.e.t);
        if (t.k === 'void') return () => { f(); return 0; };
        if (t.k === 'double' || (t.k === 'ptr' && from.k === 'ptr')) return f;
        if (t.k === 'float') return () => Math.fround(f());
        if (t.k === 'int' && !t.u) return () => f() | 0;
        return () => convNum(f(), t);
      }
      case 'un': {
        const f = genR(e.e), t = e.t;
        if (e.op === '+') return f;
        if (e.op === '-') return isFlt(t) ? (t.k === 'float' ? () => Math.fround(-f()) : () => -f()) : () => convNum(-f(), t);
        return () => convNum(~f(), t);
      }
      case 'not': { const f = genR(e.e); return () => (f() === 0 ? 1 : 0); }
      case 'bin': return genBin(e.op, genR(e.a), genR(e.b), e.t);
      case 'cmp': {
        const a = genR(e.a), b = genR(e.b);
        switch (e.op) {
          case '==': return () => (a() === b() ? 1 : 0); case '!=': return () => (a() !== b() ? 1 : 0);
          case '<': return () => (a() < b() ? 1 : 0); case '>': return () => (a() > b() ? 1 : 0);
          case '<=': return () => (a() <= b() ? 1 : 0); default: return () => (a() >= b() ? 1 : 0);
        }
      }
      case 'log': { const a = genR(e.a), b = genR(e.b); return e.op === '&&' ? () => (a() !== 0 && b() !== 0 ? 1 : 0) : () => (a() !== 0 || b() !== 0 ? 1 : 0); }
      case 'padd': { const p = genR(e.p), i = genR(e.i), k = e.s * e.sz; return () => (p() + i() * k) >>> 0; }
      case 'pdiff': { const a = genR(e.a), b = genR(e.b), sz = e.sz; return () => Math.trunc((a() - b()) / sz); }
      case 'assign': {
        const la = genL(e.l), r = genR(e.r), s = storer(e.t);
        return () => { const a = la(); return s(a, r()); };
      }
      case 'cassign': {
        const la = genL(e.l), r = genR(e.r), l = loader(e.t), s = storer(e.t);
        if (e.ptr) { const k = e.s * e.sz; return () => { const a = la(); return s(a, l(a) + r() * k); }; }
        const op = genBin(e.op, null, null, e.opT, true), from = e.t, ot = e.opT;
        return () => { const a = la(); const cur = convNum(l(a), ot); return s(a, convNum(op(cur, r()), from)); };
      }
      case 'inc': {
        const la = genL(e.e), l = loader(e.t), s = storer(e.t), d = e.d * e.step;
        return e.pre ? () => { const a = la(); return s(a, l(a) + d); } : () => { const a = la(); const old = l(a); s(a, old + d); return old; };
      }
      case 'cond': { const c = genR(e.c), a = genR(e.a), b = genR(e.b); return () => (c() !== 0 ? a() : b()); }
      case 'comma': { const a = genR(e.a), b = genR(e.b); return () => { a(); return b(); }; }
      case 'call': {
        const s = e.sym, args = e.args.map(genR), ln = e.line;
        return () => { const vals = args.map((f) => f()); return callUser(s, vals, ln); };
      }
      case 'lib': return libCall(e, e.args.map(genR));
      case 'sizeofv': { const sym = e.sym; return () => dv.getUint32(fp + sym.off + 8, true); }
    }
    throw rt(`Cannot evaluate ${e.k}`);
  }
  function genBin(op, a, b, t, binary = false) {
    const I = t.k === 'int' && !t.u, U = t.k === 'int' && t.u, F = t.k === 'float';
    const divz = () => rt('Division by zero', 'Dividing a whole number by 0 crashes a C program. Check the divisor is not 0 first (if (b != 0) ...).');
    let f;
    switch (op) {
      case '+': f = I ? (x, y) => (x + y) | 0 : U ? (x, y) => (x + y) >>> 0 : F ? (x, y) => Math.fround(x + y) : isFlt(t) ? (x, y) => x + y : (x, y) => convNum(x + y, t); break;
      case '-': f = I ? (x, y) => (x - y) | 0 : U ? (x, y) => (x - y) >>> 0 : F ? (x, y) => Math.fround(x - y) : isFlt(t) ? (x, y) => x - y : (x, y) => convNum(x - y, t); break;
      case '*': f = I ? (x, y) => Math.imul(x, y) : U ? (x, y) => Math.imul(x, y) >>> 0 : F ? (x, y) => Math.fround(x * y) : isFlt(t) ? (x, y) => x * y : (x, y) => { const r = x * y; return Number.isSafeInteger(r) ? convNum(r, t) : Number((t.u ? BigInt.asUintN : BigInt.asIntN)(64, BigInt(x) * BigInt(y))); }; break;
      case '/': f = isFlt(t) ? (F ? (x, y) => Math.fround(x / y) : (x, y) => x / y) : (x, y) => { if (y === 0) throw divz(); return convNum(Math.trunc(x / y), t); }; break;
      case '%': f = (x, y) => { if (y === 0) throw divz(); return convNum(x % y, t); }; break;
      case '<<': f = t.k === 'long' ? (x, y) => Number((t.u ? BigInt.asUintN : BigInt.asIntN)(64, BigInt(x) << BigInt(y & 63))) : (x, y) => convNum(x << (y & 31), t); break;
      case '>>': f = t.k === 'long' ? (x, y) => Number(BigInt(x) >> BigInt(y & 63)) : U ? (x, y) => x >>> (y & 31) : (x, y) => x >> (y & 31); break;
      case '&': f = t.k === 'long' ? (x, y) => Number((t.u ? BigInt.asUintN : BigInt.asIntN)(64, BigInt(x) & BigInt(y))) : (x, y) => convNum(x & y, t); break;
      case '|': f = t.k === 'long' ? (x, y) => Number((t.u ? BigInt.asUintN : BigInt.asIntN)(64, BigInt(x) | BigInt(y))) : (x, y) => convNum(x | y, t); break;
      case '^': f = t.k === 'long' ? (x, y) => Number((t.u ? BigInt.asUintN : BigInt.asIntN)(64, BigInt(x) ^ BigInt(y))) : (x, y) => convNum(x ^ y, t); break;
    }
    if (binary) return f;
    return () => f(a(), b());
  }

  // ---- statements
  const snap = trace ? (ln, kind, note) => {
    if (trace.length >= TRACE_MAX) return;
    trace.push({ line: ln, kind, note, out: out.length, frames: frames.map((f) => ({ name: f.sym.name, line: f.line, vars: [...f.declared].map((v) => showVar(v, f)) })), globals: prog.data.globals.filter((v) => !v.isStatic || frames.some((f) => f.sym.name === v.fnName)).map((v) => showVar(v, null)) });
  } : null;
  const noteLast = (s) => { if (trace && trace.length) { const t = trace[trace.length - 1]; t.note = t.note ? t.note + ' ' + s : s; } };
  function genCond(c, text, ln, what) {
    const f = genR(c);
    if (!trace) return () => f() !== 0;
    return () => { const v = f(); if (trace.length < TRACE_MAX) snap(ln, 'cond', `${what} (${text}) is ${v !== 0 ? 'TRUE' : 'FALSE'}${typeof v === 'number' && v !== 0 && v !== 1 ? ` (${v} ≠ 0 counts as true)` : ''}.`); return v !== 0; };
  }
  function genStmt(s) {
    const f = genStmt0(s), ln = s.line;
    if (s.k === 'block') return f;
    if (trace && !['if', 'while', 'for', 'do', 'switch'].includes(s.k)) return () => { line = ln; tick(); snap(ln, s.k); return f(); };
    return () => { line = ln; tick(); return f(); };
  }
  function genBlock(b) {
    const ss = b.body.map(genStmt), n = ss.length, labels = b.labels;
    if (!labels.size) return () => { for (let i = 0; i < n; i++) { const r = ss[i](); if (r) return r; } return NEXT; };
    return () => { let i = 0; while (i < n) { const r = ss[i](); if (r) { if (r === GOTO) { const j = labels.get(gotoLabel); if (j !== undefined) { i = j; continue; } } return r; } i++; } return NEXT; };
  }
  function genDecl(s) {
    const sym = s.sym, mark = trace ? () => frames.at(-1)?.declared.add(sym) : null;
    if (s.isStatic) return () => { if (mark) mark(); return NEXT; };
    const addr = varAddr(sym);
    if (sym.vla) {
      const n = genR(sym.vla), es = sizeOf(sym.t.to), off = sym.off;
      return () => {
        const k = n(); if (!(k > 0)) throw rt(`The array size is ${k}, but it must be at least 1`, `Read the size before declaring the array, and check it is positive: int ${sym.name}[n]; needs n > 0.`);
        if (k * es > 1e6) throw rt(`Array of ${k} elements is too large`);
        const a = align8(sp + 8); sp = a + align8(k * es) + 8;
        if (sp > STACK_END) throw rt('Stack overflow: the array is too large');
        st.fill(1, a, a + k * es);
        st.fill(2, fp + off, fp + off + 16);
        dv.setUint32(fp + off, a, true); dv.setUint32(fp + off + 8, k * es, true);
        if (mark) mark(); return NEXT;
      };
    }
    if (!s.init) return () => { if (mark) mark(); return NEXT; };
    const size = sizeOf(sym.t), ops = initOps(s.init);
    const zero = s.init.zero;
    return () => {
      const a = addr();
      if (zero) { u8.fill(0, a, a + size); st.fill(2, a, a + size); }
      for (const o of ops) o(a);
      if (mark) mark(); return NEXT;
    };
  }
  function initOps(init) {
    return init.ops.map((o) => {
      if (o.bytes) { const b = o.bytes, off = o.off; return (a) => writeBytes(a + off, b); }
      const f = genR(o.e), s = storer(o.t), off = o.off; return (a) => s(a + off, f());
    });
  }
  function genQuiet(b) { const ss = b.body.map(genStmt0); return () => { for (const f of ss) f(); return NEXT; }; }
  function genStmt0(s) {
    switch (s.k) {
      case 'block': return genBlock(s);
      case 'decl': return genDecl(s);
      case 'expr': { const f = genR(s.e); return () => { f(); return NEXT; }; }
      case 'empty': return () => NEXT;
      case 'if': {
        const c = genCond(s.c, s.text, s.line, 'The condition'), a = genStmt(s.a), b = s.b ? genStmt(s.b) : null;
        return () => { tick(); line = s.line; return c() ? a() : b ? b() : NEXT; };
      }
      case 'while': {
        const c = genCond(s.c, s.text, s.line, 'The loop condition'), body = genStmt(s.body);
        return () => { for (;;) { line = s.line; tick(); if (!c()) return NEXT; const r = body(); if (r) { if (r === BRK) return NEXT; if (r !== CNT) return r; } } };
      }
      case 'do': {
        const c = genCond(s.c, s.text, s.wline, 'The loop condition'), body = genStmt(s.body);
        return () => { do { tick(); const r = body(); if (r) { if (r === BRK) return NEXT; if (r !== CNT) return r; } line = s.wline; } while (c()); return NEXT; };
      }
      case 'for': {
        const init = s.init ? (s.init.k === 'block' ? genQuiet(s.init) : genStmt0(s.init)) : null, c = s.c ? genCond(s.c, s.text, s.line, 'The loop condition') : null, body = genStmt(s.body);
        const inc0 = s.inc ? genR(s.inc) : null;
        const inc = inc0 && trace ? () => { snap(s.line, 'inc', `Update step: ${s.itext}.`); inc0(); } : inc0;
        return () => {
          line = s.line;
          if (init) { if (trace) snap(s.line, 'init', `Start the loop: ${s.init.k === 'expr' ? 'set up ' : ''}the first part runs only once.`); const r = init(); if (r) return r; }
          for (;;) { line = s.line; tick(); if (c && !c()) return NEXT; const r = body(); if (r) { if (r === BRK) return NEXT; if (r !== CNT) return r; } if (inc) { line = s.line; inc(); } }
        };
      }
      case 'switch': {
        const e = genR(s.e), ss = s.body.body.map(genStmt), n = ss.length, cases = s.cases, def = s.def, labels = s.body.labels, ln = s.line;
        return () => {
          line = ln; tick();
          const v = e(); let i = cases.get(v);
          if (trace) snap(ln, 'cond', `switch: the value is ${v}${v >= 32 && v < 127 ? ` ('${String.fromCharCode(v)}')` : ''} → ${i !== undefined ? `jump to case ${v}` : def !== null ? 'no case matches, jump to default' : 'no case matches, skip the switch'}.`);
          if (i === undefined) i = def ?? n;
          while (i < n) { const r = ss[i](); if (r) { if (r === BRK) return NEXT; if (r === GOTO) { const j = labels.get(gotoLabel); if (j !== undefined) { i = j; continue; } } return r; } i++; }
          return NEXT;
        };
      }
      case 'break': return () => BRK;
      case 'continue': return () => CNT;
      case 'return': { if (!s.e) return () => { retVal = undefined; return RET; }; const f = genR(s.e); return () => { retVal = f(); return RET; }; }
      case 'goto': { const nm = s.name; return () => { gotoLabel = nm; return GOTO; }; }
    }
    throw rt(`Unknown statement ${s.k}`);
  }
  const bodies = new Map(), pstore = new Map();
  function callUser(sym, vals, ln) {
    let body = bodies.get(sym);
    if (!body) { body = genBlock(sym.body); bodies.set(sym, body); }
    if (++depth > 2500) throw rt(`Too many function calls inside each other (stack overflow) in ${sym.name}()`, 'A recursive function needs a base case that stops it, e.g. if (n <= 1) return 1;');
    const ofp = fp, osp = sp, oline = line;
    fp = align8(sp); sp = fp + sym.frameSize;
    if (sp > STACK_END) throw rt('Stack overflow: too much local data or too deep recursion', 'Check the base case of your recursion, or make big arrays global.');
    st.fill(0, fp, sp);
    for (const v of sym.locals) st.fill(1, fp + v.off, fp + v.off + (v.vla ? 16 : v.size));
    let ps = pstore.get(sym); if (!ps) { ps = sym.params.map((q) => storer(q.t)); pstore.set(sym, ps); }
    for (let k = 0; k < ps.length; k++) ps[k](fp + sym.params[k].off, vals[k] ?? 0);
    frames.push({ sym, fp, line: ln, declared: trace ? new Set(sym.params) : null });
    if (trace) snap(sym.defLine, 'call', `Enter ${sym.name}(${sym.params.map((q, k) => `${q.name} = ${showNum(vals[k], q.t)}`).join(', ')})`);
    retVal = undefined;
    let r;
    try { r = body(); } catch (x) { if (x instanceof RangeError) throw rt(`Too many function calls inside each other (stack overflow) in ${sym.name}()`, 'A recursive function needs a base case that stops it.'); throw x; }
    let rv = retVal;
    if (r === GOTO) throw rt(`goto ${gotoLabel}: label not found`);
    if (rv === undefined && sym.t.ret.k !== 'void') { if (sym.name !== 'main') rwarn(line, `${sym.name}() reached its end without a return, so the caller gets a garbage value`, 'bug', `Make sure every path through ${sym.name}() ends with return value;`); rv = 0; }
    if (rv !== undefined && sym.t.ret.k !== 'void') rv = convNum(rv, sym.t.ret);
    if (trace) snap(line, 'ret', sym.t.ret.k === 'void' ? `${sym.name}() finishes and goes back to where it was called.` : `${sym.name}() returns ${showNum(rv, sym.t.ret)} to where it was called (line ${ln}).`);
    st.fill(0, fp, sp); sp = osp; fp = ofp; line = oline; frames.pop(); depth--;
    return rv;
  }

  // ---- values for the step-through view
  function showNum(v, t) {
    if (v === undefined) return '?';
    if (t.k === 'char') return v >= 32 && v < 127 ? `'${String.fromCharCode(v)}'` : v === 10 ? "'\\n'" : v === 0 ? "'\\0'" : String(v);
    if (t.k === 'float') return formatDouble('g', v, 7);
    if (t.k === 'double') return Number.isInteger(v) && Math.abs(v) < 1e15 ? v + '.0' : String(+v.toPrecision(15));
    if (t.k === 'ptr' || t.k === 'arr') return v === 0 ? 'NULL' : pointsTo(v);
    return String(v);
  }
  function pointsTo(a) {
    for (let f = frames.length - 1; f >= -1; f--) {
      const list = f >= 0 ? [...frames[f].declared] : prog.data.globals;
      for (const v of list) {
        const base = v.local ? (v.vla ? dv.getUint32(frames[f].fp + v.off, true) : frames[f].fp + v.off) : v.addr, size = v.vla ? dv.getUint32(frames[f].fp + v.off + 8, true) : sizeOf(v.t);
        if (a >= base && a < base + size) {
          if (v.t.k === 'arr') { const es = sizeOf(v.t.to), i = Math.floor((a - base) / es); return `→ ${v.name}[${i}]`; }
          return `→ ${v.name}`;
        }
      }
    }
    const l = prog.data.literals.find((x) => a >= x.addr && a < x.addr + x.size);
    if (l) return `→ "${String.fromCharCode(...l.bytes.slice(a - l.addr, a - l.addr + 30))}"`;
    const h = heap.find((x) => a >= x.addr && a < x.addr + x.size);
    if (h) return '→ heap block';
    return '0x' + (0x7ffc00000000 + a).toString(16);
  }
  function rawVal(a, t) {
    if (st[a] === 1 || st[a] === 0) return '?';
    switch (t.k) {
      case 'bool': return u8[a]; case 'char': return t.u ? u8[a] : dv.getInt8(a); case 'short': return t.u ? dv.getUint16(a, true) : dv.getInt16(a, true);
      case 'int': return t.u ? dv.getUint32(a, true) : dv.getInt32(a, true); case 'long': return Number(dv.getBigInt64(a, true));
      case 'float': return dv.getFloat32(a, true); case 'double': return dv.getFloat64(a, true); case 'ptr': return dv.getUint32(a, true);
    }
    return '?';
  }
  function showAt(a, t, n = 0) {
    if (t.k === 'arr') {
      const cnt = t.n < 0 ? 0 : t.n;
      if (isCharT(t.to)) { const b = []; for (let i = 0; i < cnt; i++) { if (st[a + i] < 2) { b.push(63); continue; } if (!u8[a + i]) break; b.push(u8[a + i]); } return `"${new TextDecoder().decode(new Uint8Array(b))}"`; }
      const es = sizeOf(t.to), items = [];
      for (let i = 0; i < Math.min(cnt, 12); i++) items.push(showAt(a + i * es, t.to, n + 1));
      return `{${items.join(', ')}${cnt > 12 ? ', …' : ''}}`;
    }
    const v = rawVal(a, t);
    return v === '?' ? '?' : showNum(v, t);
  }
  function showVar(v, f) {
    let a, t = v.t;
    if (v.local) { a = v.vla ? dv.getUint32(f.fp + v.off, true) : f.fp + v.off; if (v.vla) t = { ...t, n: Math.floor(dv.getUint32(f.fp + v.off + 8, true) / sizeOf(t.to)) }; } else a = v.addr;
    return { name: v.name, type: typeName(t), val: showAt(a, t), addr: a };
  }

  // ---- go
  let error = null, exitCode = null, needInput = false;
  try {
    for (const l of prog.data.literals) { u8.set(l.bytes, l.addr); u8[l.addr + l.bytes.length] = 0; st.fill(3, l.addr, l.addr + l.size); }
    for (const g of prog.data.globals) st.fill(2, g.addr, g.addr + sizeOf(g.t));
    for (const { sym, init } of prog.data.inits) { const ops = initOps(init); for (const o of ops) o(sym.addr); }
    const main = prog.main;
    let args = [];
    if (main.params.length >= 1) {
      const nameA = malloc(8, true); writeBytes(nameA, utf8('./program'));
      const argv = malloc(16, true); storer(ptrTo(T.char))(argv, nameA);
      args = [1, argv];
    }
    exitCode = callUser(main, args, 0) ?? 0;
    if (trace) snap(line, 'end', `The program ends${exitCode ? ` with code ${exitCode}` : ''}.`);
  } catch (x) {
    if (x instanceof NeedInput) needInput = true;
    else if (x instanceof Exit) { exitCode = x.code; if (trace) snap(line, 'end', `exit(${x.code}) ends the program.`); }
    else if (x instanceof CErr) error = { msg: x.message, line: x.line ?? line, hint: x.hint, kind: x.kind };
    else if (x instanceof RangeError) error = { msg: 'Stack overflow: too many function calls inside each other', line, hint: 'A recursive function needs a base case that stops it.', kind: 'runtime' };
    else throw x;
  }
  // decode output (UTF-8) and map echo positions to characters
  const dec = new TextDecoder();
  let text = '', last = 0; const echoOut = [];
  for (const e of echo) {
    text += dec.decode(new Uint8Array(out.slice(last, e.at)), { stream: true }); last = e.at;
    let j = e.ip; const lb = []; while (j < inb.length && inb[j] !== 10) lb.push(inb[j++]);
    echoOut.push({ at: text.length, text: dec.decode(new Uint8Array(lb)) });
  }
  text += dec.decode(new Uint8Array(out.slice(last)));
  if (trace) for (const t of trace) t.outText = null;
  return {
    ok: !error && !needInput, out: text, exitCode, error, needInput, warnings, echo: echoOut, steps, inputUsed: ip,
    trace: trace && { snaps: trace, outBytes: out, lines: prog.lines },
  };
}

// helpers for the UI / checker
export const normalizeOut = (s) => s.replace(/\r/g, '').split('\n').map((l) => l.replace(/[ \t]+$/, '')).join('\n').replace(/\n+$/, '');
export const looseOut = (s) => s.replace(/\s+/g, ' ').trim();
