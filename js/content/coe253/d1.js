// COE 253 · WORLD 1 — Logic Lagoon. Aligned to Dr P. A. Kwabi's "Propositional Logic" slides (statements,
// connectives, truth tables, tautology/contradiction/contingency, conditionals) and the 2024/25 mid-sem paper.
import { V, NOT, AND, OR, IMP, IFF, XOR } from '../../engine/discrete.js';
import { gTruthTable, gEvalRow, gConverse, gIfThen, gClassify } from './gens.js';
const r = String.raw;
const p = V('p'), q = V('q'), R = V('r');

export default {
  id: 'd1',
  num: 1,
  name: 'Logic Lagoon',
  icon: '🧠',
  color: '#14b8a6',
  blurb: 'Statements, connectives and truth tables: the grammar every proof, program and circuit is written in.',
  source: 'Propositional Logic slides (Dr P. A. Kwabi) · COE 253 mid-sem 2024/25 Q2, Q4',
  levels: [
    {
      id: 'd1-1', type: 'quest', title: 'What Counts as a Statement?', desc: 'True or false, but not both.',
      steps: [
        { type: 'learn', html: r`<h3>Statements (propositions)</h3>
          <p>A <b>statement</b> is a declarative sentence that is <b>true or false, but not both</b>. We name them $p, q, r, \dots$</p>
          <div class="recipe"><b>🧭 Test for any sentence</b><ol><li>Is it a claim (not a question, command or wish)?</li><li>Could you, in principle, say “true” or “false”?</li><li>Does it have an unknown like $x$ with no value? Then it is a <b>predicate</b>, not yet a statement (World 3).</li></ol></div>
          <p class="hook">🧠 Memory hook: <b>a statement is something you could bet money on.</b> “Close the door!” cannot be won or lost.</p>` },
        { type: 'sort', q: 'Slide exercise: statement or not?', buckets: ['Statement', 'Not a statement'],
          items: [['$4 < 3$', 0], ['$(a + b)^2 = a^2 + 2ab + b^2$', 0], ['London is in Denmark.', 0], ['Do your homework.', 1], ['Is it going to snow tomorrow?', 1], ['“$x$ is an even number”', 1], ['“This sentence is false.”', 1]],
          explain: r`$4 < 3$ and “London is in Denmark” are <b>false statements</b>: still statements! “This sentence is false” cannot be true or false (a paradox). “$x$ is even” depends on $x$.` },
        { type: 'mcq', q: '“The truth or falsehood of a statement” is called its…', options: ['truth value', 'connective', 'premise', 'domain'], answer: 0 },
        { type: 'mcq', q: 'The Law of the Excluded Middle says every statement is…', options: ['either true or false, but not both', 'true', 'neither true nor false', 'both true and false sometimes'], answer: 0 },
        { type: 'mcq', q: 'Slide puzzle: “I am a boy,” says the child with black hair. “I am a girl,” says the child with brown hair. <b>At least one</b> of them lied. Who is the boy?', options: ['the brown-haired child', 'the black-haired child', 'cannot be decided'], answer: 0,
          explain: 'There is one boy and one girl, so both claims are true together or false together. “At least one lied” means both lied: black hair is the girl and brown hair is the boy.' },
      ],
    },
    {
      id: 'd1-2', type: 'quest', title: 'The Five Connectives', desc: '¬ ∧ ∨ → ↔ and ⊕, with truth tables.',
      steps: [
        { type: 'learn', html: r`<h3>Connectives build compound statements</h3>
          <table class="models">
          <tr><td>$\lnot p$</td><td>not $p$: flips T and F</td></tr>
          <tr><td>$p \land q$</td><td>and: T only when <b>both</b> are T</td></tr>
          <tr><td>$p \lor q$</td><td>or (inclusive): F only when <b>both</b> are F</td></tr>
          <tr><td>$p \oplus q$</td><td>exclusive or: T when they <b>differ</b></td></tr>
          <tr><td>$p \to q$</td><td>if $p$ then $q$: F <b>only</b> when T → F</td></tr>
          <tr><td>$p \leftrightarrow q$</td><td>iff: T when they <b>match</b></td></tr></table>
          <p class="hook">🧠 $p \to q$ is a <b>promise</b>: “If you score 70, I'll buy you jollof.” The promise is broken only if you score 70 and get no jollof. If you didn't score 70, nobody can say I lied, so it is T.</p>` },
        { type: 'tt', vars: ['p', 'q'], f: AND(p, q), q: 'Fill in $p \\land q$.' },
        { type: 'tt', vars: ['p', 'q'], f: OR(p, q), q: 'Fill in $p \\lor q$ (inclusive “or”).' },
        { type: 'tt', vars: ['p', 'q'], f: IMP(p, q), q: 'Fill in $p \\to q$. Think of the promise.', hint: 'Only the T → F row breaks the promise.' },
        { type: 'tt', vars: ['p', 'q'], f: IFF(p, q), q: 'Fill in $p \\leftrightarrow q$.' },
        { type: 'tt', vars: ['p', 'q'], f: XOR(p, q), q: 'Fill in $p \\oplus q$ (“either, but not both”).' },
        { type: 'mcq', q: '“Tonight I will see a play, or I will watch a movie.” In mathematics this “or” means…', options: ['play or movie or both (inclusive)', 'exactly one of them (exclusive)', 'neither'], answer: 0, explain: 'Mathematical “or” is inclusive. For “not both”, use $\\oplus$.' },
        { type: 'mcq', q: r`In $p \to q$, $p$ is called the…`, options: ['antecedent (hypothesis)', 'consequent (conclusion)', 'converse', 'contrapositive'], answer: 0 },
      ],
    },
    {
      id: 'd1-3', type: 'puzzle', title: 'Slide Example: A Three-Variable Table', desc: '(P → R) ∧ (Q ∨ ¬R)',
      problem: r`Build the truth table of $\;(p \to r) \land (q \lor \lnot r)$.`,
      steps: [
        { type: 'mcq', q: 'How many rows does a truth table with 3 variables need?', options: ['8', '6', '3', '9'], answer: 0, keep: true, explain: 'Each variable doubles the rows: $2^3 = 8$. With $n$ variables: $2^n$ rows.', trail: '$2^3 = 8$ rows' },
        { type: 'tt', vars: ['p', 'q', 'r'], f: IMP(p, R), q: 'Step 1: the column $p \\to r$.', trail: r`$p \to r$: TFTFTTTT` },
        { type: 'tt', vars: ['p', 'q', 'r'], f: OR(q, NOT(R)), q: 'Step 2: the column $q \\lor \\lnot r$.', trail: r`$q \lor \lnot r$: TTFTTTFT` },
        { type: 'tt', vars: ['p', 'q', 'r'], f: AND(IMP(p, R), OR(q, NOT(R))), given: [IMP(p, R), OR(q, NOT(R))], q: 'Step 3: combine with $\\land$.', explain: 'T where both helper columns are T: rows TTT, FTT, FTF, FFF ✓ (slide).', trail: r`$\boxed{\text{TFFFTTFT}}$` },
      ],
    },
    {
      id: 'd1-4', type: 'quest', title: 'Tautology, Contradiction, Contingency', desc: 'Always true, always false, or it depends.',
      steps: [
        { type: 'learn', html: r`<h3>Three kinds of compound statement</h3>
          <ul><li><b>Tautology</b>: T in every row, e.g. $p \lor \lnot p$</li><li><b>Contradiction</b>: F in every row, e.g. $p \land \lnot p$</li><li><b>Contingency</b>: neither (some T, some F)</li></ul>
          <p class="tip">🔎 Slide check: “Argentina won the 2022 World Cup” is a <b>true statement</b>, but not a tautology. A tautology is true because of its <b>form</b>, whatever the facts. “Argentina won or Argentina did not win” is a tautology.</p>` },
        { type: 'tt', vars: ['p'], f: OR(p, NOT(p)), q: 'Irene has red hair or she does not: $p \\lor \\lnot p$.' },
        { type: 'mcq', q: r`$p \land \lnot p$ (“Irene has red hair and she does not”) is a…`, options: ['tautology', 'contradiction', 'contingency'], answer: 1, keep: true },
        { type: 'mcq', q: r`Slide exercise: $[(p \land q) \to r] \to [p \to (q \to r)]$ is a…`, options: ['tautology', 'contradiction', 'contingency'], answer: 0, keep: true, explain: 'In fact $(p \\land q) \\to r \\equiv p \\to (q \\to r)$ (exportation), so the implication between them is always T.' },
        gClassify(), gClassify(),
      ],
    },
    {
      id: 'd1-5', type: 'quest', title: 'If … Then in Plain English', desc: 'Necessary, sufficient, only if, whenever.',
      steps: [
        { type: 'learn', html: r`<h3>Eight ways to say $p \to q$ (slide)</h3>
          <p>If $p$, $q$ · $q$ if $p$ · $p$ only if $q$ · $q$ provided $p$ · $q$ given that $p$ · $q$ whenever $p$ · <b>$p$ is sufficient for $q$</b> · <b>$q$ is necessary for $p$</b></p>
          <div class="recipe"><b>🧭 Recipe</b><ol><li>Find the part that is a <b>guarantee</b> (sufficient / if / whenever): that is $p$.</li><li>Find the part that is <b>required</b> (necessary / only if): that is $q$.</li><li>Write “If $p$, then $q$.”</li></ol></div>
          <p class="hook">🧠 “<b>Only if</b>” points to the <b>then</b> part. “I'll pass only if I study” = “If I pass, then I studied”.</p>` },
        { type: 'mcq', q: 'Past paper Q4A: “To get a good grade it is necessary that you study.”', options: ['If you get a good grade, then you study.', 'If you study, then you get a good grade.', 'If you do not study, then you get a good grade.'], answer: 0, explain: 'Studying is <b>necessary</b>, so it goes in the “then” part.' },
        { type: 'mcq', q: 'Past paper Q4B: “Studying is sufficient for passing.”', options: ['If you study, then you pass.', 'If you pass, then you studied.', 'You pass if and only if you study.'], answer: 0, explain: 'The <b>sufficient</b> part is the “if” part.' },
        { type: 'mcq', q: 'Past paper Q4C: “You need to be registered in order to check out library books.”', options: ['If you check out library books, then you are registered.', 'If you are registered, then you can check out library books.', 'If you are not registered, then you check out books.'], answer: 0, explain: 'Registration is <b>needed</b> (necessary), so it is the conclusion.' },
        gIfThen(), gIfThen(),
      ],
    },
    {
      id: 'd1-6', type: 'quest', title: 'Converse, Inverse, Contrapositive', desc: 'Only one of them says the same thing.',
      steps: [
        { type: 'learn', html: r`<h3>Three relatives of $p \to q$</h3>
          <table class="models"><tr><td>Converse</td><td>$q \to p$</td></tr><tr><td>Inverse</td><td>$\lnot p \to \lnot q$</td></tr><tr><td>Contrapositive</td><td>$\lnot q \to \lnot p$</td></tr></table>
          <p>The <b>contrapositive is equivalent</b> to the original. The converse and inverse are equivalent to <b>each other</b>, not to the original.</p>
          <p class="hook">🧠 <b>Con-tra-positive</b> does both: <b>swap AND negate</b>. Converse only swaps; inverse only negates.</p>` },
        { type: 'tt', vars: ['p', 'q'], f: IMP(NOT(q), NOT(p)), given: [NOT(q), NOT(p)], q: 'Fill in the contrapositive $\\lnot q \\to \\lnot p$. Compare it with $p \\to q$ (TFTT).', explain: 'TFTT: identical to $p \\to q$, so they are equivalent.' },
        { type: 'mcq', q: 'Past paper Q2A: “The home team wins whenever it is raining.” First rewrite it as…', options: ['If it is raining, then the home team wins.', 'If the home team wins, then it is raining.'], answer: 0, explain: '“$q$ whenever $p$” means $p \\to q$: $p$ = it is raining.' },
        { type: 'mcq', q: 'Its <b>contrapositive</b> is…', options: ['If the home team does not win, then it is not raining.', 'If the home team wins, then it is raining.', 'If it is not raining, then the home team does not win.'], answer: 0 },
        { type: 'mcq', q: 'Its <b>converse</b> is…', options: ['If the home team wins, then it is raining.', 'If the home team does not win, then it is not raining.', 'If it is not raining, then the home team does not win.'], answer: 0 },
        { type: 'mcq', q: 'Its <b>inverse</b> is…', options: ['If it is not raining, then the home team does not win.', 'If the home team wins, then it is raining.', 'If the home team does not win, then it is not raining.'], answer: 0 },
        { type: 'mcq', q: 'Past paper Q2B: which of the three is equivalent to the original statement?', options: ['the contrapositive', 'the converse', 'the inverse', 'all three'], answer: 0, keep: true },
        { type: 'mcq', q: 'Slide TRY: “Going to the beach is sufficient for me to have fun” and “Not going to the beach is sufficient for me not to have fun”. The second is the…', options: ['inverse', 'converse', 'contrapositive', 'none'], answer: 0, keep: true, explain: 'First: beach → fun. Second: ¬beach → ¬fun. Negating both without swapping is the inverse.' },
        gConverse(),
      ],
    },
    {
      id: 'd1-7', type: 'mission', title: 'Mission: The Hostel Alarm Circuit', desc: 'Logic is how computers and circuits think.',
      problem: r`A hostel door alarm should ring when the door is open ($d$) and no key card was used ($k$ false), <b>or</b> when the window is broken ($w$). Build the logic.`,
      steps: [
        { type: 'mcq', q: 'Which proposition rings the alarm correctly?', options: ['$(d \\land \\lnot k) \\lor w$', '$d \\land (\\lnot k \\lor w)$', '$(d \\lor \\lnot k) \\land w$', '$d \\to (k \\lor w)$'], answer: 0, trail: r`alarm $= (d \land \lnot k) \lor w$` },
        { type: 'tt', vars: ['d', 'k', 'w'], f: OR(AND(V('d'), NOT(V('k'))), V('w')), given: [AND(V('d'), NOT(V('k')))], q: 'Fill in when the alarm rings.', explain: 'It rings in 5 of the 8 situations: whenever $w$, plus door-open-without-key.' },
        { type: 'mcq', q: 'A security engineer wants the alarm to ring in <b>exactly</b> one case: door open, no key, window fine. Which proposition is true only then (test-bank style)?', options: ['$d \\land \\lnot k \\land \\lnot w$', '$d \\lor \\lnot k \\lor \\lnot w$', '$(d \\land \\lnot k) \\lor w$'], answer: 0, explain: 'To be true in exactly one row, AND together each variable as it appears in that row.' },
        { type: 'learn', html: r`<h3>Where this is used</h3>`, career: [
          { role: 'Computer engineer (digital design)', text: r`Every chip is built from AND, OR and NOT gates. Truth tables are the specification; your COE courses on logic circuits start right here.` },
          { role: 'Software developer', text: r`Every <code>if (paid && !blocked || isAdmin)</code> is propositional logic. De Morgan's laws simplify real code every day.` },
          { role: 'Security analyst', text: r`Access rules (“allow if staff and on-campus, or VPN”) are compound statements; a wrong connective opens a hole.` }] },
      ],
    },
    {
      id: 'd1-boss', type: 'boss', title: 'BOSS: The Truth-Table Kraken', desc: '3 hearts. 75 s per question. Includes brand-new generated questions.', hearts: 3, time: 75,
      steps: [
        { type: 'mcq', q: r`$p \to q$ is false exactly when…`, options: ['$p$ is T and $q$ is F', '$p$ is F and $q$ is T', 'both are F', 'both are T'], answer: 0 },
        { type: 'mcq', q: 'Which is <b>not</b> a statement?', options: ['Please submit your assignment.', '$2 + 2 = 5$', 'Accra is in Ghana.', 'Every even number greater than 2 is a sum of two primes.'], answer: 0 },
        { type: 'mcq', q: '“You can graduate only if you pass COE 253” means…', options: ['If you graduate, then you passed COE 253.', 'If you pass COE 253, then you graduate.', 'You graduate if and only if you pass.'], answer: 0 },
        { type: 'mcq', q: r`The contrapositive of $\lnot p \to q$ is…`, options: ['$\\lnot q \\to p$', '$q \\to \\lnot p$', '$p \\to \\lnot q$', '$\\lnot q \\to \\lnot p$'], answer: 0 },
        { type: 'mcq', q: 'A truth table for 4 variables has how many rows?', options: ['16', '8', '4', '32'], answer: 0, keep: true },
        { type: 'mcq', q: r`If $p$ is T and $q$ is F, then $p \leftrightarrow q$ is…`, options: ['False', 'True'], answer: 0, keep: true },
        gEvalRow(), gConverse(), gIfThen(), gClassify(), gEvalRow(['p', 'q']),
      ],
    },
  ],
  drills: [gTruthTable(['p', 'q']), gTruthTable(['p', 'q', 'r'], 2), gEvalRow(), gConverse(), gIfThen(), gClassify()],
  flashcards: [
    { id: 'fc1-1', front: 'Statement (proposition)', back: 'A declarative sentence that is true or false, but not both.' },
    { id: 'fc1-2', front: 'When is $p \\to q$ false?', back: 'Only when $p$ is T and $q$ is F (a broken promise).' },
    { id: 'fc1-3', front: '$p \\leftrightarrow q$ vs $p \\oplus q$', back: '$\\leftrightarrow$: T when they match. $\\oplus$: T when they differ.' },
    { id: 'fc1-4', front: 'Converse / inverse / contrapositive of $p \\to q$', back: '$q \\to p$ / $\\lnot p \\to \\lnot q$ / $\\lnot q \\to \\lnot p$. Only the contrapositive is equivalent.' },
    { id: 'fc1-5', front: '“$p$ only if $q$”', back: '$p \\to q$ (“only if” introduces the conclusion)' },
    { id: 'fc1-6', front: '“$q$ is necessary for $p$” / “$p$ is sufficient for $q$”', back: 'Both mean $p \\to q$.' },
    { id: 'fc1-7', front: 'Tautology / contradiction / contingency', back: 'Always T / always F / sometimes T and sometimes F.' },
    { id: 'fc1-8', front: 'Rows in a truth table with $n$ variables', back: '$2^n$' },
  ],
};
