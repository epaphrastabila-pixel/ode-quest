// COE 253 · WORLD 7 — Function Falls. Functions as special relations, image/range, floor and ceiling, one-to-one,
// onto, bijections, composition, iteration, inverses and operators (COE 253 slides §15) · mid-sem 2024/25 Q3, Q10.
import { gFunction, gFloor, gCompose, gInverse } from './gens.js';
const r = String.raw;

export default {
  id: 'd7',
  num: 7,
  name: 'Function Falls',
  icon: '🌊',
  color: '#3b82f6',
  blurb: 'One-to-one, onto, bijective, composition and inverses, with clear tests that work on any function.',
  source: 'COE 253 slides §15 Function · mid-sem Q3, Q10',
  levels: [
    {
      id: 'd7-1', type: 'quest', title: 'Function or Not?', desc: 'Each input gets exactly one output.',
      steps: [
        { type: 'learn', html: r`<h3>Functions</h3>
          <p>$f : A \to B$ assigns to <b>each</b> $x \in A$ <b>exactly one</b> $f(x) \in B$. $A$ is the <b>domain</b> and $B$ the <b>codomain</b>; the <b>range</b> $f(A)$ is the set of outputs actually used.</p>
          <p>Slide: $x \mapsto \pm\sqrt x$ from $\mathbb N$ to $\mathbb Z$ is only a <b>correspondence</b>, not a function: $4 \mapsto 2$ and $-2$.</p>
          <p class="hook">🧠 A function is a <b>vending machine</b>: press one button, get exactly one snack. Two snacks or none? Broken machine, not a function.</p>` },
        { type: 'sort', q: 'Is it a function from $A = \\{1,2,3\\}$ to $B = \\{a,b\\}$?', buckets: ['Function', 'Not a function'],
          items: [['$\\{(1,a), (2,a), (3,b)\\}$', 0], ['$\\{(1,a), (2,b)\\}$', 1], ['$\\{(1,a), (1,b), (2,a), (3,a)\\}$', 1], ['$\\{(1,b), (2,b), (3,b)\\}$', 0]],
          explain: 'Missing input 3 → not a function. Input 1 with two outputs → not a function. Two inputs sharing an output is fine.' },
        { type: 'input', q: r`Slide: $f(x) = 2x + 1$ on $\mathbb Z$. Find $f(7)$.`, prefix: '$f(7) =$', num: 15, show: '15' },
        { type: 'mcq', q: r`The range of $f(x) = 2x + 1$ on $\mathbb Z$ is…`, options: ['the odd integers', 'all integers', 'the even integers', 'the positive integers'], answer: 0 },
        { type: 'learn', html: r`<h3>Floor and ceiling (from $\mathbb R$ to $\mathbb Z$)</h3>
          <p>$\lfloor x \rfloor$ = greatest integer $\le x$ (round <b>down</b>). $\lceil x \rceil$ = least integer $\ge x$ (round <b>up</b>).</p>
          <p>Slide: $\lfloor 2.3 \rfloor = 2$, $\lfloor \pi \rfloor = 3$, $\lfloor -2.5 \rfloor = -3$; $\lceil 2.3 \rceil = 3$, $\lceil \pi \rceil = 4$, $\lceil -2.5 \rceil = -2$.</p>
          <p class="hook">🧠 The symbol shows the direction: $\lfloor\ \rfloor$ has its feet on the <b>floor</b>, $\lceil\ \rceil$ hangs from the <b>ceiling</b>. With negatives, “down” means more negative.</p>` },
        gFloor(), gFloor(), gFloor(),
      ],
    },
    {
      id: 'd7-2', type: 'quest', title: 'One-to-One, Onto, Bijective', desc: 'Two tests that work on any function.',
      steps: [
        { type: 'learn', html: r`<h3>Types of functions</h3>
          <table class="models">
          <tr><td><b>One-to-one</b> (injective)</td><td>$f(x_1) = f(x_2) \Rightarrow x_1 = x_2$: no two inputs share an output</td></tr>
          <tr><td><b>Onto</b> (surjective)</td><td>$\forall y \in B\ \exists x \in A,\ f(x) = y$: every codomain element is hit</td></tr>
          <tr><td><b>Bijective</b></td><td>both; exactly these have inverses</td></tr></table>
          <div class="recipe"><b>🧭 Recipe for any “is it 1-1 / onto?” question</b><ol>
          <li><b>1-1?</b> Try to find two different inputs with the same output (try $0, 1$, or $\pm x$). Found? <b>No</b>, and that pair is your justification. Otherwise solve $f(x_1) = f(x_2)$ and show $x_1 = x_2$.</li>
          <li><b>Onto?</b> Take an arbitrary $y$ in the <b>codomain</b> and solve $f(x) = y$ for $x$. Is $x$ always allowed (in the domain, an integer if the domain is $\mathbb Z$)? If some $y$ fails, name it.</li></ol></div>
          <p class="hook">🧠 Onto depends on the <b>codomain</b>: $x^2$ is not onto $\mathbb R$ but is onto $[0, \infty)$. 🔎 Slide check: the slide writes “from $\mathbb R$ to $\mathbb R^2 \cup \{0\}$”; it means $\mathbb R^+ \cup \{0\}$.</p>` },
        { type: 'mcq', q: r`Slide: $f(x) = 2x$ from $\mathbb Z$ to $\mathbb Z$ is…`, options: ['one-to-one but not onto', 'onto but not one-to-one', 'bijective', 'neither'], answer: 0, keep: true, explain: '$2x_1 = 2x_2 \\Rightarrow x_1 = x_2$, but $3$ is never an output.' },
        { type: 'mcq', q: r`Slide: $f(x) = x + 3$ from $\mathbb Z$ to $\mathbb Z$ is…`, options: ['bijective', 'one-to-one but not onto', 'onto but not one-to-one', 'neither'], answer: 0, keep: true },
        { type: 'mcq', q: r`$f(x) = x^2$ from $\mathbb R$ to $\mathbb R$ is…`, options: ['neither', 'one-to-one but not onto', 'onto but not one-to-one', 'bijective'], answer: 0, keep: true, explain: '$f(-1) = f(1)$, and $-1$ is never an output.' },
        gFunction(), gFunction(),
      ],
    },
    {
      id: 'd7-3', type: 'puzzle', title: 'Past Paper Q3: f(n) = 2⌊n/2⌋', desc: 'From ℤ to ℤ: one-to-one? onto?',
      problem: r`Consider $f(n) = 2\left\lfloor \frac n2 \right\rfloor$ from $\mathbb Z$ to $\mathbb Z$. Is it one-to-one? Is it onto? Justify.`,
      steps: [
        { type: 'input', q: 'Compute $f(0), f(1), f(2), f(3)$ (separate with commas, in order).', prefix: 'values =', set: [0, 0, 2, 2], ordered: true, show: '0, 0, 2, 2', trail: r`$f(0) = 0,\ f(1) = 0,\ f(2) = 2,\ f(3) = 2$` },
        { type: 'mcq', q: 'Is $f$ one-to-one?', options: ['No: $f(0) = f(1) = 0$ but $0 \\ne 1$', 'Yes'], answer: 0, keep: true, trail: 'not 1-1: $f(0) = f(1)$' },
        { type: 'mcq', q: 'Is $f$ onto $\\mathbb Z$?', options: ['No: every output is even, so e.g. $1$ is never hit', 'Yes'], answer: 0, keep: true, trail: r`not onto: $1 \notin f(\mathbb Z)$` },
        { type: 'mcq', q: 'What is the range of $f$?', options: ['the even integers', 'all integers', 'the non-negative integers'], answer: 0, trail: r`$\boxed{\text{neither 1-1 nor onto; range} = \text{evens}}$` },
      ],
    },
    {
      id: 'd7-4', type: 'puzzle', title: 'Past Paper Q10: f : ℝ → ℤ', desc: 'A misprint and how to handle it.',
      problem: r`Q10 as printed: “$f : \mathbb R \to \mathbb Z$ where $f(x) = 2x - 1$.” A: Is $f$ 1-1? B: Is $f$ onto $\mathbb Z$?`,
      steps: [
        { type: 'mcq', q: r`First check: is $f(x) = 2x - 1$ even a function from $\mathbb R$ to $\mathbb Z$?`, options: ['No: $f(0.3) = -0.4$ is not an integer', 'Yes'], answer: 0, keep: true,
          explain: '🔎 The paper dropped the brackets. The source test bank (Rosen) reads $f(x) = \\lceil 2x - 1 \\rceil$. In an exam, state the problem and answer the intended version.', trail: r`intended: $f(x) = \lceil 2x - 1 \rceil$` },
        { type: 'mcq', q: r`With $f(x) = \lceil 2x - 1 \rceil$: is $f$ one-to-one?`, options: ['No: $f(0.1) = f(0.2) = 0$', 'Yes'], answer: 0, keep: true, explain: '$\\lceil -0.8 \\rceil = \\lceil -0.6 \\rceil = 0$: many reals round to the same integer.', trail: 'not 1-1' },
        { type: 'mcq', q: 'Is it onto $\\mathbb Z$?', options: ['Yes: for any integer $m$, take $x = \\frac{m+1}{2}$; then $f(x) = \\lceil m \\rceil = m$', 'No'], answer: 0, keep: true, trail: r`$\boxed{\text{onto, not 1-1}}$` },
      ],
    },
    {
      id: 'd7-5', type: 'quest', title: 'Composition, Iteration and Inverses', desc: '(g ∘ f)(x) = g(f(x)).',
      steps: [
        { type: 'learn', html: r`<h3>Building new functions</h3>
          <ul><li><b>Composition</b>: $(g \circ f)(x) = g(f(x))$: apply $f$ <b>first</b>. In general $g \circ f \ne f \circ g$.</li>
          <li><b>Iteration</b>: $f^2 = f \circ f$, $f^3 = f \circ f \circ f$, …</li>
          <li><b>Inverse</b>: only for bijections: $f^{-1}(y) = x \iff f(x) = y$, with $f^{-1} \circ f = 1_A$.</li>
          <li><b>Identity</b> $1_A(x) = x$. <b>Binary operator</b>: a function $A \times A \to A$, like $+$ on $\mathbb Z$.</li></ul>
          <p class="hook">🧠 Read $g \circ f$ from <b>right to left</b>, like putting on socks ($f$) then shoes ($g$). The inverse undoes it in reverse: shoes off first.</p>` },
        { type: 'input', q: r`Slide: $f(x) = x + 1$, $g(x) = x^2$. Find $(g \circ f)(x)$.`, prefix: r`$(g \circ f)(x) =$`, expr: '(x+1)^2', vars: ['x'], show: '$(x + 1)^2$' },
        { type: 'input', q: r`…and $(f \circ g)(x)$.`, prefix: r`$(f \circ g)(x) =$`, expr: 'x^2+1', vars: ['x'], show: '$x^2 + 1$', explain: 'Different from $g \\circ f$: composition is not commutative.' },
        { type: 'input', q: r`Slide: $f(x) = 2x + 1$. Find $f^2(x) = f(f(x))$.`, prefix: '$f^2(x) =$', expr: '4x+3', vars: ['x'], show: '$4x + 3$' },
        { type: 'input', q: r`Slide: $f(x) = x + 3$ on $\mathbb Z$. Find $f^{-1}(x)$.`, prefix: '$f^{-1}(x) =$', expr: 'x-3', vars: ['x'], show: '$x - 3$' },
        { type: 'mcq', q: r`Why has $f(x) = x^2$ on $\mathbb R$ no inverse?`, options: ['It is not one-to-one, so $f^{-1}(4)$ would have to be both $2$ and $-2$', 'Squares are too large', 'It is onto'], answer: 0 },
        gCompose(), gInverse(),
      ],
    },
    {
      id: 'd7-boss', type: 'boss', title: 'BOSS: The Bijection Basilisk', desc: '3 hearts. 75 s per question.', hearts: 3, time: 75,
      steps: [
        { type: 'mcq', q: 'A function has an inverse exactly when it is…', options: ['bijective', 'one-to-one', 'onto', 'continuous'], answer: 0 },
        { type: 'mcq', q: r`$\lfloor -3.2 \rfloor = $`, options: ['$-4$', '$-3$', '$3$', '$-3.2$'], answer: 0 },
        { type: 'mcq', q: r`$f(n) = n^3$ from $\mathbb Z$ to $\mathbb Z$ is…`, options: ['one-to-one but not onto', 'bijective', 'onto but not one-to-one', 'neither'], answer: 0, keep: true },
        { type: 'mcq', q: 'If $|A| = 5$ and $|B| = 3$, can $f: A \\to B$ be one-to-one?', options: ['No: two inputs must share an output (pigeonhole)', 'Yes'], answer: 0, keep: true },
        { type: 'mcq', q: r`$f(x) = 3x - 2$, $g(x) = x^2$. $(g \circ f)(1) = $`, options: ['1', '3', '-2', '7'], answer: 0 },
        gFunction(), gFunction(), gFloor(), gCompose(), gInverse(),
      ],
    },
  ],
  drills: [gFunction(), gFloor(), gCompose(), gInverse()],
  flashcards: [
    { id: 'fc7-1', front: 'Function $f: A \\to B$', back: 'Every element of $A$ gets exactly one image in $B$.' },
    { id: 'fc7-2', front: 'One-to-one (injective)', back: '$f(x_1) = f(x_2) \\Rightarrow x_1 = x_2$. Disprove with two inputs sharing an output.' },
    { id: 'fc7-3', front: 'Onto (surjective)', back: 'Every $y$ in the codomain equals $f(x)$ for some $x$. Disprove with a $y$ never hit.' },
    { id: 'fc7-4', front: 'Bijection', back: 'One-to-one and onto; exactly the functions with an inverse.' },
    { id: 'fc7-5', front: 'Floor and ceiling', back: '$\\lfloor x \\rfloor$: greatest integer $\\le x$. $\\lceil x \\rceil$: least integer $\\ge x$. $\\lfloor -2.5 \\rfloor = -3$.' },
    { id: 'fc7-6', front: '$(g \\circ f)(x)$', back: '$g(f(x))$: apply $f$ first.' },
  ],
};
