// COE 281 · WORLD 9 — Array Avenue. Lecture 07 "Arrays": declaration, indexing from 0, initialisation,
// traversal, sizeof length, out-of-bounds, passing to functions, 2-D arrays (and the Method 2 slide slip).
import { r, C, lines, predict, main, mem, gArray, g2D, gSizeof } from './kit.js';

export default {
  id: 'c9', num: 9, name: 'Array Avenue', icon: '🗄️', color: '#6366f1',
  blurb: 'Store a whole class of values under one name and walk through them with loops.',
  source: 'COE 281 Lecture 07: Arrays',
  levels: [
    {
      id: 'c9-1', type: 'quest', title: 'One Name, Many Boxes', desc: 'Declaring and indexing arrays.',
      steps: [
        { type: 'learn', html: r`<h3>Arrays</h3>
          <p>An <b>array</b> is a fixed number of values of the <b>same type</b>, stored side by side in memory, under one name.</p>
          ${C`
int marks[5] = {67, 80, 45, 90, 72};
printf("%d\n", marks[0]);   // first: 67
printf("%d\n", marks[4]);   // last: 72
marks[2] = 50;              // change the third one`}
          ${mem([['marks[0]', '67'], ['marks[1]', '80'], ['marks[2]', '45'], ['marks[3]', '90'], ['marks[4]', '72']])}
          ${lines([
            ['int marks[5]', 'Reserve 5 ints (5 × 4 = 20 bytes). The size must be known.'],
            ['{67, 80, ...}', 'Initial values. Missing ones become 0: <code>int a[5] = {1, 2};</code> → 1 2 0 0 0. <code>int b[] = {4, 5, 6};</code> lets C count (size 3).'],
            ['marks[0]', 'Indexes start at <b>0</b>, so the last element of an array of size 5 is <b>marks[4]</b>.'],
          ])}
          <div class="tip">⚠️ <code>marks[5]</code> does NOT exist. Real C will not stop you: it reads or overwrites whatever is next in memory. This runner catches it and tells you (“off by one?”).</div>` },
        predict(main('int a[5] = {1, 2};\nprintf("%d %d %d", a[0], a[1], a[4]);')),
        gArray(),
        { type: 'mcq', q: 'int x[10]; Which index is the last valid one?', options: ['9', '10', '11', '1'], answer: 0 },
      ],
    },
    {
      id: 'c9-2', type: 'quest', title: 'Looping Through Arrays', desc: 'Sum, max, average, count, search.',
      steps: [
        { type: 'learn', html: r`<h3>Arrays and for loops go together</h3>
          ${C`
int marks[5] = {67, 80, 45, 90, 72};
int n = sizeof(marks) / sizeof(marks[0]);   // 20 / 4 = 5 elements
int sum = 0, best = marks[0];
for (int i = 0; i < n; i++) {
    sum += marks[i];
    if (marks[i] > best) best = marks[i];
}
printf("Average %.1f, best %d\n", (float) sum / n, best);`}
          <ul><li>Loop with <code>i = 0; i &lt; n</code>, NOT <code>i &lt;= n</code>.</li>
          <li><code>sizeof(arr) / sizeof(arr[0])</code> = number of elements (works only where the array was declared, not on a parameter).</li>
          <li>Reading into an array: <code>scanf("%d", &amp;marks[i]);</code></li></ul>` },
        gArray(), gSizeof(),
        { type: 'code', id: 'c9-rev', q: 'Read n (≤ 100) then n integers, and print them in <b>reverse</b> order separated by spaces. Input <code>4</code> / <code>1 2 3 4</code> → <code>4 3 2 1</code>', starter: main('int n, a[100];\nscanf("%d", &n);\n\n'), solution: main('int n, a[100];\nscanf("%d", &n);\nfor (int i = 0; i < n; i++) scanf("%d", &a[i]);\nfor (int i = n - 1; i >= 0; i--) {\n    printf("%d", a[i]);\n    if (i > 0) printf(" ");\n}\nprintf("\\n");'), tests: [{ stdin: '4\n1 2 3 4\n' }, { stdin: '1\n9\n' }, { stdin: '6\n5 -1 7 0 3 3\n' }], gen: (rand) => { const n = 1 + Math.floor(rand() * 10); return `${n}\n${Array.from({ length: n }, () => Math.floor(rand() * 100) - 50).join(' ')}\n`; }, loose: true },
        { type: 'code', id: 'c9-search', q: 'Read n, then n integers, then a target. Print <code>Found at index i</code> (first match) or <code>Not found</code>.', starter: main('int n, a[100], target;\nscanf("%d", &n);\n\n'), solution: main('int n, a[100], target;\nscanf("%d", &n);\nfor (int i = 0; i < n; i++) scanf("%d", &a[i]);\nscanf("%d", &target);\nfor (int i = 0; i < n; i++) {\n    if (a[i] == target) {\n        printf("Found at index %d\\n", i);\n        return 0;\n    }\n}\nprintf("Not found\\n");'), tests: [{ stdin: '5\n4 8 15 16 23\n15\n' }, { stdin: '3\n1 2 3\n7\n' }, { stdin: '4\n2 2 2 2\n2\n' }] },
      ],
    },
    {
      id: 'c9-3', type: 'quest', title: 'Arrays and Functions', desc: 'Passing arrays (and their length).',
      steps: [
        { type: 'learn', html: r`<h3>Passing an array</h3>
          ${C`
#include <stdio.h>
int sum(int arr[], int n) {
    int s = 0;
    for (int i = 0; i < n; i++) s += arr[i];
    return s;
}
void doubleAll(int arr[], int n) {
    for (int i = 0; i < n; i++) arr[i] *= 2;   // changes the CALLER's array!
}
int main() {
    int a[4] = {1, 2, 3, 4};
    doubleAll(a, 4);
    printf("%d\n", sum(a, 4));   // 20
    return 0;
}`}
          <ul><li>An array is passed as the <b>address of its first element</b>, not a copy. So a function CAN change the caller's array (unlike an int).</li>
          <li>The function cannot find the length itself, so <b>pass n as well</b>.</li></ul>` },
        predict(`#include <stdio.h>\n\nvoid f(int a[], int x) {\n    a[0] = 100;\n    x = 100;\n}\n\nint main() {\n    int arr[2] = {1, 2};\n    int y = 1;\n    f(arr, y);\n    printf("%d %d", arr[0], y);\n    return 0;\n}\n`, { explain: 'The array is shared (its address is passed); the int is copied.' }),
      ],
    },
    {
      id: 'c9-4', type: 'puzzle', title: '2-D Arrays', desc: 'Rows and columns.',
      steps: [
        { type: 'learn', html: r`<h3>Two-dimensional arrays: a table</h3>
          ${C`
int m[3][4] = {
    {0, 1, 2, 3},
    {4, 5, 6, 7},
    {8, 9, 10, 11}
};
for (int i = 0; i < 3; i++) {          // rows
    for (int j = 0; j < 4; j++) {      // columns
        printf("%3d", m[i][j]);
    }
    printf("\n");
}`}
          <p><code>m[i][j]</code> = row i, column j (both from 0). The values can also be listed flat: <code>int m[3][4] = {0,1,2,...,11};</code> fills row 0 first, then row 1, …</p>
          <p class="small muted"><b>Slide check:</b> the slide's “Method 2” shows <code>int x[3][4] = {0,1,2,3}, {4,5,6,7}, {8,9,10,11};</code>, which is missing the OUTER braces and will not compile. It must be <code>{{0,1,2,3}, {4,5,6,7}, {8,9,10,11}}</code>.</p>` },
        g2D(), g2D(),
        { type: 'code', id: 'c9-rows', q: 'Read a 3×3 matrix (9 numbers, row by row) and print each row sum as <code>Row 0: s</code>, then the main-diagonal sum as <code>Diagonal: d</code>.', starter: main('int m[3][3];\n\n'), solution: main('int m[3][3];\nfor (int i = 0; i < 3; i++)\n    for (int j = 0; j < 3; j++)\n        scanf("%d", &m[i][j]);\nint d = 0;\nfor (int i = 0; i < 3; i++) {\n    int s = 0;\n    for (int j = 0; j < 3; j++) s += m[i][j];\n    printf("Row %d: %d\\n", i, s);\n    d += m[i][i];\n}\nprintf("Diagonal: %d\\n", d);'), tests: [{ stdin: '1 2 3\n4 5 6\n7 8 9\n' }, { stdin: '0 0 0 0 0 0 0 0 1\n' }], gen: (rand) => Array.from({ length: 9 }, () => Math.floor(rand() * 21) - 10).join(' ') + '\n' },
      ],
    },
    {
      id: 'c9-5', type: 'project', title: 'Project: Class Score Report', desc: 'Statistics over an array of marks.',
      steps: [
        { type: 'learn', html: r`<h3>🛠️ Project brief</h3>
          <p>Read n (1–100) then n integer marks. Print:</p>
          <pre class="tout">Students: 6
Average: 63.17
Highest: 91
Lowest: 38
Passed (>= 50): 4
Above average: 3</pre>
          <p>for input <code>6</code> / <code>55 91 38 47 72 76</code>. “Above average” counts marks strictly greater than the average (that needs a second loop, which is why we store the marks in an array).</p>` },
        { type: 'code', id: 'c9-report', q: 'Write the report.', starter: main('int n, marks[100];\nscanf("%d", &n);\n\n'), solution: main('int n, marks[100];\nscanf("%d", &n);\nint sum = 0, hi, lo, pass = 0;\nfor (int i = 0; i < n; i++) {\n    scanf("%d", &marks[i]);\n    sum += marks[i];\n    if (i == 0 || marks[i] > hi) hi = marks[i];\n    if (i == 0 || marks[i] < lo) lo = marks[i];\n    if (marks[i] >= 50) pass++;\n}\ndouble avg = (double) sum / n;\nint above = 0;\nfor (int i = 0; i < n; i++) if (marks[i] > avg) above++;\nprintf("Students: %d\\n", n);\nprintf("Average: %.2f\\n", avg);\nprintf("Highest: %d\\n", hi);\nprintf("Lowest: %d\\n", lo);\nprintf("Passed (>= 50): %d\\n", pass);\nprintf("Above average: %d\\n", above);'), tests: [{ stdin: '6\n55 91 38 47 72 76\n' }, { stdin: '1\n50\n' }, { stdin: '4\n10 20 30 40\n' }], gen: (rand) => { const n = 1 + Math.floor(rand() * 15); return `${n}\n${Array.from({ length: n }, () => Math.floor(rand() * 101)).join(' ')}\n`; }, anyPrompt: false, hints: ['First loop: read, sum, track highest/lowest/passed.', 'Second loop: count marks > average.'] },
      ],
    },
    {
      id: 'c9-6', type: 'boss', title: 'BOSS: The Index Imp', desc: 'Arrays at speed.', hearts: 3, time: 100,
      steps: [
        { type: 'mcq', q: 'int a[5] = {3}; a[3] is…', options: ['0', '3', 'garbage', 'an error'], answer: 0 },
        { type: 'mcq', q: 'Number of elements in int a[] = {…} is…', options: ['sizeof(a) / sizeof(a[0])', 'sizeof(a)', 'strlen(a)', 'a.length'], answer: 0 },
        { type: 'mcq', q: 'Passing an array to a function passes…', options: ['the address of its first element', 'a full copy', 'only the first value', 'the size'], answer: 0 },
        gArray(), gArray(), g2D(), gSizeof(),
      ],
    },
  ],
  drills: [gArray(), g2D()],
  flashcards: [
    { id: 'fk9-1', front: 'Array index range', back: 'int a[n]: valid indexes 0 to n−1.' },
    { id: 'fk9-2', front: 'Partial initialisation', back: 'int a[5] = {1, 2}; → 1 2 0 0 0.' },
    { id: 'fk9-3', front: 'Array length', back: 'sizeof(a) / sizeof(a[0]) (only where a is declared).' },
    { id: 'fk9-4', front: 'Arrays in functions', back: 'Passed by address: the function can change them. Pass the length too.' },
    { id: 'fk9-5', front: '2-D init', back: 'int m[3][4] = {{...},{...},{...}}; m[row][col].' },
  ],
};
