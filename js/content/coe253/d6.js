// COE 253 · WORLD 6 — Relation Ridge. Relations as subsets of A × B, matrices and digraphs, inverse and composition,
// reflexive/symmetric/antisymmetric/transitive, partial orders, Hasse diagrams, equivalence relations and classes
// (COE 253 Set Theory slides §14, Relations & Functions slides) · mid-sem 2024/25 Q6.
import { gRelProps, gModClass } from './gens.js';
const r = String.raw;

export default {
  id: 'd6',
  num: 6,
  name: 'Relation Ridge',
  icon: '🔗',
  color: '#ec4899',
  blurb: 'Relations and their four properties, the backbone of databases, graphs and orderings.',
  source: 'COE 253 slides §14 Relations · Relations & Functions slides · mid-sem Q6',
  levels: [
    {
      id: 'd6-1', type: 'quest', title: 'A Relation Is a Set of Pairs', desc: 'R ⊆ A × B, plus domain, range and matrix.',
      steps: [
        { type: 'learn', html: r`<h3>Relations</h3>
          <p>A relation $R$ from $A$ to $B$ is a <b>subset of $A \times B$</b>. We write $a\,R\,b$ when $(a, b) \in R$.</p>
          <p>Slide: on $A = \{1,2,3,4\}$, “less than” is $\{(1,2), (1,3), (1,4), (2,3), (2,4), (3,4)\}$.</p>
          <ul><li><b>Domain</b>: the first coordinates used. <b>Range</b>: the second coordinates used.</li>
          <li><b>Matrix</b>: row $a$, column $b$ holds 1 if $a\,R\,b$, else 0. <b>Digraph</b>: an arrow $a \to b$.</li>
          <li><b>Inverse</b>: $R^{-1} = \{(b, a) \mid (a, b) \in R\}$ (reverse every arrow).</li>
          <li><b>Composition</b>: $a\,(S \circ R)\,c$ if some $b$ has $a\,R\,b$ and $b\,S\,c$.</li></ul>` },
        { type: 'input', q: r`How many pairs are in “less than” on $\{1, 2, 3, 4, 5\}$?`, prefix: 'pairs =', num: 10, show: '10', explain: 'Choose 2 different numbers; the smaller goes first: $\\binom52 = 10$.' },
        { type: 'mcq', q: r`$R = \{(a,1), (b,1), (c,2), (c,3)\}$ from $\{a,b,c,d\}$ to $\{1,2,3,4\}$. The domain of $R$ is…`, options: ['$\\{a, b, c\\}$', '$\\{a, b, c, d\\}$', '$\\{1, 2, 3\\}$', '$\\{1, 2, 3, 4\\}$'], answer: 0 },
        { type: 'mcq', q: 'In the matrix of that $R$, the row for $c$ is…', options: ['0 1 1 0', '1 0 0 0', '0 0 0 0', '0 1 0 1'], answer: 0, keep: true },
        { type: 'mcq', q: 'If $R$ is “is a child of”, then $R^{-1}$ is…', options: ['“is a parent of”', '“is a sibling of”', '“is a child of”'], answer: 0 },
        { type: 'mcq', q: 'Slide: $R$ = “is the father of”, $S$ = “is married to”. Then $S \\circ R$ is…', options: ['“is the father-in-law of”', '“is the son of”', '“is the grandfather of”'], answer: 0, explain: '$a$ is the father of $b$, and $b$ is married to $c$: $a$ is $c$’s father-in-law.' },
      ],
    },
    {
      id: 'd6-2', type: 'quest', title: 'The Four Properties', desc: 'Reflexive, symmetric, antisymmetric, transitive.',
      steps: [
        { type: 'learn', html: r`<h3>Properties of a relation $R$ on a set $A$</h3>
          <table class="models">
          <tr><td><b>Reflexive</b></td><td>$(a,a) \in R$ for <b>every</b> $a \in A$</td></tr>
          <tr><td><b>Symmetric</b></td><td>$(a,b) \in R \Rightarrow (b,a) \in R$</td></tr>
          <tr><td><b>Antisymmetric</b></td><td>$(a,b), (b,a) \in R \Rightarrow a = b$</td></tr>
          <tr><td><b>Transitive</b></td><td>$(a,b), (b,c) \in R \Rightarrow (a,c) \in R$</td></tr></table>
          <div class="recipe"><b>🧭 Checklist (this is how to “justify”, as the exam asks)</b><ol>
          <li><b>Reflexive</b>: list every $(a,a)$ for $a \in A$. One missing? Not reflexive: name it.</li>
          <li><b>Symmetric</b>: for each $(a,b)$, look for its mirror $(b,a)$.</li>
          <li><b>Antisymmetric</b>: look for a mirror pair with $a \ne b$. Found one? Not antisymmetric.</li>
          <li><b>Transitive</b>: for every chain $(a,b), (b,c)$, the shortcut $(a,c)$ must be there.</li></ol></div>
          <p class="hook">🧠 Symmetric and antisymmetric are <b>not</b> opposites: $\{(1,1)\}$ is both, and $\{(1,2),(2,1),(1,3)\}$ is neither. A relation with no chains is transitive <b>vacuously</b>.</p>` },
        { type: 'sort', q: 'Slide Example 4 on $\\{1,2,3,4\\}$: $R_3 = \\{(1,1), (1,2), (1,4), (2,1), (2,2), (3,3), (4,1), (4,4)\\}$.', buckets: ['Yes', 'No'],
          items: [['Reflexive', 0], ['Symmetric', 0], ['Antisymmetric', 1], ['Transitive', 1]], explain: 'Not transitive: $(4,1)$ and $(1,2)$ are in but $(4,2)$ is not (slide).' },
        { type: 'sort', q: '$R_4 = \\{(2,1), (3,1), (3,2), (4,1), (4,2), (4,3)\\}$ (that is “greater than”).', buckets: ['Yes', 'No'],
          items: [['Reflexive', 1], ['Symmetric', 1], ['Antisymmetric', 0], ['Transitive', 0]] },
        { type: 'mcq', q: 'The slide asks “why are $R_5$ and $R_6$ not transitive?” Check for yourself: $R_5$ is “$\\le$” on $\\{1,2,3,4\\}$ and $R_6 = \\{(3,4)\\}$. Are they transitive?', options: ['$R_5$ (“$\\le$”) and $R_6 = \\{(3,4)\\}$ ARE transitive', 'They are not transitive'], answer: 0, keep: true,
          explain: '🔎 Slide check: the slide itself lists $R_4, R_5, R_6$ as transitive, then asks “why are $R_5$ and $R_6$ not transitive?”. That question is a slip: it should be about $R_1$, $R_2$, $R_3$. $R_6$ has no chain at all, so it is vacuously transitive.' },
        gRelProps(), gRelProps(),
      ],
    },
    {
      id: 'd6-3', type: 'puzzle', title: 'Past Paper Q6: Four Relations on {1, 2, 3}', desc: 'Classify and justify, as in the exam.',
      problem: r`$R_1 = \{(1,1),(1,3),(2,2),(3,1)\}$, $R_2 = \{(1,1),(2,2),(3,1),(3,3)\}$, $R_3 = \{(1,2),(2,1),(3,3)\}$, $R_4 = \{(1,3),(2,3)\}$ on $\{1,2,3\}$.`,
      steps: [
        { type: 'sort', q: 'Q6A: which are <b>reflexive</b>? (Need $(1,1), (2,2), (3,3)$.)', buckets: ['Reflexive', 'Not reflexive'], items: [['$R_1$', 1], ['$R_2$', 0], ['$R_3$', 1], ['$R_4$', 1]],
          explain: '$R_1$ misses $(3,3)$; $R_3$ misses $(1,1)$; $R_4$ has no loops. Only $R_2$ has all three.', trail: 'reflexive: $R_2$' },
        { type: 'sort', q: 'Q6B: which are <b>symmetric</b>?', buckets: ['Symmetric', 'Not symmetric'], items: [['$R_1$', 0], ['$R_2$', 1], ['$R_3$', 0], ['$R_4$', 1]],
          explain: '$R_1$: $(1,3)$ and $(3,1)$ both present ✓. $R_2$: $(3,1)$ but no $(1,3)$. $R_3$: $(1,2)$ and $(2,1)$ ✓. $R_4$: $(1,3)$ but no $(3,1)$.', trail: 'symmetric: $R_1, R_3$' },
        { type: 'sort', q: 'Q6C: which are <b>antisymmetric</b>?', buckets: ['Antisymmetric', 'Not antisymmetric'], items: [['$R_1$', 1], ['$R_2$', 0], ['$R_3$', 1], ['$R_4$', 0]],
          explain: '$R_1$ has $(1,3), (3,1)$ with $1 \\ne 3$; $R_3$ has $(1,2), (2,1)$. $R_2$ and $R_4$ have no such mirror pair.', trail: 'antisymmetric: $R_2, R_4$' },
        { type: 'sort', q: 'Q6D: which are <b>transitive</b>?', buckets: ['Transitive', 'Not transitive'], items: [['$R_1$', 1], ['$R_2$', 0], ['$R_3$', 1], ['$R_4$', 0]],
          explain: '$R_1$: $(3,1), (1,3)$ need $(3,3)$, missing. $R_3$: $(1,2), (2,1)$ need $(1,1)$, missing. $R_2$: every chain closes. $R_4$: no chain $(a,b),(b,c)$ at all, so vacuously transitive.', trail: 'transitive: $R_2, R_4$' },
        { type: 'mcq', q: 'Bonus: $R_2$ is reflexive, antisymmetric and transitive. That makes it a…', options: ['partial order', 'equivalence relation', 'function', 'nothing special'], answer: 0, trail: r`$\boxed{R_2 \text{ is a partial order}}$` },
      ],
    },
    {
      id: 'd6-4', type: 'quest', title: 'Partial Orders and Hasse Diagrams', desc: 'Reflexive + antisymmetric + transitive.',
      steps: [
        { type: 'learn', html: r`<h3>Partial order $\preceq$</h3>
          <p>A relation that is <b>reflexive, antisymmetric and transitive</b>. Examples: $\le$ on $\mathbb Z$; divisibility $\mid$ on $\mathbb Z^+$; $\subseteq$ on $P(A)$.</p>
          <ul><li>$a, b$ are <b>comparable</b> if $a \preceq b$ or $b \preceq a$. If all pairs are comparable it is a <b>total (linear) order</b>.</li>
          <li>A <b>chain</b> is a totally ordered subset, e.g. $\{1, 2, 4, 8, 16\}$ under divisibility.</li>
          <li><b>Hasse diagram</b>: draw $b$ above $a$ with a line when $b$ <b>immediately</b> follows $a$; omit loops and shortcut lines.</li></ul>
          <p class="hook">🧠 Partial order = <b>RAT</b>: Reflexive, Antisymmetric, Transitive. Equivalence relation = <b>RST</b>: Reflexive, Symmetric, Transitive.</p>` },
        { type: 'mcq', q: 'Slide question: is strict $<$ a partial order on $\\mathbb Z$?', options: ['No: it is not reflexive ($3 < 3$ is false)', 'Yes'], answer: 0, keep: true },
        { type: 'mcq', q: 'Under divisibility on $\\mathbb Z^+$, are $4$ and $6$ comparable?', options: ['No: $4 \\nmid 6$ and $6 \\nmid 4$', 'Yes'], answer: 0, keep: true, explain: 'So divisibility is a partial order, but not a total one.' },
        { type: 'mcq', q: 'In the Hasse diagram of divisibility on $\\{1,2,\\dots,9\\}$, which elements sit directly above $2$?', options: ['$4$ and $6$', '$4, 6$ and $8$', '$3$ and $4$', 'only $4$'], answer: 0, explain: '$8$ is above $4$, not directly above $2$: Hasse diagrams leave out shortcut lines.' },
        { type: 'mcq', q: 'What does the Hasse diagram of a <b>total</b> order look like?', options: ['a single vertical chain', 'a star', 'a triangle', 'a complete graph'], answer: 0 },
      ],
    },
    {
      id: 'd6-5', type: 'quest', title: 'Equivalence Relations and Classes', desc: 'RST relations cut a set into a partition.',
      steps: [
        { type: 'learn', html: r`<h3>Equivalence relations</h3>
          <p>Reflexive, <b>symmetric</b> and transitive. Example: $x \equiv y \pmod 2$ iff $x - y$ is even.</p>
          <p>The <b>equivalence class</b> $[x] = \{y \in A \mid y \sim x\}$. The set of classes (the <b>quotient set</b> $A/\!\sim$) is always a <b>partition</b> of $A$.</p>
          <p>Mod 2: two classes, evens $E$ and odds $O$; $\mathbb Z = E \cup O$, $E \cap O = \varnothing$. Mod $m$: exactly $m$ classes $[0], [1], \dots, [m-1]$.</p>` },
        { type: 'order', q: 'Prove that congruence mod 2 is transitive. Order the lines.', items: ['Assume $x \\equiv y$ and $y \\equiv z \\pmod 2$.', 'Then $x - y = t$ and $y - z = u$ are even.', '$x - z = (x - y) + (y - z) = t + u$', 'A sum of evens is even, so $x \\equiv z \\pmod 2$. ∎'] },
        { type: 'input', q: r`Slide exercise: how many equivalence classes does congruence mod $m$ have on $\mathbb Z$, for $m = 7$?`, prefix: 'classes =', num: 7, show: '7' },
        { type: 'sort', q: 'Is it an equivalence relation on $\\mathbb Z$?', buckets: ['Equivalence relation', 'Not'],
          items: [['$a = b$', 0], ['$a \\equiv b \\pmod 5$', 0], ['$a \\le b$', 1], ['$|a| = |b|$', 0], ['$a = b + 1$', 1], ['$a \\mid b$', 1]],
          explain: '$\\le$ and $\\mid$ are not symmetric. $a = b + 1$ is not even reflexive.' },
        gModClass(), gModClass(),
      ],
    },
    {
      id: 'd6-boss', type: 'boss', title: 'BOSS: The Relation Hydra', desc: '3 hearts. 90 s per question.', hearts: 3, time: 90,
      steps: [
        { type: 'mcq', q: r`A relation on $\{1,2,3\}$ is reflexive if it contains…`, options: ['$(1,1), (2,2), (3,3)$', 'at least one $(a,a)$', 'every pair', '$(1,2), (2,3)$'], answer: 0 },
        { type: 'mcq', q: 'An equivalence relation is…', options: ['reflexive, symmetric, transitive', 'reflexive, antisymmetric, transitive', 'symmetric and antisymmetric', 'only transitive'], answer: 0 },
        { type: 'mcq', q: r`Is $\varnothing$ (no pairs) on $A = \{1, 2\}$ transitive?`, options: ['Yes, vacuously', 'No'], answer: 0, keep: true },
        { type: 'mcq', q: r`Is $\varnothing$ on $A = \{1, 2\}$ reflexive?`, options: ['No: $(1,1)$ is missing', 'Yes, vacuously'], answer: 0, keep: true },
        { type: 'mcq', q: 'The equivalence classes of any equivalence relation on $A$ form…', options: ['a partition of $A$', 'a chain', 'a power set', 'a Hasse diagram'], answer: 0 },
        { type: 'mcq', q: r`$R = \{(1,2), (2,3)\}$ on $\{1,2,3\}$. Adding which pair makes it transitive?`, options: ['$(1,3)$', '$(3,1)$', '$(2,1)$', '$(1,1)$'], answer: 0 },
        gModClass(),
      ],
    },
  ],
  drills: [gRelProps(), gModClass()],
  flashcards: [
    { id: 'fc6-1', front: 'Relation from $A$ to $B$', back: 'Any subset of $A \\times B$.' },
    { id: 'fc6-2', front: 'Reflexive', back: '$(a,a) \\in R$ for every $a \\in A$' },
    { id: 'fc6-3', front: 'Symmetric', back: '$(a,b) \\in R \\Rightarrow (b,a) \\in R$' },
    { id: 'fc6-4', front: 'Antisymmetric', back: '$(a,b), (b,a) \\in R \\Rightarrow a = b$' },
    { id: 'fc6-5', front: 'Transitive', back: '$(a,b), (b,c) \\in R \\Rightarrow (a,c) \\in R$' },
    { id: 'fc6-6', front: 'Partial order vs equivalence relation', back: 'RAT (reflexive, antisymmetric, transitive) vs RST (reflexive, symmetric, transitive)' },
    { id: 'fc6-7', front: 'Equivalence classes', back: 'They partition the set; mod $m$ gives exactly $m$ classes.' },
    { id: 'fc6-8', front: 'Hasse diagram', back: 'Picture of a partial order: upward lines for immediate successors only, no loops or shortcuts.' },
  ],
};
