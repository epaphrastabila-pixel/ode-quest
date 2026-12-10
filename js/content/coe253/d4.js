// COE 253 · WORLD 4 — Proof Peaks. Mathematical systems; direct proof, proof by contraposition and by contradiction
// (Propositional Logic slides: "Elementary number theory and methods of proof") · mid-sem 2024/25 Q7, Q8.
import { gProofMethod, gIfThen, gConverse } from './gens.js';
const r = String.raw;

export default {
  id: 'd4',
  num: 4,
  name: 'Proof Peaks',
  icon: '🏔️',
  color: '#f59e0b',
  blurb: 'Direct proof, contraposition and contradiction: know exactly what to assume and what to show.',
  source: 'Propositional Logic slides: mathematical systems and proof strategies · mid-sem Q7, Q8',
  levels: [
    {
      id: 'd4-1', type: 'quest', title: 'Theorems, Lemmas and the Toolkit', desc: 'The vocabulary of proof, plus even and odd.',
      steps: [
        { type: 'learn', html: r`<h3>A mathematical system</h3>
          <ul><li><b>Axioms</b>: assumed true. <b>Definitions</b>: build new ideas. <b>Undefined terms</b>: e.g. “set”.</li>
          <li><b>Theorem</b>: a statement proved true. <b>Lemma</b>: a stepping stone to a bigger result. <b>Corollary</b>: follows easily from a theorem.</li></ul>
          <div class="recipe"><b>🧰 Definitions you will use in almost every proof</b><ol>
          <li>$n$ is <b>even</b> $\iff n = 2k$ for some integer $k$.</li><li>$n$ is <b>odd</b> $\iff n = 2k + 1$ for some integer $k$.</li><li>$a \mid b$ ($a$ divides $b$) $\iff b = ak$ for some integer $k$.</li><li>$x$ is <b>rational</b> $\iff x = \frac pq$ with integers $p, q$ and $q \ne 0$.</li></ol></div>
          <p class="tip">🔎 Slide check: the slides write “$a \parallel b$” for divisibility; the usual symbol is $a \mid b$.</p>` },
        { type: 'mcq', q: 'A proven result used mainly as a stepping stone to a bigger theorem is a…', options: ['lemma', 'corollary', 'axiom', 'definition'], answer: 0 },
        { type: 'mcq', q: 'A statement accepted as true without proof is an…', options: ['axiom', 'lemma', 'corollary', 'argument'], answer: 0 },
        { type: 'mcq', q: 'To start a proof about an odd integer $n$, you write…', options: ['$n = 2k + 1$ for some integer $k$', '$n = 2k$ for some integer $k$', '$n = 2n + 1$', '$n$ is not even, so we are done'], answer: 0, explain: 'Use a <b>new</b> letter $k$. Writing $n = 2n + 1$ is a common error.' },
        { type: 'mcq', q: r`$(2a + 1) + (2b + 1) = 2(a + b + 1)$. This shows the sum of two odd numbers is…`, options: ['even', 'odd', 'prime'], answer: 0 },
      ],
    },
    {
      id: 'd4-2', type: 'quest', title: 'Direct Proof', desc: 'Assume p. March step by step to q.',
      steps: [
        { type: 'learn', html: r`<h3>Direct proof of $p \to q$</h3>
          <p>Assume $p$ is true. Use definitions, algebra and known theorems until you reach $q$.</p>
          <p>Slide: if $x > 2$ and $y > 3$ then $x + y > 5$. <i>Proof.</i> Add the inequalities: $x + y > 2 + 3 = 5$. ∎</p>
          <p class="hook">🧠 Direct proof = <b>walk forward</b> from what you are given.</p>` },
        { type: 'order', q: 'Slide example: if $a \\mid b$ and $b \\mid c$ then $a \\mid c$. Put the proof in order.', items: ['Suppose $a \\mid b$ and $b \\mid c$.', 'Then $b = ad$ and $c = be$ for some integers $d, e$.', 'So $c = (ad)e = a(de)$.', 'Since $de$ is an integer, $a \\mid c$. ∎'] },
        { type: 'order', q: 'Prove directly: if $n$ is odd, then $n^2$ is odd.', items: ['Suppose $n$ is odd.', 'Then $n = 2k + 1$ for some integer $k$.', '$n^2 = 4k^2 + 4k + 1$', '$n^2 = 2(2k^2 + 2k) + 1$', 'This has the form $2m + 1$, so $n^2$ is odd. ∎'] },
        { type: 'mcq', q: 'Past paper Q7A: in a <b>direct</b> proof of “if $p$ then $q$”, you…', options: ['assume $p$ and prove $q$', 'assume $\\lnot q$ and prove $\\lnot p$', 'assume $p$ and $\\lnot q$ and find a contradiction', 'assume $q$ and prove $p$'], answer: 0 },
      ],
    },
    {
      id: 'd4-3', type: 'quest', title: 'Proof by Contraposition', desc: 'Prove ¬q → ¬p instead.',
      steps: [
        { type: 'learn', html: r`<h3>Contraposition</h3>
          <p>Because $p \to q \equiv \lnot q \to \lnot p$, it is enough to assume $\lnot q$ and prove $\lnot p$.</p>
          <p class="hook">🧠 Use it when the <b>conclusion is a “not”</b> or is hard to work with, e.g. “then $x$ is odd” is easier to attack as “suppose $x$ is even”.</p>` },
        { type: 'order', q: 'Slide example: if $7x + 9$ is even, then $x$ is odd. Order the contrapositive proof.', items: ['Suppose $x$ is not odd, i.e. $x$ is even.', 'Then $x = 2a$ for some integer $a$.', '$7x + 9 = 14a + 9 = 2(7a + 4) + 1$', 'So $7x + 9$ is odd, i.e. not even.', 'By contraposition, if $7x + 9$ is even then $x$ is odd. ∎'] },
        { type: 'mcq', q: 'Past paper Q7B: in a proof by <b>contraposition</b> of “if $p$ then $q$”, you…', options: ['assume $\\lnot q$ and prove $\\lnot p$', 'assume $p$ and prove $q$', 'assume $\\lnot p$ and prove $\\lnot q$', 'assume $q$ and prove $p$'], answer: 0, explain: 'Assuming $\\lnot p$ and proving $\\lnot q$ proves the <b>inverse</b>, which is not equivalent.' },
        { type: 'mcq', q: 'Past paper Q8A: theorem “if $n$ is an even integer, then $n + 1$ is odd”. A contrapositive proof starts with…', options: ['Suppose $n + 1$ is not odd, i.e. $n + 1$ is even.', 'Suppose $n$ is even.', 'Suppose $n$ is odd.'], answer: 0 },
        { type: 'order', q: 'Q8A: finish the contrapositive proof.', items: ['Suppose $n + 1$ is even: $n + 1 = 2k$.', 'Then $n = 2k - 1 = 2(k - 1) + 1$.', 'So $n$ is odd, i.e. not even.', 'Hence if $n$ is even, $n + 1$ is odd. ∎'] },
      ],
    },
    {
      id: 'd4-4', type: 'quest', title: 'Proof by Contradiction', desc: 'Assume p and ¬q, and crash into something impossible.',
      steps: [
        { type: 'learn', html: r`<h3>Contradiction</h3>
          <p>Since $\lnot(p \to q) \equiv p \land \lnot q$, assume <b>both</b> $p$ and $\lnot q$. Derive something impossible (like $1$ being even, or $a < 2$ and $a \ge 2$). So $p \land \lnot q$ cannot happen, and $p \to q$ holds.</p>
          <p>Famous slide example: $\sqrt2$ is irrational.</p>
          <p class="hook">🧠 Contradiction = <b>“suppose the opposite and watch it explode”</b>.</p>` },
        { type: 'order', q: 'Order the classic proof that $\\sqrt2$ is irrational.', items: ['Suppose $\\sqrt2 = \\frac pq$ in lowest terms.', 'Then $p^2 = 2q^2$, so $p^2$ is even, so $p$ is even: $p = 2r$.', 'Then $4r^2 = 2q^2$, so $q^2 = 2r^2$ and $q$ is even.', 'Both $p$ and $q$ are even, contradicting lowest terms.', 'Hence $\\sqrt2$ is irrational. ∎'] },
        { type: 'mcq', q: 'Past paper Q7C: in a proof by <b>contradiction</b> of “if $p$ then $q$”, you…', options: ['assume $p$ and $\\lnot q$, and derive a contradiction', 'assume $\\lnot q$ and prove $\\lnot p$', 'assume $q$ and derive $p$'], answer: 0 },
        { type: 'order', q: 'Past paper Q8B: prove “if $n$ is even, then $n + 1$ is odd” by contradiction.', items: ['Suppose $n$ is even and $n + 1$ is not odd (so even).', 'Then $n = 2a$ and $n + 1 = 2b$ for integers $a, b$.', 'Subtract: $1 = 2b - 2a = 2(b - a)$.', 'So $1$ is even: a contradiction.', 'Hence if $n$ is even, $n + 1$ is odd. ∎'] },
        { type: 'mcq', q: r`Slide example: “if $a, b \in \mathbb Z$ and $a \ge 2$, then $a \nmid b$ or $a \nmid (b+1)$”. The contradiction assumption is…`, options: ['$a \\ge 2$, $a \\mid b$ and $a \\mid (b + 1)$', '$a < 2$', '$a \\nmid b$ and $a \\nmid (b + 1)$'], answer: 0, explain: 'Negating “$A$ or $B$” gives “not $A$ and not $B$” (De Morgan). It leads to $a(d - c) = 1$, so $a = 1$, but $a \\ge 2$.' },
        gProofMethod(), gProofMethod(),
      ],
    },
    {
      id: 'd4-boss', type: 'boss', title: 'BOSS: The Proof Titan', desc: '3 hearts. 75 s per question.', hearts: 3, time: 75,
      steps: [
        { type: 'mcq', q: 'Which method rests on the equivalence $p \\to q \\equiv \\lnot q \\to \\lnot p$?', options: ['contraposition', 'contradiction', 'direct proof', 'induction'], answer: 0 },
        { type: 'mcq', q: 'Which method rests on $\\lnot(p \\to q) \\equiv p \\land \\lnot q$?', options: ['contradiction', 'contraposition', 'direct proof', 'induction'], answer: 0 },
        { type: 'mcq', q: 'A student proves “if $n^2$ is even then $n$ is even” by showing “if $n$ is even then $n^2$ is even”. What did they prove?', options: ['the converse, which is not the same statement', 'the contrapositive, which is fine', 'the original statement'], answer: 0 },
        { type: 'mcq', q: 'Which theorem is best proved by contraposition?', options: ['If $n^2$ is even, then $n$ is even.', 'If $n$ is odd, then $n^2$ is odd.', 'If $x > 2$ and $y > 3$ then $x + y > 5$.'], answer: 0, explain: 'Working from $n^2$ back to $n$ is awkward; the contrapositive “$n$ odd ⇒ $n^2$ odd” is a direct calculation.' },
        { type: 'mcq', q: 'Every even integer can be written as…', options: ['$2k$ for some integer $k$', '$2k + 1$', '$k^2$', '$2^k$'], answer: 0 },
        gProofMethod(), gProofMethod(), gConverse(),
      ],
    },
  ],
  drills: [gProofMethod(), gIfThen(), gConverse()],
  flashcards: [
    { id: 'fc4-1', front: 'Direct proof of $p \\to q$', back: 'Assume $p$, deduce $q$.' },
    { id: 'fc4-2', front: 'Proof by contraposition', back: 'Assume $\\lnot q$, deduce $\\lnot p$ (valid because $p \\to q \\equiv \\lnot q \\to \\lnot p$).' },
    { id: 'fc4-3', front: 'Proof by contradiction', back: 'Assume $p$ and $\\lnot q$; derive something impossible.' },
    { id: 'fc4-4', front: 'Even / odd / divides', back: '$n = 2k$ / $n = 2k + 1$ / $a \\mid b \\iff b = ak$' },
    { id: 'fc4-5', front: 'Lemma vs corollary', back: 'Lemma: a stepping stone to a theorem. Corollary: follows easily from a theorem.' },
  ],
};
