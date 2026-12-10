// COE 281 · WORLD 5 — I/O Port. Lecture 04 "Data Input and Output": printf control strings, width and
// precision, scanf and the & operator, multiple inputs, getchar/putchar, gets/puts (and why fgets is safer).
import { r, C, lines, predict, main, gFormat } from './kit.js';

export default {
  id: 'c5', num: 5, name: 'I/O Port', icon: '⌨️', color: '#22c55e',
  blurb: 'Talk to the user: print exactly what you mean, and read what they type without the classic bugs.',
  source: 'COE 281 Lecture 04: Data Input and Output',
  levels: [
    {
      id: 'c5-1', type: 'quest', title: 'printf, Fully Explained', desc: 'Control strings, specifiers, order, width and precision.',
      steps: [
        { type: 'learn', html: r`<h3>printf("control string", arg1, arg2, …);</h3>
          <p>The <b>control string</b> is printed as it is, except that each <b>format specifier</b> (starting with %) is replaced by the next argument, <b>in order</b>.</p>
          <table class="ct"><tr><th>Specifier</th><th>Prints</th><th>Example → output</th></tr>
          <tr><td><code>%d</code> or <code>%i</code></td><td>int</td><td><code>printf("%d", 42)</code> → 42</td></tr>
          <tr><td><code>%f</code></td><td>float/double, 6 decimals</td><td><code>printf("%f", 2.5)</code> → 2.500000</td></tr>
          <tr><td><code>%g</code></td><td>float/double, short form (no trailing zeros)</td><td><code>printf("%g", 90.61)</code> → 90.61</td></tr>
          <tr><td><code>%e</code></td><td>scientific notation</td><td><code>printf("%e", 1234.5)</code> → 1.234500e+03</td></tr>
          <tr><td><code>%c</code></td><td>one character</td><td><code>printf("%c", 'A')</code> → A</td></tr>
          <tr><td><code>%s</code></td><td>a string</td><td><code>printf("%s", "Kumasi")</code> → Kumasi</td></tr>
          <tr><td><code>%u</code> <code>%ld</code> <code>%lu</code></td><td>unsigned, long, unsigned long</td><td><code>printf("%lu", sizeof(int))</code> → 4</td></tr>
          <tr><td><code>%x</code> <code>%o</code></td><td>hexadecimal, octal</td><td><code>printf("%x", 255)</code> → ff</td></tr>
          <tr><td><code>%p</code></td><td>a memory address</td><td><code>printf("%p", &amp;x)</code></td></tr>
          <tr><td><code>%%</code></td><td>a % sign</td><td><code>printf("50%%")</code> → 50%</td></tr></table>
          ${C`
int count = 4;
float weight = 90.61;
printf("Angela who bought %d oranges weighs %g kilograms\n", count, weight);`}
          <div class="tip">⚠️ The order matters: the 1st % uses the 1st value, the 2nd uses the 2nd, and so on. A wrong type (e.g. <code>%d</code> with a float) prints <b>garbage</b> on a real computer; this runner flags it as a 🐞 bug.</div>` },
        predict(main('int count = 4;\nfloat weight = 90.61;\nprintf("Angela who bought %d oranges weighs %g kilograms", count, weight);')),
        { type: 'learn', html: r`<h3>Width and precision (the slide says “find out more”: here it is)</h3>
          <p>Between % and the letter you can add <code>%[flags][width][.precision]</code>:</p>
          ${lines([
            ['%.2f', '2 decimal places, rounded: 3.14159 → <code>3.14</code>'],
            ['%8.2f', 'at least 8 characters wide, 2 decimals, padded with spaces on the LEFT: <code>&nbsp;&nbsp;&nbsp;&nbsp;3.14</code>'],
            ['%5d', 'int in a field 5 wide (right-aligned): <code>&nbsp;&nbsp;&nbsp;42</code>'],
            ['%-5d', 'left-aligned (pad on the right): <code>42&nbsp;&nbsp;&nbsp;</code>'],
            ['%05d', 'pad with zeros: <code>00042</code>'],
            ['%+d', 'always show the sign: <code>+42</code>'],
            ['%.3s', 'only the first 3 characters of a string: "Kumasi" → <code>Kum</code>'],
          ])}
          <div class="tip">Width is how you make neat tables and receipts: every number takes the same space, so columns line up.</div>` },
        predict(main('float p = 3.14159;\nprintf("[%.2f] [%8.2f] [%-6.1f]", p, p, p);'), { q: 'What does this print, exactly? (Spaces count.)' }),
        predict(main('int n = 42;\nprintf("[%5d] [%-5d] [%05d]", n, n, n);'), { q: 'What does this print, exactly?' }),
        gFormat(),
      ],
    },
    {
      id: 'c5-2', type: 'quest', title: 'scanf and the & Operator', desc: 'Reading numbers from the keyboard.',
      steps: [
        { type: 'learn', html: r`<h3>scanf("control string", &amp;var1, &amp;var2, …);</h3>
          ${C`
#include <stdio.h>
int main() {
    int personAge;
    printf("How old are you? ");
    scanf("%d", &personAge);
    printf("Next year you will be %d\n", personAge + 1);
    return 0;
}`}
          ${lines([
            ['int personAge;', 'Make a box for the age.'],
            ['printf("How old are you? ");', 'A <b>prompt</b>, so the user knows what to type.'],
            ['scanf("%d", &personAge);', 'WAIT (blinking cursor) until the user types a number and presses Enter. Read it as an int (<code>%d</code>) and store it in personAge.'],
            ['&personAge', '<code>&amp;</code> is the <b>“address of”</b> operator. scanf needs to know WHERE the box is in memory so it can put the value inside.'],
          ])}
          <p>Press ▶ Try it, then ▶ Run: the console waits for you to type your age.</p>
          <div class="tip">⚠️ Forget the &amp; and real C usually crashes (“segmentation fault”). Here you get a clear 🐞 message instead.</div>` },
        { type: 'mcq', q: 'Why does scanf need &x instead of x?', options: ['It needs the ADDRESS of x so it can store the value there', '& makes x an integer', '& means AND', 'It does not; both work'], answer: 0 },
        { type: 'learn', html: r`<h3>The right specifier for each type</h3>
          <table class="ct"><tr><th>Variable</th><th>scanf</th><th>printf</th></tr>
          <tr><td><code>int x;</code></td><td><code>scanf("%d", &amp;x);</code></td><td><code>%d</code></td></tr>
          <tr><td><code>float f;</code></td><td><code>scanf("%f", &amp;f);</code> (or %g as on the slide)</td><td><code>%f</code></td></tr>
          <tr><td><code>double d;</code></td><td><code>scanf("<b>%lf</b>", &amp;d);</code> ← must be <b>lf</b></td><td><code>%f</code> or <code>%lf</code></td></tr>
          <tr><td><code>char c;</code></td><td><code>scanf(" %c", &amp;c);</code> (note the space, see Level 3)</td><td><code>%c</code></td></tr></table>
          <h3>Multiple inputs</h3>
          ${C`
float score_1, score_2, score_3;
scanf("%g %g %g", &score_1, &score_2, &score_3);   // one scanf, three values`}
          <p>The user may type them on one line separated by spaces, or press Enter after each: scanf skips spaces and Enter while looking for a number. The control strings are NOT separated by commas.</p>` },
        { type: 'mcq', q: 'double price; How do you read it?', options: ['scanf("%lf", &price);', 'scanf("%f", &price);', 'scanf("%d", &price);', 'scanf("%lf", price);'], answer: 0, explain: 'For double, scanf needs %lf (long float). %f would store a float-sized value into a double box: garbage.' },
        { type: 'code', id: 'c5-avg', q: 'Slide example, finished: read 3 exam scores (decimals allowed) and print their average with 2 decimals. Input <code>70 80.5 91</code> → output <code>Average: 80.50</code>', starter: main('float score_1, score_2, score_3;\n\n'), solution: main('float score_1, score_2, score_3;\nscanf("%f %f %f", &score_1, &score_2, &score_3);\nprintf("Average: %.2f\\n", (score_1 + score_2 + score_3) / 3);'), tests: [{ stdin: '70 80.5 91\n' }, { stdin: '50\n60\n70\n' }, { stdin: '0 0 1\n' }], gen: (rand) => `${(rand() * 100).toFixed(1)} ${(rand() * 100).toFixed(1)} ${(rand() * 100).toFixed(1)}\n`, hints: ['scanf("%f %f %f", &score_1, &score_2, &score_3);', 'The sum is a float, so dividing by 3 keeps the decimals.'] },
        { type: 'code', id: 'c5-rect', q: 'Read the length and width of a room as <b>double</b> values and print the area with 1 decimal: input <code>4.5 3</code> → <code>Area = 13.5</code>', starter: main('double length, width;\n\n'), solution: main('double length, width;\nscanf("%lf %lf", &length, &width);\nprintf("Area = %.1f\\n", length * width);'), tests: [{ stdin: '4.5 3\n' }, { stdin: '10 2.25\n' }], gen: (rand) => `${(rand() * 20 + 1).toFixed(2)} ${(rand() * 20 + 1).toFixed(2)}\n` },
      ],
    },
    {
      id: 'c5-3', type: 'quest', title: 'Characters: getchar, putchar and the Enter Trap', desc: 'Reading single characters safely.',
      steps: [
        { type: 'learn', html: r`<h3>getchar() and putchar()</h3>
          ${lines([['char choice = getchar();', 'wait for the user and read ONE character'], ['putchar(choice);', 'display ONE character']])}
          <h3>⚠️ The Enter trap (very common!)</h3>
          <p>When you type <code>25</code> and press Enter, the keyboard sends <b>three</b> characters: <code>'2' '5' '\n'</code>. <code>scanf("%d")</code> takes the 25 but <b>leaves the '\n' waiting</b>. The next <code>scanf("%c")</code> or <code>getchar()</code> grabs that leftover Enter immediately, without waiting!</p>
          ${C`
#include <stdio.h>
int main() {
    int age;
    char answer;
    printf("Age? ");
    scanf("%d", &age);
    printf("Are you a Ghanaian? (y/n) ");
    scanf("%c", &answer);        // BUG: reads the leftover Enter
    printf("You typed code %d\n", answer);   // prints 10 = '\n'
    return 0;
}`}
          <p><b>Fix:</b> put a <b>space</b> before %c: <code>scanf(" %c", &amp;answer);</code>. The space means “skip any spaces and Enters first”. Try the program, see the bug, then fix it.</p>` },
        predict(main('int age;\nchar c;\nscanf("%d", &age);\nscanf("%c", &c);\nprintf("%d", c);'), { stdin: '25\ny\n', q: 'The user types 25, Enter, y, Enter. What is printed?', explain: 'c received the leftover Enter (\\n = 10), not y. Fix: scanf(" %c", &c);' }),
        predict(main('int age;\nchar c;\nscanf("%d", &age);\nscanf(" %c", &c);\nprintf("%c", c);'), { stdin: '25\ny\n', q: 'Now with a space before %c. What is printed?' }),
        { type: 'learn', html: r`<h3>gets() and puts() (preview of strings)</h3>
          <p><code>puts(text)</code> prints text followed by a new line. <code>gets(name)</code> reads a whole line, spaces included.</p>
          <div class="tip">⚠️ <code>gets</code> is so dangerous it was <b>removed from C in 2011</b>: it cannot stop the user from typing more characters than the array holds, which overwrites other memory (hackers exploited this). Use <code>fgets(name, sizeof(name), stdin);</code> instead. More in World 11.</div>` },
        { type: 'code', id: 'c5-init', q: 'Read a first name initial and a surname initial (two characters, typed on separate lines) and print them with dots: input <code>K</code> then <code>M</code> → <code>K.M.</code>', starter: main('char a, b;\n\n'), solution: main('char a, b;\nscanf(" %c", &a);\nscanf(" %c", &b);\nprintf("%c.%c.\\n", a, b);'), tests: [{ stdin: 'K\nM\n' }, { stdin: 'A\nB\n' }, { stdin: 'z y\n' }], hints: ['Use " %c" (with a space) so the Enter between the letters is skipped.'] },
      ],
    },
    {
      id: 'c5-4', type: 'project', title: 'Project: Chop Bar Receipt', desc: 'Read prices and quantities, print a neat receipt.',
      steps: [
        { type: 'learn', html: r`<h3>🛠️ Project brief</h3>
          <p>A chop bar sells three items. The program reads the <b>unit price</b> (decimal) and <b>quantity</b> (whole number) of each, in the order Jollof, Banku, Drink, then prints a receipt:</p>
          <pre class="tout">Item       Qty    Amount
Jollof       2     50.00
Banku        1     18.50
Drink        3     21.00
Total             89.50
VAT (15%)         13.43
To pay           102.93</pre>
          <p>for the input <code>25 2</code>, <code>18.5 1</code>, <code>7 3</code> (one item per line).</p>
          <ul><li>Name: <code>%-10s</code> (10 wide, left). Qty: <code>%4d</code>. Amount: <code>%10.2f</code>.</li>
          <li>The Total/VAT/To pay lines use <code>%-14s</code> for the label and <code>%10.2f</code> for the money.</li>
          <li>VAT is 15% of the total. Read the money as <code>double</code> (<code>%lf</code>).</li></ul>
          <div class="tip">Get the first item right, Run it, then copy the pattern. The checker shows the first line that differs.</div>` },
        { type: 'code', id: 'c5-receipt', q: 'Write the receipt program.', starter: main('double p1, p2, p3;\nint q1, q2, q3;\nscanf("%lf %d", &p1, &q1);\n// read the other two items\n\nprintf("Item       Qty    Amount\\n");\nprintf("%-10s%4d%10.2f\\n", "Jollof", q1, p1 * q1);\n'), solution: main('double p1, p2, p3;\nint q1, q2, q3;\nscanf("%lf %d", &p1, &q1);\nscanf("%lf %d", &p2, &q2);\nscanf("%lf %d", &p3, &q3);\ndouble total = p1 * q1 + p2 * q2 + p3 * q3;\ndouble vat = total * 0.15;\nprintf("Item       Qty    Amount\\n");\nprintf("%-10s%4d%10.2f\\n", "Jollof", q1, p1 * q1);\nprintf("%-10s%4d%10.2f\\n", "Banku", q2, p2 * q2);\nprintf("%-10s%4d%10.2f\\n", "Drink", q3, p3 * q3);\nprintf("%-14s%10.2f\\n", "Total", total);\nprintf("%-14s%10.2f\\n", "VAT (15%)", vat);\nprintf("%-14s%10.2f\\n", "To pay", total + vat);'), tests: [{ stdin: '25 2\n18.5 1\n7 3\n' }, { stdin: '30 1\n20 0\n5.5 4\n' }], gen: (rand) => [0, 1, 2].map(() => `${(Math.floor(rand() * 400) / 10 + 1).toFixed(1)} ${Math.floor(rand() * 6)}`).join('\n') + '\n', anyPrompt: false, hints: ['Total = p1*q1 + p2*q2 + p3*q3; VAT = total * 0.15;', 'printf("%-14s%10.2f\\n", "Total", total);', 'A % sign inside a STRING ARGUMENT is fine ("VAT (15%)"), because only the format string is scanned for %.'] },
      ],
    },
    {
      id: 'c5-5', type: 'boss', title: 'BOSS: The Format Phantom', desc: 'printf and scanf traps.', hearts: 3, time: 90,
      steps: [
        { type: 'mcq', q: 'Which prints 3.14 from double x = 3.14159?', options: ['printf("%.2f", x);', 'printf("%2f", x);', 'printf("%d", x);', 'printf("%.2d", x);'], answer: 0 },
        { type: 'mcq', q: 'scanf("%d", x); is wrong because…', options: ['it is missing & before x', '%d should be %i', 'scanf cannot read ints', 'x must be a float'], answer: 0 },
        { type: 'mcq', q: 'Which reads a double correctly?', options: ['scanf("%lf", &d);', 'scanf("%f", &d);', 'scanf("%d", &d);', 'scanf("%c", &d);'], answer: 0 },
        { type: 'mcq', q: 'After scanf("%d", &n); the next scanf("%c", &c) reads…', options: ['the leftover Enter (\\n)', 'the next letter typed', 'nothing; it crashes', 'the number again'], answer: 0 },
        { type: 'mcq', q: 'printf("%5d", 42) prints…', options: ['"   42" (3 spaces then 42)', '"42   "', '"00042"', '"42.00000"'], answer: 0 },
        { type: 'mcq', q: 'To print a % sign with printf you write…', options: ['%%', '\\%', '%', '"%"'], answer: 0 },
        gFormat(), gFormat(),
      ],
    },
  ],
  drills: [gFormat()],
  flashcards: [
    { id: 'fk5-1', front: 'printf specifiers', back: '%d int · %f float/double · %c char · %s string · %lu sizeof · %p address · %% percent.' },
    { id: 'fk5-2', front: 'scanf for double', back: 'scanf("%lf", &d); (printf can use %f).' },
    { id: 'fk5-3', front: 'Why & in scanf', back: '& gives the ADDRESS of the variable, so scanf knows where to store the input.' },
    { id: 'fk5-4', front: 'The Enter trap', back: 'scanf("%d") leaves \\n behind; use scanf(" %c", &c) with a space to skip it.' },
    { id: 'fk5-5', front: '%8.2f', back: 'At least 8 characters wide (padded on the left) with 2 decimals.' },
    { id: 'fk5-6', front: 'gets vs fgets', back: 'gets is unsafe (removed in C11). Use fgets(buf, sizeof(buf), stdin).' },
  ],
};
