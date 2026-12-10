// COE 281 · WORLD 1 — Code Camp. Lecture 00 "Introduction to Programming": what coding is, algorithms,
// low/high-level languages, compilers vs interpreters, paradigms, data structures, problem-solving strategies.
import { r, C, main } from './kit.js';

export default {
  id: 'c1', num: 1, name: 'Code Camp', icon: '🏕️', color: '#f59e0b',
  blurb: 'What programming really is, how code becomes something a CPU can run, and how engineers attack problems.',
  source: 'COE 281 Lecture 00: Introduction to Programming',
  levels: [
    {
      id: 'c1-1', type: 'quest', title: 'Telling a Computer What to Do', desc: 'Code, programs, languages and algorithms.',
      steps: [
        { type: 'learn', html: r`<h3>What is programming?</h3>
          <p><b>Programming</b> (or <b>coding</b>) is the art of telling a computer what to do, using a list of instructions.</p>
          <ul><li>The instructions you write are called <b>code</b> (or <b>source code</b>).</li>
          <li>You write them in a <b>programming language</b> such as C, Python or Java.</li>
          <li>The finished set of instructions that does a job is a <b>program</b>.</li></ul>
          <div class="tip">🍲 Think of a recipe for jollof. The recipe is the program, you are the computer, and the cook reading it must follow each step <b>exactly</b>. A computer never guesses what you “meant”.</div>` },
        { type: 'learn', html: r`<h3>Algorithms</h3>
          <p>An <b>algorithm</b> is a <b>finite sequence of steps</b> that solves a particular problem.</p>
          <ul><li><b>Finite</b>: it must stop. “Keep stirring forever” is not an algorithm.</li>
          <li><b>Steps in order</b>: order matters (you light the fire before you cook).</li>
          <li><b>Exact</b>: each step must be clear enough for a machine to follow.</li></ul>
          <p>A program is just an algorithm written in a programming language.</p>` },
        { type: 'mcq', q: 'An algorithm is best described as…', options: ['a finite sequence of steps that solves a problem', 'any program written in C', 'a list of computer parts', 'a step that repeats forever'], answer: 0, explain: 'Key words for the exam: <b>finite</b> sequence of steps, solving a <b>particular problem</b>.' },
        { type: 'order', q: 'Put this algorithm for buying a drink from a vending machine in a sensible order.', items: ['Check the price', 'Insert the money', 'Press the button for the drink', 'Take the drink and the change'], explain: 'Each step depends on the one before. Order matters in every algorithm.' },
        { type: 'mcq', q: 'Which is NOT a property of a good algorithm?', options: ['It runs forever to be safe', 'It has a finite number of steps', 'Each step is clear and exact', 'It solves the stated problem'], answer: 0 },
      ],
    },
    {
      id: 'c1-2', type: 'quest', title: 'Low-Level vs High-Level', desc: 'Machine code, assembly, and the languages humans read.',
      steps: [
        { type: 'learn', html: r`<h3>Two families of languages</h3>
          <table class="ct"><tr><th>Low-level</th><th>High-level</th></tr>
          <tr><td><b>Machine language</b>: binary codes like <code>10110000 01100001</code>, understood <i>directly</i> by the CPU. Not made for humans.</td><td>Close to human language and thinking: <code>printf("Hello");</code>. Easy to read and write.</td></tr>
          <tr><td><b>Assembly</b>: short words for each CPU instruction, e.g. <code>MOV AL, 61h</code>. Much harder to read than high-level code.</td><td>Examples: C, C++, Java, Python, JavaScript, PHP.</td></tr></table>
          <p>A high-level program must be <b>translated into machine language</b> before the CPU can run it. That translation is done by a <b>compiler</b> or an <b>interpreter</b>.</p>` },
        { type: 'sort', q: 'Low-level or high-level?', buckets: ['Low-level', 'High-level'], items: [['Machine code (binary)', 0], ['Assembly language', 0], ['C', 1], ['Python', 1], ['Java', 1], ['10110000 01100001', 0], ['printf("Hi");', 1]] },
        { type: 'learn', html: r`<h3>Compiler vs interpreter</h3>
          <table class="ct"><tr><th></th><th>Compiler</th><th>Interpreter</th></tr>
          <tr><td>How</td><td>Translates the <b>whole program at once</b> into a machine-code file (e.g. <code>program.exe</code>), then you run that file.</td><td>Translates and runs the program <b>one line at a time</b>.</td></tr>
          <tr><td>Errors</td><td>Reports errors before anything runs.</td><td>Stops at the first bad line while running.</td></tr>
          <tr><td>Used for</td><td>Software applications (fast programs).</td><td>Scripts, e.g. for dynamic websites.</td></tr>
          <tr><td>Examples</td><td><b>C</b>, C++ (and Java compiles to “bytecode”)</td><td>Python, JavaScript, PHP</td></tr></table>
          <div class="tip">C is a <b>compiled</b> language. In CodeBlocks, “Build” runs the compiler; “Run” runs the result. If there is even one syntax error, nothing runs. That is why C is strict about every <code>;</code>.</div>` },
        { type: 'mcq', q: 'An interpreter…', options: ['translates and runs a program one line at a time', 'translates the entire program at one time', 'is the same as machine code', 'only works for C'], answer: 0 },
        { type: 'mcq', q: 'C, C++ and Java are called “compiled languages” because…', options: ['the source code must be compiled before it can run', 'they cannot be read by humans', 'they run one line at a time', 'they are low-level languages'], answer: 0 },
        { type: 'sort', q: 'Compiler or interpreter?', buckets: ['Compiler', 'Interpreter'], items: [['Translates the whole program at once', 0], ['Translates one line at a time', 1], ['Produces a file you can run later (.exe)', 0], ['Commonly used for scripts on websites', 1], ['Used for C', 0]] },
      ],
    },
    {
      id: 'c1-3', type: 'quest', title: 'Paradigms and Data Structures', desc: 'Imperative vs declarative, and how to arrange data.',
      steps: [
        { type: 'learn', html: r`<h3>Programming paradigms</h3>
          <p>A <b>paradigm</b> is a style of solving problems: it decides how the code is structured and how it handles data.</p>
          <table class="ct"><tr><th>Imperative: <i>HOW</i> to do it</th><th>Declarative: <i>WHAT</i> is wanted</th></tr>
          <tr><td>Changes the program's state step by step with assignments (<code>x = x + 1;</code>).</td><td>Describes the result without spelling out the flow of control.</td></tr>
          <tr><td><b>Procedural</b>: routines/functions. e.g. <b>C</b>, Pascal<br><b>Object-oriented</b>: objects and classes. e.g. Java, Python</td><td><b>Functional</b>: mathematical functions. e.g. Lisp<br><b>Logic</b>: logical rules. e.g. Prolog</td></tr></table>
          <div class="tip">🧠 Memory hook: <b>Imperative = Instructions</b> (a recipe). <b>Declarative = Describe</b> (an order at a chop bar: you say WHAT you want, not how to cook it).</div>` },
        { type: 'sort', q: 'Match each language to its paradigm (as on the slide).', buckets: ['Procedural', 'Object-oriented', 'Functional', 'Logic'], items: [['C', 0], ['Pascal', 0], ['Java', 1], ['Python', 1], ['Lisp', 2], ['Prolog', 3]] },
        { type: 'mcq', q: 'C is mainly a ___ language.', options: ['procedural (imperative)', 'logic (declarative)', 'functional (declarative)', 'object-oriented'], answer: 0 },
        { type: 'learn', html: r`<h3>Data structures</h3>
          <p>All programs work on data, and <b>how you arrange the data</b> can make a solution simple and fast or clumsy and slow.</p>
          <ul><li><b>Array</b>: many values of the <b>same type</b> in a row (World 9).</li>
          <li><b>Linked list</b>: items linked to each other by <b>pointers</b> (World 10).</li>
          <li><b>Stack</b>: the last item in is the first out (LIFO). 🍽️ A pile of plates.</li>
          <li><b>Queue</b>: the first item in is the first out (FIFO). 🏦 The queue at the bank.</li>
          <li><b>Tree</b>: a hierarchy, like folders inside folders or a family tree.</li></ul>
          <p>Questions to ask when choosing one: Can it be searched and updated easily? How much memory does it need? Can it give fast access to results needed later?</p>` },
        { type: 'mcq', q: 'Customers at a bank are served in the order they arrive. Which data structure is that?', options: ['Queue (first in, first out)', 'Stack (last in, first out)', 'Tree', 'Array'], answer: 0 },
        { type: 'mcq', q: 'The “undo” button in a text editor undoes your LAST action first. Which structure fits?', options: ['Stack', 'Queue', 'Tree', 'Linked list'], answer: 0, explain: 'Last in, first out = stack. (The slide calls it “first-in-last-out”: the same idea.)' },
        { type: 'mcq', q: 'An array stores…', options: ['data of the same type', 'data of any mixed types', 'only text', 'a hierarchy'], answer: 0 },
      ],
    },
    {
      id: 'c1-4', type: 'puzzle', title: 'Thinking Like a Problem Solver', desc: 'Strategies from the slides, then your first program.',
      problem: 'Design an algorithm to decide if an integer has exactly 3 digits.',
      steps: [
        { type: 'learn', html: r`<h3>There is no single recipe for solving problems</h3>
          <p>Problem solving “defies systemization”: different strategies work for different people. These help you <b>get started</b>:</p>
          <ol><li><b>Define the problem</b>: focus on WHAT must be done, not yet HOW.</li>
          <li><b>Use specific examples</b>: to find a maximum, pick 5 numbers and find it by hand. Watch what you do.</li>
          <li><b>Find similarities</b> with problems you have already solved (without letting old habits block better ideas).</li>
          <li><b>Work backwards</b> from the solution: guess an answer and check whether it fits.</li>
          <li><b>Divide and conquer</b>: split the problem into smaller problems solved the same way (used in sorting and searching).</li></ol>
          <p>Keep notes of what you tried so you don't go in circles. Above all: <b>practice</b>.</p>` },
        { type: 'mcq', q: 'Step 1, problem definition. For “does an integer have 3 digits?”, what exactly counts as YES?', options: ['Numbers from 100 to 999 (and −999 to −100)', 'Any number below 1000', 'Numbers from 0 to 999', 'Numbers with a 3 in them'], answer: 0, trail: 'YES exactly when 100 ≤ |n| ≤ 999', explain: 'Specific examples help: 7 → no, 45 → no, 100 → yes, 999 → yes, 1000 → no, −250 → yes.' },
        { type: 'order', q: 'Put the algorithm in order.', items: ['Read the integer n', 'If n is negative, make it positive (n = −n)', 'Check whether 100 ≤ n ≤ 999', 'Print “3 digits” or “not 3 digits”'], trail: 'read → make positive → check range → print' },
        { type: 'mcq', q: 'Which strategy is “split a big sorting job into two halves, sort each half the same way, then merge”?', options: ['Divide and conquer', 'Working backwards', 'Using specific examples', 'Finding similarities'], answer: 0 },
        { type: 'learn', html: r`<h3>👀 Sneak peek: your first C program</h3>
          <p>In World 2 you will understand every line of this. For now, press <b>▶ Try it yourself</b>, then <b>▶ Run</b>. Change the text between the quotes and run it again.</p>
          ${C`
#include <stdio.h>

int main() {
    printf("Hello, KNUST!\n");
    return 0;
}`}
          <div class="tip">This page has a real C runner built in. You can practise anywhere, even offline on your phone.</div>` },
      ],
    },
    {
      id: 'c1-5', type: 'boss', title: 'BOSS: The Jargon Giant', desc: 'Every key term from Lecture 00.', hearts: 3, time: 60,
      steps: [
        { type: 'mcq', q: 'Machine language is…', options: ['binary codes the CPU understands directly', 'easy for humans to read', 'the same as C', 'an interpreter'], answer: 0 },
        { type: 'mcq', q: 'A program written in a high-level language must be ___ before it runs.', options: ['translated into machine language', 'printed', 'converted to assembly by hand', 'nothing; CPUs read C directly'], answer: 0 },
        { type: 'mcq', q: 'The compiler…', options: ['translates the entire program at one time', 'runs one line at a time', 'is a type of data structure', 'is a paradigm'], answer: 0 },
        { type: 'mcq', q: 'Prolog belongs to which paradigm?', options: ['Logic (declarative)', 'Procedural', 'Object-oriented', 'Functional'], answer: 0 },
        { type: 'mcq', q: 'Imperative programming focuses on…', options: ['HOW the program operates, changing state with assignments', 'WHAT is needed, without flow of control', 'only mathematical functions', 'logic rules'], answer: 0 },
        { type: 'mcq', q: 'Which data structure is hierarchical?', options: ['Tree', 'Queue', 'Stack', 'Array'], answer: 0 },
        { type: 'mcq', q: '“Break the problem into smaller sub-problems solved the same way” is…', options: ['divide and conquer', 'working backwards', 'specific examples', 'problem definition'], answer: 0 },
        { type: 'mcq', q: 'Programming is also called…', options: ['coding', 'compiling', 'debugging', 'hacking'], answer: 0 },
        { type: 'mcq', q: 'Linked lists connect their items using…', options: ['pointers', 'loops', 'arrays only', 'printf'], answer: 0 },
      ],
    },
  ],
  flashcards: [
    { id: 'fk1-1', front: 'Algorithm', back: 'A finite sequence of steps followed to solve a particular problem.' },
    { id: 'fk1-2', front: 'Compiler vs interpreter', back: 'Compiler: translates the whole program at once (C, C++). Interpreter: translates one line at a time (scripts).' },
    { id: 'fk1-3', front: 'Low-level languages', back: 'Machine language (binary, read directly by the CPU) and assembly language.' },
    { id: 'fk1-4', front: 'Imperative vs declarative', back: 'Imperative = HOW (procedural: C, Pascal; OOP: Java, Python). Declarative = WHAT (functional: Lisp; logic: Prolog).' },
    { id: 'fk1-5', front: 'Stack vs queue', back: 'Stack: last in, first out (plates). Queue: first in, first out (bank queue).' },
    { id: 'fk1-6', front: '5 problem-solving starters', back: 'Define the problem · specific examples · similarities · work backwards · divide and conquer.' },
  ],
};
void main;
