// COE 261 · WORLD 7 — Entropy Observatory. Lecture 3 "Introduction to Information Theory" plus the
// "Information and Entropy" practice questions: what information is, Shannon's view, Hartley's measure,
// self-information, log bases (bits, nats, Hartleys), entropy, the binary source, properties and redundancy,
// worked examples 1–4 (including the atumpan drum signal) and the TV-frame and five-message problems.
import { gSelfInfo, gEntropy, gBinaryEntropy } from './gens.js';
const r = String.raw;

export default {
  id: 'm7', num: 7, name: 'Entropy Observatory', icon: '🔭', color: '#eab308',
  blurb: 'Measuring information itself: why surprising news carries more, self-information in bits, and entropy, the average uncertainty of a source.',
  source: 'COE 261 Lecture 3: Introduction to Information Theory, and Practice Questions: Information and Entropy',
  levels: [
    {
      id: 'm7-1', type: 'quest', title: 'What Is Information?', desc: 'Meaning, Shannon\'s big idea, and the first attempt to measure it.',
      steps: [
        { type: 'learn', html: r`<h3>The word “information”</h3>
          <p>The oldest meaning in English (Oxford English Dictionary) was <b>the act of informing</b>: to instruct, to train, to shape the mind. Today it means <b>communicated knowledge, facts or news</b>.</p>
          <p>The lecture lists five properties of information:</p>
          <ol><li>It carries <b>new</b> knowledge: new for the person receiving it. Telling you today's date when you already know it gives you no information.</li>
          <li>It is always carried by a <b>carrier</b> in some form: letters, digits, symbols, sequences of them.</li>
          <li>It is meaningful only if the recipient can <b>interpret</b> it (the shared code from World 1).</li>
          <li>Information made concrete (“materialized”) is a <b>message</b>.</li>
          <li>It is always <b>about something</b>: the value of a quantity, or whether an event happened.</li></ol>
          <p>Information theory asks four engineering questions: How do we <b>measure</b> the amount of information? How do we make sure it is <b>correct</b>? What do we do when it is <b>corrupted by errors</b>? How much <b>memory</b> do we need to send and store it?</p>` },
        { type: 'learn', html: r`<h3>Shannon's big idea: uncertainty</h3>
          <p>Claude E. Shannon (1916–2001), at Bell Laboratories and later MIT, answered those questions in <b>“A Mathematical Theory of Communication”</b> (Bell System Technical Journal, 1948). He is called the father of information theory, and also of practical digital circuit design.</p>
          <p><b>Before Shannon</b>, communication was seen as a <b>deterministic</b> problem: take the distorted received signal and rebuild the original as closely as possible.</p>
          <p><b>Shannon</b> saw that the key is <b>uncertainty</b>. If the receiver already knew the message, nothing would need to be sent. So he modelled communication with <b>probability theory</b>.</p>
          <p class="hook">“…These semantic aspects of communication are irrelevant to the engineering problem. The significant aspect is that the actual message is <b>one selected from a set of possible messages</b>.” (Shannon, 1948)</p>
          <p>In plain words: the engineer does not care what the message <i>means</i>. The engineer cares <b>how many possible messages there were and how likely each was</b>.</p>` },
        { type: 'mcq', q: 'According to Shannon, what matters to the communication engineer?', options: ['That the message is one selected from a set of possible messages, each with some probability', 'What the message means', 'How polite the message is', 'Only the transmitter power'], answer: 0,
          why: [null, 'Shannon said the semantic (meaning) aspects are irrelevant to the engineering problem.', 'Politeness is meaning, which the engineer ignores.', 'Power matters for SNR, but Shannon\'s point was about the set of possible messages.'], explain: 'Information depends on the choice among possible messages and their probabilities, not on meaning.' },
        { type: 'learn', html: r`<h3>Trying to measure information</h3>
          <p><b>Attempt 1: meaning.</b> “There is a traffic jam at Tech” vs “There is a traffic jam at Tech near the hospital”. The second seems to carry more. But “…near the hospital” vs “…near the police station”? No clear winner. <b>Meaning is hard to measure.</b></p>
          <p><b>Attempt 2: count letters.</b> 39 letters vs 44 letters. Measurable, but a long sentence of nonsense would “win”.</p>
          <p><b>Attempt 3: Hartley (1928).</b> If each symbol can be one of $s$ possibilities, a message of length $l$ can be any of $s^l$ messages. Measure information as the logarithm of the number of possibilities:</p>
          <p>$$I = \log(s^l) = l\log s$$</p>
          <p>This makes sense: one symbol carries $\log s$, so $l$ symbols carry $l$ times as much.</p>
          <div class="recipe"><b>Worked example</b><ol><li>A 4-digit PIN: each digit has $s = 10$ choices, $l = 4$.</li><li>$s^l = 10^4 = 10{,}000$ possible PINs.</li><li>In base 2: $I = 4\log_2 10 = 4\times3.32 = 13.3$ bits.</li></ol></div>
          <p>Hartley's weakness: it treats every possibility as <b>equally likely</b>. Shannon fixed that.</p>` },
        { type: 'input', q: r`Using Hartley's measure in bits, how much information is in an 8-bit binary word ($s = 2$, $l = 8$)?`, num: 8, tol: 0.01, prefix: 'I =', show: '8 bits', explain: r`$I = l\log_2 s = 8\log_2 2 = 8$ bits.` },
      ],
    },
    {
      id: 'm7-2', type: 'quest', title: 'Self-Information', desc: 'Surprise is information: I = log(1/p).',
      steps: [
        { type: 'learn', html: r`<h3>Surprise carries information</h3>
          <p>Compare three headlines (slide 12):</p>
          <ul><li>“There will be no mid-semester exams at KNUST today.” Quite likely on most days. Little surprise.</li>
          <li>“There was a deadly car accident last night in Accra.” Sadly not rare. Some surprise.</li>
          <li>“Nuclear missiles have been launched at Ghana's major cities.” Extremely unlikely. Enormous surprise.</li></ul>
          <p><b>An event of low probability has greater surprise (uncertainty), so it conveys more information.</b> The probability of an event can therefore measure its information content.</p>` },
        { type: 'learn', html: r`<h3>Shannon's self-information</h3>
          <p>Take a <b>memoryless source</b> (each symbol is independent of the ones before) with alphabet $A = \{a_1,\dots,a_n\}$ and probabilities $p_1,\dots,p_n$. The information gained when the next symbol turns out to be $a_i$ is</p>
          <p>$$I(a_i) = \log\frac{1}{p_i} = -\log p_i$$</p>
          <p><b>Why a logarithm?</b> For two independent events, $P(A\text{ and }B) = p_Ap_B$ (probabilities multiply), but information should <b>add</b>: $I(p_Ap_B) = I(p_A) + I(p_B)$. Logarithms turn products into sums.</p>
          <p><b>Why $1/p$ and not $p$?</b> $\log p$ is negative and gets <i>smaller</i> for rare events. We want information to <b>grow</b> as probability falls, so we use $\log(1/p)$.</p>
          <div class="recipe"><b>Examples (slide 15)</b><ol><li>$p = 1$ (certain): $I = \log 1 = 0$. No surprise, no information.</li><li>$p = 0.5$: $I = \log_2 2 = 1$ bit. A fair coin flip gives exactly 1 bit.</li><li>$p = 0.1$: $I = \log_2 10 = 3.32$ bits.</li></ol></div>
          <table class="ct"><tr><th>Log base</th><th>Unit</th></tr><tr><td>2</td><td><b>bits</b> (what we use)</td></tr><tr><td>$e$ (natural log)</td><td>nats</td></tr><tr><td>10</td><td>Hartleys</td></tr></table>
          <div class="tip">Calculator tip: $\log_2 x = \dfrac{\log_{10}x}{\log_{10}2} = \dfrac{\log_{10}x}{0.301}$.</div>` },
        { type: 'input', q: r`An event has probability $\tfrac18$. Its self-information in bits?`, num: 3, tol: 0.01, prefix: 'I =', show: '3 bits', explain: r`$\log_2 8 = 3$ bits.` },
        { type: 'mcq', q: 'Which event carries the <b>most</b> information when it happens?', options: ['One with probability 0.01', 'One with probability 0.5', 'One with probability 0.9', 'One with probability 1'], answer: 0, why: [null, '0.5 gives 1 bit; 0.01 gives 6.64 bits.', 'A likely event is little surprise: 0.15 bits.', 'A certain event carries 0 bits.'], explain: 'The rarer the event, the larger log(1/p).' },
        { type: 'mcq', q: 'Self-information computed with the natural logarithm is measured in…', options: ['nats', 'bits', 'Hartleys', 'decibels'], answer: 0, why: [null, 'Bits use base 2.', 'Hartleys use base 10.', 'Decibels measure power ratios.'] },
        gSelfInfo(),
      ],
    },
    {
      id: 'm7-3', type: 'quest', title: 'Entropy', desc: 'The average information of a source.',
      steps: [
        { type: 'learn', html: r`<h3>Average information: entropy</h3>
          <p>Each symbol has its own self-information. On <b>average</b> over all symbols, weighting each by how often it occurs:</p>
          <p>$$H(X) = \sum_{i=1}^{N} p_i\log\frac1{p_i} = -\sum_{i=1}^{N} p_i\log p_i$$</p>
          <p>$H(X)$ is the <b>entropy</b> of the source: the average information per symbol, or the <b>degree of uncertainty about the next symbol</b> before you see it. In bits per symbol when you use $\log_2$.</p>
          <div class="recipe"><b>Worked example 1 (slide 22)</b>: $P = \{0.5,\ 0.25,\ 0.25\}$<ol><li>$0.5\log_2 2 = 0.5$</li><li>$0.25\log_2 4 = 0.5$, twice</li><li>$H = 0.5 + 0.5 + 0.5 = 1.5$ bits</li></ol></div>
          <div class="recipe"><b>Worked example 3 (slide 24)</b>: A, B, C, D with $\tfrac14, \tfrac18, \tfrac12, \tfrac18$<ol><li>$\tfrac14\log_2 4 = 0.5$; $\tfrac12\log_2 2 = 0.5$; each $\tfrac18\log_2 8 = 0.375$</li><li>$H = 0.5 + 0.5 + 2(0.375) = 1.75$ bits</li></ol></div>
          <div class="recipe"><b>Worked example 2 (slide 23)</b>: Kumasi weather, rain/sunny/cloudy $= \{0.48, 0.32, 0.20\}$<ol><li>$0.48\log_2\frac1{0.48} = 0.508$; $0.32\log_2\frac1{0.32} = 0.526$; $0.20\log_2 5 = 0.464$</li><li>$H = 1.50$ bits</li></ol></div>` },
        { type: 'input', q: r`A source sends A, B, C, D with probabilities $\tfrac12, \tfrac14, \tfrac18, \tfrac18$. Find $H$ in bits.`, num: 1.75, rel: 0.01, prefix: 'H =', show: '1.75 bits', explain: r`$0.5(1) + 0.25(2) + 0.125(3) + 0.125(3) = 1.75$ bits.` },
        { type: 'learn', html: r`<h3>The binary source and H(p)</h3>
          <p>A <b>binary memoryless source</b> (BMS) sends 1 with probability $p$ and 0 with probability $q = 1 - p$. Think of a coin flip.</p>
          <p>$$H(p) = p\log\frac1p + (1-p)\log\frac1{1-p}$$</p>
          <ul><li>Fair coin, $p = 0.5$: $H = 1$ bit. The <b>maximum</b>: you have no idea what comes next.</li><li>$p = 1$ (always heads): $H = 0$. You already know.</li><li>$p = 0.9$ or $p = 0.1$: $H = 0.47$ bits. Between 0 and 1, and the <b>same</b> for 0.9 and 0.1 (the curve is symmetric).</li></ul>
          <p>Plotted against $p$, $H(p)$ is a hill: 0 at both ends, 1 at $p = q = 0.5$.</p>
          <h3>Properties of entropy (slide 21)</h3>
          <ul><li>$0 \le H \le \log N$ for $N$ symbols.</li><li><b>Maximum</b> $H = \log N$ when all symbols are equally likely, $p_i = 1/N$.</li><li><b>Redundancy</b> of the source $= \log N - H$: how far it is below the maximum, i.e. how predictable it is. (This is the redundancy that source coding removes, World 2.)</li></ul>` },
        { type: 'mcq', q: 'When is the entropy of a binary source greatest?', options: ['When p = q = 0.5', 'When p = 1', 'When p = 0.9', 'When p = 0'], answer: 0, why: [null, 'If p = 1 the outcome is certain: H = 0.', 'p = 0.9 gives 0.47 bits.', 'If p = 0 the outcome is certain too.'], explain: 'Uncertainty is greatest when both outcomes are equally likely: 1 bit.' },
        { type: 'input', q: r`A source has 8 equally likely symbols. What is its entropy in bits?`, num: 3, tol: 0.01, prefix: 'H =', show: '3 bits', explain: r`Equally likely gives the maximum: $\log_2 8 = 3$ bits.` },
        { type: 'input', q: r`A 4-symbol source has entropy 1.75 bits. What is its redundancy in bits?`, num: 0.25, tol: 0.01, prefix: 'Redundancy =', show: '0.25 bits', explain: r`$\log_2 4 - H = 2 - 1.75 = 0.25$ bits.` },
        gBinaryEntropy(),
        gEntropy(),
      ],
    },
    {
      id: 'm7-4', type: 'mission', title: 'Mission: The Atumpan Signal', desc: 'Worked example 4: drum signals at the War of the Golden Stool, 1900.',
      problem: r`During the War of the Golden Stool (1900), Asante scouts outside Kumasi agree a drum signal: the atumpan is beaten <b>once</b> if the British relief column comes by the main southern road, <b>twice</b> if it turns off through the forest paths from the east. Let one beat = $a$, two beats = $b$.`,
      steps: [
        { type: 'learn', html: r`<h3>The tools for this mission</h3>
          <ul><li>Information from one particular signal: <b>self-information</b> $I = \log_2(1/p)$ of that signal.</li>
          <li>Average information <b>before</b> the drum is heard: the <b>entropy</b> $H = \sum p\log_2(1/p)$ over both possible signals.</li>
          <li>“No way of knowing” means both routes are <b>equally likely</b>: $p = 0.5$ each.</li></ul>` },
        { type: 'input', q: r`(1) The commanders have no idea which route the British will take. How much information do two beats give? (bits)`, num: 1, tol: 0.01, prefix: r`$I(b) =$`, show: '1 bit', explain: r`Equally likely: $p_b = 0.5$, so $I(b) = \log_2 2 = 1$ bit.`, trail: 'Equally likely: two beats = 1 bit' },
        { type: 'input', q: r`(2) Now the commanders are 90 % sure the British will keep to the main road (easier for artillery). How much information do two beats give now? (2 d.p.)`, num: 3.32, tol: 0.01, prefix: r`$I(b) =$`, show: '3.32 bits', hint: 'Two beats means the forest route. Its probability is 1 − 0.9.', explain: r`$p_b = 0.1$, so $I(b) = \log_2 10 = 3.32$ bits. The surprising news carries much more information.`, trail: 'Surprising route: two beats = 3.32 bits' },
        { type: 'input', q: r`(3) In situation (2), what is the average information per signal, before the drum is heard? (2 d.p.)`, num: 0.47, tol: 0.01, prefix: 'H =', show: '0.47 bits', explain: r`$H = -(0.9\log_2 0.9 + 0.1\log_2 0.1) = 0.137 + 0.332 = 0.47$ bits. On average the drum tells them little, because they already expect the main road.`, trail: 'Average: H = 0.47 bits' },
        { type: 'mcq', q: 'Why is the answer to (3) so much smaller than the answer to (2)?', options: ['Most of the time the drum confirms what the commanders already expected (one beat), which carries little information', 'The drum is quieter in (3)', 'Entropy is always smaller than 1', 'Two beats are counted twice'], answer: 0, explain: r`One beat (p = 0.9) carries only $\log_2(1/0.9) = 0.15$ bits and happens 90 % of the time, pulling the average down.` },
      ],
    },
    {
      id: 'm7-5', type: 'mission', title: 'Mission: Practice Sheet', desc: 'The TV frame and the five-message source.',
      problem: r`Two practice questions. (1) A TV frame has about 300,000 picture elements (600 per line × 500 lines). Each can take 255 equally likely brightness levels. (2) A source emits one of five messages every 0.2 µs with probabilities 0.4, 0.3, 0.2, 0.05, 0.05, independently.`,
      steps: [
        { type: 'learn', html: r`<h3>Two tools you need</h3>
          <ul><li>Equally likely symbols give the <b>maximum entropy</b>: $H = \log_2 N$.</li>
          <li>For <b>independent</b> pixels, the information of the whole frame is the <b>sum</b> of the pixel entropies: pixels × bits per pixel.</li></ul>` },
        { type: 'input', q: r`(1a) Information per pixel in bits (2 d.p.)`, num: 7.99, tol: 0.01, prefix: 'H =', show: '7.99 bits', explain: r`$\log_2 255 = 7.9944$ bits.`, trail: r`Per pixel: $\log_2 255 = 7.99$ bits` },
        { type: 'input', q: r`(1b) Information in one frame, in bits. (Type like 2.4e6.)`, num: 2.398e6, rel: 0.01, prefix: 'I =', show: r`$\approx 2.40\times10^6$ bits`, explain: r`$300{,}000\times7.99 = 2.40\times10^6$ bits.`, trail: r`Frame: $2.40\times10^6$ bits` },
        { type: 'input', q: r`(2) Find the source entropy in bits per message (2 d.p.)`, num: 1.95, tol: 0.01, prefix: 'H =', show: '1.95 bits', explain: r`$0.4(1.32) + 0.3(1.74) + 0.2(2.32) + 2\times0.05(4.32) = 0.529 + 0.521 + 0.464 + 0.432 = 1.95$ bits.`, trail: 'Source: H = 1.95 bits/message' },
        { type: 'learn', html: r`<h3>Going further: information rate</h3>
          <p>The question also says a message comes every 0.2 µs, i.e. $1/0.2\times10^{-6} = 5\times10^6$ messages per second. The <b>information rate</b> is entropy × symbol rate:</p>
          <p>$$R = 1.95 \times 5\times10^6 \approx 9.73\times10^6 \text{ bits/s} \approx 9.7 \text{ Mb/s}$$</p>
          <p>That is how fast the source produces <i>information</i>, which is the smallest bit rate any compression could squeeze it into (next world).</p>` },
      ],
    },
    {
      id: 'm7-boss', type: 'boss', title: 'BOSS: The Oracle of Uncertainty', desc: '3 hearts. 75 s per question.', hearts: 3, time: 75,
      steps: [
        { type: 'mcq', q: 'Self-information of an event with probability 1 is…', options: ['0', '1 bit', 'infinite', '0.5 bits'], answer: 0 },
        { type: 'mcq', q: 'Shannon modelled communication using…', options: ['probability theory, because the key is uncertainty', 'the meaning of messages', 'deterministic signal reconstruction only', 'Hartley\'s letter count'], answer: 0 },
        { type: 'mcq', q: 'Entropy is maximum when…', options: ['all symbols are equally likely', 'one symbol is certain', 'there are only two symbols', 'probabilities are 0.9 and 0.1'], answer: 0 },
        { type: 'mcq', q: 'Redundancy of a source is…', options: ['log N − H', 'H − log N', 'H / N', 'log N + H'], answer: 0 },
        { type: 'mcq', q: 'Why is information defined with a logarithm?', options: ['So the information of independent events adds while their probabilities multiply', 'To make numbers bigger', 'Because probabilities are logarithms', 'To measure power'], answer: 0 },
        gSelfInfo(), gEntropy(), gBinaryEntropy(),
      ],
    },
  ],
  drills: [gSelfInfo(), gEntropy(), gBinaryEntropy()],
  flashcards: [
    { id: 'fm7-1', front: 'Shannon (1948)', back: '“A Mathematical Theory of Communication”. Key idea: uncertainty; model communication with probability. Meaning is irrelevant to the engineering problem.' },
    { id: 'fm7-2', front: 'Hartley (1928)', back: 'l symbols, s choices each → s^l messages; I = log(s^l) = l·log s. Assumes all equally likely.' },
    { id: 'fm7-3', front: 'Self-information', back: 'I(aᵢ) = log(1/pᵢ). Rare events carry more. p = 1 → 0; p = 0.5 → 1 bit.' },
    { id: 'fm7-4', front: 'Units of information', back: 'log₂ → bits · ln → nats · log₁₀ → Hartleys.' },
    { id: 'fm7-5', front: 'Entropy', back: 'H = −Σ pᵢ log pᵢ: average information per symbol; the uncertainty about the next symbol.' },
    { id: 'fm7-6', front: 'Binary entropy H(p)', back: 'p log(1/p) + (1−p) log(1/(1−p)). Max 1 bit at p = 0.5; 0.47 bits at p = 0.1 or 0.9.' },
    { id: 'fm7-7', front: 'Entropy bounds and redundancy', back: '0 ≤ H ≤ log N; maximum when pᵢ = 1/N. Redundancy = log N − H.' },
    { id: 'fm7-8', front: 'Worked entropies', back: '{0.5, 0.25, 0.25} → 1.5 · {¼, ⅛, ½, ⅛} → 1.75 · {0.48, 0.32, 0.20} → 1.50 · {0.4, 0.3, 0.2, 0.05, 0.05} → 1.95 bits.' },
  ],
};
