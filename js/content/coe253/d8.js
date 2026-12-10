// COE 253 · WORLD 8 — Induction Island. Sequences (AP, GP), recurrence relations, Fibonacci, summations and
// geometric series (Relations & Functions slides: Sequence and Summation), then mathematical induction
// (Propositional Logic slides: Proof by Induction) · mid-sem 2024/25 Q12.
import { gSeq, gSum, gInduction } from './gens.js';
const r = String.raw;

export default {
  id: 'd8',
  num: 8,
  name: 'Induction Island',
  icon: '🏝️',
  color: '#f97316',
  blurb: 'Sequences, recurrences and Σ-sums, then the domino proof that settles them all: induction.',
  source: 'Sequences & Summation slides · Proof by Induction slides · mid-sem Q12',
  levels: [
    {
      id: 'd8-1', type: 'quest', title: 'Arithmetic and Geometric Progressions', desc: 'Add a constant, or multiply by one.',
      steps: [
        { type: 'learn', html: r`<h3>Two famous sequences (starting at $n = 0$)</h3>
          <table class="models"><tr><td>Arithmetic (AP)</td><td>$a, a + d, a + 2d, \dots$; $\;a_n = a + nd$</td></tr><tr><td>Geometric (GP)</td><td>$a, ar, ar^2, \dots$; $\;a_n = ar^n$</td></tr></table>
          <p>Slide: $s_n = -1 + 4n$ gives $-1, 3, 7, 11, \dots$; $c_n = 2\cdot5^n$ gives $2, 10, 50, 250, \dots$</p>
          <div class="recipe"><b>🧭 Spotting a pattern</b><ol><li>Same difference each time? AP.</li><li>Same ratio? GP.</li><li>Built from earlier terms? A recurrence.</li><li>Runs or cycles? Describe the run (e.g. $n$ appears $n$ times).</li></ol></div>` },
        { type: 'input', q: r`Slide: $t_n = 7 - 3n$ from $n = 0$. Find $t_3$.`, prefix: '$t_3 =$', num: -2, show: '-2', explain: '$7, 4, 1, -2, \\dots$' },
        { type: 'input', q: r`Slide: $d_n = 6\cdot\left(\frac13\right)^n$. Find $d_2$.`, prefix: '$d_2 =$', num: 2 / 3, show: r`$\frac23$` },
        { type: 'mcq', q: 'Slide: a formula for $5, 11, 17, 23, 29, \\dots$ (starting at $n = 1$)', options: ['$6n - 1$', '$5n + 1$', '$6n + 5$', '$5 \\cdot 6^n$'], answer: 0 },
        { type: 'mcq', q: 'Slide: $1, \\frac12, \\frac14, \\frac18, \\frac1{16}$ is matched by…', options: ['$\\frac{1}{2^n}$ for $n \\ge 0$ (a GP with $r = \\frac12$)', '$\\frac1n$', '$2^n$'], answer: 0 },
        gSeq(), gSeq(),
      ],
    },
    {
      id: 'd8-2', type: 'quest', title: 'Recurrence Relations and Fibonacci', desc: 'Each term from the ones before.',
      steps: [
        { type: 'learn', html: r`<h3>Recurrences</h3>
          <p>A <b>recurrence relation</b> gives $a_n$ in terms of earlier terms, plus <b>initial conditions</b>.</p>
          <p><b>Fibonacci</b>: $f_0 = 0$, $f_1 = 1$, $f_n = f_{n-1} + f_{n-2}$: $0, 1, 1, 2, 3, 5, 8, 13, \dots$</p>
          <p>A sequence is a <b>solution</b> of a recurrence if its terms satisfy it.</p>` },
        { type: 'input', q: r`Slide: $a_n = a_{n-1} + 3$, $a_0 = 2$. Find $a_3$.`, prefix: '$a_3 =$', num: 11, show: '11', explain: '$5, 8, 11$' },
        { type: 'input', q: r`Slide: $a_n = a_{n-1} - a_{n-2}$, $a_0 = 3$, $a_1 = 5$. Find $a_3$.`, prefix: '$a_3 =$', num: -3, show: '-3', explain: '$a_2 = 2$, $a_3 = 2 - 5 = -3$' },
        { type: 'input', q: 'Fibonacci: find $f_{10}$.', prefix: '$f_{10} =$', num: 55, show: '55' },
        { type: 'sort', q: 'Slide: which sequences solve $a_n = 2a_{n-1} - a_{n-2}$?', buckets: ['Solution', 'Not a solution'], items: [['$a_n = 3n$', 0], ['$a_n = 2^n$', 1], ['$a_n = 5$', 0], ['$a_n = 7n + 2$', 0]],
          explain: 'Any linear $a_n = cn + k$ works: $2(c(n-1) + k) - (c(n-2) + k) = cn + k$. For $2^n$: $2\\cdot2 - 1 = 3 \\ne 4$.' },
        gSeq(),
      ],
    },
    {
      id: 'd8-3', type: 'quest', title: 'Summation Notation', desc: 'Σ: add up a sequence.',
      steps: [
        { type: 'learn', html: r`<h3>$\sum_{j=m}^{n} a_j = a_m + a_{m+1} + \dots + a_n$</h3>
          <p>The number of terms is $n - m + 1$. The letter $j$ is just a dummy index.</p>
          <table class="models"><tr><td>$\sum_{j=1}^n j$</td><td>$\frac{n(n+1)}2$</td></tr><tr><td>$\sum_{j=1}^n j^2$</td><td>$\frac{n(n+1)(2n+1)}6$</td></tr><tr><td>$\sum_{j=0}^n ar^j$</td><td>$\frac{ar^{n+1} - a}{r - 1}$ for $r \ne 1$</td></tr><tr><td>$\sum_{n=0}^\infty x^n$</td><td>$\frac1{1-x}$ for $|x| < 1$</td></tr></table>
          <p class="tip">🔎 Slide check: the $(-1)^k$ example writes $\sum_{j=4}^8 (-1)^k$; the index should be $k$ in both places. The answer $1$ is right.</p>` },
        { type: 'input', q: r`Slide: $\sum_{j=1}^{5} j^2$`, prefix: '=', num: 55, show: '55' },
        { type: 'input', q: r`Slide: $\sum_{k=4}^{8} (-1)^k$`, prefix: '=', num: 1, show: '1' },
        { type: 'input', q: r`Slide: $\sum_{s \in \{0, 2, 4\}} s$`, prefix: '=', num: 6, show: '6' },
        { type: 'input', q: r`Double sum: $\sum_{i=1}^{4}\sum_{j=1}^{3} ij$`, prefix: '=', num: 60, show: '60', explain: 'Inner sum: $i(1 + 2 + 3) = 6i$. Outer: $6(1 + 2 + 3 + 4) = 60$.' },
        { type: 'mcq', q: r`Shifting the index: $\sum_{j=1}^5 j^2 = $`, options: ['$\\sum_{k=0}^4 (k+1)^2$', '$\\sum_{k=0}^4 k^2$', '$\\sum_{k=0}^5 (k-1)^2$'], answer: 0 },
        { type: 'input', q: r`$\sum_{n=0}^\infty \left(\frac13\right)^n$`, prefix: '=', num: 1.5, show: r`$\frac{1}{1 - 1/3} = \frac32$` },
        gSum(), gSum(),
      ],
    },
    {
      id: 'd8-4', type: 'quest', title: 'Mathematical Induction', desc: 'Knock down the first domino; show each one knocks the next.',
      steps: [
        { type: 'learn', html: r`<h3>Proof by induction that $P(n)$ holds for all $n \ge n_0$</h3>
          <ol><li><b>Basis</b>: prove $P(n_0)$ (usually $n_0 = 1$ or $0$).</li><li><b>Hypothesis</b>: assume $P(k)$ for an arbitrary $k \ge n_0$.</li><li><b>Inductive step</b>: using $P(k)$, prove $P(k+1)$.</li></ol>
          <p>Then $P(n)$ is true for every $n \ge n_0$.</p>
          <p class="hook">🧠 <b>Dominoes</b>: the first one falls (basis), and each falling domino knocks over the next (step). So all of them fall.</p>
          <p class="tip">🔎 Slide check: the principle slide says “1. $S_n$ is true”; it should be “$S_1$ is true” (the first domino).</p>
          <div class="recipe"><b>🧭 For sum formulas: the inductive step always goes</b><ol><li>Write $P(k+1)$'s left side as [left side of $P(k)$] + [the $(k+1)$-th term].</li><li>Replace the bracket by $P(k)$'s right side (the hypothesis).</li><li>Simplify until you reach $P(k+1)$'s right side.</li></ol></div>` },
        { type: 'order', q: 'Slide example: prove $1 + 3 + \\dots + (2n - 1) = n^2$. Put the proof in order.', items: ['Basis: $n = 1$: $1 = 1^2$ ✓', 'Hypothesis: assume $1 + 3 + \\dots + (2k - 1) = k^2$.', 'Add the next term: $1 + 3 + \\dots + (2k - 1) + (2k + 1) = k^2 + (2k + 1)$', '$k^2 + 2k + 1 = (k + 1)^2$', 'So $P(k + 1)$ holds; by induction $P(n)$ holds for all $n \\ge 1$. ∎'] },
        { type: 'mcq', q: r`For $1^2 + 2^2 + \dots + n^2 = \frac{n(n+1)(2n+1)}6$, the inductive step must show $\frac{k(k+1)(2k+1)}6 + (k+1)^2 = $…`, options: ['$\\frac{(k+1)(k+2)(2k+3)}6$', '$\\frac{(k+1)(k+2)(2k+1)}6$', '$\\frac{k(k+1)(2k+3)}6$'], answer: 0, explain: 'Replace every $n$ by $k + 1$ in the right side: $2(k+1) + 1 = 2k + 3$.' },
        { type: 'mcq', q: 'Why is checking $n = 1, 2, \\dots, 100$ on a computer not a proof?', options: ['The statement claims every $n$, and there are infinitely many', 'Computers make mistakes', 'It is a proof'], answer: 0 },
        gInduction(), gInduction(),
      ],
    },
    {
      id: 'd8-5', type: 'puzzle', title: 'Past Paper Q12A: Powers of 2', desc: '1 + 2 + 2² + … + 2ⁿ = 2ⁿ⁺¹ − 1',
      problem: r`Use induction to show $\;1 + 2 + 2^2 + \dots + 2^n = 2^{n+1} - 1\;$ for all nonnegative integers $n$.<br><small>🔎 The paper prints the last term as $2^k$; it should be $2^n$.</small>`,
      steps: [
        { type: 'mcq', q: 'Basis: the smallest nonnegative integer is $n = 0$. Check it.', options: ['LHS $= 1$, RHS $= 2^1 - 1 = 1$ ✓', 'LHS $= 1 + 2 = 3$, RHS $= 3$ ✓', '$n = 1$: $1 = 1$'], answer: 0, explain: 'For “all nonnegative integers” the basis is $n = 0$, not $n = 1$.', trail: r`Basis $n = 0$: $1 = 2^1 - 1$ ✓` },
        { type: 'mcq', q: 'Hypothesis: assume…', options: ['$1 + 2 + \\dots + 2^k = 2^{k+1} - 1$ for some $k \\ge 0$', '$1 + 2 + \\dots + 2^n = 2^{n+1} - 1$ for all $n$', '$2^k = 2^{k+1} - 1$'], answer: 0, explain: 'Assuming it for <b>all</b> $n$ would assume what we want to prove.', trail: r`Assume $\sum_{i=0}^k 2^i = 2^{k+1} - 1$` },
        { type: 'mcq', q: 'Step: add $2^{k+1}$ to both sides. The right side becomes…', options: ['$2^{k+1} - 1 + 2^{k+1} = 2\\cdot2^{k+1} - 1 = 2^{k+2} - 1$', '$2^{k+2}$', '$4^{k+1} - 1$'], answer: 0, trail: r`$\sum_{i=0}^{k+1} 2^i = 2^{k+2} - 1$ ✓` },
        { type: 'mcq', q: 'Conclusion?', options: ['$P(k+1)$ holds, so by induction the formula holds for all $n \\ge 0$', 'Only for $n = k$'], answer: 0, trail: r`$\boxed{\text{true for all } n \ge 0}$ ∎` },
      ],
    },
    {
      id: 'd8-6', type: 'puzzle', title: 'Past Paper Q12B: 2ⁿ < n!', desc: 'An inequality by induction, for n ≥ 4.',
      problem: r`Prove $2^n < n!$ for every integer $n \ge 4$.`,
      steps: [
        { type: 'mcq', q: 'Why start at $n = 4$?', options: ['It fails for $n = 1, 2, 3$ ($2 > 1$, $4 > 2$, $8 > 6$), but $16 < 24$', 'Induction always starts at 4', 'Because $4!$ is even'], answer: 0, trail: r`Basis $n = 4$: $16 < 24$ ✓` },
        { type: 'mcq', q: r`Assume $2^k < k!$ for some $k \ge 4$. Then $2^{k+1} = 2\cdot2^k < 2\cdot k!$. Why is $2\cdot k! < (k+1)\cdot k!$?`, options: ['Because $2 < k + 1$ when $k \\ge 4$', 'Because $k! > 2$', 'Because $2^k$ is even'], answer: 0, trail: r`$2^{k+1} < 2\,k! < (k+1)\,k! = (k+1)!$` },
        { type: 'mcq', q: 'So $2^{k+1} < (k+1)!$. This shows…', options: ['$P(k) \\Rightarrow P(k+1)$, so $2^n < n!$ for all $n \\ge 4$', 'only $P(5)$'], answer: 0, trail: r`$\boxed{2^n < n! \ \forall n \ge 4}$ ∎` },
        { type: 'learn', html: r`<h3>Where this is used</h3>`, career: [
          { role: 'Software engineer', text: r`Loops and recursion are proved correct with induction (loop invariants). The geometric sum $2^{n+1} - 1$ counts the nodes in a full binary tree.` },
          { role: 'Data structures & algorithms', text: r`Recurrences like $T(n) = 2T(n/2) + n$ describe merge sort; summations count nested loops. Both lead straight to Big-O (World 9).` },
          { role: 'Telecom / signal processing', text: r`Digital filters are recurrence relations: each output sample is built from previous ones.` }] },
      ],
    },
    {
      id: 'd8-boss', type: 'boss', title: 'BOSS: The Domino Leviathan', desc: '3 hearts. 90 s per question.', hearts: 3, time: 90,
      steps: [
        { type: 'mcq', q: 'In an induction proof, the inductive hypothesis is…', options: ['assume $P(k)$ for an arbitrary $k$', 'assume $P(n)$ for all $n$', 'prove $P(1)$', 'prove $P(k+1)$ directly'], answer: 0 },
        { type: 'mcq', q: r`$\sum_{j=3}^{10} 1 = $`, options: ['8', '7', '10', '13'], answer: 0 },
        { type: 'mcq', q: 'The Fibonacci numbers $f_0 \\dots f_6$ are…', options: ['0, 1, 1, 2, 3, 5, 8', '1, 1, 2, 3, 5, 8, 13', '0, 1, 2, 3, 5, 8, 13'], answer: 0 },
        { type: 'mcq', q: r`$\sum_{j=0}^{4} 3^j = $`, options: ['121', '81', '243', '120'], answer: 0 },
        gSeq(), gSum(), gInduction(), gSum(), gInduction(),
      ],
    },
  ],
  drills: [gSeq(), gSum(), gInduction()],
  flashcards: [
    { id: 'fc8-1', front: 'AP and GP $n$-th term (from $a_0$)', back: '$a + nd$ and $ar^n$' },
    { id: 'fc8-2', front: 'Geometric series $\\sum_{j=0}^n ar^j$', back: '$\\frac{ar^{n+1} - a}{r - 1}$ ($r \\ne 1$); $(n+1)a$ if $r = 1$' },
    { id: 'fc8-3', front: '$\\sum_{j=1}^n j$ and $\\sum_{j=1}^n j^2$', back: '$\\frac{n(n+1)}2$ and $\\frac{n(n+1)(2n+1)}6$' },
    { id: 'fc8-4', front: 'Fibonacci', back: '$f_0 = 0$, $f_1 = 1$, $f_n = f_{n-1} + f_{n-2}$' },
    { id: 'fc8-5', front: 'The three steps of induction', back: 'Basis $P(n_0)$; hypothesis: assume $P(k)$; step: prove $P(k+1)$.' },
    { id: 'fc8-6', front: 'Number of terms in $\\sum_{j=m}^n$', back: '$n - m + 1$' },
  ],
};
