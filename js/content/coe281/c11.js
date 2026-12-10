// COE 281 · WORLD 11 — String Summit. Lecture 08 (part 2) "Strings": char arrays and '\0', reading strings
// (scanf %s, fgets; why gets is gone), string.h functions, character tests (ctype.h), the slide slips.
import { r, C, lines, predict, main, mem, gStr, gChar } from './kit.js';

const SH = '#include <stdio.h>\n#include <string.h>';

export default {
  id: 'c11', num: 11, name: 'String Summit', icon: '🔤', color: '#ec4899',
  blurb: 'Text in C: char arrays with a hidden \\0, the string.h toolbox, and safe input.',
  source: 'COE 281 Lecture 08: Pointers and Strings (strings)',
  levels: [
    {
      id: 'c11-1', type: 'quest', title: 'A String Is a char Array', desc: 'The hidden \\0 terminator.',
      steps: [
        { type: 'learn', html: r`<h3>Strings end with '\0'</h3>
          ${C`
char town[10] = "Kumasi";
printf("%s has %lu letters\n", town, strlen(town));
printf("First letter: %c\n", town[0]);`}
          ${mem([['[0]', "'K'"], ['[1]', "'u'"], ['[2]', "'m'"], ['[3]', "'a'"], ['[4]', "'s'"], ['[5]', "'i'"], ['[6]', "'\\0'"], ['[7..9]', '0']])}
          <ul><li>C has no separate string type: a string is a <b>char array</b> ending with the <b>null character</b> <code>'\0'</code>.</li>
          <li><code>"Kumasi"</code> needs 7 chars: 6 letters + <code>\0</code>. Always leave room for it.</li>
          <li><code>%s</code> prints characters until it reaches <code>\0</code>. <code>strlen</code> counts the characters BEFORE <code>\0</code>.</li>
          <li><code>'K'</code> (single quotes) is one char; <code>"K"</code> (double quotes) is a string of 2 chars: K and \0.</li></ul>
          <div class="tip">⚠️ You cannot assign or compare whole strings with = or ==: <code>town = "Accra";</code> is an error and <code>if (a == b)</code> compares ADDRESSES. Use <code>strcpy</code> and <code>strcmp</code> (Level 3).</div>` },
        predict(main('char s[] = "COE281";\nprintf("%c%c %lu", s[0], s[5], sizeof(s));'), { explain: 'sizeof counts the \\0 too: 6 characters + 1 = 7.' }),
        gStr(), gChar(),
        { type: 'code', id: 'c11-vowels', q: 'Read one word (no spaces, up to 49 characters) and print how many characters and how many vowels (a e i o u, either case) it has: input <code>Education</code> → <code>9 letters, 5 vowels</code>. Do it with a loop that stops at <code>\'\\0\'</code>.', starter: main('char w[50];\nscanf("%49s", w);\n\n'), solution: main('char w[50];\nscanf("%49s", w);\nint n = 0, v = 0;\nfor (int i = 0; w[i] != \'\\0\'; i++) {\n    n++;\n    char c = w[i];\n    if (c >= \'A\' && c <= \'Z\') c = c + 32;\n    if (c == \'a\' || c == \'e\' || c == \'i\' || c == \'o\' || c == \'u\') v++;\n}\nprintf("%d letters, %d vowels\\n", n, v);'), tests: [{ stdin: 'Education\n' }, { stdin: 'rhythm\n' }, { stdin: 'AEIOU\n' }], gen: (rand) => Array.from({ length: 3 + Math.floor(rand() * 10) }, () => 'abcdeiouxyzKNUSTAE'[Math.floor(rand() * 18)]).join('') + '\n', hints: ["Loop while w[i] != '\\0'.", "Uppercase → lowercase: c + 32 (or tolower(c) from ctype.h)."] },
      ],
    },
    {
      id: 'c11-2', type: 'quest', title: 'Reading Strings Safely', desc: 'scanf %s vs fgets, and why gets is gone.',
      steps: [
        { type: 'learn', html: r`<h3>Three ways to read text</h3>
          ${lines([
            ['scanf("%s", name);', 'Reads ONE word: stops at the first space. <b>No &amp;</b>: name is already an address (array name).'],
            ['scanf("%19s", name);', 'Same, but never more than 19 chars (array of 20). Safe.'],
            ['fgets(line, sizeof(line), stdin);', 'Reads a whole line WITH spaces, never overflows. Keeps the \\n at the end (remove it with <code>line[strcspn(line, "\\n")] = \'\\0\';</code>).'],
            ['gets(line);', '❌ Removed from C in 2011: it cannot know the array size, so long input overwrites memory.'],
          ])}
          <p class="small muted"><b>Slide check:</b> the slides write <code>scanf("%s", &amp;fullname)</code>. For a char array the &amp; is wrong (it usually happens to work, but the type is wrong); write <code>scanf("%s", fullname)</code>.</p>` },
        predict(main('char a[20], b[20];\nscanf("%s", a);\nscanf("%s", b);\nprintf("[%s] [%s]", a, b);'), { stdin: 'Kofi Mensah Boateng\n', q: 'The user types “Kofi Mensah Boateng”. What is printed?' }),
        { type: 'code', id: 'c11-fullname', q: 'Read a FULL name (with spaces) using fgets, remove the newline, then print <code>Hello, NAME! (N characters)</code>. Input <code>Ama Serwaa</code> → <code>Hello, Ama Serwaa! (10 characters)</code>', starter: main('char name[60];\n\n', SH), solution: main('char name[60];\nfgets(name, sizeof(name), stdin);\nname[strcspn(name, "\\n")] = \'\\0\';\nprintf("Hello, %s! (%lu characters)\\n", name, strlen(name));', SH), tests: [{ stdin: 'Ama Serwaa\n' }, { stdin: 'Kofi\n' }, { stdin: 'Nana Yaw Asante Boakye\n' }], forbid: [[/\bgets\s*\(/, 'Do not use gets: use fgets.']] },
      ],
    },
    {
      id: 'c11-3', type: 'quest', title: 'The string.h Toolbox', desc: 'strlen, strcpy, strcat, strcmp and friends.',
      steps: [
        { type: 'learn', html: r`<h3>#include &lt;string.h&gt;</h3>
          <table class="ct"><tr><th>Function</th><th>Does</th><th>Example</th></tr>
          <tr><td><code>strlen(s)</code></td><td>length (without \0)</td><td><code>strlen("KNUST")</code> → 5</td></tr>
          <tr><td><code>strcpy(dst, src)</code></td><td>copy src into dst (instead of =)</td><td><code>strcpy(t, "Ho");</code></td></tr>
          <tr><td><code>strcat(dst, src)</code></td><td>append src to the end of dst</td><td>"Kum" + "asi" → "Kumasi"</td></tr>
          <tr><td><code>strcmp(a, b)</code></td><td>compare: 0 if equal, &lt;0 if a comes first, &gt;0 if b comes first</td><td><code>strcmp("Ama","Esi")</code> &lt; 0</td></tr>
          <tr><td><code>strncpy / strncat / strncmp</code></td><td>the same, but at most n characters</td><td><code>strncmp(a, b, 3)</code></td></tr>
          <tr><td><code>strchr(s, c)</code> / <code>strstr(s, t)</code></td><td>find a char / a substring (returns a pointer, or NULL)</td><td><code>strstr("banku", "nk")</code></td></tr></table>
          <p class="small muted"><b>Slide checks:</b> strcmp's exact numbers (“0 111 −32 32”) depend on the compiler; only the <b>sign</b> is guaranteed, so test <code>== 0</code>, <code>&lt; 0</code>, <code>&gt; 0</code>. <code>strrstr</code> does not exist in standard C. <code>strdup</code>, <code>strrev</code>, <code>strupr</code>, <code>strlwr</code> are not standard C (strdup is POSIX; the others exist only on some Windows compilers), so avoid them in exams that expect portable code.</p>
          <div class="tip">⚠️ strcpy and strcat do not check sizes: the destination must be big enough for the result + \0.</div>` },
        predict(main('char a[30] = "Kwame";\nchar b[] = " Nkrumah";\nstrcat(a, b);\nprintf("%s %lu", a, strlen(a));', SH)),
        predict(main('if (strcmp("apple", "banana") < 0) printf("apple first");\nelse printf("banana first");', SH)),
        gStr(), gStr(),
        { type: 'mcq', q: 'How do you check if two strings s and t are equal?', options: ['strcmp(s, t) == 0', 's == t', 'strcmp(s, t) == 1', 's = t'], answer: 0 },
      ],
    },
    {
      id: 'c11-4', type: 'project', title: 'Project: Word Tools', desc: 'Palindrome check, reverse and case report.',
      steps: [
        { type: 'learn', html: r`<h3>🛠️ Project brief</h3>
          <p>Read one word (no spaces, at most 49 characters). Print three lines:</p>
          <pre class="tout">Reversed: radaR
Uppercase: RADAR
Palindrome: yes</pre>
          <p>for input <code>Radar</code>. The palindrome check must <b>ignore case</b> (Radar counts). Write your own loops: do NOT use strrev or strupr (they are not standard C). You may use <code>toupper</code>/<code>tolower</code> from &lt;ctype.h&gt;.</p>` },
        { type: 'code', id: 'c11-word', q: 'Write the word tools.', starter: main('char w[50];\nscanf("%49s", w);\nint n = strlen(w);\n\n', '#include <stdio.h>\n#include <string.h>\n#include <ctype.h>'), solution: main('char w[50];\nscanf("%49s", w);\nint n = strlen(w);\nprintf("Reversed: ");\nfor (int i = n - 1; i >= 0; i--) putchar(w[i]);\nprintf("\\nUppercase: ");\nfor (int i = 0; i < n; i++) putchar(toupper(w[i]));\nint pal = 1;\nfor (int i = 0; i < n / 2; i++) {\n    if (tolower(w[i]) != tolower(w[n - 1 - i])) pal = 0;\n}\nprintf("\\nPalindrome: %s\\n", pal ? "yes" : "no");', '#include <stdio.h>\n#include <string.h>\n#include <ctype.h>'), tests: [{ stdin: 'Radar\n' }, { stdin: 'KNUST\n' }, { stdin: 'a\n' }, { stdin: 'abBA\n' }, { stdin: 'level\n' }], gen: (rand) => { const h = Array.from({ length: 1 + Math.floor(rand() * 4) }, () => 'abcAB'[Math.floor(rand() * 5)]).join(''); return (rand() < 0.5 ? h + [...h].reverse().join('') : h + 'x' + h) + '\n'; }, forbid: [[/\bstr(rev|upr|lwr)\s*\(/, 'Write your own loop instead of strrev/strupr/strlwr.']], hints: ['Reverse: loop i from n-1 down to 0 and putchar(w[i]).', 'Palindrome: compare tolower(w[i]) with tolower(w[n-1-i]) for i < n/2.'] },
      ],
    },
    {
      id: 'c11-5', type: 'boss', title: 'FINAL BOSS: The Null Terminator', desc: 'Everything from COE 281.', hearts: 3, time: 120,
      steps: [
        { type: 'mcq', q: 'char s[6] = "Accra"; How many chars does "Accra" really use?', options: ['6 (5 letters + \\0)', '5', '7', '4'], answer: 0 },
        { type: 'mcq', q: 'Which reads a line with spaces safely?', options: ['fgets(buf, sizeof(buf), stdin);', 'gets(buf);', 'scanf("%s", buf);', 'getchar(buf);'], answer: 0 },
        { type: 'mcq', q: 'strcpy(a, b) …', options: ['copies b into a', 'copies a into b', 'compares them', 'joins them'], answer: 0 },
        gStr(), gStr(), gChar(),
      ],
    },
  ],
  drills: [gStr(), gChar()],
  flashcards: [
    { id: 'fk11-1', front: 'String in C', back: "A char array ending with '\\0'. \"Hi\" uses 3 chars." },
    { id: 'fk11-2', front: 'scanf("%s", name)', back: 'Reads ONE word, no & for arrays. Use %19s to limit length.' },
    { id: 'fk11-3', front: 'fgets', back: 'fgets(buf, sizeof(buf), stdin): whole line, safe, keeps the \\n.' },
    { id: 'fk11-4', front: 'strcmp result', back: '0 = equal; negative = first comes first; positive = second comes first. Only the sign is guaranteed.' },
    { id: 'fk11-5', front: 'Non-standard string functions', back: 'strrev, strupr, strlwr (some Windows compilers), strdup (POSIX). strrstr does not exist.' },
  ],
};
