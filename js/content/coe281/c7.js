// COE 281 · WORLD 7 — Loop Lagoon. Lecture 05 (part 2) "Flow of Control": while, do-while, for,
// break/continue, nested loops, sentinel and menu loops.
import { r, C, lines, predict, main, gLoop, gLoopCount } from './kit.js';

export default {
  id: 'c7', num: 7, name: 'Loop Lagoon', icon: '🔁', color: '#06b6d4',
  blurb: 'Repeat work without repeating code: while, do-while, for, and loops inside loops.',
  source: 'COE 281 Lecture 05: Flow of Control (loops)',
  levels: [
    {
      id: 'c7-1', type: 'quest', title: 'while', desc: 'Repeat while a condition stays true.',
      steps: [
        { type: 'learn', html: r`<h3>while (condition) { body }</h3>
          ${C`
int i = 1;
while (i <= 5) {
    printf("%d ", i);
    i++;
}
printf("\nAfter the loop i = %d\n", i);`}
          ${lines([
            ['int i = 1;', '<b>Initialise</b> the loop variable.'],
            ['while (i <= 5)', '<b>Test</b>: if true, run the body; if false, jump past the loop.'],
            ['printf("%d ", i);', 'The work.'],
            ['i++;', '<b>Update</b>. Forget this and i stays 1 forever: an <b>infinite loop</b>.'],
          ])}
          <p>Press ▶ Try it, then 👣 Step through to watch i change and the condition get checked each time. The loop stops when i becomes 6, so the last line prints 6.</p>` },
        predict(main('int n = 10;\nwhile (n > 0) {\n    printf("%d ", n);\n    n -= 3;\n}')),
        gLoop(),
        { type: 'code', id: 'c7-sum', q: 'Read n and print the sum 1 + 2 + … + n using a <b>while</b> loop. Input <code>10</code> → <code>Sum = 55</code>', starter: main('int n, i = 1, sum = 0;\nscanf("%d", &n);\n\n'), solution: main('int n, i = 1, sum = 0;\nscanf("%d", &n);\nwhile (i <= n) {\n    sum += i;\n    i++;\n}\nprintf("Sum = %d\\n", sum);'), tests: [{ stdin: '10\n' }, { stdin: '1\n' }, { stdin: '0\n' }, { stdin: '100\n' }], gen: (rand) => `${Math.floor(rand() * 500)}\n`, mustUse: [[/\bwhile\b/, 'Use a while loop.']] },
      ],
    },
    {
      id: 'c7-2', type: 'quest', title: 'do-while', desc: 'Run first, test after: at least once.',
      steps: [
        { type: 'learn', html: r`<h3>do { body } while (condition);</h3>
          <p>The body runs <b>first</b> and the condition is checked <b>after</b>, so the body always runs <b>at least once</b>. Note the <code>;</code> after the while.</p>
          ${C`
int pin;
do {
    printf("Enter PIN: ");
    scanf("%d", &pin);
} while (pin != 1234);
printf("Welcome!\n");`}
          <p>Perfect for menus and input checking: you must ask at least once before you can check the answer.</p>` },
        predict(main('int k = 10;\ndo {\n    printf("%d ", k);\n    k++;\n} while (k < 5);'), { explain: 'The condition is false from the start, but do-while still runs the body once.' }),
        predict(main('int k = 10;\nwhile (k < 5) {\n    printf("%d ", k);\n    k++;\n}\nprintf("end");'), { explain: 'while checks first: the body never runs.' }),
        { type: 'code', id: 'c7-valid', q: 'Keep reading numbers until the user enters one between 1 and 10. Then print <code>Accepted: n</code>. (Use do-while.) Input <code>15 -2 7</code> → <code>Accepted: 7</code>', starter: main('int n;\n\n'), solution: main('int n;\ndo {\n    scanf("%d", &n);\n} while (n < 1 || n > 10);\nprintf("Accepted: %d\\n", n);'), tests: [{ stdin: '15 -2 7\n' }, { stdin: '3\n' }, { stdin: '0 11 10\n' }], mustUse: [[/\bdo\b/, 'Use a do-while loop.']] },
      ],
    },
    {
      id: 'c7-3', type: 'quest', title: 'for, break and continue', desc: 'The counting loop.',
      steps: [
        { type: 'learn', html: r`<h3>for (init; condition; update) { body }</h3>
          <p>A <code>for</code> puts the three parts of a counting loop on one line:</p>
          ${C`
for (int i = 1; i <= 5; i++) {
    printf("%d x 7 = %d\n", i, i * 7);
}`}
          <p>Order: <b>init</b> once → <b>test</b> → body → <b>update</b> → test → body → update → … until the test is false.</p>
          <h3>break and continue</h3>
          ${lines([['break;', 'leave the loop immediately'], ['continue;', 'skip the rest of THIS turn and go to the next one (in a for, the update still runs)']])}
          ${C`
for (int i = 1; i <= 10; i++) {
    if (i % 3 == 0) continue;   // skip 3, 6, 9
    if (i == 8) break;          // stop at 8
    printf("%d ", i);
}`}` },
        predict(main('for (int i = 1; i <= 10; i++) {\n    if (i % 3 == 0) continue;\n    if (i == 8) break;\n    printf("%d ", i);\n}')),
        gLoop(), gLoopCount(),
        { type: 'mcq', q: 'for (i = 0; i < 10; i++); { printf("x"); } prints x how many times?', options: ['Once: the ; after ) makes the loop body empty', '10 times', '0 times', '11 times'], answer: 0 },
        { type: 'code', id: 'c7-table', q: 'Read n and print its multiplication table from 1 to 12 in the format <code>7 x 1 = 7</code> (one per line). Use a for loop.', starter: main('int n;\nscanf("%d", &n);\n\n'), solution: main('int n;\nscanf("%d", &n);\nfor (int i = 1; i <= 12; i++) {\n    printf("%d x %d = %d\\n", n, i, n * i);\n}'), tests: [{ stdin: '7\n' }, { stdin: '12\n' }], gen: (rand) => `${Math.floor(rand() * 30) + 1}\n`, mustUse: [[/\bfor\b/, 'Use a for loop.']] },
      ],
    },
    {
      id: 'c7-4', type: 'puzzle', title: 'Nested Loops and Patterns', desc: 'A loop inside a loop.',
      steps: [
        { type: 'learn', html: r`<h3>Loops inside loops</h3>
          <p>For each turn of the <b>outer</b> loop, the <b>inner</b> loop runs completely. Rows and columns:</p>
          ${C`
for (int row = 1; row <= 4; row++) {
    for (int col = 1; col <= row; col++) {
        printf("*");
    }
    printf("\n");
}`}
          <p>Row 1 prints 1 star, row 2 prints 2 stars… because the inner loop runs up to <code>row</code>. Step through it to see.</p>` },
        predict(main('for (int i = 1; i <= 3; i++) {\n    for (int j = 1; j <= 2; j++) {\n        printf("%d%d ", i, j);\n    }\n}')),
        { type: 'code', id: 'c7-tri', q: 'Read n and print a number triangle. Input <code>4</code>:<pre class="tout">1\n1 2\n1 2 3\n1 2 3 4</pre>(Numbers separated by single spaces, no space at the end of a line.)', starter: main('int n;\nscanf("%d", &n);\n\n'), solution: main('int n;\nscanf("%d", &n);\nfor (int i = 1; i <= n; i++) {\n    for (int j = 1; j <= i; j++) {\n        if (j > 1) printf(" ");\n        printf("%d", j);\n    }\n    printf("\\n");\n}'), tests: [{ stdin: '4\n' }, { stdin: '1\n' }, { stdin: '6\n' }], gen: (rand) => `${Math.floor(rand() * 9) + 1}\n`, hints: ['Outer loop: rows i = 1..n. Inner loop: j = 1..i.', 'Print a space BEFORE every number except the first.'] },
      ],
    },
    {
      id: 'c7-5', type: 'project', title: 'Project: Guess the Number', desc: 'A menu-style game loop with hints and a counter.',
      steps: [
        { type: 'learn', html: r`<h3>🛠️ Project brief</h3>
          <p>The secret number is <b>read first</b> (so the checker can test it; in a real game you would use <code>rand()</code>). Then keep reading guesses:</p>
          <ul><li>too small → print <code>Too low</code></li><li>too big → print <code>Too high</code></li><li>correct → print <code>Correct! You got it in N tries</code> and stop.</li></ul>
          <p>If the guesses run out (input ends) the loop must also stop: check that scanf returned 1. Example input <code>42</code> then <code>50 30 42</code>:</p>
          <pre class="tout">Too high
Too low
Correct! You got it in 3 tries</pre>` },
        { type: 'code', id: 'c7-guess', q: 'Write the game.', starter: main('int secret, guess, tries = 0;\nscanf("%d", &secret);\n\n'), solution: main('int secret, guess, tries = 0;\nscanf("%d", &secret);\nwhile (scanf("%d", &guess) == 1) {\n    tries++;\n    if (guess < secret) printf("Too low\\n");\n    else if (guess > secret) printf("Too high\\n");\n    else {\n        printf("Correct! You got it in %d tries\\n", tries);\n        break;\n    }\n}'), tests: [{ stdin: '42\n50 30 42\n' }, { stdin: '7\n7\n' }, { stdin: '10\n1 2 3 10 11\n' }], gen: (rand) => { const s = Math.floor(rand() * 100) + 1; const g = [1 + Math.floor(rand() * 100), 1 + Math.floor(rand() * 100), s]; return `${s}\n${g.join(' ')}\n`; }, hints: ['while (scanf("%d", &guess) == 1) { ... }', 'Use break when the guess is correct.'] },
      ],
    },
    {
      id: 'c7-6', type: 'boss', title: 'BOSS: The Infinite Kraken', desc: 'Loops under pressure.', hearts: 3, time: 100,
      steps: [
        { type: 'mcq', q: 'Which loop always runs its body at least once?', options: ['do-while', 'while', 'for', 'none'], answer: 0 },
        { type: 'mcq', q: 'continue in a for loop…', options: ['skips to the update and the next test', 'exits the loop', 'restarts at init', 'stops the program'], answer: 0 },
        { type: 'mcq', q: 'int i = 0; while (i < 5) printf("%d", i); will…', options: ['loop forever (i never changes)', 'print 01234', 'print nothing', 'not compile'], answer: 0 },
        gLoop(), gLoop(), gLoopCount(), gLoopCount(),
      ],
    },
  ],
  drills: [gLoop(), gLoopCount()],
  flashcards: [
    { id: 'fk7-1', front: 'Three parts of a loop', back: 'Initialise, test, update. Missing update → infinite loop.' },
    { id: 'fk7-2', front: 'while vs do-while', back: 'while tests first (may run 0 times); do-while runs at least once.' },
    { id: 'fk7-3', front: 'for order', back: 'init once → test → body → update → test …' },
    { id: 'fk7-4', front: 'break vs continue', back: 'break leaves the loop; continue skips to the next turn.' },
    { id: 'fk7-5', front: 'Nested loops', back: 'The inner loop runs completely for every turn of the outer loop.' },
  ],
};
