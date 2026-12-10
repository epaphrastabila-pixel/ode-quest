// COE 281 · WORLD 6 — Decision Junction. Lecture 05 (part 1) "Flow of Control": if, if-else, else-if ladder,
// nested if, switch with break and fall-through, goto (as used in Lab 6).
import { r, C, lines, predict, main, gIf, gSwitch, gLogic } from './kit.js';

export default {
  id: 'c6', num: 6, name: 'Decision Junction', icon: '🔀', color: '#14b8a6',
  blurb: 'Make programs choose: if, else if, switch and the traps around them.',
  source: 'COE 281 Lecture 05: Flow of Control (decisions)',
  levels: [
    {
      id: 'c6-1', type: 'quest', title: 'if and if-else', desc: 'Run code only when a condition is true.',
      steps: [
        { type: 'learn', html: r`<h3>Flow of control</h3>
          <p>Normally C runs statements one after another, top to bottom (<b>sequence</b>). <b>Selection</b> statements let it choose which statements to run.</p>
          ${C`
int mark = 65;
if (mark >= 50) {
    printf("Pass\n");
} else {
    printf("Fail\n");
}
printf("Done\n");`}
          ${lines([
            ['if (mark >= 50)', 'Work out the condition in brackets. Non-zero = true, 0 = false.'],
            ['{ printf("Pass\\n"); }', 'Runs ONLY when the condition is true.'],
            ['else { ... }', 'Runs ONLY when the condition is false. Exactly one of the two blocks runs.'],
            ['printf("Done\\n");', 'After the if-else, the program continues normally.'],
          ])}
          <div class="tip">⚠️ Three classic bugs: <code>if (x = 5)</code> (stores instead of comparing), <code>if (x &gt; 0);</code> (the stray <code>;</code> ends the if, so the block below ALWAYS runs), and forgetting braces when the block has more than one statement.</div>` },
        predict(main('int mark = 45;\nif (mark >= 50) {\n    printf("Pass");\n} else {\n    printf("Fail");\n}')),
        predict(main('int x = 3;\nif (x > 5)\n    printf("A");\n    printf("B");'), { q: 'No braces! What does this print?', explain: 'Without braces only the FIRST statement belongs to the if. printf("B") always runs, whatever the indentation suggests.' }),
        { type: 'code', id: 'c6-even', q: 'Read an integer and print <code>n is even</code> or <code>n is odd</code> (with the number). Input <code>7</code> → <code>7 is odd</code>', starter: main('int n;\nscanf("%d", &n);\n\n'), solution: main('int n;\nscanf("%d", &n);\nif (n % 2 == 0) {\n    printf("%d is even\\n", n);\n} else {\n    printf("%d is odd\\n", n);\n}'), tests: [{ stdin: '7\n' }, { stdin: '10\n' }, { stdin: '0\n' }, { stdin: '-3\n' }], gen: (rand) => `${Math.floor(rand() * 2000) - 1000}\n`, hints: ['n % 2 == 0 means even.', 'Careful: -3 % 2 is -1 in C, so test == 0 rather than == 1.'] },
      ],
    },
    {
      id: 'c6-2', type: 'quest', title: 'The else-if Ladder', desc: 'Several choices, only the first true one runs.',
      steps: [
        { type: 'learn', html: r`<h3>else if</h3>
          ${C`
int score = 67;
if (score >= 70)      printf("A\n");
else if (score >= 60) printf("B\n");
else if (score >= 50) printf("C\n");
else if (score >= 40) printf("D\n");
else                  printf("F\n");`}
          <p>C checks the conditions <b>top to bottom</b> and runs the block of the <b>first</b> true one, then skips the rest. 67 fails <code>&gt;= 70</code>, passes <code>&gt;= 60</code> → B. It never checks <code>&gt;= 50</code>, even though that is also true.</p>
          <div class="tip">That is why the order matters: put <code>&gt;= 40</code> first and every pass would be a D.</div>
          <h3>Nested if</h3>
          <p>An if inside another if. Each <code>else</code> belongs to the <b>nearest</b> unmatched if above it. Use braces to make it obvious.</p>` },
        gIf(), gIf(),
        { type: 'mcq', q: 'In an if / else-if chain, how many blocks can run?', options: ['At most one', 'All the true ones', 'Exactly two', 'Always all of them'], answer: 0 },
        { type: 'code', id: 'c6-grade', q: 'KNUST-style grading. Read a mark (0–100) and print the grade: 70+ A, 60–69 B, 50–59 C, 40–49 D, below 40 F. Format: <code>Grade: B</code>. If the mark is outside 0–100 print <code>Invalid mark</code>.', starter: main('int mark;\nscanf("%d", &mark);\n\n'), solution: main('int mark;\nscanf("%d", &mark);\nif (mark < 0 || mark > 100) printf("Invalid mark\\n");\nelse if (mark >= 70) printf("Grade: A\\n");\nelse if (mark >= 60) printf("Grade: B\\n");\nelse if (mark >= 50) printf("Grade: C\\n");\nelse if (mark >= 40) printf("Grade: D\\n");\nelse printf("Grade: F\\n");'), tests: [{ stdin: '67\n' }, { stdin: '70\n' }, { stdin: '39\n' }, { stdin: '101\n' }, { stdin: '-5\n' }, { stdin: '50\n' }], gen: (rand) => `${Math.floor(rand() * 110) - 5}\n`, hints: ['Check the invalid case first.', 'Then go from the highest grade down.'] },
      ],
    },
    {
      id: 'c6-3', type: 'quest', title: 'switch, break and Fall-Through', desc: 'Choosing by exact value.',
      steps: [
        { type: 'learn', html: r`<h3>switch</h3>
          ${C`
int choice = 2;
switch (choice) {
    case 1:
        printf("Check balance\n");
        break;
    case 2:
        printf("Withdraw\n");
        break;
    case 3:
        printf("Deposit\n");
        break;
    default:
        printf("Invalid option\n");
}`}
          ${lines([
            ['switch (choice)', 'Look at the value of choice (an int or char, not a float or string).'],
            ['case 2:', 'Jump to the case whose constant equals the value.'],
            ['break;', 'Leave the switch. <b>Without break, execution falls through into the next case!</b>'],
            ['default:', 'Runs when no case matches (like the final else).'],
          ])}
          <div class="tip">Fall-through is sometimes useful: <code>case 'a': case 'A': printf("Apple"); break;</code> handles both letters.</div>` },
        gSwitch(), gSwitch(),
        { type: 'mcq', q: 'Which type can NOT be used in switch( )?', options: ['float', 'int', 'char', 'a char variable like op'], answer: 0 },
        { type: 'code', id: 'c6-calc', q: 'Simple calculator. Read <code>a op b</code> (e.g. <code>12 * 3</code>) where op is one of + - * / and print <code>12 * 3 = 36</code> using a <b>switch</b>. For / print the result with 2 decimals (e.g. <code>7 / 2 = 3.50</code>). If b is 0 for / print <code>Cannot divide by zero</code>; for any other op print <code>Unknown operator</code>.', starter: main('int a, b;\nchar op;\nscanf("%d %c %d", &a, &op, &b);\n\n'), solution: main('int a, b;\nchar op;\nscanf("%d %c %d", &a, &op, &b);\nswitch (op) {\n    case \'+\': printf("%d + %d = %d\\n", a, b, a + b); break;\n    case \'-\': printf("%d - %d = %d\\n", a, b, a - b); break;\n    case \'*\': printf("%d * %d = %d\\n", a, b, a * b); break;\n    case \'/\':\n        if (b == 0) printf("Cannot divide by zero\\n");\n        else printf("%d / %d = %.2f\\n", a, b, (float) a / b);\n        break;\n    default: printf("Unknown operator\\n");\n}'), tests: [{ stdin: '12 * 3\n' }, { stdin: '7 / 2\n' }, { stdin: '5 / 0\n' }, { stdin: '9 - 20\n' }, { stdin: '1 % 2\n' }, { stdin: '4 + 4\n' }], gen: (rand) => `${Math.floor(rand() * 100)} ${'+-*/'[Math.floor(rand() * 4)]} ${Math.floor(rand() * 20)}\n`, mustUse: [[/\bswitch\b/, 'Use a switch statement for this one.']], hints: ["case '+': (a char constant in single quotes)", 'Do not forget break; after each case.', '(float) a / b for the division.'] },
      ],
    },
    {
      id: 'c6-4', type: 'project', title: 'Project: Electricity Bill', desc: 'Tiered tariff with input validation.',
      steps: [
        { type: 'learn', html: r`<h3>🛠️ Project brief</h3>
          <p>A (made-up) prepaid tariff charges per kWh in bands:</p>
          <table class="ct"><tr><th>Units used</th><th>Price per unit</th></tr><tr><td>first 50 units</td><td>GH₵ 0.70</td></tr><tr><td>next 100 units (51–150)</td><td>GH₵ 1.10</td></tr><tr><td>every unit above 150</td><td>GH₵ 1.50</td></tr></table>
          <p>A service charge of GH₵ 5.00 is added to every bill. Read the units (int) and print:</p>
          <pre class="tout">Units: 180
Energy: GHC 190.00
Service: GHC 5.00
Total: GHC 195.00</pre>
          <p>(180 units = 50×0.70 + 100×1.10 + 30×1.50 = 35 + 110 + 45 = 190.) For a negative input print only <code>Invalid units</code>.</p>` },
        { type: 'code', id: 'c6-bill', q: 'Write the bill calculator.', starter: main('int units;\nscanf("%d", &units);\n\n'), solution: main('int units;\nscanf("%d", &units);\nif (units < 0) {\n    printf("Invalid units\\n");\n    return 0;\n}\ndouble energy;\nif (units <= 50) energy = units * 0.70;\nelse if (units <= 150) energy = 50 * 0.70 + (units - 50) * 1.10;\nelse energy = 50 * 0.70 + 100 * 1.10 + (units - 150) * 1.50;\nprintf("Units: %d\\n", units);\nprintf("Energy: GHC %.2f\\n", energy);\nprintf("Service: GHC %.2f\\n", 5.0);\nprintf("Total: GHC %.2f\\n", energy + 5);'), tests: [{ stdin: '180\n' }, { stdin: '30\n' }, { stdin: '150\n' }, { stdin: '0\n' }, { stdin: '-4\n' }], gen: (rand) => `${Math.floor(rand() * 400)}\n`, hints: ['Three cases: units <= 50, units <= 150, more.', 'Above 150: 50*0.70 + 100*1.10 + (units-150)*1.50'] },
      ],
    },
    {
      id: 'c6-5', type: 'boss', title: 'BOSS: The Branching Hydra', desc: 'Decisions at speed.', hearts: 3, time: 90,
      steps: [
        { type: 'mcq', q: 'if (x = 0) printf("zero"); with x = 0 prints…', options: ['nothing: x = 0 stores 0, which is false', 'zero', 'an error', '0'], answer: 0 },
        { type: 'mcq', q: 'A switch case without break…', options: ['falls through into the next case', 'causes a compile error', 'exits the program', 'restarts the switch'], answer: 0 },
        { type: 'mcq', q: 'The else part runs when…', options: ['the if condition is 0 (false)', 'the condition is non-zero', 'always', 'never'], answer: 0 },
        gIf(), gIf(), gSwitch(), gLogic(),
      ],
    },
  ],
  drills: [gIf(), gSwitch()],
  flashcards: [
    { id: 'fk6-1', front: 'else-if ladder', back: 'Conditions checked top to bottom; only the FIRST true block runs.' },
    { id: 'fk6-2', front: 'switch without break', back: 'Falls through: runs the following cases too.' },
    { id: 'fk6-3', front: 'if (x > 0);', back: 'The ; is an empty statement: the block after it always runs. Bug!' },
    { id: 'fk6-4', front: 'switch value types', back: 'int or char (integer types). Not float, not strings.' },
  ],
};
