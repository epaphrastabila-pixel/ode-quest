// COE 261 · WORLD 8 — Compression Citadel. Lecture 4 "Source Coding and Data Compression": source codes,
// expected length, non-singular / uniquely decodable / prefix-free codes, coding trees, the Kraft inequality,
// Shannon's source coding theorem, D-adic distributions and the H ≤ L* < H + 1 bound.
import { gCodeType, gKraft, gExpectedLength, gTreeDecode } from './gens.js';
const r = String.raw;

export default {
  id: 'm8', num: 8, name: 'Compression Citadel', icon: '🗜️', color: '#14b8a6',
  blurb: 'Squeeze messages without losing a bit: codes and their expected length, prefix-free codes and coding trees, the Kraft inequality, and why no code can beat the entropy.',
  source: 'COE 261 Lecture 4: Source Coding and Data Compression',
  levels: [
    {
      id: 'm8-1', type: 'quest', title: 'Source Codes and Expected Length', desc: 'Short codewords for common symbols.',
      steps: [
        { type: 'learn', html: r`<h3>The idea of compression</h3>
          <p><b>Data compression</b> gives <b>short descriptions to the most frequent outcomes</b> and, necessarily, <b>longer descriptions to the rare ones</b>.</p>
          <p class="hook">📱 You type “lol”, “wyd” and “ok” all the time, so they are short. You rarely type “photosynthesis”, so it can stay long. On average your messages are much shorter. Morse code does the same: E (the commonest letter) is a single dot.</p>
          <p>The question the lecture answers: <b>what is the shortest possible average length</b> for describing a random variable?</p>` },
        { type: 'learn', html: r`<h3>Source codes</h3>
          <p>A <b>source code</b> $C$ maps each possible value $x$ of a random variable $X$ to a <b>codeword</b>: a finite string of symbols from a <b>D-ary alphabet</b> (an alphabet of $D$ symbols). For binary, $D = 2$ and the alphabet is $\{0, 1\}$.</p>
          <p>Example: $X \in \{\text{red}, \text{blue}\}$, $C(\text{red}) = 00$, $C(\text{blue}) = 11$.</p>
          <p>The <b>expected length</b> of a code is the average codeword length, weighted by probability:</p>
          <p>$$L(C) = \sum_x p(x)\,l(x)$$ where $l(x)$ is the length of the codeword for $x$.</p>
          <div class="recipe"><b>Example 1 (slide 4)</b><ol><li>$P(1) = \tfrac12$, codeword <code>0</code> (length 1)</li><li>$P(2) = \tfrac14$, codeword <code>10</code> (length 2)</li><li>$P(3) = \tfrac18$, codeword <code>110</code>; $P(4) = \tfrac18$, codeword <code>111</code> (length 3 each)</li>
          <li>$L = \tfrac12(1) + \tfrac14(2) + \tfrac18(3) + \tfrac18(3) = 0.5 + 0.5 + 0.375 + 0.375 = 1.75$ bits</li></ol></div>
          <p>Compare: a fixed-length code for 4 symbols needs 2 bits each, so $L = 2$. The variable-length code saves 12.5 %. And notice: the entropy of this source is also <b>1.75 bits</b> (World 7). That is no coincidence; you will see why in the last quest.</p>` },
        { type: 'input', q: r`Probabilities $0.5, 0.3, 0.2$ get codewords <code>0</code>, <code>10</code>, <code>11</code>. Find the expected length $L$ in bits.`, num: 1.5, tol: 0.01, prefix: 'L =', show: '1.5 bits', explain: r`$0.5(1) + 0.3(2) + 0.2(2) = 0.5 + 0.6 + 0.4 = 1.5$ bits.` },
        { type: 'mcq', q: 'A good compression code gives the <b>most frequent</b> symbol…', options: ['the shortest codeword', 'the longest codeword', 'the same length as every other symbol', 'no codeword'], answer: 0, why: [null, 'That would make the average longer.', 'That is a fixed-length code: no compression.', 'Every symbol needs a codeword.'], explain: 'Short codes for common outcomes make the average length small.' },
        gExpectedLength(),
      ],
    },
    {
      id: 'm8-2', type: 'quest', title: 'Decodable Codes', desc: 'Non-singular, uniquely decodable, prefix-free.',
      steps: [
        { type: 'learn', html: r`<h3>Level 1: non-singular</h3>
          <p>A code is <b>non-singular</b> if different symbols always get different codewords: $x \ne x' \Rightarrow C(x) \ne C(x')$. Then a <b>single</b> codeword is unambiguous.</p>
          <p>A <b>singular</b> code, like A = <code>0</code>, B = <code>0</code>, cannot even tell A from B.</p>
          <h3>Level 2: uniquely decodable</h3>
          <p>We send many symbols in a row. The <b>extension</b> $C^*$ just joins (concatenates) the codewords: if $C(x_1) = 00$ and $C(x_2) = 11$ then $C(x_1x_2) = 0011$.</p>
          <p>A code is <b>uniquely decodable</b> if its extension is non-singular: every encoded string comes from <b>only one</b> possible source string.</p>
          <div class="recipe"><b>A trap</b>: A = <code>0</code>, B = <code>1</code>, C = <code>01</code>. Every codeword is different (non-singular), but <code>01</code> could be “C” or “AB”. Not uniquely decodable.</div>` },
        { type: 'learn', html: r`<h3>Level 3: prefix-free (instantaneous)</h3>
          <p>A code is <b>prefix-free</b> (also called a <b>prefix</b> or <b>instantaneous</b> code) if <b>no codeword is the beginning (prefix) of another codeword</b>.</p>
          <p>Then the end of each codeword is recognised the moment its last bit arrives. You never need to look ahead. It is also called <b>self-punctuating</b>.</p>
          <div class="recipe"><b>Parsing with Example 1</b> (<code>0</code>, <code>10</code>, <code>110</code>, <code>111</code>): read <code>01011111010</code> left to right and cut as soon as you have a codeword:<ol><li><code>0</code> ✓</li><li><code>1</code>… <code>10</code> ✓</li><li><code>1</code>, <code>11</code>, <code>111</code> ✓</li><li><code>110</code> ✓</li><li><code>10</code> ✓</li></ol>Result: 0, 10, 111, 110, 10 → symbols 1, 2, 4, 3, 2.</div>
          <div class="recipe"><b>Uniquely decodable but not prefix-free (slide 7)</b>: A = <code>0</code>, B = <code>01</code>, C = <code>011</code>.<ol><li>Every codeword starts with a 0, so a new symbol begins each time you see a 0. You can decode by waiting for the next symbol: uniquely decodable.</li><li>But A is a prefix of B, and B is a prefix of C, so after reading <code>0</code> you cannot yet say “A”. Not instantaneous.</li></ol></div>
          <p>The classes are nested: <b>instantaneous ⊂ uniquely decodable ⊂ non-singular ⊂ all codes</b>. Every prefix-free code is uniquely decodable, but not the other way round.</p>` },
        { type: 'mcq', q: 'Is the code A = <code>1</code>, B = <code>01</code>, C = <code>001</code>, D = <code>000</code> prefix-free?', options: ['Yes', 'No'], answer: 0, keep: true, explain: 'Check every pair: none of these codewords is the start of another one. So it is prefix-free (and therefore uniquely decodable).' },
        { type: 'mcq', q: 'A code is uniquely decodable when…', options: ['every encoded string has only one possible source string', 'every codeword has the same length', 'no codeword is a prefix of another', 'it has fewer than 4 codewords'], answer: 0, why: [null, 'Equal lengths is one way to get it, but not the definition.', 'That is the stronger property, prefix-free.', 'Size has nothing to do with it.'], explain: 'Uniquely decodable = the extension is non-singular: no string can be split two ways.' },
        { type: 'input', q: r`Using Example 1's code (<code>0</code>=1, <code>10</code>=2, <code>110</code>=3, <code>111</code>=4), how many symbols are in <code>1101110</code>?`, num: 3, tol: 0.01, prefix: 'Symbols =', show: '3 (110, 111, 0 → 3, 4, 1)', explain: 'Cut as soon as a codeword matches: 110 | 111 | 0 → 3, 4, 1.' },
        gCodeType(),
      ],
    },
    {
      id: 'm8-3', type: 'quest', title: 'Coding Trees and Kraft', desc: 'Drawing codes as trees, and the limit on codeword lengths.',
      steps: [
        { type: 'learn', html: r`<h3>Coding trees</h3>
          <p>A <b>coding tree</b> draws a code as a tree whose branches are labelled with the alphabet symbols (each symbol at most once per node). In an <b>n-ary tree</b> every interior node has $n$ children; for binary, two: 0 and 1.</p>
          <p>Follow the branches from the root to a symbol: the labels you pass spell its codeword. In a <b>prefix-free</b> code, every symbol sits on a <b>leaf</b> (the end of a branch), so no codeword continues into another.</p>
          <div class="recipe"><b>Slide 10 tree</b>: É = <code>00</code>, B = <code>010</code>, D = <code>011</code>, A = <code>100</code>, C = <code>101</code>, F = <code>11</code>.<ol><li>“CAFÉ” → C, A, F, É → <code>101</code> <code>100</code> <code>11</code> <code>00</code>.</li><li>Joined: <code>1011001100</code>.</li><li>Decoding walks down the tree from the root and jumps back to the root at every leaf.</li></ol></div>` },
        { type: 'input', q: r`With the tree code above, how many bits are needed to send “BAD”?`, num: 9, tol: 0.01, prefix: 'Bits =', show: '9 bits (010 100 011)', explain: 'B = 010 (3), A = 100 (3), D = 011 (3): 3 + 3 + 3 = 9 bits.' },
        gTreeDecode(),
        { type: 'learn', html: r`<h3>The Kraft inequality</h3>
          <p>Short codewords are good, but you cannot make them all short: a short codeword “uses up” a big part of the tree. The <b>Kraft inequality</b> states the limit. For any instantaneous (prefix-free) code over an alphabet of size $D$ with codeword lengths $l_1, l_2, \dots, l_m$:</p>
          <p>$$\sum_i D^{-l_i} \le 1$$</p>
          <p><b>Conversely</b>, if a set of lengths satisfies the inequality, a prefix-free code with those lengths <b>exists</b>.</p>
          <p><b>Why (slide 12):</b> let $l_{max}$ be the longest length. In a full $D$-ary tree, a codeword at level $l_i$ “owns” $D^{l_{max}-l_i}$ of the descendants at level $l_{max}$ (they can no longer be codewords). These sets cannot overlap and there are only $D^{l_{max}}$ nodes there, so $\sum D^{l_{max}-l_i} \le D^{l_{max}}$; divide by $D^{l_{max}}$.</p>
          <div class="recipe"><b>Worked example</b><ol><li>Example 1 lengths 1, 2, 3, 3: $2^{-1} + 2^{-2} + 2^{-3} + 2^{-3} = 0.5 + 0.25 + 0.125 + 0.125 = 1 \le 1$ ✓</li><li>Lengths 1, 1, 2: $0.5 + 0.5 + 0.25 = 1.25 > 1$ ✗. Impossible: two 1-bit codewords use up both branches.</li></ol></div>` },
        { type: 'mcq', q: 'Can a binary prefix-free code have lengths 2, 2, 2, 3, 3?', options: ['Yes', 'No'], answer: 0, keep: true, explain: r`$3\times\tfrac14 + 2\times\tfrac18 = 0.75 + 0.25 = 1 \le 1$, so yes (for example 00, 01, 10, 110, 111).` },
        gKraft(),
      ],
    },
    {
      id: 'm8-4', type: 'quest', title: 'Shannon\'s Source Coding Theorem', desc: 'Why no code beats the entropy.',
      steps: [
        { type: 'learn', html: r`<h3>Finding the best lengths</h3>
          <p>The optimal code minimizes $L = \sum p_il_i$ over whole-number lengths, subject to Kraft $\sum D^{-l_i} \le 1$. Ignoring the “whole number” rule, the solution is</p>
          <p>$$l_i^* = -\log_D p_i = \log_D\frac1{p_i} \quad\Rightarrow\quad L^* = \sum p_il_i^* = -\sum p_i\log_D p_i = H_D(X)$$</p>
          <p>The ideal length of a codeword is exactly the <b>self-information</b> of its symbol: rare symbols get long codewords, just as intuition said.</p>
          <h3>The theorem</h3>
          <p><b>The expected length of any instantaneous $D$-ary code is at least the entropy:</b></p>
          <p>$$L \ge H_D(X)$$</p>
          <p>with equality <b>if and only if</b> $D^{-l_i} = p_i$ for every symbol.</p>
          <p>A distribution is <b>D-adic</b> if every probability is $D^{-n}$ for some whole number $n$. Example of 2-adic: $\{\tfrac12, \tfrac14, \tfrac18, \tfrac18\}$. That is why Example 1 reached $L = H = 1.75$ exactly.</p>` },
        { type: 'learn', html: r`<h3>When the probabilities are not D-adic</h3>
          <p>Then $\log(1/p_i)$ is not a whole number, but lengths must be. Round up: $l_i = \lceil\log_2(1/p_i)\rceil$ (this choice always satisfies Kraft). That costs less than 1 extra bit per symbol, which gives the bound (slide 15):</p>
          <p>$$H_D(X) \le L^* < H_D(X) + 1$$</p>
          <div class="recipe"><b>Worked example</b>: $p = \{0.4, 0.3, 0.3\}$<ol><li>$\log_2(1/0.4) = 1.32 \to l = 2$; $\log_2(1/0.3) = 1.74 \to l = 2$ (twice).</li><li>$L = 2$ bits. Entropy $H = 0.4(1.32) + 2(0.3)(1.74) = 1.57$ bits.</li><li>$1.57 \le 2 < 2.57$ ✓. The overhead is under 1 bit.</li></ol></div>
          <p class="hook">🎯 The big message of Lectures 3 and 4: <b>entropy is the limit of lossless compression</b>. No code, however clever, can average fewer bits than $H$. That is why ZIP files of random data do not shrink, while text (lots of redundancy) shrinks a lot.</p>` },
        { type: 'mcq', q: 'A source has entropy 2.3 bits. Which average codeword length is <b>impossible</b> for a prefix-free binary code?', options: ['2.1 bits', '2.3 bits', '2.5 bits', '3 bits'], answer: 0, why: [null, 'Possible only if the distribution is 2-adic (equality case).', '2.5 is between H and H + 1.', '3 bits is allowed (just not optimal).'], explain: 'No instantaneous code can have L below the entropy: L ≥ H.' },
        { type: 'mcq', q: 'Is $\{\tfrac12, \tfrac14, \tfrac14\}$ a 2-adic distribution?', options: ['Yes', 'No'], answer: 0, keep: true, explain: r`$\tfrac12 = 2^{-1}$, $\tfrac14 = 2^{-2}$. Every probability is a power of 2, so an optimal code reaches $L = H$ exactly (lengths 1, 2, 2, $L = H = 1.5$ bits).` },
        { type: 'input', q: r`What is the ideal codeword length $\log_2(1/p)$ for a symbol with probability $\tfrac1{16}$?`, num: 4, tol: 0.01, prefix: 'l* =', show: '4 bits', explain: r`$\log_2 16 = 4$ bits.` },
        gExpectedLength(),
      ],
    },
    {
      id: 'm8-boss', type: 'boss', title: 'BOSS: The Compression Golem', desc: '3 hearts. 75 s per question. Final boss of COE 261 so far.', hearts: 3, time: 75,
      steps: [
        { type: 'mcq', q: 'A prefix-free code is…', options: ['one where no codeword is the beginning of another', 'one where all codewords have equal length', 'any non-singular code', 'one that uses only 0s'], answer: 0 },
        { type: 'mcq', q: 'The Kraft inequality for a binary prefix-free code is…', options: ['Σ 2^(−lᵢ) ≤ 1', 'Σ 2^(lᵢ) ≤ 1', 'Σ lᵢ ≤ 1', 'Σ pᵢlᵢ ≥ 1'], answer: 0 },
        { type: 'mcq', q: 'Shannon\'s source coding theorem says the expected length L of an instantaneous code satisfies…', options: ['L ≥ H', 'L ≤ H', 'L = 2H', 'L < H − 1'], answer: 0 },
        { type: 'mcq', q: 'The optimal code length is within how much of the entropy?', options: ['less than 1 bit above it', 'exactly equal always', '2 bits', '10 %'], answer: 0 },
        { type: 'mcq', q: 'A = 0, B = 1, C = 01 is…', options: ['non-singular but not uniquely decodable', 'prefix-free', 'singular', 'uniquely decodable'], answer: 0, explain: '01 could be C or AB.' },
        gCodeType(), gKraft(), gExpectedLength(), gTreeDecode(),
      ],
    },
  ],
  drills: [gExpectedLength(), gCodeType(), gKraft(), gTreeDecode()],
  flashcards: [
    { id: 'fm8-1', front: 'Data compression', back: 'Short codewords for frequent outcomes, longer for rare ones.' },
    { id: 'fm8-2', front: 'Expected length', back: 'L(C) = Σ p(x)·l(x). Example 1 (½, ¼, ⅛, ⅛ with 0, 10, 110, 111): 1.75 bits.' },
    { id: 'fm8-3', front: 'Non-singular', back: 'Different symbols get different codewords.' },
    { id: 'fm8-4', front: 'Uniquely decodable', back: 'The extension (concatenation) is non-singular: every coded string has only one source string.' },
    { id: 'fm8-5', front: 'Prefix-free (instantaneous)', back: 'No codeword is a prefix of another; decode without looking ahead. Instantaneous ⊂ UD ⊂ non-singular.' },
    { id: 'fm8-6', front: 'Kraft inequality', back: 'Prefix-free D-ary code ⇒ Σ D^(−lᵢ) ≤ 1; and any lengths satisfying it have a prefix-free code.' },
    { id: 'fm8-7', front: 'Source coding theorem', back: 'L ≥ H_D(X), equality iff pᵢ = D^(−lᵢ) (D-adic). Optimal: H ≤ L* < H + 1.' },
    { id: 'fm8-8', front: 'Ideal codeword length', back: 'l* = log(1/pᵢ); in practice ⌈log₂(1/pᵢ)⌉.' },
  ],
};
