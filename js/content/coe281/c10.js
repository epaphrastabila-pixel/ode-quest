// COE 281 · WORLD 10 — Pointer Peak. Lecture 08 (part 1) "Pointers": addresses, & and *, pointer
// declaration, NULL, pass by reference (swap), pointers and arrays, pointer arithmetic, returning pointers.
import { r, C, lines, predict, main, mem, gPtr } from './kit.js';

export default {
  id: 'c10', num: 10, name: 'Pointer Peak', icon: '📍', color: '#8b5cf6',
  blurb: 'Every box has an address. Pointers store addresses, letting functions change your variables.',
  source: 'COE 281 Lecture 08: Pointers and Strings (pointers)',
  levels: [
    {
      id: 'c10-1', type: 'quest', title: 'Addresses, & and *', desc: 'A pointer is a variable holding an address.',
      steps: [
        { type: 'learn', html: r`<h3>Every variable lives at an address</h3>
          <p>Memory is a long row of numbered bytes. <code>&amp;x</code> gives the <b>address</b> of x (where its box starts).</p>
          ${C`
int age = 20;
int *p = &age;      // p is a pointer to int: it holds the address of age
printf("%d\n", *p); // 20: "the value at the address in p"
*p = 21;            // change age THROUGH p
printf("%d\n", age); // 21`}
          ${mem([['age', '21', 'at 0x1000'], ['p', '0x1000', 'points to age']])}
          ${lines([
            ['int *p;', 'Declare p as a <b>pointer to an int</b>. The * here is part of the TYPE.'],
            ['p = &age;', '<code>&amp;</code> = “address of”. Now p points to age.'],
            ['*p', 'In an expression <code>*</code> = “go to the address and use that box” (<b>dereference</b>).'],
            ['int *q = NULL;', 'NULL = points nowhere. Dereferencing NULL crashes real C (this runner explains it).'],
          ])}
          <div class="tip">🧠 & = “where is it?”. * = “what is there?”. They undo each other: <code>*&amp;age</code> is just age.</div>` },
        predict(main('int a = 5;\nint *p = &a;\n*p = *p + 10;\nprintf("%d %d", a, *p);')),
        gPtr(), gPtr(),
        { type: 'mcq', q: 'int x = 7; int *p = &x; What is *p?', options: ['7', 'the address of x', 'p', 'an error'], answer: 0 },
        { type: 'mcq', q: 'Which declares a pointer to a double?', options: ['double *d;', 'double &d;', '*double d;', 'pointer double d;'], answer: 0 },
      ],
    },
    {
      id: 'c10-2', type: 'quest', title: 'Pass by Reference: swap', desc: 'How functions change the caller\'s variables.',
      steps: [
        { type: 'learn', html: r`<h3>The swap from the slides</h3>
          ${C`
#include <stdio.h>
void swap(int *a, int *b) {
    int temp = *a;
    *a = *b;
    *b = temp;
}
int main() {
    int x = 3, y = 8;
    swap(&x, &y);
    printf("x = %d, y = %d\n", x, y);   // x = 8, y = 3
    return 0;
}`}
          ${lines([
            ['swap(&x, &y);', 'Send the ADDRESSES of x and y, not copies of their values.'],
            ['int temp = *a;', 'temp = the value a points to (x, 3).'],
            ['*a = *b;', 'Put y\'s value (8) into the box a points to: x becomes 8.'],
            ['*b = temp;', 'Put 3 into y.'],
          ])}
          <p>This is also why <b>scanf needs &amp;</b>: it is a function that must change your variable. Step through to see a and b pointing into main's boxes.</p>` },
        predict(`#include <stdio.h>\n\nvoid swapBad(int a, int b) {\n    int t = a;\n    a = b;\n    b = t;\n}\n\nint main() {\n    int x = 3, y = 8;\n    swapBad(x, y);\n    printf("%d %d", x, y);\n    return 0;\n}\n`, { explain: 'Without pointers, swapBad only swaps its own copies.' }),
        { type: 'code', id: 'c10-minmax', q: 'Write <code>void minMax(int a[], int n, int *mn, int *mx)</code> that stores the smallest and largest elements through the pointers. main reads n and n numbers, calls it, and prints <code>Min: x Max: y</code>.', starter: '#include <stdio.h>\n\nvoid minMax(int a[], int n, int *mn, int *mx) {\n    \n}\n\nint main() {\n    int n, a[100], lo, hi;\n    scanf("%d", &n);\n    for (int i = 0; i < n; i++) scanf("%d", &a[i]);\n    minMax(a, n, &lo, &hi);\n    printf("Min: %d Max: %d\\n", lo, hi);\n    return 0;\n}\n', solution: '#include <stdio.h>\n\nvoid minMax(int a[], int n, int *mn, int *mx) {\n    *mn = a[0];\n    *mx = a[0];\n    for (int i = 1; i < n; i++) {\n        if (a[i] < *mn) *mn = a[i];\n        if (a[i] > *mx) *mx = a[i];\n    }\n}\n\nint main() {\n    int n, a[100], lo, hi;\n    scanf("%d", &n);\n    for (int i = 0; i < n; i++) scanf("%d", &a[i]);\n    minMax(a, n, &lo, &hi);\n    printf("Min: %d Max: %d\\n", lo, hi);\n    return 0;\n}\n', tests: [{ stdin: '5\n4 -2 9 0 3\n' }, { stdin: '1\n7\n' }], gen: (rand) => { const n = 1 + Math.floor(rand() * 10); return `${n}\n${Array.from({ length: n }, () => Math.floor(rand() * 200) - 100).join(' ')}\n`; }, hints: ['*mn = a[0]; *mx = a[0]; then loop from 1.', 'Compare with *mn, not mn (mn is an address).'] },
      ],
    },
    {
      id: 'c10-3', type: 'puzzle', title: 'Pointers and Arrays', desc: 'Pointer arithmetic and returning pointers.',
      steps: [
        { type: 'learn', html: r`<h3>An array name is the address of element 0</h3>
          ${C`
int a[4] = {10, 20, 30, 40};
int *p = a;            // same as &a[0]
printf("%d\n", *p);        // 10
printf("%d\n", *(p + 2));  // 30: two ints further on
p++;                       // now points at a[1]
printf("%d\n", p[1]);      // 30: p[i] means *(p + i)`}
          <ul><li><code>p + 1</code> moves by ONE ELEMENT (4 bytes for an int), not one byte.</li>
          <li><code>a[i]</code> and <code>*(a + i)</code> are the same thing.</li>
          <li>A function may <b>return a pointer</b>, but never the address of its own local variable: that box is destroyed when the function returns (a “dangling pointer”, which this runner catches).</li></ul>
          <p class="small muted"><b>Slide check:</b> the pointer example writes <code>main()</code> with no return type; modern C requires <code>int main()</code>.</p>` },
        predict(main('int a[5] = {2, 4, 6, 8, 10};\nint *p = a + 1;\nprintf("%d %d %d", *p, *(p + 2), p[3]);')),
        gPtr(),
        { type: 'mcq', q: 'int a[3]; int *p = a; p + 1 points to…', options: ['a[1]', 'the next byte', 'a[0] + 1', 'nothing'], answer: 0 },
        { type: 'code', id: 'c10-sum', q: 'Without using square brackets <code>[ ]</code> inside the loop, sum an array with a pointer. Complete <code>int sumPtr(int *p, int n)</code>. main is given.', starter: '#include <stdio.h>\n\nint sumPtr(int *p, int n) {\n    int s = 0;\n    \n    return s;\n}\n\nint main() {\n    int a[6] = {3, 1, 4, 1, 5, 9};\n    printf("%d\\n", sumPtr(a, 6));\n    return 0;\n}\n', solution: '#include <stdio.h>\n\nint sumPtr(int *p, int n) {\n    int s = 0;\n    for (int i = 0; i < n; i++) {\n        s += *(p + i);\n    }\n    return s;\n}\n\nint main() {\n    int a[6] = {3, 1, 4, 1, 5, 9};\n    printf("%d\\n", sumPtr(a, 6));\n    return 0;\n}\n', mustUse: [[/\*\s*\(?\s*p/, 'Use *p or *(p + i) to read the elements.']], forbid: [[/p\s*\[/, 'Do not use p[i]: practise *(p + i) instead.']] },
      ],
    },
    {
      id: 'c10-4', type: 'boss', title: 'BOSS: The Dangling Wraith', desc: 'Pointers at speed.', hearts: 3, time: 100,
      steps: [
        { type: 'mcq', q: '& gives…', options: ['the address of a variable', 'the value at an address', 'logical AND', 'a pointer type'], answer: 0 },
        { type: 'mcq', q: 'Why does scanf need &n?', options: ['So it can store into n through its address', 'To make n a pointer', 'For speed', 'It is optional'], answer: 0 },
        { type: 'mcq', q: 'Returning the address of a local variable is…', options: ['a bug: the local is destroyed on return', 'fine', 'required', 'the same as returning its value'], answer: 0 },
        gPtr(), gPtr(), gPtr(),
      ],
    },
  ],
  drills: [gPtr()],
  flashcards: [
    { id: 'fk10-1', front: '& and *', back: '&x = address of x. *p = value at the address in p.' },
    { id: 'fk10-2', front: 'swap needs…', back: 'Pointers: void swap(int *a, int *b), called swap(&x, &y).' },
    { id: 'fk10-3', front: 'a[i] equals…', back: '*(a + i). An array name is the address of element 0.' },
    { id: 'fk10-4', front: 'p + 1', back: 'Moves one ELEMENT (sizeof the pointed type), not one byte.' },
    { id: 'fk10-5', front: 'NULL / dangling', back: 'NULL points nowhere; a dangling pointer points to a box that no longer exists. Never dereference either.' },
  ],
};
void main;
