// COE 281 · WORLD 8 — Function Factory. Lecture 06 "Functions": declaration (prototype), definition, call,
// parameters and return, void, local vs global scope, static locals, recursion (factorial, fibonacci), Lab 6 ATM.
import { r, C, lines, predict, main, gFunc, gStatic, gRec } from './kit.js';

const atmSol = `#include <stdio.h>

int balance = 1000;

int authenticate() {
    static int tries = 0;
    int pin;
    while (tries < 3) {
        printf("Enter PIN: ");
        if (scanf("%d", &pin) != 1) return 0;
        tries++;
        if (pin == 1234) return 1;
        printf("Wrong PIN\\n");
    }
    return 0;
}

void deposit(int amount) {
    if (amount <= 0) {
        printf("Invalid amount\\n");
        return;
    }
    balance += amount;
    printf("Deposited %d. Balance: %d\\n", amount, balance);
}

void withdraw(int amount) {
    if (amount <= 0 || amount > balance) {
        printf("Insufficient funds or invalid amount\\n");
        return;
    }
    balance -= amount;
    printf("Withdrew %d. Balance: %d\\n", amount, balance);
}

int main() {
    if (!authenticate()) {
        printf("Card blocked\\n");
        return 0;
    }
    int choice, amount;
    while (1) {
        printf("1.Balance 2.Deposit 3.Withdraw 4.Exit\\n");
        if (scanf("%d", &choice) != 1) break;
        if (choice == 1) printf("Balance: %d\\n", balance);
        else if (choice == 2) { scanf("%d", &amount); deposit(amount); }
        else if (choice == 3) { scanf("%d", &amount); withdraw(amount); }
        else if (choice == 4) { printf("Goodbye\\n"); break; }
        else printf("Invalid option\\n");
    }
    return 0;
}
`;

export default {
  id: 'c8', num: 8, name: 'Function Factory', icon: '🏭', color: '#3b82f6',
  blurb: 'Break programs into named machines: parameters in, a value out, plus scope, static and recursion.',
  source: 'COE 281 Lecture 06: Functions (and Lab 6)',
  levels: [
    {
      id: 'c8-1', type: 'quest', title: 'Declare, Define, Call', desc: 'How a function is built and used.',
      steps: [
        { type: 'learn', html: r`<h3>A function is a named machine</h3>
          <p>You already use functions: <code>printf</code>, <code>scanf</code>, <code>sqrt</code>. Now you write your own, so each job is written once and used many times.</p>
          ${C`
#include <stdio.h>

int add(int a, int b);          // 1. declaration (prototype)

int main() {
    int s = add(3, 4);          // 3. call
    printf("Sum = %d\n", s);
    return 0;
}

int add(int a, int b) {         // 2. definition
    return a + b;
}`}
          ${lines([
            ['int add(int a, int b);', '<b>Declaration / prototype</b>: tells the compiler the name, the return type (int) and the parameter types BEFORE it is used. Ends with ;'],
            ['add(3, 4)', '<b>Call</b>: the <b>arguments</b> 3 and 4 are COPIED into the <b>parameters</b> a and b; main pauses.'],
            ['int add(int a, int b) { ... }', '<b>Definition</b>: the body that does the work.'],
            ['return a + b;', 'Send 7 back to the caller and end the function. The call add(3, 4) is replaced by 7.'],
          ])}
          <p>If the definition is written ABOVE main, the prototype is not needed.</p>
          <p class="small muted"><b>Slide check:</b> one slide example writes <code>Int main</code>; C is case-sensitive, so it must be <code>int</code>.</p>` },
        predict(`#include <stdio.h>\n\nint square(int x) {\n    return x * x;\n}\n\nint main() {\n    printf("%d %d", square(5), square(square(2)));\n    return 0;\n}\n`),
        { type: 'mcq', q: 'In int area(int l, int w), what are l and w called?', options: ['parameters', 'arguments', 'prototypes', 'return values'], answer: 0, explain: 'Parameters are in the definition; arguments are the actual values in the call.' },
        { type: 'learn', html: r`<h3>void functions</h3>
          <p><code>void</code> means “returns nothing”. A void function DOES something (prints, changes a global) instead of computing a value:</p>
          ${C`
#include <stdio.h>

void greet(char initial) {
    printf("Hello, %c!\n", initial);
}

int main() {
    greet('K');
    greet('A');
    return 0;
}`}
          <p>Call it as a statement: <code>greet('K');</code>. Using its “value” (<code>int x = greet('K');</code>) is an error.</p>` },
        { type: 'code', id: 'c8-max3', q: 'Write <code>int max3(int a, int b, int c)</code> that returns the largest of three numbers. main reads 3 numbers and prints <code>Max: n</code>.', starter: '#include <stdio.h>\n\n// write max3 here\n\nint main() {\n    int a, b, c;\n    scanf("%d %d %d", &a, &b, &c);\n    printf("Max: %d\\n", max3(a, b, c));\n    return 0;\n}\n', solution: '#include <stdio.h>\n\nint max3(int a, int b, int c) {\n    int m = a;\n    if (b > m) m = b;\n    if (c > m) m = c;\n    return m;\n}\n\nint main() {\n    int a, b, c;\n    scanf("%d %d %d", &a, &b, &c);\n    printf("Max: %d\\n", max3(a, b, c));\n    return 0;\n}\n', tests: [{ stdin: '3 9 4\n' }, { stdin: '-1 -5 -2\n' }, { stdin: '7 7 7\n' }], gen: (rand) => `${Math.floor(rand() * 200) - 100} ${Math.floor(rand() * 200) - 100} ${Math.floor(rand() * 200) - 100}\n`, mustUse: [[/int\s+max3\s*\(/, 'Define the function int max3(int a, int b, int c).']] },
        gFunc(),
      ],
    },
    {
      id: 'c8-2', type: 'quest', title: 'Local, Global and static', desc: 'Where a variable lives and how long.',
      steps: [
        { type: 'learn', html: r`<h3>Scope</h3>
          <ul><li><b>Local</b> variable: declared inside a function (or block). Only that function can see it. It is created when the function starts and destroyed when it returns.</li>
          <li><b>Global</b> variable: declared outside all functions. Every function can see and change it. Handy (the ATM balance) but risky: any function can change it by mistake.</li>
          <li>Parameters are locals holding <b>copies</b>: changing <code>a</code> inside a function does not change the caller's variable (World 10 shows how pointers get round this).</li></ul>
          ${C`
#include <stdio.h>
int total = 0;               // global

void addTo(int x) {
    total += x;              // changes the global
    x = 99;                  // changes only the local copy
}

int main() {
    int n = 5;
    addTo(n);
    addTo(n);
    printf("%d %d\n", total, n);   // 10 5
    return 0;
}`}
          <h3>static local variables</h3>
          <p>A <code>static</code> local is created ONCE and <b>keeps its value between calls</b>, but is still only visible inside its function. Lab 6 uses <code>static int tries</code> to count PIN attempts.</p>` },
        predict(`#include <stdio.h>\n\nvoid f(int a) {\n    a = a * 10;\n}\n\nint main() {\n    int a = 4;\n    f(a);\n    printf("%d", a);\n    return 0;\n}\n`, { explain: 'f got a COPY of a. Changing the copy does not touch main\'s a.' }),
        gStatic(), gStatic(),
      ],
    },
    {
      id: 'c8-3', type: 'puzzle', title: 'Recursion', desc: 'A function that calls itself.',
      steps: [
        { type: 'learn', html: r`<h3>Recursion: factorial from the slides</h3>
          ${C`
#include <stdio.h>
long factorial(int n) {
    if (n <= 1) return 1;            // base case: stop here
    return n * factorial(n - 1);     // recursive case: smaller problem
}
int main() {
    printf("5! = %ld\n", factorial(5));
    return 0;
}`}
          <p>factorial(5) = 5 × factorial(4) = 5 × 4 × factorial(3) = … = 5 × 4 × 3 × 2 × 1 = 120.</p>
          <ul><li>Every recursive function needs a <b>base case</b> that does not recurse. Without it, the calls never end: a <b>stack overflow</b> (this runner tells you).</li>
          <li>Each call has its own copy of n, waiting on the <b>call stack</b>. Use 👣 Step through to watch the calls pile up and unwind.</li></ul>
          <h3>Fibonacci</h3>
          ${C`
#include <stdio.h>

int fib(int n) {
    if (n == 0 || n == 1) return n;
    return fib(n - 1) + fib(n - 2);
}

int main() {
    for (int i = 0; i < 10; i++) printf("%d ", fib(i));
    return 0;
}`}
          <p>0, 1, 1, 2, 3, 5, 8, 13, … Each number is the sum of the two before it.</p>` },
        { type: 'order', q: 'Order the steps that happen for factorial(3).', items: ['factorial(3) calls factorial(2)', 'factorial(2) calls factorial(1)', 'factorial(1) returns 1 (base case)', 'factorial(2) returns 2 × 1 = 2', 'factorial(3) returns 3 × 2 = 6'] },
        gRec(), gRec(),
        { type: 'code', id: 'c8-pow', q: 'Write a <b>recursive</b> function <code>int power(int b, int e)</code> (b to the power e, e ≥ 0). main reads b and e and prints <code>b^e = result</code>, e.g. <code>2^10 = 1024</code>.', starter: '#include <stdio.h>\n\nint power(int b, int e) {\n    // base case?\n    // recursive case?\n}\n\nint main() {\n    int b, e;\n    scanf("%d %d", &b, &e);\n    printf("%d^%d = %d\\n", b, e, power(b, e));\n    return 0;\n}\n', solution: '#include <stdio.h>\n\nint power(int b, int e) {\n    if (e == 0) return 1;\n    return b * power(b, e - 1);\n}\n\nint main() {\n    int b, e;\n    scanf("%d %d", &b, &e);\n    printf("%d^%d = %d\\n", b, e, power(b, e));\n    return 0;\n}\n', tests: [{ stdin: '2 10\n' }, { stdin: '5 0\n' }, { stdin: '3 4\n' }, { stdin: '-2 3\n' }], gen: (rand) => `${Math.floor(rand() * 7) - 3} ${Math.floor(rand() * 8)}\n`, mustUse: [[/power\s*\([\s\S]*power\s*\([\s\S]*power\s*\(/, 'Make power call itself (recursion).']], forbid: [[/\b(for|while)\b/, 'Solve it with recursion, not a loop.']], hints: ['Base case: e == 0 → return 1.', 'Recursive case: return b * power(b, e - 1);'] },
      ],
    },
    {
      id: 'c8-4', type: 'project', title: 'Project: ABC Bank ATM (Lab 6)', desc: 'PIN check with static tries, menu, deposit, withdraw.',
      steps: [
        { type: 'learn', html: r`<h3>🛠️ Lab 6, made checkable</h3>
          <p>Build a simple ATM for ABC Bank. Starting balance <b>1000</b> (a global int). PIN <b>1234</b>.</p>
          <ol><li><code>int authenticate()</code> asks <code>Enter PIN: </code> up to 3 times, counting with a <b>static int tries</b>. After each wrong PIN print <code>Wrong PIN</code>. Return 1 when correct, 0 after 3 failures. If authenticate fails, main prints <code>Card blocked</code> and ends.</li>
          <li>Then loop: print the menu <code>1.Balance 2.Deposit 3.Withdraw 4.Exit</code> and read a choice.
            <ul><li>1 → <code>Balance: 1000</code></li>
            <li>2 → read an amount; <code>void deposit(int amount)</code> prints <code>Deposited 200. Balance: 1200</code> (or <code>Invalid amount</code> if ≤ 0).</li>
            <li>3 → read an amount; <code>void withdraw(int amount)</code> prints <code>Withdrew 300. Balance: 900</code> (or <code>Insufficient funds or invalid amount</code>).</li>
            <li>4 → <code>Goodbye</code> and stop. Anything else → <code>Invalid option</code>. Also stop if input ends.</li></ul></li></ol>
          <p class="small muted">The lab uses <code>goto start;</code> / <code>goto menu;</code>. That works (and runs here), but a <code>while</code> loop is clearer and is what most style guides recommend. Either way passes the checker.</p>` },
        { type: 'code', id: 'c8-atm', q: 'Write the ATM. Example input: <code>1111 1234 1 2 200 3 5000 4</code>', starter: '#include <stdio.h>\n\nint balance = 1000;\n\nint authenticate() {\n    static int tries = 0;\n    // ...\n}\n\nint main() {\n    \n    return 0;\n}\n', solution: atmSol, tests: [{ stdin: '1111 1234 1 2 200 3 5000 4\n' }, { stdin: '1 2 3\n' }, { stdin: '1234 3 300 1 9 2 -5 4\n' }], hints: ['authenticate: while (tries < 3) { read pin; tries++; if (pin == 1234) return 1; printf("Wrong PIN\\n"); } return 0;', 'Menu: while (1) { print menu; read choice; if/else-if on choice; choice 4 → break; }', 'Make deposit/withdraw void functions that update the global balance.'], mustUse: [[/static\s+int\s+tries/, 'Count the attempts with static int tries, as in Lab 6.'], [/void\s+deposit\s*\(/, 'Write a void deposit(int amount) function.'], [/void\s+withdraw\s*\(/i, 'Write a void withdraw(int amount) function.']] },
      ],
    },
    {
      id: 'c8-5', type: 'boss', title: 'BOSS: The Recursive Golem', desc: 'Functions at speed.', hearts: 3, time: 100,
      steps: [
        { type: 'mcq', q: 'A function prototype…', options: ['declares name, return type and parameter types before use', 'is the body of the function', 'calls the function', 'is a comment'], answer: 0 },
        { type: 'mcq', q: 'A static local variable…', options: ['keeps its value between calls', 'is visible to all functions', 'is reset every call', 'cannot be changed'], answer: 0 },
        { type: 'mcq', q: 'Recursion without a base case causes…', options: ['stack overflow (calls never end)', 'a faster program', 'a compile error always', 'return 0'], answer: 0 },
        gFunc(), gFunc(), gStatic(), gRec(), gRec(),
      ],
    },
  ],
  drills: [gFunc(), gStatic(), gRec()],
  flashcards: [
    { id: 'fk8-1', front: 'Prototype', back: 'Declaration before use: int add(int a, int b); (ends with ;).' },
    { id: 'fk8-2', front: 'Parameters vs arguments', back: 'Parameters: names in the definition. Arguments: values passed in the call (copied).' },
    { id: 'fk8-3', front: 'void function', back: 'Returns nothing; called as a statement.' },
    { id: 'fk8-4', front: 'Local vs global', back: 'Local: inside a function, lives only during the call. Global: outside all functions, visible everywhere.' },
    { id: 'fk8-5', front: 'static local', back: 'Initialised once, keeps its value between calls (Lab 6 tries counter).' },
    { id: 'fk8-6', front: 'Recursion needs…', back: 'A base case that stops, and a recursive case on a smaller problem.' },
  ],
};
void main;
