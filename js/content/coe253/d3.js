// COE 253 · WORLD 3 — Quantifier Quarry. Predicates, domains, truth sets, ∀ and ∃, nested quantifiers and their
// negations (Propositional Logic slides: "The logic of quantified statements") · mid-sem 2024/25 Q13, Q14.
import { gQuant, gNested, gNegQuant } from './gens.js';
const r = String.raw;

export default {
  id: 'd3',
  num: 3,
  name: 'Quantifier Quarry',
  icon: '⛏️',
  color: '#8b5cf6',
  blurb: '“For all” and “there exists”: turn sentences with variables into statements, and negate them correctly.',
  source: 'Propositional Logic slides: predicates and quantifiers · mid-sem Q13, Q14',
  levels: [
    {
      id: 'd3-1', type: 'quest', title: 'Predicates and Their Domains', desc: 'P(x) becomes a statement once x has a value.',
      steps: [
        { type: 'learn', html: r`<h3>Predicates</h3>
          <p>A <b>predicate</b> is a sentence with variables that becomes a statement when values are substituted: $P(x)$: “$x + 2 = 7$”.</p>
          <ul><li>The <b>domain</b> (universe of discourse) is the set of allowed values.</li><li>The <b>truth set</b> is the set of domain values that make $P(x)$ true.</li></ul>
          <p>Slide: $P(x)$: $x^2 > x$ on $\mathbb R$. $P(2)$ is true and $P(1)$ is false.</p>` },
        { type: 'mcq', q: r`$P(x)$: “$x + 2 = 7$”. $P(5)$ is…`, options: ['True', 'False'], answer: 0, keep: true },
        { type: 'input', q: r`Slide: $Q(n)$: “$n$ is a factor of 8”, domain $\mathbb Z$. How many elements are in its truth set?`, prefix: 'count =', num: 8, show: r`8: $\{\pm1, \pm2, \pm4, \pm8\}$`, explain: 'Negative factors count too, because the domain is all integers.' },
        { type: 'input', q: r`Same predicate, domain $\mathbb Z^+$. List the truth set.`, prefix: 'truth set =', set: [1, 2, 4, 8], show: r`$\{1, 2, 4, 8\}$`, explain: 'Changing the domain changes the truth set.' },
        { type: 'mcq', q: r`$Q(x)$: “$2x = 7$”. Is $\exists x\,Q(x)$ true over the integers? Over the rationals?`, options: ['False over $\\mathbb Z$, true over $\\mathbb Q$', 'True over both', 'False over both'], answer: 0, explain: '$x = 3.5$ is rational but not an integer. The domain decides the truth value.' },
      ],
    },
    {
      id: 'd3-2', type: 'quest', title: 'For All and There Exists', desc: '∀ needs every case; ∃ needs one witness.',
      steps: [
        { type: 'learn', html: r`<h3>Quantifiers</h3>
          <table class="models"><tr><td>$\forall x\,P(x)$</td><td>true if $P(x)$ holds for <b>every</b> $x$. One <b>counterexample</b> makes it false.</td></tr>
          <tr><td>$\exists x\,P(x)$</td><td>true if <b>at least one</b> $x$ works (a <b>witness</b>). False only if none works.</td></tr></table>
          <p class="hook">🧠 $\forall$ is an upside-down A for <b>A</b>ll; $\exists$ is a backwards E for <b>E</b>xists.</p>
          <div class="recipe"><b>🧭 Recipe</b><ol><li>$\forall$: look for one counterexample. None? True.</li><li>$\exists$: look for one witness. Found? True.</li></ol></div>` },
        { type: 'mcq', q: r`Domain $\mathbb Z$: $\forall x\,(x + 2 = 7)$ is…`, options: ['False', 'True'], answer: 0, keep: true, explain: 'Counterexample: $x = 0$.' },
        { type: 'mcq', q: r`Domain $\mathbb R$: $\forall x\,((x + 1)^2 = x^2 + 2x + 1)$ is…`, options: ['True', 'False'], answer: 0, keep: true },
        gQuant(), gQuant(), gQuant(),
      ],
    },
    {
      id: 'd3-3', type: 'quest', title: 'Nested Quantifiers: Order Matters', desc: '∀x∃y is not ∃y∀x.',
      steps: [
        { type: 'learn', html: r`<h3>Two quantifiers</h3>
          <p>Slide: $P(x, y)$ = “$x$ is a friend of $y$”.</p>
          <ul><li>$\forall x\,\exists y\,P(x,y)$: everybody has <b>some</b> friend (possibly a different one each).</li><li>$\exists y\,\forall x\,P(x,y)$: there is <b>one</b> person who is everybody's friend.</li></ul>
          <p class="hook">🧠 Read left to right like a game: $\forall$ is your opponent choosing, $\exists$ is you answering. In $\forall x\exists y$ you answer <b>after</b> seeing $x$.</p>` },
        { type: 'mcq', q: 'Slide exercise: “for every real number there is a greater real number” is…', options: ['$\\forall x\\,\\exists y\\,(y > x)$', '$\\exists y\\,\\forall x\\,(y > x)$', '$\\forall x\\,\\forall y\\,(y > x)$'], answer: 0 },
        { type: 'mcq', q: '…and its negation is…', options: ['$\\exists x\\,\\forall y\\,(y \\le x)$', '$\\forall x\\,\\exists y\\,(y \\le x)$', '$\\exists x\\,\\exists y\\,(y < x)$'], answer: 0, explain: 'Flip each quantifier and negate the inside: there is a largest real number. (False, of course.)' },
        { type: 'mcq', q: r`Past paper Q13: $P(m,n)$ means $m \ne n$ on the nonnegative integers. A: $\forall n\,P(0,n)$ is…`, options: ['False', 'True'], answer: 0, keep: true, explain: '$n = 0$ gives $0 \\ne 0$, false. One counterexample is enough.' },
        { type: 'mcq', q: r`Q13B: $\exists n\,\forall m\,P(m,n)$ is…`, options: ['False', 'True'], answer: 0, keep: true, explain: 'Whatever $n$ you choose, $m = n$ breaks it.' },
        { type: 'mcq', q: r`Q13C: $\forall m\,\exists n\,P(m,n)$ is…`, options: ['True', 'False'], answer: 0, keep: true, explain: 'For each $m$ choose $n = m + 1$.' },
        gNested(), gNested(),
      ],
    },
    {
      id: 'd3-4', type: 'quest', title: 'Negating Quantified Statements', desc: 'Past paper Q14: “All bananas are ripe.”',
      steps: [
        { type: 'learn', html: r`<h3>De Morgan for quantifiers</h3>
          $$\lnot\forall x\,P(x) \equiv \exists x\,\lnot P(x) \qquad \lnot\exists x\,P(x) \equiv \forall x\,\lnot P(x)$$
          <p>Slide: $\lnot\exists x\,\forall y\,P(x,y) \equiv \forall x\,\exists y\,\lnot P(x,y)$.</p>
          <div class="recipe"><b>🧭 Recipe</b><ol><li>Push $\lnot$ to the right, past each quantifier.</li><li>Every $\forall$ becomes $\exists$ and every $\exists$ becomes $\forall$.</li><li>Negate the inside; $\lnot(p \to q) \equiv p \land \lnot q$.</li></ol></div>
          <p class="hook">🧠 To deny “everyone passed” you need just <b>one</b> person who failed.</p>` },
        { type: 'mcq', q: 'Q14A: a student negates “all bananas are ripe” as “all bananas are not ripe”. Why is this ambiguous?', options: ['It can be read as “no banana is ripe” or as “not all bananas are ripe”', 'It is grammatically wrong', 'It is the correct negation'], answer: 0 },
        { type: 'mcq', q: 'Q14B: why is “no bananas are ripe” not the negation?', options: ['It is too strong: the original is also false when just some bananas are unripe', 'It means the same as the original', 'It is a tautology'], answer: 0 },
        { type: 'mcq', q: 'Q14C: why is “some bananas are ripe” not the negation?', options: ['It can be true at the same time as “all bananas are ripe”', 'It is too strong', 'It says the same as “no bananas are ripe”'], answer: 0, explain: 'A statement and its negation can never both be true.' },
        { type: 'mcq', q: 'Q14D: the correct negation is…', options: ['Some bananas are not ripe.', 'No bananas are ripe.', 'Some bananas are ripe.', 'All bananas are unripe.'], answer: 0 },
        { type: 'mcq', q: 'Negate: “Some COE students like logic.”', options: ['No COE student likes logic.', 'Some COE students do not like logic.', 'All COE students like logic.'], answer: 0, explain: '$\\lnot\\exists x\\,L(x) \\equiv \\forall x\\,\\lnot L(x)$.' },
        gNegQuant(), gNegQuant(),
      ],
    },
    {
      id: 'd3-boss', type: 'boss', title: 'BOSS: The Universal Golem', desc: '3 hearts. 75 s per question.', hearts: 3, time: 75,
      steps: [
        { type: 'mcq', q: r`To show $\forall x\,P(x)$ is false, you need…`, options: ['one counterexample', 'every $x$ to fail', 'a witness', 'a truth table'], answer: 0 },
        { type: 'mcq', q: r`$\lnot\forall x\,(x^2 \ge 0)$ is equivalent to…`, options: ['$\\exists x\\,(x^2 < 0)$', '$\\forall x\\,(x^2 < 0)$', '$\\exists x\\,(x^2 \\ge 0)$'], answer: 0 },
        { type: 'mcq', q: 'Test bank: the negation of “Some bananas are yellow” is…', options: ['No bananas are yellow.', 'Some bananas are not yellow.', 'All bananas are yellow.'], answer: 0 },
        { type: 'mcq', q: r`$x, y \in \mathbb Z$. $\forall x\,\exists y\,(x + y = 0)$ is…`, options: ['True', 'False'], answer: 0, keep: true, explain: 'Take $y = -x$.' },
        { type: 'mcq', q: r`$x, y \in \mathbb Z$. $\exists y\,\forall x\,(x + y = 0)$ is…`, options: ['False', 'True'], answer: 0, keep: true },
        gQuant(), gNested(), gNegQuant(), gQuant(),
      ],
    },
  ],
  drills: [gQuant(), gNested(), gNegQuant()],
  flashcards: [
    { id: 'fc3-1', front: 'Predicate', back: 'A sentence with variables that becomes a statement when the variables get values.' },
    { id: 'fc3-2', front: 'Truth set of $P(x)$', back: 'All domain elements that make $P(x)$ true.' },
    { id: 'fc3-3', front: 'Negation of $\\forall x\\,P(x)$', back: '$\\exists x\\,\\lnot P(x)$ (one counterexample)' },
    { id: 'fc3-4', front: 'Negation of $\\exists x\\,P(x)$', back: '$\\forall x\\,\\lnot P(x)$' },
    { id: 'fc3-5', front: '$\\forall x\\exists y$ vs $\\exists y\\forall x$', back: 'Different! The first lets $y$ depend on $x$; the second needs one $y$ for all $x$.' },
    { id: 'fc3-6', front: 'Negation of “All bananas are ripe”', back: '“Some bananas are not ripe.”' },
  ],
};
