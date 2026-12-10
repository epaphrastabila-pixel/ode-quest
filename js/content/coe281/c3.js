// COE 281 · WORLD 3 — Variable Village. Lecture 02 "Variables and Data Types": variables as named memory,
// declaration/assignment, int/char/float/double, qualifiers, multiple declarations, implicit/explicit casting.
import { r, C, lines, predict, main, mem, gCast, gSizeof, gChar } from './kit.js';

export default {
  id: 'c3', num: 3, name: 'Variable Village', icon: '📦', color: '#eab308',
  blurb: 'Boxes in memory: storing numbers, characters and decimals, and converting between them.',
  source: 'COE 281 Lecture 02: Variables and Data Types',
  levels: [
    {
      id: 'c3-1', type: 'quest', title: 'A Variable Is a Named Box', desc: 'Declare, assign, change, print.',
      steps: [
        { type: 'learn', html: r`<h3>Variables</h3>
          <p>A <b>variable</b> is a named storage space in the computer's memory. The name (identifier) is just a label for a memory location.</p>
          ${mem([['playerScore', '95'], ['age', '24'], ['choice', "'y'"]])}
          <p>Its value can change, hence the name <i>variable</i>: after <code>playerScore = 60;</code> the box holds 60 and the old 95 is gone.</p>
          <p>In C you must <b>declare</b> a variable before using it. Declaring = stating its <b>data type</b> so the compiler reserves the right amount of memory:</p>
          ${C`
int age;        // declare: reserve a box for a whole number
age = 24;       // assign: put 24 in the box
int year = 2;   // declare AND assign in one line
age = age + 1;  // read age (24), add 1, store 25 back`}
          <div class="tip">⚠️ <code>=</code> in C means <b>“store into”</b>, not “is equal to”. <code>age = age + 1</code> is not a maths equation: it updates the box.</div>` },
        { type: 'mcq', q: 'What does int age; do?', options: ['Reserves memory for a whole number named age', 'Prints age', 'Sets age to 0 always', 'Compares age with int'], answer: 0 },
        predict(main('int score = 95;\nscore = 60;\nprintf("%d", score);'), { q: 'What does this print?', explain: 'The box holds one value at a time. 60 replaces 95.' }),
        predict(main('int a = 5;\na = a * 2;\na = a + 3;\nprintf("%d", a);'), { q: 'What does this print?', explain: 'a: 5 → 10 → 13. Press 👣 Step through to watch the box change.' }),
        { type: 'learn', html: r`<h3>printf with variables</h3>
          <p>To print a variable's value, put a <b>format specifier</b> in the text and the variable after a comma:</p>
          ${C`
int age = 50;
printf("I am %d years old\n", age);`}
          <p><code>%d</code> is a placeholder: “put an int here”. The value of <code>age</code> replaces it. More in World 5.</p>
          <div class="tip">Declaring several at once: <code>int age, sum, result;</code> or <code>float weight = 49.36, cwa = 73.98;</code></div>` },
        { type: 'code', id: 'c3-age', q: 'Declare an int variable <code>age</code> with the value 19, then change it to 20 (birthday!), then print <code>Age: 20</code> using <code>%d</code>.', starter: main('// declare age = 19\n\n// change it to 20\n\n// print it\n'), solution: main('int age = 19;\nage = 20;\nprintf("Age: %d\\n", age);'), mustUse: [[/printf\s*\(\s*""\s*,\s*age\b/, 'Print the variable: printf("Age: %d\\n", age); (do not type 20 inside the quotes).'], [/age\s*=\s*20/, 'Change the variable with age = 20;']], hints: ['int age = 19; then on the next line age = 20;', 'printf("Age: %d\\n", age);'] },
      ],
    },
    {
      id: 'c3-2', type: 'quest', title: 'The Four Basic Types', desc: 'int, char, float, double, plus modifiers.',
      steps: [
        { type: 'learn', html: r`<h3>Data types: what kind of value, and how big</h3>
          <table class="ct"><tr><th>Type</th><th>Holds</th><th>Example</th><th>Size*</th><th>printf</th></tr>
          <tr><td><code>int</code></td><td>whole numbers (no decimals), + or −</td><td><code>int age = 24;</code></td><td>4 bytes</td><td><code>%d</code></td></tr>
          <tr><td><code>char</code></td><td>ONE character in single quotes</td><td><code>char choice = 'y';</code></td><td>1 byte</td><td><code>%c</code></td></tr>
          <tr><td><code>float</code></td><td>decimals, about 6–7 significant digits</td><td><code>float balance = 3234.23;</code></td><td>4 bytes</td><td><code>%f</code></td></tr>
          <tr><td><code>double</code></td><td>decimals, about 15 significant digits (“double precision”)</td><td><code>double price = 23.99;</code></td><td>8 bytes</td><td><code>%f</code> (<code>%lf</code> in scanf)</td></tr></table>
          <p class="small muted">*Typical sizes with gcc/CodeBlocks on a 64-bit PC. <b>Slide check:</b> the slide says double has 14 digits of precision; in practice it is about 15–16, and float about 6–7.</p>
          <p>Decimals can use exponent form: <code>22.442e2</code> means 22.442 × 10² = 2244.2.</p>
          <div class="tip">🧠 A <b>char is secretly a small number</b>: <code>'A'</code> is stored as 65, <code>'a'</code> as 97, <code>'0'</code> as 48 (the ASCII code).</div>` },
        { type: 'sort', q: 'Which type fits best?', buckets: ['int', 'char', 'float/double'], items: [['number of students: 120', 0], ['grade: B', 1], ['CWA: 73.98', 2], ['temperature: −3', 0], ['answer: y', 1], ['price: 23.99', 2], ['year: 2026', 0], ['pi: 3.14159', 2]] },
        predict(main("char ch = 'A';\nprintf(\"%c %d\", ch, ch);"), { q: 'What does this print?', explain: '%c shows the character, %d shows the number stored inside it (ASCII 65).' }),
        { type: 'mcq', q: 'Which declaration is correct for a single character?', options: ["char c = 'K';", 'char c = "K";', 'char c = K;', "character c = 'K';"], answer: 0, explain: 'Characters use single quotes. Double quotes make a string (World 11).' },
        { type: 'learn', html: r`<h3>Type qualifiers (modifiers)</h3>
          <ul><li><b>Size</b>: <code>short</code> and <code>long</code>. <code>long</code> often gives more storage (e.g. <code>long int count;</code>).</li>
          <li><b>Sign</b>: <code>signed</code> (+ and −, the default) and <code>unsigned</code> (only 0 and positive, so it reaches twice as high). Sign qualifiers apply to <b>int and char only</b>.</li>
          <li>You may combine ONE of each: <code>long unsigned int age = 25;</code>. Never <code>short long</code> or <code>signed unsigned</code> together.</li></ul>
          ${C`
#include <stdio.h>
int main() {
    printf("int: %lu bytes\n", sizeof(int));
    printf("char: %lu bytes\n", sizeof(char));
    printf("float: %lu bytes\n", sizeof(float));
    printf("double: %lu bytes\n", sizeof(double));
    printf("long: %lu bytes\n", sizeof(long));
    return 0;
}`}` },
        { type: 'mcq', q: 'Which declaration is NOT allowed?', options: ['short long int x;', 'long unsigned int x;', 'unsigned char c;', 'short int s;'], answer: 0 },
        { type: 'mcq', q: 'An unsigned int can store…', options: ['only zero and positive whole numbers', 'only negative numbers', 'decimals', 'characters only'], answer: 0 },
      ],
    },
    {
      id: 'c3-3', type: 'puzzle', title: 'Type Casting', desc: 'Implicit and explicit conversion, and the 3/2 trap.',
      steps: [
        { type: 'learn', html: r`<h3>Converting between types</h3>
          <p><b>Implicit</b> (automatic) casting happens when you store a value in a variable of another type:</p>
          ${lines([
            ['float f = 6;', 'int 6 becomes 6.0 → <code>printf("%f", f)</code> prints <b>6.000000</b>'],
            ['int x = 9.99;', 'the decimal part is CHOPPED (not rounded) → <b>9</b>'],
            ['float y = 3 / 2;', '3 / 2 is int ÷ int = <b>1</b> first, THEN stored as 1.000000'],
          ])}
          <p><b>Explicit</b> casting: you write the type in brackets before a value: <code>(type)value</code>.</p>
          ${lines([
            ['float y = (float) 3 / 2;', '3 becomes 3.0 first, so 3.0 / 2 = <b>1.500000</b>'],
            ['float c = (float) a / b;', 'works with variables too (a = 3, b = 2 → 1.500000)'],
          ])}
          <div class="tip">🧠 Rule: <b>int ÷ int = int</b>. If you want decimals, make at least ONE side a decimal <i>before</i> dividing: <code>sum / 3.0</code> or <code>(float) sum / 3</code>. Writing <code>(float)(sum / 3)</code> is too late: the decimals are already gone.</div>` },
        predict(main('float f = 6;\nprintf("%f", f);')),
        predict(main('int x = 9.99;\nprintf("%d", x);'), { explain: 'Conversion to int chops off the decimals. It does not round.' }),
        predict(main('float y = 3 / 2;\nprintf("%f", y);'), { explain: 'int / int happens first: 3 / 2 = 1. Only then is 1 stored as 1.000000.' }),
        predict(main('int a = 3, b = 2;\nfloat c = (float) a / b;\nprintf("%f", c);')),
        { type: 'mcq', q: 'int sum = 7; Which gives 2.333333 when printed with %f?', options: ['(float) sum / 3', '(float) (sum / 3)', 'sum / 3', 'float(sum / 3)'], answer: 0, explain: '(float)(sum / 3) converts 2 (already chopped) to 2.000000.' },
        { type: 'code', id: 'c3-avg', q: 'Three test scores are stored as ints: 67, 80 and 74. Print their average with 2 decimals: <code>Average: 73.67</code><br>Use a cast so the decimals are not lost. (<code>%.2f</code> prints 2 decimal places.)', starter: main('int a = 67, b = 80, c = 74;\nfloat avg;\n\n// compute avg here\n\nprintf("Average: %.2f\\n", avg);'), solution: main('int a = 67, b = 80, c = 74;\nfloat avg;\navg = (float) (a + b + c) / 3;\nprintf("Average: %.2f\\n", avg);'), hints: ['(a + b + c) / 3 would give 73 (int division).', 'avg = (float)(a + b + c) / 3;'] },
        gCast(),
      ],
    },
    {
      id: 'c3-4', type: 'project', title: 'Project: Plot of Land', desc: 'Area, perimeter and cost with the right types.',
      steps: [
        { type: 'learn', html: r`<h3>🛠️ Project brief</h3>
          <p>A plot of land in Ayeduase is <b>30.5 m</b> long and <b>18 m</b> wide. Land costs <b>GH₵ 25.50 per square metre</b>, and a wall costs <b>GH₵ 110 per metre</b>.</p>
          <p>Write a program that stores these in variables of suitable types, computes, and prints <b>exactly</b>:</p>
          <pre class="tout">Area: 549.00 m2
Perimeter: 97.00 m
Land cost: GHC 13999.50
Wall cost: GHC 10670.00</pre>
          <ul><li>Area = length × width; Perimeter = 2 × (length + width).</li><li>Use <code>float</code> or <code>double</code> and <code>%.2f</code>.</li></ul>` },
        { type: 'code', id: 'c3-land', q: 'Write the program.', starter: main('float length = 30.5;\n// declare the other values here\n\n'), solution: main('double length = 30.5, width = 18;\ndouble pricePerM2 = 25.50, wallPerM = 110;\ndouble area = length * width;\ndouble perimeter = 2 * (length + width);\nprintf("Area: %.2f m2\\n", area);\nprintf("Perimeter: %.2f m\\n", perimeter);\nprintf("Land cost: GHC %.2f\\n", area * pricePerM2);\nprintf("Wall cost: GHC %.2f\\n", perimeter * wallPerM);'), hints: ['Use one variable for each number in the brief.', 'printf("Area: %.2f m2\\n", area);'] },
      ],
    },
    {
      id: 'c3-5', type: 'boss', title: 'BOSS: The Type Troll', desc: 'Types, sizes and casts.', hearts: 3, time: 90,
      steps: [
        { type: 'mcq', q: 'Which type is best for a CWA like 73.98?', options: ['float', 'int', 'char', 'unsigned int'], answer: 0 },
        { type: 'mcq', q: 'char c = 65; printf("%c", c); prints…', options: ['A', '65', 'a', 'c'], answer: 0 },
        predict(main('int x = 7.8;\nprintf("%d", x);')),
        predict(main('float y = 7 / 2;\nprintf("%.1f", y);')),
        { type: 'mcq', q: 'Typical size of a double with gcc on a 64-bit PC?', options: ['8 bytes', '4 bytes', '2 bytes', '1 byte'], answer: 0, keep: true },
        { type: 'mcq', q: 'Explicit casting is written as…', options: ['(type) value', 'type(value)', 'value as type', 'cast value'], answer: 0 },
        gCast(), gSizeof(), gChar(),
      ],
    },
  ],
  drills: [gCast(), gSizeof(), gChar()],
  flashcards: [
    { id: 'fk3-1', front: 'Variable', back: 'A named storage space in memory. Must be declared (given a type) before use.' },
    { id: 'fk3-2', front: 'The 4 basic types', back: 'int (whole), char (one character), float (≈7 digits), double (≈15 digits).' },
    { id: 'fk3-3', front: 'int ÷ int', back: 'Gives an int: decimals are chopped. 9 / 4 = 2. Make one side a decimal for 2.25.' },
    { id: 'fk3-4', front: 'Explicit cast', back: '(type) value, e.g. (float) a / b.' },
    { id: 'fk3-5', front: 'Qualifiers', back: 'Size: short, long. Sign: signed, unsigned (int and char only). One of each may combine.' },
    { id: 'fk3-6', front: 'char is a number', back: "'A' = 65, 'a' = 97, '0' = 48 (ASCII)." },
  ],
};
