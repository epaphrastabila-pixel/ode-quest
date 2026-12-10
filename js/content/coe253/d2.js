// COE 253 · WORLD 2 — Equivalence Express. Logical equivalence, the laws of logic, rules of inference and
// valid arguments (Propositional Logic slides) · mid-sem 2024/25 Q5 and Q11.
import { V, NOT, AND, OR, IMP } from '../../engine/discrete.js';
import { gNegate, gEquivalent, gArgument, gClassify, gTruthTable } from './gens.js';
const r = String.raw;
const p = V('p'), q = V('q');

export default {
  id: 'd2',
  num: 2,
  name: 'Equivalence Express',
  icon: '🚄',
  color: '#0ea5e9',
  blurb: 'Rewrite statements with the laws of logic, and tell a valid argument from a fallacy.',
  source: 'Propositional Logic slides: equivalence, laws, valid arguments · mid-sem Q5, Q11',
  levels: [
    {
      id: 'd2-1', type: 'quest', title: 'Same Table, Same Meaning', desc: 'P ≡ Q when their truth tables are identical.',
      steps: [
        { type: 'learn', html: r`<h3>Logical equivalence</h3>
          <p>$P \equiv Q$ when $P$ and $Q$ have <b>identical truth-table columns</b>. Equivalently, $P \leftrightarrow Q$ is a tautology.</p>
          <p>Slide example: $\lnot(p \land q) \equiv \lnot p \lor \lnot q$ (De Morgan).</p>
          <div class="recipe"><b>🧭 Two ways to prove an equivalence (past paper Q11)</b><ol><li><b>Truth table</b>: build both columns and show they match row by row.</li><li><b>Laws of logic</b>: transform one side into the other, naming a law at each step.</li></ol></div>` },
        { type: 'tt', vars: ['p', 'q'], f: NOT(AND(p, q)), given: [AND(p, q)], q: 'Fill in $\\lnot(p \\land q)$.' },
        { type: 'tt', vars: ['p', 'q'], f: OR(NOT(p), NOT(q)), given: [NOT(p), NOT(q)], q: 'Now fill in $\\lnot p \\lor \\lnot q$. Does it match?', explain: 'FTTT both times: equivalent ✓' },
        { type: 'tt', vars: ['p', 'q'], f: NOT(OR(p, NOT(q))), given: [NOT(q), OR(p, NOT(q))], q: 'Past paper Q11A: fill in $\\lnot(p \\lor \\lnot q)$.' },
        { type: 'tt', vars: ['p', 'q'], f: AND(q, NOT(p)), given: [NOT(p)], q: '…and $q \\land \\lnot p$.', explain: 'Both columns are FFTF, so $\\lnot(p \\lor \\lnot q) \\equiv q \\land \\lnot p$ ✓' },
        { type: 'order', q: 'Past paper Q11B: put the law-by-law proof in order.', items: ['$\\lnot(p \\lor \\lnot q)$', '$\\equiv \\lnot p \\land \\lnot\\lnot q$ (De Morgan)', '$\\equiv \\lnot p \\land q$ (double negation)', '$\\equiv q \\land \\lnot p$ (commutative)'],
          explain: 'De Morgan, then double negation, then commutativity.' },
      ],
    },
    {
      id: 'd2-2', type: 'quest', title: 'The Laws of Logic', desc: 'The algebra of T and F.',
      steps: [
        { type: 'learn', html: r`<h3>The laws you will use most (slide list)</h3>
          <table class="models">
          <tr><td>Double negation</td><td>$\lnot\lnot p \equiv p$</td></tr>
          <tr><td>Commutative / associative</td><td>$p \lor q \equiv q \lor p$, $(p \lor q) \lor r \equiv p \lor (q \lor r)$</td></tr>
          <tr><td>Distributive</td><td>$p \land (q \lor r) \equiv (p \land q) \lor (p \land r)$</td></tr>
          <tr><td>Implication</td><td>$p \to q \equiv \lnot p \lor q$</td></tr>
          <tr><td>Contrapositive</td><td>$p \to q \equiv \lnot q \to \lnot p$</td></tr>
          <tr><td>Biconditional</td><td>$p \leftrightarrow q \equiv (p \to q) \land (q \to p)$</td></tr>
          <tr><td>De Morgan</td><td>$\lnot(p \land q) \equiv \lnot p \lor \lnot q$, $\lnot(p \lor q) \equiv \lnot p \land \lnot q$</td></tr></table>
          <p class="hook">🧠 De Morgan: <b>break the bar, change the sign</b>. The $\lnot$ goes inside and $\land$ ↔ $\lor$ swap.</p>
          <p class="hook">🧠 $\lnot(p \to q) \equiv p \land \lnot q$: the only way a promise is broken is “did $p$, but not $q$”.</p>` },
        { type: 'mcq', q: r`$p \to q \equiv$`, options: ['$\\lnot p \\lor q$', '$p \\lor \\lnot q$', '$\\lnot p \\land q$', '$q \\to p$'], answer: 0 },
        { type: 'mcq', q: r`$\lnot(p \lor q) \equiv$`, options: ['$\\lnot p \\land \\lnot q$', '$\\lnot p \\lor \\lnot q$', '$p \\land q$', '$\\lnot p \\lor q$'], answer: 0 },
        { type: 'mcq', q: r`Test bank: a proposition equivalent to $p \to q$ using only $p, q, \lnot$ and $\land$:`, options: ['$\\lnot(p \\land \\lnot q)$', '$\\lnot p \\land q$', '$p \\land \\lnot q$', '$\\lnot(\\lnot p \\land q)$'], answer: 0, explain: '$p \\to q \\equiv \\lnot p \\lor q \\equiv \\lnot(p \\land \\lnot q)$ by De Morgan.' },
        { type: 'mcq', q: 'Test bank: “if it is not hot, then it is hot” is equivalent to…', options: ['it is hot', 'it is not hot', 'a contradiction', 'a tautology'], answer: 0, explain: '$\\lnot h \\to h \\equiv \\lnot\\lnot h \\lor h \\equiv h \\lor h \\equiv h$.' },
        { type: 'mcq', q: r`Are $p \to q$ and its converse $q \to p$ equivalent?`, options: ['No: they differ when $p$ is T and $q$ is F', 'Yes, always'], answer: 0, keep: true },
        gNegate(), gNegate(), gEquivalent(),
      ],
    },
    {
      id: 'd2-3', type: 'quest', title: 'Rules of Inference', desc: 'Moves that are always safe.',
      steps: [
        { type: 'learn', html: r`<h3>Logical implication: valid moves</h3>
          <table class="models">
          <tr><td>Modus ponens</td><td>$(p \to q) \land p \Rightarrow q$</td></tr>
          <tr><td>Modus tollens</td><td>$(p \to q) \land \lnot q \Rightarrow \lnot p$</td></tr>
          <tr><td>Hypothetical syllogism</td><td>$(p \to q) \land (q \to r) \Rightarrow p \to r$</td></tr>
          <tr><td>Disjunctive syllogism</td><td>$(p \lor q) \land \lnot p \Rightarrow q$</td></tr>
          <tr><td>Simplification</td><td>$p \land q \Rightarrow p$</td></tr>
          <tr><td>Addition</td><td>$p \Rightarrow p \lor q$</td></tr></table>
          <p class="tip">🔎 Slide check: the slide names rule 2 “Modus Ponens”; it is <b>Modus Tollens</b>. It lists “Addition: $P \Rightarrow P \land Q$”, but Addition is $P \Rightarrow P \lor Q$: knowing $P$ tells you nothing about $Q$. Rule 5 should read $(P \lor Q) \land \lnot Q \Rightarrow P$, not $\Rightarrow Q$.</p>
          <p class="hook">🧠 <b>Ponens = Put</b> (you affirm $p$). <b>Tollens = Take away</b> (you deny $q$).</p>` },
        { type: 'mcq', q: 'If it rains, the match is postponed. The match was <b>not</b> postponed. So…', options: ['it did not rain (modus tollens)', 'it rained', 'nothing follows'], answer: 0 },
        { type: 'mcq', q: 'If it rains, the match is postponed. The match <b>was</b> postponed. So…', options: ['nothing follows: it could be postponed for another reason', 'it rained (modus ponens)', 'it did not rain'], answer: 0, explain: 'Concluding $p$ from $q$ is the fallacy of <b>affirming the conclusion</b>.' },
        { type: 'sort', q: 'Is each implication always true (a valid rule)?', buckets: ['Valid', 'Not valid'],
          items: [['$p \\land q \\Rightarrow p$', 0], ['$p \\Rightarrow p \\lor q$', 0], ['$p \\Rightarrow p \\land q$', 1], ['$(p \\lor q) \\land \\lnot q \\Rightarrow p$', 0], ['$(p \\lor q) \\land \\lnot q \\Rightarrow q$', 1], ['$(p \\to q) \\land q \\Rightarrow p$', 1]] },
        { type: 'mcq', q: r`Test bank: is $((p \to q) \land \lnot p) \to \lnot q$ a tautology?`, options: ['No', 'Yes'], answer: 0, keep: true, explain: 'Row $p$ = F, $q$ = T makes it false: this is the fallacy of denying the hypothesis.' },
        { type: 'mcq', q: r`Test bank: is $((p \to \lnot q) \land q) \to \lnot p$ a tautology?`, options: ['Yes', 'No'], answer: 0, keep: true, explain: 'Modus tollens with $\\lnot q$ in place of $q$.' },
      ],
    },
    {
      id: 'd2-4', type: 'puzzle', title: 'Past Paper Q5: Do Gardens Grow?', desc: 'Is the argument valid?',
      problem: r`Rainy days make gardens grow. Gardens don't grow if it is not hot. It always rains on a day that is not hot. <b>Therefore</b>, if it is not hot, then it is hot.`,
      steps: [
        { type: 'mcq', q: 'Let $r$ = it rains, $g$ = gardens grow, $h$ = it is hot. Translate the premises.', options: ['$r \\to g,\\ \\lnot h \\to \\lnot g,\\ \\lnot h \\to r$', '$g \\to r,\\ \\lnot g \\to \\lnot h,\\ r \\to \\lnot h$', '$r \\land g,\\ \\lnot h \\land \\lnot g,\\ \\lnot h \\land r$'], answer: 0, trail: r`$r \to g,\ \lnot h \to \lnot g,\ \lnot h \to r$` },
        { type: 'mcq', q: r`Suppose $\lnot h$ (not hot). Using $\lnot h \to r$ then $r \to g$, we get…`, options: ['$g$: gardens grow', '$\\lnot g$', 'nothing'], answer: 0, trail: r`$\lnot h \Rightarrow r \Rightarrow g$` },
        { type: 'mcq', q: r`But $\lnot h \to \lnot g$ also gives $\lnot g$. So assuming $\lnot h$ leads to…`, options: ['a contradiction ($g$ and $\\lnot g$), so $\\lnot h$ is impossible: $h$ must be true', 'nothing useful'], answer: 0, trail: r`$\lnot h$ is impossible $\Rightarrow h$` },
        { type: 'mcq', q: r`The conclusion $\lnot h \to h$ is equivalent to $h$. Is the argument valid?`, options: ['Valid', 'Invalid'], answer: 0, keep: true, explain: 'Whenever all three premises are true, $h$ is true, so $\\lnot h \\to h \\equiv h \\lor h \\equiv h$ is true. Valid.', trail: r`$\boxed{\text{Valid}}$` },
      ],
    },
    {
      id: 'd2-5', type: 'quest', title: 'Valid or Fallacy?', desc: 'P₁, …, Pₙ ⊢ Q is valid when (P₁ ∧ … ∧ Pₙ) → Q is a tautology.',
      steps: [
        { type: 'learn', html: r`<h3>Arguments</h3>
          <p>An argument $P_1, P_2, \dots, P_n \vdash Q$ is <b>valid</b> if $Q$ is true <b>whenever all the premises are true</b>, i.e. $(P_1 \land \dots \land P_n) \to Q$ is a tautology. Otherwise it is a <b>fallacy</b>.</p>
          <p class="tip">🔎 Slide check: the theorem slide writes $P_1 \land \dots \land P_n \vdash Q$ “is a tautology”; it means the <b>implication</b> $(P_1 \land \dots \land P_n) \to Q$.</p>
          <div class="recipe"><b>🧭 Recipe</b><ol><li>Translate to symbols.</li><li>Look for a known rule (ponens, tollens, syllogism…).</li><li>If none fits, hunt for a row where every premise is T but the conclusion is F. Found one? <b>Invalid.</b></li></ol></div>` },
        { type: 'mcq', q: 'Slide example: If a student is single, he eats quality food. If he eats quality food, he grows healthy. ∴ Single students grow healthy.', options: ['Valid (law of syllogism)', 'Invalid'], answer: 0, keep: true },
        gArgument(), gArgument(), gArgument(),
      ],
    },
    {
      id: 'd2-boss', type: 'boss', title: 'BOSS: The De Morgan Dragon', desc: '3 hearts. 75 s per question.', hearts: 3, time: 75,
      steps: [
        { type: 'mcq', q: r`$\lnot(p \to q) \equiv$`, options: ['$p \\land \\lnot q$', '$\\lnot p \\to \\lnot q$', '$\\lnot p \\lor q$', '$q \\to p$'], answer: 0 },
        { type: 'mcq', q: r`Test bank: is $(p \to q) \land (\lnot p \to q) \equiv q$?`, options: ['Yes', 'No'], answer: 0, keep: true, explain: 'Either $p$ or $\\lnot p$ holds, and both lead to $q$.' },
        { type: 'mcq', q: r`Test bank: are $p \to (q \to r)$ and $(p \to q) \to r$ equivalent?`, options: ['No', 'Yes'], answer: 0, keep: true, explain: '$p, q, r$ all F: the first is T, the second is $T \\to F$ = F.' },
        { type: 'mcq', q: 'The negation of “It is Thursday and it is cold” (test bank) is…', options: ['It is not Thursday or it is not cold.', 'It is not Thursday and it is not cold.', 'It is Thursday or it is cold.'], answer: 0 },
        { type: 'mcq', q: 'Modus tollens is…', options: ['$(p \\to q) \\land \\lnot q \\Rightarrow \\lnot p$', '$(p \\to q) \\land p \\Rightarrow q$', '$p \\Rightarrow p \\lor q$'], answer: 0 },
        gNegate(), gEquivalent(), gArgument(), gClassify(),
      ],
    },
  ],
  drills: [gNegate(), gEquivalent(), gArgument(), gClassify(), gTruthTable(['p', 'q'], 2)],
  flashcards: [
    { id: 'fc2-1', front: 'Logically equivalent ($P \\equiv Q$)', back: 'Identical truth-table columns; $P \\leftrightarrow Q$ is a tautology.' },
    { id: 'fc2-2', front: 'De Morgan’s laws (logic)', back: '$\\lnot(p \\land q) \\equiv \\lnot p \\lor \\lnot q$ and $\\lnot(p \\lor q) \\equiv \\lnot p \\land \\lnot q$' },
    { id: 'fc2-3', front: '$p \\to q$ without $\\to$', back: '$\\lnot p \\lor q$' },
    { id: 'fc2-4', front: '$\\lnot(p \\to q)$', back: '$p \\land \\lnot q$' },
    { id: 'fc2-5', front: 'Modus ponens / modus tollens', back: '$p \\to q,\\ p \\vdash q$ / $p \\to q,\\ \\lnot q \\vdash \\lnot p$' },
    { id: 'fc2-6', front: 'Two classic fallacies', back: 'Affirming the conclusion ($p \\to q,\\ q \\vdash p$) and denying the hypothesis ($p \\to q,\\ \\lnot p \\vdash \\lnot q$).' },
    { id: 'fc2-7', front: 'Valid argument', back: '$(P_1 \\land \\dots \\land P_n) \\to Q$ is a tautology: the conclusion is T whenever all premises are T.' },
  ],
};
