// COE 253 · WORLD 5 — Set Savanna. Aligned to the COE 253 "Set Theory" slides (Dr P. A. Kwabi): describing sets,
// subsets, empty/universal sets, operations, Venn diagrams, inclusion–exclusion, complements, symmetric difference,
// Cartesian products, identities & duality, power sets and partitions · mid-sem 2024/25 Q1, Q9.
import { gSetOp, gComplement, gIncExc, gCount, gMembership } from './gens.js';
const r = String.raw;

export default {
  id: 'd5',
  num: 5,
  name: 'Set Savanna',
  icon: '🦒',
  color: '#22c55e',
  blurb: 'Sets: the language of all of mathematics. Operations, counting, power sets and partitions.',
  source: 'COE 253 Set Theory slides (sections 1–13) · mid-sem Q1, Q9',
  levels: [
    {
      id: 'd5-1', type: 'quest', title: 'What Is a Set?', desc: 'Roster, set-builder, and when two sets are equal.',
      steps: [
        { type: 'learn', html: r`<h3>Sets and elements</h3>
          <p>A <b>set</b> is a collection of objects (its <b>elements</b>). A set is determined <b>only by its elements</b>: order and repetition do not matter.</p>
          <ul><li><b>Roster</b>: $V = \{a, e, i, o, u\}$</li><li><b>Set-builder</b>: $O = \{x \in \mathbb Z^+ \mid x \text{ is odd and } x < 10\} = \{1, 3, 5, 7, 9\}$</li></ul>
          <p>$\mathbb N = \{0, 1, 2, \dots\}$ · $\mathbb Z$ · $\mathbb Z^+ = \{1, 2, 3, \dots\}$ · $\mathbb Q$ · $\mathbb R$ · $\mathbb C$</p>
          <p class="hook">🧠 A set is a <b>bag</b>, not a queue: you only care what is inside, not the order or how many copies.</p>` },
        { type: 'mcq', q: 'Past paper Q1: which of these sets are equal? $\\{x, y, z\\},\\ \\{z, y, z, x\\},\\ \\{y, x, y, z\\},\\ \\{y, z, x, y\\}$', options: ['All four are equal', 'Only the first and last', 'None', 'Only those without repeats'], answer: 0, explain: 'Each contains exactly $x, y, z$. Order and repeats do not matter.' },
        { type: 'input', q: r`List $\{x \in \mathbb Z \mid x^2 < 10\}$.`, prefix: 'set =', set: [-3, -2, -1, 0, 1, 2, 3], show: r`$\{-3, -2, -1, 0, 1, 2, 3\}$` },
        { type: 'mcq', q: r`Set-builder form of $\{2, 4, 6, 8, 10\}$:`, options: ['$\\{2k \\mid k \\in \\mathbb Z,\\ 1 \\le k \\le 5\\}$', '$\\{k \\mid k \\le 10\\}$', '$\\{2^k \\mid 1 \\le k \\le 5\\}$'], answer: 0 },
        { type: 'input', q: 'How many elements does $\\{1, \\{2, 3\\}, \\{1\\}, \\varnothing\\}$ have?', prefix: 'count =', num: 4, show: '4', explain: '$1$, $\\{2,3\\}$, $\\{1\\}$ and $\\varnothing$: a set inside a set counts as <b>one</b> element.' },
      ],
    },
    {
      id: 'd5-2', type: 'quest', title: 'Subsets, ∅ and the Universe', desc: '∈ vs ⊆, and why ∅ ⊆ everything.',
      steps: [
        { type: 'learn', html: r`<h3>Subsets</h3>
          <p>$A \subseteq B \iff \forall x\,(x \in A \to x \in B)$. Every set is a subset of itself, and $\varnothing \subseteq A$ for every $A$ (vacuously true: $\varnothing$ has no element that could fail).</p>
          <p>$A$ is a <b>proper subset</b> of $B$ ($A \subset B$) if $A \subseteq B$ and $A \ne B$.</p>
          <p class="tip">🔎 Slide check: the slide calls a proper subset one “which is not the empty set or the set itself”. In standard usage (and every exam) the empty set <b>is</b> a proper subset of any non-empty set; only $B$ itself is excluded.</p>
          <p>$\{\varnothing\}$ is <b>not</b> empty: it has one element. Slide analogy: $\varnothing$ is an empty folder, and $\{\varnothing\}$ is a folder containing one empty folder.</p>
          <p class="hook">🧠 $\in$ means “is one of the items”. $\subseteq$ means “every item of the left is also an item of the right”.</p>` },
        { type: 'sort', q: 'Slide example: true or false?', buckets: ['True', 'False'],
          items: [['$1 \\in \\{1, 2, 3\\}$', 0], ['$\\{1\\} \\subseteq \\{1, 2, 3\\}$', 0], ['$1 \\subseteq \\{1, 2, 3\\}$', 1], ['$\\{1\\} \\in \\{1, 2, 3\\}$', 1], ['$\\varnothing \\in \\{\\varnothing\\}$', 0], ['$\\varnothing \\subseteq \\{\\varnothing\\}$', 0]] },
        { type: 'input', q: 'How many <b>proper</b> subsets does $\\{a, b, c\\}$ have?', prefix: 'count =', num: 7, show: '7', explain: '$2^3 = 8$ subsets, minus the set itself. $\\varnothing$ counts!' },
        { type: 'mcq', q: r`If $A \subseteq B$ and $B \subseteq A$, then…`, options: ['$A = B$', '$A \\subset B$', '$A \\cap B = \\varnothing$'], answer: 0, explain: 'This is how you prove two sets are equal (the subset method).' },
        gMembership(), gMembership(),
      ],
    },
    {
      id: 'd5-3', type: 'quest', title: 'Union, Intersection, Difference', desc: 'Slide examples with A, B, C.',
      steps: [
        { type: 'learn', html: r`<h3>Operations</h3>
          <table class="models"><tr><td>$A \cup B$</td><td>in $A$ <b>or</b> $B$ (or both)</td></tr><tr><td>$A \cap B$</td><td>in <b>both</b></td></tr>
          <tr><td>$A - B$ (or $A \setminus B$)</td><td>in $A$ but <b>not</b> $B$</td></tr><tr><td>$A \oplus B$</td><td>in <b>exactly one</b>: $(A - B) \cup (B - A)$</td></tr><tr><td>$A^c$</td><td>in $U$ but not in $A$</td></tr></table>
          <p>Sets are <b>disjoint</b> when $A \cap B = \varnothing$.</p>
          <p class="hook">🧠 $\cup$ looks like a cup that <b>collects</b> everything; $\cap$ is a cap that keeps only the <b>overlap</b>. Logic twins: $\cup \leftrightarrow \lor$, $\cap \leftrightarrow \land$, $^c \leftrightarrow \lnot$, $\oplus \leftrightarrow \oplus$.</p>` },
        { type: 'input', q: r`Slide: $A = \{1,2,3,4\}$, $B = \{3,4,5,6,7\}$. Find $A \cup B$.`, prefix: r`$A \cup B =$`, set: [1, 2, 3, 4, 5, 6, 7], show: r`$\{1,\dots,7\}$` },
        { type: 'input', q: r`$C = \{2, 3, 8, 9\}$. Find $B \cap C$.`, prefix: r`$B \cap C =$`, set: [3], show: r`$\{3\}$` },
        { type: 'input', q: r`Find $A - C$.`, prefix: r`$A - C =$`, set: [1, 4], show: r`$\{1, 4\}$` },
        { type: 'input', q: r`Find $A \oplus B$.`, prefix: r`$A \oplus B =$`, set: [1, 2, 5, 6, 7], show: r`$\{1, 2, 5, 6, 7\}$`, explain: r`$(A - B) \cup (B - A) = \{1,2\} \cup \{5,6,7\}$ ✓ (slide)` },
        { type: 'input', q: r`Find $A \oplus C$.`, prefix: r`$A \oplus C =$`, set: [1, 4, 8, 9], show: r`$\{1, 4, 8, 9\}$`, explain: r`$(A - C) \cup (C - A) = \{1, 4\} \cup \{8, 9\}$. 🔎 Slide check: the slide writes $(A\setminus C) \cup (B\setminus C)$, a typo for $(C \setminus A)$; its answer is right.` },
        { type: 'input', q: r`Slide: $A = \{0,2,4,6,8\}$, $B = \{0,1,2,3,4\}$, $C = \{0,3,6,9\}$. Find $A \cap B \cap C$.`, prefix: '=', set: [0], show: r`$\{0\}$` },
        gSetOp(), gSetOp(), gComplement(),
      ],
    },
    {
      id: 'd5-4', type: 'quest', title: 'Counting with Inclusion–Exclusion', desc: '|A ∪ B| = |A| + |B| − |A ∩ B|',
      steps: [
        { type: 'learn', html: r`<h3>Don't count the overlap twice</h3>
          $$|A \cup B| = |A| + |B| - |A \cap B|$$
          $$|A \cup B \cup C| = |A| + |B| + |C| - |A \cap B| - |A \cap C| - |B \cap C| + |A \cap B \cap C|$$
          <p>Also $|A - B| = |A| - |A \cap B|$ and $|A^c| = |U| - |A|$.</p>
          <div class="recipe"><b>🧭 Recipe: fill the Venn diagram from the inside out</b><ol><li>Put $|A \cap B|$ (or the triple overlap) in the middle.</li><li>“Only $A$” $= |A| -$ overlap.</li><li>Read off any question from the regions.</li></ol></div>` },
        { type: 'input', q: 'Slide exercise: 30 students on list A (maths), 35 on list B (English), 20 on both. How many are only on list A?', prefix: 'only A =', num: 10, show: '10' },
        { type: 'input', q: 'Only on list B?', prefix: 'only B =', num: 15, show: '15' },
        { type: 'input', q: 'On list A or B (or both)?', prefix: r`$|A \cup B| =$`, num: 45, show: '45', explain: '$30 + 35 - 20 = 45$' },
        { type: 'input', q: 'On exactly one list?', prefix: 'exactly one =', num: 25, show: '25', explain: '$10 + 15 = 25$' },
        { type: 'input', q: 'In a class, 18 use WhatsApp, 15 use Telegram, 10 use Snapchat; 7 use W and T, 5 use W and S, 4 use T and S, 2 use all three. How many use at least one?', prefix: 'count =', num: 29, show: '29', explain: '$18 + 15 + 10 - 7 - 5 - 4 + 2 = 29$' },
        gIncExc(), gIncExc(),
      ],
    },
    {
      id: 'd5-5', type: 'quest', title: 'Products, Power Sets and Partitions', desc: 'A × B, P(S), and cutting a set into cells.',
      steps: [
        { type: 'learn', html: r`<h3>Three constructions</h3>
          <ul><li><b>Cartesian product</b>: $A \times B = \{(a, b) \mid a \in A, b \in B\}$, ordered pairs, so $(a, b) \ne (b, a)$. $|A \times B| = |A|\cdot|B|$.</li>
          <li><b>Power set</b> $P(S)$: the set of <b>all</b> subsets of $S$. $|P(S)| = 2^{|S|}$. $P(\varnothing) = \{\varnothing\}$.</li>
          <li><b>Partition</b> of $S$: non-empty, non-overlapping cells whose union is $S$.</li></ul>
          <p class="hook">🧠 Why $2^n$ subsets? Each element says <b>yes or no</b> to joining: $2 \times 2 \times \cdots \times 2$.</p>` },
        { type: 'input', q: r`Slide: $A = \{a, b\}$. How many elements does $A^3 = A \times A \times A$ have?`, prefix: '$|A^3| =$', num: 8, show: '8' },
        { type: 'input', q: r`$|P(\{1, 2, 3\})| = $ ?`, prefix: '=', num: 8, show: r`8: $\varnothing, \{1\}, \{2\}, \{3\}, \{1,2\}, \{1,3\}, \{2,3\}, \{1,2,3\}$` },
        { type: 'mcq', q: r`$P(\{\varnothing\}) = $`, options: ['$\\{\\varnothing, \\{\\varnothing\\}\\}$', '$\\{\\varnothing\\}$', '$\\varnothing$', '$\\{\\{\\varnothing\\}\\}$'], answer: 0, explain: 'A one-element set has $2^1 = 2$ subsets: $\\varnothing$ and itself.' },
        { type: 'sort', q: r`Slide exercise: is each collection a partition of $S = \{1, 2, \dots, 9\}$?`, buckets: ['Partition', 'Not a partition'],
          items: [['$\\{1,3,5\\}, \\{2,6\\}, \\{4,8,9\\}$', 1], ['$\\{1,3,5\\}, \\{2,4,6,8\\}, \\{5,7,9\\}$', 1], ['$\\{1,3,5\\}, \\{2,4,6,8\\}, \\{7,9\\}$', 0]],
          explain: 'The first misses $7$. The second has $5$ in two cells. The third covers 1–9 exactly once ✓' },
        { type: 'mcq', q: 'Past paper Q9: three subsets of $\\{1,\\dots,9\\}$ where any two meet in exactly 2 elements and all three meet in exactly 1. Which works?', options: ['$\\{1,2,3\\}, \\{1,2,4\\}, \\{1,3,4\\}$', '$\\{1,2,3\\}, \\{4,5,6\\}, \\{7,8,9\\}$', '$\\{1,2\\}, \\{1,2\\}, \\{1,2\\}$', '$\\{1,2,3\\}, \\{1,2,3\\}, \\{1,2,4\\}$'], answer: 0,
          explain: 'Pairs meet in $\\{1,2\\}, \\{1,3\\}, \\{1,4\\}$ (size 2 each) and all three share only $\\{1\\}$. 💡 Recipe: put one common element in all three, then give each <b>pair</b> one extra shared element.' },
        gCount(), gCount(),
      ],
    },
    {
      id: 'd5-6', type: 'quest', title: 'Set Identities and Duality', desc: 'The algebra of sets mirrors the laws of logic.',
      steps: [
        { type: 'learn', html: r`<h3>Laws (each comes in a dual pair)</h3>
          <table class="models"><tr><td>De Morgan</td><td>$(A \cup B)^c = A^c \cap B^c$, $(A \cap B)^c = A^c \cup B^c$</td></tr>
          <tr><td>Distributive</td><td>$A \cap (B \cup C) = (A \cap B) \cup (A \cap C)$</td></tr><tr><td>Absorption</td><td>$A \cup (A \cap B) = A$</td></tr>
          <tr><td>Complement</td><td>$A \cup A^c = U$, $A \cap A^c = \varnothing$</td></tr><tr><td>Identity / bound</td><td>$A \cup \varnothing = A$, $A \cap U = A$ / $A \cup U = U$, $A \cap \varnothing = \varnothing$</td></tr></table>
          <p><b>Duality</b>: swap $\cup \leftrightarrow \cap$ and $U \leftrightarrow \varnothing$ in a true identity and you get another true identity.</p>
          <p><b>Three ways to prove a set identity</b>: (1) show each side is a subset of the other; (2) a membership table (like a truth table); (3) a chain of known laws.</p>` },
        { type: 'mcq', q: r`Slide: the dual of $(U \cap A) \cup (B \cap A) = A$ is…`, options: ['$(\\varnothing \\cup A) \\cap (B \\cup A) = A$', '$(U \\cup A) \\cap (B \\cup A) = A$', '$(\\varnothing \\cap A) \\cup (B \\cap A) = A$'], answer: 0 },
        { type: 'mcq', q: r`$A \cap (A \cup B) = $`, options: ['$A$', '$B$', '$A \\cap B$', '$U$'], answer: 0, explain: 'Absorption.' },
        { type: 'order', q: r`Slide example: show $\overline{A \cup (B \cap C)} = (C^c \cup B^c) \cap A^c$. Order the steps.`, items: ['$\\overline{A \\cup (B \\cap C)}$', '$= A^c \\cap \\overline{B \\cap C}$ (De Morgan)', '$= A^c \\cap (B^c \\cup C^c)$ (De Morgan)', '$= (B^c \\cup C^c) \\cap A^c$ (commutative)', '$= (C^c \\cup B^c) \\cap A^c$ (commutative)'] },
        { type: 'mcq', q: r`$A \subseteq B$ is equivalent to…`, options: ['$A \\cap B = A$', '$A \\cup B = A$', '$A \\cap B = B$', '$A - B = A$'], answer: 0, explain: 'Slide theorem: $A \\subseteq B \\iff A \\cap B = A \\iff A \\cup B = B$.' },
      ],
    },
    {
      id: 'd5-boss', type: 'boss', title: 'BOSS: The Venn Behemoth', desc: '3 hearts. 75 s per question.', hearts: 3, time: 75,
      steps: [
        { type: 'mcq', q: r`$|P(A)| = 32$. Then $|A| = $`, options: ['5', '6', '16', '4'], answer: 0 },
        { type: 'mcq', q: r`Which is true for every set $A$?`, options: ['$\\varnothing \\subseteq A$', '$\\varnothing \\in A$', '$A \\in A$', '$\\{\\varnothing\\} \\subseteq A$'], answer: 0 },
        { type: 'mcq', q: r`$(A \cap B)^c = $`, options: ['$A^c \\cup B^c$', '$A^c \\cap B^c$', '$A \\cup B$', '$A^c - B$'], answer: 0 },
        { type: 'mcq', q: r`$|A| = 3$, $|B| = 4$. $|A \times B| = $`, options: ['12', '7', '81', '64'], answer: 0 },
        { type: 'mcq', q: r`$A \oplus B = \varnothing$ means…`, options: ['$A = B$', '$A \\cap B = \\varnothing$', '$A \\subseteq B$ only', '$A = \\varnothing$'], answer: 0 },
        gSetOp(), gComplement(), gIncExc(), gCount(), gMembership(),
      ],
    },
  ],
  drills: [gSetOp(), gComplement(), gIncExc(), gCount(), gMembership()],
  flashcards: [
    { id: 'fc5-1', front: 'When are two sets equal?', back: 'When they have the same elements (order and repetition ignored); prove it with $A \\subseteq B$ and $B \\subseteq A$.' },
    { id: 'fc5-2', front: '$\\in$ vs $\\subseteq$', back: '$x \\in A$: $x$ is an element. $B \\subseteq A$: every element of $B$ is in $A$.' },
    { id: 'fc5-3', front: 'Inclusion–exclusion (2 sets)', back: '$|A \\cup B| = |A| + |B| - |A \\cap B|$' },
    { id: 'fc5-4', front: 'Symmetric difference $A \\oplus B$', back: 'Elements in exactly one: $(A - B) \\cup (B - A)$' },
    { id: 'fc5-5', front: '$|P(S)|$ and $|A \\times B|$', back: '$2^{|S|}$ and $|A|\\cdot|B|$' },
    { id: 'fc5-6', front: 'Partition of $S$', back: 'Non-empty, pairwise disjoint subsets whose union is $S$.' },
    { id: 'fc5-7', front: 'De Morgan for sets', back: '$(A \\cup B)^c = A^c \\cap B^c$, $(A \\cap B)^c = A^c \\cup B^c$' },
    { id: 'fc5-8', front: 'Principle of duality', back: 'Swap $\\cup \\leftrightarrow \\cap$ and $U \\leftrightarrow \\varnothing$: identities stay true.' },
  ],
};
