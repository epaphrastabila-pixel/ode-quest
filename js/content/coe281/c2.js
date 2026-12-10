// COE 281 · WORLD 2 — Hello, C. Lecture 01 "C Basics": history, why C, character set, keywords,
// identifiers, comments, Hello World line by line, #include, main, printf, return, escape sequences.
import { r, C, k, lines, predict, main } from './kit.js';

export default {
  id: 'c2', num: 2, name: 'Hello, C', icon: '👋', color: '#f97316',
  blurb: 'Your first real C program, understood line by line, then printed exactly the way you want.',
  source: 'COE 281 Lecture 01: C Basics',
  levels: [
    {
      id: 'c2-1', type: 'quest', title: 'Meet C', desc: 'Where C came from and why engineers still use it.',
      steps: [
        { type: 'learn', html: r`<h3>A language born with Unix</h3>
          <ul><li>Unix (an operating system) was first written in assembly, then the team tried a language called <b>B</b>. B could not handle the PDP-11 computer well, so <b>Dennis Ritchie</b> created <b>C</b> at Bell Labs, starting in <b>1972</b>.</li>
          <li>By <b>1973</b> C was powerful enough that most of the Unix <b>kernel</b> was rewritten in C.</li>
          <li>Ritchie, Stephen C. Johnson and others kept improving it so that it was <b>portable</b> (the same code works on different machines).</li></ul>
          <h3>Why learn C?</h3>
          <ul><li>It gives you a clear mental model of <b>how a computer really works</b> (memory, addresses, bytes).</li>
          <li>It is the <b>lingua franca</b>: Python, Java, JavaScript can all talk to C, and many were built on it (Python's main version is written in C).</li>
          <li>C++, C#, Java, JavaScript and PHP copy its syntax, so you get a head start in them.</li>
          <li>Microcontrollers, robotics, embedded systems and AI hardware run on efficient C. That is <b>computer engineering</b>.</li></ul>` },
        { type: 'mcq', q: 'C was developed on the PDP-11 Unix system starting in…', options: ['1972', '1990', '1965', '2000'], answer: 0, keep: true },
        { type: 'mcq', q: 'Which is a strong reason for a computer engineer to learn C?', options: ['Embedded systems and microcontrollers are programmed in C', 'C has no rules', 'C only runs on Windows', 'C is an interpreted scripting language'], answer: 0 },
        { type: 'learn', html: r`<h3>The character set, keywords and identifiers</h3>
          <p>C code may use: letters <code>A–Z a–z</code>, digits <code>0–9</code>, spaces and special characters like <code>, ; ( ) { } [ ] # % & * / + - = &lt; &gt; ! ? : ' " \ _ ~ ^ |</code>.</p>
          <p><b>Keywords</b> are 32 reserved words with a fixed meaning, always in <b>lowercase</b> (C is <b>case-sensitive</b>):</p>
          <p><code>auto break case char const continue default do double else enum extern float for goto if int long register return short signed sizeof static struct switch typedef union unsigned void volatile while</code></p>
          <p><b>Identifiers</b> are the names YOU choose for variables and functions. Rules:</p>
          <ul><li>Only letters, digits and underscores <code>_</code>.</li><li>Must <b>not start with a digit</b>.</li><li>Cannot be a keyword.</li><li>Avoid starting with <code>_</code> (reserved for the system).</li><li>Choose meaningful names: <code>age</code>, not <code>afa</code>.</li></ul>` },
        { type: 'sort', q: 'Valid identifier or not?', buckets: ['Valid', 'Invalid'], items: [['playerScore', 0], ['total_2', 0], ['_count (allowed but discouraged)', 0], ['2ndPlace', 1], ['int', 1], ['my-age', 1], ['first name', 1], ['Average', 0], ['float', 1]] },
        { type: 'mcq', q: 'Which of these is a C keyword?', options: ['while', 'printf', 'main', 'Int'], answer: 0, explain: 'printf and main are identifiers (names of functions); Int with a capital I is not a keyword because C is case-sensitive.' },
        { type: 'mcq', q: 'Are “Age” and “age” the same identifier in C?', options: ['No, C is case-sensitive', 'Yes, C ignores case'], answer: 0 },
      ],
    },
    {
      id: 'c2-2', type: 'quest', title: 'Hello, World, Line by Line', desc: '#include, main, printf, return and comments.',
      steps: [
        { type: 'learn', html: r`<h3>The program from the slides</h3>
          ${C`
/*
Finally My Very
first C program
*/
#include <stdio.h>
int main()
{
    printf("Hello, World!\n"); // displays Hello, World! on the screen
    return 0;
}`}
          ${lines([
            ['/* ... */', 'A <b>multi-line comment</b>. Notes for humans. The compiler ignores everything from <code>/*</code> to <code>*/</code>.'],
            ['#include <stdio.h>', 'A <b>preprocessor command</b>: copy in the <b>st</b>an<b>d</b>ard <b>i</b>nput/<b>o</b>utput <b>h</b>eader file. It contains <code>printf</code> and <code>scanf</code>. No <code>;</code> after it.'],
            ['int main()', 'Every C program <b>starts running at main()</b>, wherever it is in the file. <code>int</code> means main gives back a whole number when it ends.'],
            ['{', 'Opens the <b>body</b> of main. Everything until the matching <code>}</code> belongs to main.'],
            ['printf("Hello, World!\\n");', 'Calls the library function printf to <b>display</b> the text in quotes. <code>\\n</code> means “new line”. The <code>;</code> ends the statement.'],
            ['// displays ...', 'A <b>single-line comment</b>: from <code>//</code> to the end of the line.'],
            ['return 0;', 'Ends main and reports <b>0 = success</b> to the operating system. Not strictly required, but good practice.'],
            ['}', 'Closes main. The program ends.'],
          ])}` },
        { type: 'mcq', q: 'Where does a C program start running?', options: ['At the start of main()', 'At the first line of the file', 'At #include', 'At the last function'], answer: 0 },
        { type: 'mcq', q: 'Why do we write #include <stdio.h>?', options: ['It contains printf and the other input/output functions', 'It makes the program run faster', 'It is a comment', 'It declares main'], answer: 0 },
        { type: 'mcq', q: 'In the program above, which lines are ignored by the compiler?', options: ['The /* … */ block and the text after //', 'Only #include', 'return 0;', 'Nothing is ignored'], answer: 0 },
        predict(main('printf("Hello");\nprintf("World");'), { q: 'There is no \\n. What does this print?', explain: 'printf prints exactly what is in the quotes. Without \\n the second text continues on the same line: HelloWorld.' }),
        { type: 'code', id: 'c2-hello', q: 'Your turn. Make the program print exactly <code>Hello, World!</code> (then a new line). Press <b>▶ Run</b> to test, then <b>Check</b>.', starter: '#include <stdio.h>\n\nint main() {\n    // write your printf here\n    \n    return 0;\n}\n', solution: main('printf("Hello, World!\\n");'), hints: ['printf("text\\n"); prints text and moves to a new line.', 'Watch the comma and the exclamation mark: Hello, World!'] },
        { type: 'code', id: 'c2-fix', q: 'This program has <b>3 mistakes</b> (just like ones students make). Run it, read the red messages, fix them until it prints <code>I love C</code>.', starter: '#include <stdio.h>\n\nint main() {\n    Printf("I love C\\n")\n    return 0;\n', solution: main('printf("I love C\\n");'), hints: ['Error 1: C is case-sensitive.', 'Error 2: every statement ends with ;', 'Error 3: every { needs a matching }.'] },
      ],
    },
    {
      id: 'c2-3', type: 'puzzle', title: 'Escape Sequences', desc: '\\n, \\t, \\" and friends.',
      steps: [
        { type: 'learn', html: r`<h3>Special characters inside strings</h3>
          <p>A backslash <code>\</code> starts an <b>escape sequence</b>: two characters that together mean one special character.</p>
          <table class="ct"><tr><th>Write</th><th>Means</th><th>Write</th><th>Means</th></tr>
          <tr><td><code>\n</code></td><td>new line (like Enter)</td><td><code>\\</code></td><td>a backslash \</td></tr>
          <tr><td><code>\t</code></td><td>tab (jump to the next column of 8)</td><td><code>\"</code></td><td>a double quote "</td></tr>
          <tr><td><code>\'</code></td><td>a single quote '</td><td><code>\?</code></td><td>a question mark ?</td></tr>
          <tr><td><code>\0</code></td><td>the null character (ends strings, World 11)</td><td><code>\r \b \f \v</code></td><td>return, backspace, form feed, vertical tab</td></tr></table>
          <div class="tip">Why do we need <code>\"</code>? Because a plain <code>"</code> would END the string. <code>printf("He said "Hi"");</code> is an error; write <code>printf("He said \"Hi\"");</code></div>
          ${C`
#include <stdio.h>
int main() {
    printf("Name:\tAma\n");
    printf("Quote: \"Hello\"\n");
    printf("Backslash: \\\n");
    printf("Line one\nLine two\n");
    return 0;
}`}` },
        predict(main('printf("A\\nB\\nC");'), { q: 'What does this print?' }),
        predict(main('printf("1\\t2\\t3");'), { q: 'What does this print? (Type a tab or spaces between the numbers; both are accepted.)' }),
        predict(main('printf("She said \\"Akwaaba\\"");'), { q: 'What does this print?' }),
        { type: 'mcq', q: 'Which line prints a backslash?', options: [r`printf("\\");`, r`printf("\");`, r`printf("/");`, r`printf("\n");`], answer: 0, explain: 'One backslash starts an escape, so you need two: \\\\ prints one \\.' },
        { type: 'code', id: 'c2-esc', q: 'Print exactly these 3 lines (the gap after the colon is a <b>tab</b>, use <code>\\t</code>):<pre class="tout">Course:\tCOE 281\nSay:\t"I can code"\nPath:\tC:\\Users</pre>', starter: main('// three printf lines\n'), solution: main('printf("Course:\\tCOE 281\\n");\nprintf("Say:\\t\\"I can code\\"\\n");\nprintf("Path:\\tC:\\\\Users\\n");'), hints: ['A quote inside a string is written \\"', 'One backslash in the output needs \\\\ in the code.'] },
      ],
    },
    {
      id: 'c2-4', type: 'project', title: 'Project: Introduction Card', desc: 'Print a neat card about yourself, exactly to spec.',
      steps: [
        { type: 'learn', html: r`<h3>🛠️ Project brief</h3>
          <p>Students in COE 281 often start with an “introduction card”. Your program must print <b>exactly</b> this card (the checker compares every character):</p>
          <pre class="tout">+++++++++++++++++++++++++
Name:	Kofi Mensah
School:	KNUST
Program:	Computer Engineering
Hall:	Unity
Favourite course:	C Programming
+++++++++++++++++++++++++</pre>
          <ul><li>The border is <b>25</b> plus signs.</li><li>Every gap after a colon is ONE tab <code>\t</code>.</li><li>Print each line with its own <code>printf</code> and <code>\n</code>.</li></ul>
          <div class="tip">When it passes, change the details to your own and keep it as your first project. Use ▶ Run as often as you like.</div>` },
        { type: 'code', id: 'c2-card', q: 'Write the program that prints the card exactly.', starter: '#include <stdio.h>\n\nint main() {\n    printf("+++++++++++++++++++++++++\\n");\n    // ... your lines here\n\n    return 0;\n}\n', solution: main('printf("+++++++++++++++++++++++++\\n");\nprintf("Name:\\tKofi Mensah\\n");\nprintf("School:\\tKNUST\\n");\nprintf("Program:\\tComputer Engineering\\n");\nprintf("Hall:\\tUnity\\n");\nprintf("Favourite course:\\tC Programming\\n");\nprintf("+++++++++++++++++++++++++\\n");'), hints: ['Copy the first printf line and change the text for each line.', 'Use \\t after each colon, not spaces.'] },
      ],
    },
    {
      id: 'c2-5', type: 'boss', title: 'BOSS: The Syntax Serpent', desc: 'Lecture 01 under pressure.', hearts: 3, time: 75,
      steps: [
        { type: 'mcq', q: 'Every C statement ends with…', options: [';', '.', ':', '}'], answer: 0 },
        { type: 'mcq', q: 'stdio.h stands for…', options: ['standard input/output header', 'studio header', 'standard integer output', 'static I/O'], answer: 0 },
        { type: 'mcq', q: 'Which is a single-line comment?', options: ['// note', '/* note', '# note', '<!-- note -->'], answer: 0 },
        { type: 'mcq', q: '\\t inside printf produces…', options: ['a horizontal tab', 'the letter t', 'a new line', 'a backslash'], answer: 0 },
        { type: 'mcq', q: 'Which identifier is valid?', options: ['net_pay', '9lives', 'return', 'pay-day'], answer: 0 },
        { type: 'mcq', q: 'What does return 0; at the end of main mean?', options: ['The program ended successfully', 'Print 0', 'Restart the program', 'Return to line 0'], answer: 0 },
        predict(main('printf("C\\tis\\nfun");'), { q: 'What does this print?' }),
        { type: 'mcq', q: 'Is #include <stdio.h> followed by a semicolon?', options: ['No, preprocessor lines do not end with ;', 'Yes, always'], answer: 0 },
        { type: 'mcq', q: 'How many keywords does standard (ANSI) C have?', options: ['32', '10', '64', '100'], answer: 0, keep: true },
      ],
    },
  ],
  flashcards: [
    { id: 'fk2-1', front: 'Hello World skeleton', back: '#include <stdio.h> / int main() { printf("..."); return 0; }' },
    { id: 'fk2-2', front: 'Where execution starts', back: 'At main(), no matter where main is in the file.' },
    { id: 'fk2-3', front: 'Comment syntax', back: '/* multi-line */ and // single line. Ignored by the compiler.' },
    { id: 'fk2-4', front: 'Escape sequences', back: '\\n new line, \\t tab, \\\\ backslash, \\" quote, \\\' single quote, \\0 null.' },
    { id: 'fk2-5', front: 'Identifier rules', back: 'Letters, digits, _ only; not starting with a digit; not a keyword; case-sensitive.' },
    { id: 'fk2-6', front: 'Who created C, when?', back: 'Dennis Ritchie, Bell Labs, from 1972 (for Unix on the PDP-11).' },
  ],
};
void k;
