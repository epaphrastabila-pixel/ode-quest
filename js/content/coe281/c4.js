// COE 281 · WORLD 4 — Operator Arena. Lecture 03 "Operators": arithmetic (and integer division / modulo),
// ++/--, assignment, relational, logical, conditional ?:, bitwise, comma, sizeof, precedence & associativity.
import { r, C, lines, predict, main, gArith, gIncDec, gLogic } from './kit.js';

export default {
  id: 'c4', num: 4, name: 'Operator Arena', icon: '➗', color: '#84cc16',
  blurb: 'Calculate, compare and combine: every operator in the slides and the order C applies them.',
  source: 'COE 281 Lecture 03: Operators',
  levels: [
    {
      id: 'c4-1', type: 'quest', title: 'Arithmetic and the Remainder', desc: '+ − * / % and integer division.',
      steps: [
        { type: 'learn', html: r`<h3>Arithmetic operators</h3>
          <table class="ct"><tr><th>Op</th><th>Meaning</th><th>A = 10, B = 5</th><th>A = 9, B = 4</th></tr>
          <tr><td><code>+</code></td><td>add (or unary plus)</td><td>15</td><td>13</td></tr>
          <tr><td><code>-</code></td><td>subtract (or unary minus)</td><td>5</td><td>5</td></tr>
          <tr><td><code>*</code></td><td>multiply</td><td>50</td><td>36</td></tr>
          <tr><td><code>/</code></td><td>divide</td><td>2</td><td><b>2</b> (not 2.25!)</td></tr>
          <tr><td><code>%</code></td><td>remainder after division (modulo)</td><td>0</td><td>1</td></tr></table>
          <p><b>int ÷ int always gives an int</b>: <code>9 / 4</code> is 2, because 4 fits into 9 two whole times. The leftover 1 is what <code>9 % 4</code> gives.</p>
          <div class="tip">🧠 % superpowers: <code>n % 2 == 0</code> → n is even · <code>n % 10</code> → last digit of n · <code>n / 10</code> → n without its last digit · <code>n % 7</code> → day of the week after n days.</div>
          <p>% works only on whole numbers. For decimals use <code>fmod</code> from &lt;math.h&gt;.</p>` },
        predict(main('int a = 9, b = 4, c;\nc = a / b;\nprintf("%d %d", c, a % b);')),
        { type: 'input', q: 'What is <code>17 % 5</code>?', prefix: 'Answer:', num: 2, show: '2', explain: '17 = 3 × 5 + 2.' },
        { type: 'input', q: 'What is <code>4 % 9</code>?', prefix: 'Answer:', num: 4, show: '4', explain: '9 fits into 4 zero times; the remainder is 4 itself.' },
        { type: 'learn', html: r`<h3>Splitting a number into digits</h3>
          <p>Remember the problem from World 1, “does n have 3 digits?”. With / and % you can take ANY number apart:</p>
          ${lines([['n % 10', 'the last digit (472 → 2)'], ['n / 10 % 10', 'the middle (tens) digit (472 → 47 → 7)'], ['n / 100', 'the first (hundreds) digit for a 3-digit number (472 → 4)']])}` },
        { type: 'code', id: 'c4-digits', q: 'Read a 3-digit number and print its digits and their sum. For input <code>472</code> print exactly:<pre class="tout">Hundreds: 4\nTens: 7\nUnits: 2\nSum: 13</pre>(The <code>scanf</code> line that reads n is written for you. You will learn it in World 5.)', starter: main('int n;\nscanf("%d", &n);\n\n// your code here\n'), solution: main('int n;\nscanf("%d", &n);\nint h = n / 100, t = n / 10 % 10, u = n % 10;\nprintf("Hundreds: %d\\n", h);\nprintf("Tens: %d\\n", t);\nprintf("Units: %d\\n", u);\nprintf("Sum: %d\\n", h + t + u);'), tests: [{ stdin: '472\n' }, { stdin: '905\n' }, { stdin: '100\n' }], gen: (rand) => `${100 + Math.floor(rand() * 900)}\n`, hints: ['Units digit: n % 10', 'Tens: (n / 10) % 10. Hundreds: n / 100.'] },
        gArith(),
      ],
    },
    {
      id: 'c4-2', type: 'quest', title: '++ and -- (Before or After?)', desc: 'Increment, decrement and assignment operators.',
      steps: [
        { type: 'learn', html: r`<h3>Increment and decrement</h3>
          <p><code>++</code> adds 1 and <code>--</code> subtracts 1. They are <b>unary</b> (one operand). With <code>int a = 10, b = 20;</code>: <code>++a</code> makes 11 and <code>--b</code> makes 19.</p>
          <p>They come in two versions, and the difference matters when the value is <b>used in the same expression</b>:</p>
          ${lines([['y = ++x;', '<b>prefix</b>: change x FIRST, then use the new value. (x = 5 → x 6, y 6)'], ['y = x++;', '<b>postfix</b>: use the OLD value, THEN change x. (x = 5 → y 5, x 6)']])}
          <div class="tip">🧠 Read it left to right: in <code>++x</code> the ++ comes first, so the change happens first. In <code>x++</code> the x comes first, so the old x is used first.</div>
          <p>⚠️ Never change a variable twice in one statement (e.g. <code>printf("%d %d", i++, i)</code>): the result is <b>undefined</b> and different compilers print different things.</p>` },
        predict(main('int x = 5;\nint y = x++;\nprintf("%d %d", x, y);')),
        predict(main('int x = 5;\nint y = ++x;\nprintf("%d %d", x, y);')),
        { type: 'learn', html: r`<h3>Assignment operators</h3>
          <table class="ct"><tr><th>Op</th><th>Example</th><th>Same as</th></tr>
          <tr><td><code>=</code></td><td><code>a = b</code></td><td><code>a = b</code></td></tr>
          <tr><td><code>+=</code></td><td><code>a += b</code></td><td><code>a = a + b</code></td></tr>
          <tr><td><code>-=</code></td><td><code>a -= b</code></td><td><code>a = a - b</code></td></tr>
          <tr><td><code>*=</code></td><td><code>a *= b</code></td><td><code>a = a * b</code></td></tr>
          <tr><td><code>/=</code></td><td><code>a /= b</code></td><td><code>a = a / b</code></td></tr>
          <tr><td><code>%=</code></td><td><code>a %= b</code></td><td><code>a = a % b</code></td></tr></table>` },
        predict(main('int a = 10;\na += 5;\na *= 2;\na %= 7;\nprintf("%d", a);'), { explain: '10 → 15 → 30 → 30 % 7 = 2.' }),
        gIncDec(), gIncDec(),
      ],
    },
    {
      id: 'c4-3', type: 'quest', title: 'Comparing and Combining', desc: 'Relational and logical operators give 1 or 0.',
      steps: [
        { type: 'learn', html: r`<h3>Relational operators: true is 1, false is 0</h3>
          <table class="ct"><tr><th>Op</th><th>Meaning</th><th>Example</th></tr>
          <tr><td><code>==</code></td><td>equal to</td><td><code>5 == 3</code> gives 0</td></tr>
          <tr><td><code>!=</code></td><td>not equal to</td><td><code>5 != 3</code> gives 1</td></tr>
          <tr><td><code>&gt;</code> <code>&lt;</code></td><td>greater / less than</td><td><code>5 &gt; 3</code> gives 1</td></tr>
          <tr><td><code>&gt;=</code> <code>&lt;=</code></td><td>greater/less or equal</td><td><code>5 &lt;= 3</code> gives 0</td></tr></table>
          <div class="tip">⚠️ <code>=</code> STORES, <code>==</code> COMPARES. <code>if (x = 5)</code> puts 5 into x and is always true. This is the most common beginner bug; this runner warns you about it.</div>
          <h3>Logical operators</h3>
          <table class="ct"><tr><th>Op</th><th>Meaning</th><th>c = 5, d = 2</th></tr>
          <tr><td><code>&amp;&amp;</code></td><td>AND: true only if ALL are true</td><td><code>(c == 5) &amp;&amp; (d &gt; 5)</code> → 0</td></tr>
          <tr><td><code>||</code></td><td>OR: true if AT LEAST ONE is true</td><td><code>(c == 5) || (d &gt; 5)</code> → 1</td></tr>
          <tr><td><code>!</code></td><td>NOT: true only if the operand is 0</td><td><code>!(c == 5)</code> → 0</td></tr></table>
          <p>(You met these in COE 253 as ∧, ∨, ¬: same truth tables!) In C, <b>any non-zero value counts as true</b>.</p>
          <p class="small muted"><b>Slide check:</b> one slide says “(a != b) || (c &lt; b) evaluates to 0 because any one of the operands is 0”. For ||, the result is 0 only when <b>both</b> operands are 0.</p>` },
        predict(main('int c = 5, d = 2;\nprintf("%d %d %d", (c == 5) && (d > 5), (c == 5) || (d > 5), !(c == 5));')),
        { type: 'mcq', q: 'How do you check that x is between 1 and 10 (inclusive)?', options: ['x >= 1 && x <= 10', '1 <= x <= 10', 'x >= 1 || x <= 10', 'x == 1 to 10'], answer: 0, explain: '1 <= x <= 10 compiles but is WRONG: (1 <= x) becomes 0 or 1, and that is always <= 10, so it is always true.' },
        { type: 'mcq', q: 'In C, which values count as “true” in a condition?', options: ['any non-zero value', 'only 1', 'only positive numbers', 'only the word true'], answer: 0 },
        gLogic(), gLogic(),
      ],
    },
    {
      id: 'c4-4', type: 'quest', title: '?:, Bitwise, sizeof and the Comma', desc: 'The special operators.',
      steps: [
        { type: 'learn', html: r`<h3>The conditional operator ?:</h3>
          <p class="small muted"><b>Slide check:</b> the slide titled “Conditional Operator (?)” has no content, so here it is.</p>
          <p><code>condition ? valueIfTrue : valueIfFalse</code> is a one-line if-else that <b>gives a value</b>:</p>
          ${C`
int a = 8, b = 13;
int bigger = (a > b) ? a : b;   // 13
printf("%d is %s\n", a, (a % 2 == 0) ? "even" : "odd");`}
          <h3>Bitwise operators</h3>
          <p>They work on the individual <b>bits</b> (0s and 1s). With 6 = <code>0110</code> and 3 = <code>0011</code>:</p>
          <table class="ct"><tr><th>Op</th><th>Meaning</th><th>6 op 3</th></tr>
          <tr><td><code>&amp;</code></td><td>AND each bit</td><td><code>0010</code> = 2</td></tr>
          <tr><td><code>|</code></td><td>OR each bit</td><td><code>0111</code> = 7</td></tr>
          <tr><td><code>^</code></td><td>exclusive OR (different → 1)</td><td><code>0101</code> = 5</td></tr>
          <tr><td><code>~</code></td><td>complement (flip every bit)</td><td><code>~6</code> = −7</td></tr>
          <tr><td><code>&lt;&lt;</code> <code>&gt;&gt;</code></td><td>shift left / right (× or ÷ by 2 per step)</td><td><code>6 &lt;&lt; 1</code> = 12, <code>6 &gt;&gt; 1</code> = 3</td></tr></table>
          <div class="tip">⚠️ <code>^</code> is NOT “to the power of” in C. <code>2 ^ 3</code> is 1. For powers use <code>pow(2, 3)</code> from &lt;math.h&gt; or multiply.</div>
          <h3>Comma and sizeof</h3>
          <p>The <b>comma</b> links related items: <code>int a, c = 5, d;</code>. <b>sizeof</b> gives the size in bytes: <code>sizeof(a)</code> → 4 for an int.</p>` },
        predict(main('int a = 8, b = 13;\nprintf("%d", (a > b) ? a : b);')),
        predict(main('printf("%d %d %d", 6 & 3, 6 | 3, 6 ^ 3);')),
        predict(main('printf("%d %d", 5 << 2, 40 >> 3);'), { explain: '5 << 2 = 5 × 2 × 2 = 20. 40 >> 3 = 40 ÷ 8 = 5.' }),
        { type: 'mcq', q: 'What does 2 ^ 3 give in C?', options: ['1 (bitwise XOR)', '8', '6', '9'], answer: 0, keep: true },
        { type: 'code', id: 'c4-max', q: 'Read two integers and print the larger one using the <b>?: operator</b> (no if). For input <code>8 13</code> print <code>Larger: 13</code>.', starter: main('int a, b;\nscanf("%d %d", &a, &b);\n\n'), solution: main('int a, b;\nscanf("%d %d", &a, &b);\nint big = (a > b) ? a : b;\nprintf("Larger: %d\\n", big);'), tests: [{ stdin: '8 13\n' }, { stdin: '20 -4\n' }, { stdin: '7 7\n' }], gen: (rand) => `${Math.floor(rand() * 200) - 100} ${Math.floor(rand() * 200) - 100}\n`, mustUse: [[/\?/, 'Use the conditional operator ?: for this one.']], forbid: [[/\bif\s*\(/, 'Try it without if: use ?: instead.']] },
      ],
    },
    {
      id: 'c4-5', type: 'puzzle', title: 'Precedence and Associativity', desc: 'Which operator goes first.',
      problem: 'Work out res = a + b * c / 2 with a = 6, b = 3, c = 4, exactly like the compiler.',
      steps: [
        { type: 'learn', html: r`<h3>Who goes first?</h3>
          <ul><li><b>Precedence</b>: which operation happens first when the operators are different (like BODMAS).</li>
          <li><b>Associativity</b>: which happens first when operators have the same precedence: most go <b>left to right</b>; assignment (=, +=) and unary operators go <b>right to left</b>.</li></ul>
          <table class="ct"><tr><th>Higher ↓ lower</th><th>Operators</th><th>Associativity</th></tr>
          <tr><td>1</td><td><code>() [] x++ x--</code></td><td>left → right</td></tr>
          <tr><td>2</td><td><code>++x --x + - ! ~ (type) * &amp; sizeof</code> (unary)</td><td>right → left</td></tr>
          <tr><td>3</td><td><code>* / %</code></td><td>left → right</td></tr>
          <tr><td>4</td><td><code>+ -</code></td><td>left → right</td></tr>
          <tr><td>5</td><td><code>&lt;&lt; &gt;&gt;</code></td><td>left → right</td></tr>
          <tr><td>6</td><td><code>&lt; &lt;= &gt; &gt;=</code></td><td>left → right</td></tr>
          <tr><td>7</td><td><code>== !=</code></td><td>left → right</td></tr>
          <tr><td>8–10</td><td><code>&amp;</code> then <code>^</code> then <code>|</code></td><td>left → right</td></tr>
          <tr><td>11–12</td><td><code>&amp;&amp;</code> then <code>||</code></td><td>left → right</td></tr>
          <tr><td>13</td><td><code>?:</code></td><td>right → left</td></tr>
          <tr><td>14</td><td><code>= += -= *= /= %=</code> …</td><td>right → left</td></tr>
          <tr><td>15</td><td><code>,</code></td><td>left → right</td></tr></table>
          <div class="tip">When in doubt, add brackets. They cost nothing and make your intention clear.</div>` },
        { type: 'order', q: 'res = a + b * c / 2 with a = 6, b = 3, c = 4. Put the operations in the order C does them.', items: ['b * c = 12', '12 / 2 = 6', 'a + 6 = 12', 'res = 12'], trail: 'b*c → /2 → a+ → store: res = 12', explain: '* and / have the same precedence, so left to right: b * c first, then / 2.' },
        { type: 'input', q: 'Slide example: what does <code>printf("%d", 10 + 20 * 30);</code> print?', prefix: 'Output:', num: 610, show: '610', trail: '10 + 20 * 30 = 610' },
        { type: 'input', q: 'Slide example: <code>printf("%d", 100 / 10 * 10);</code>', prefix: 'Output:', num: 100, show: '100', explain: 'Same precedence → left to right: (100 / 10) * 10 = 100, NOT 100 / 100 = 1.' },
        { type: 'input', q: 'Slide example: <code>int exp = 100 + 200 / 10 - 3 * 10;</code> What is exp?', prefix: 'exp =', num: 90, show: '90', explain: '200/10 = 20 and 3*10 = 30 first, then 100 + 20 − 30 = 90.' },
        gArith(), gArith(),
      ],
    },
    {
      id: 'c4-6', type: 'project', title: 'Project: Time Converter', desc: 'Turn seconds into hours, minutes and seconds.',
      steps: [
        { type: 'learn', html: r`<h3>🛠️ Project brief</h3>
          <p>A stopwatch app stores time as a total number of seconds. Convert it for humans.</p>
          <p>Read a whole number of seconds and print hours, minutes and seconds, then the total in minutes with 2 decimals. For input <code>3725</code>:</p>
          <pre class="tout">3725 seconds = 1 h 2 min 5 s
In minutes: 62.08</pre>
          <ul><li>1 hour = 3600 s, 1 minute = 60 s. Use / and %.</li><li>For the minutes with decimals, avoid integer division.</li></ul>` },
        { type: 'code', id: 'c4-time', q: 'Write the converter.', starter: main('int total;\nscanf("%d", &total);\n\n'), solution: main('int total;\nscanf("%d", &total);\nint h = total / 3600;\nint m = total % 3600 / 60;\nint s = total % 60;\nprintf("%d seconds = %d h %d min %d s\\n", total, h, m, s);\nprintf("In minutes: %.2f\\n", total / 60.0);'), tests: [{ stdin: '3725\n' }, { stdin: '59\n' }, { stdin: '86399\n' }], gen: (rand) => `${Math.floor(rand() * 100000)}\n`, hints: ['hours = total / 3600', 'minutes = (total % 3600) / 60, seconds = total % 60', 'total / 60.0 keeps the decimals.'] },
      ],
    },
    {
      id: 'c4-7', type: 'boss', title: 'BOSS: The Operator Ogre', desc: 'Mixed operators at speed.', hearts: 3, time: 90,
      steps: [
        { type: 'mcq', q: 'int c = 9 / 4; c is…', options: ['2', '2.25', '3', '1'], answer: 0, keep: true },
        { type: 'mcq', q: 'Which operator gives the remainder?', options: ['%', '/', '\\\\', 'mod'], answer: 0 },
        { type: 'mcq', q: 'x = 5; y = x++; Now…', options: ['y is 5, x is 6', 'y is 6, x is 6', 'y is 5, x is 5', 'y is 6, x is 5'], answer: 0 },
        { type: 'mcq', q: '5 != 3 gives…', options: ['1', '0', 'true', '5'], answer: 0 },
        { type: 'mcq', q: 'a += b means…', options: ['a = a + b', 'a = b', 'b = a + b', 'a == a + b'], answer: 0 },
        gArith(), gArith(), gIncDec(), gLogic(),
      ],
    },
  ],
  drills: [gArith(), gIncDec(), gLogic()],
  flashcards: [
    { id: 'fk4-1', front: '9 / 4 and 9 % 4', back: '2 and 1. int ÷ int chops decimals; % is the remainder.' },
    { id: 'fk4-2', front: 'x++ vs ++x', back: 'x++ uses the old value then adds 1. ++x adds 1 first, then uses the new value.' },
    { id: 'fk4-3', front: '= vs ==', back: '= stores a value. == compares (gives 1 or 0).' },
    { id: 'fk4-4', front: '&&, ||, !', back: 'AND (all true), OR (at least one true), NOT. Non-zero = true.' },
    { id: 'fk4-5', front: 'cond ? a : b', back: 'Conditional operator: gives a if cond is true, else b.' },
    { id: 'fk4-6', front: 'Precedence ladder', back: 'unary > * / % > + − > relational > equality > && > || > ?: > assignment.' },
    { id: 'fk4-7', front: '^ in C', back: 'Bitwise XOR, not power. Use pow() or multiplication.' },
  ],
};
