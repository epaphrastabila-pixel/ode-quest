// COE 253 · WORLD 9 (bonus) — Asymptote Alley. Aligned to Dr P. A. Kwabi's lecture "Asymptotic Notations"
// (Introduction, Big O, Omega, Theta). Slide slips are pointed out gently where they would mislead.
const r = String.raw;
const lg = Math.log2;

// does lo(n) ≤ hi(n) hold for every integer n in [n0, N]? (an honest finite check of "for all n ≥ n0")
const holds = (lo, hi, n0, N = 2000) => { for (let n = n0; n <= N; n++) if (lo(n) > hi(n) + 1e-9) return false; return true; };
const bigO = (p) => holds((n) => 2 * n + 3, (n) => p.c * n, p.n0);
const theta = (p) => holds((n) => p.c1 * n * n, (n) => 2 * n * n + 3 * n + 4, 1) && holds((n) => 2 * n * n + 3 * n + 4, (n) => p.c2 * n * n, 1);

export default {
  id: 'd9',
  num: 9,
  name: 'Asymptote Alley',
  icon: '📈',
  color: '#14b8a6',
  blurb: 'Big O, Omega and Theta: measure how fast an algorithm’s running time grows, whatever the machine.',
  source: 'Asymptotic Notations lecture (Dr P. A. Kwabi, CSM 166 notes): bonus world, Rosen ch. 3',
  levels: [
    {
      id: 'd9-1', type: 'quest', title: 'Why Asymptotic Analysis?', desc: 'Compare algorithms without a stopwatch.',
      steps: [
        { type: 'learn', html: r`<h3>The problem with stopwatches</h3>
          <p>Time two programs on a fast laptop and an old phone and you get different numbers. Which <b>algorithm</b> is better?</p>
          <p><b>Asymptotic analysis</b> measures efficiency in a way that</p>
          <ul><li>does <b>not</b> depend on machine-specific constants, and</li><li>does <b>not</b> need the algorithms to be implemented and timed.</li></ul>
          <p>We ask: as the input size $n$ grows, how fast does the running time $f(n)$ grow?</p>
          <p class="tip">💡 Three notations do the job: $O$ (upper bound), $\Omega$ (lower bound) and $\Theta$ (tight bound).</p>`,
          plot: { xmin: 0, xmax: 20, ymin: 0, ymax: 120, xlabel: 'n', ylabel: 'steps', curves: [{ f: (n) => 3 * n + 10, color: '#14b8a6', width: 3 }, { f: (n) => n * n / 2, color: '#f97316', width: 3 }] } },
        { type: 'mcq', q: 'The teal line is $3n + 10$ and the orange curve is $\\frac{n^2}{2}$. For small $n$ the quadratic is cheaper. Which algorithm wins for large inputs?', options: ['$3n + 10$ (linear)', '$\\frac{n^2}{2}$ (quadratic)', 'They are equal forever'], answer: 0, explain: 'After $n \\approx 8.4$ the quadratic overtakes and never looks back. Asymptotic analysis is about this long-run behaviour.' },
        { type: 'mcq', q: 'Asymptotic notation is a mathematical tool used to represent…', options: ['the time complexity of algorithms', 'the exact running time in seconds', 'the memory chip speed of a computer', 'the number of lines of code'], answer: 0 },
        { type: 'sort', q: 'Does asymptotic analysis depend on this?', buckets: ['Depends', 'Does not depend'],
          items: [['How fast the CPU is', 1], ['How the running time grows with $n$', 0], ['Which programming language you used', 1], ['The shape of the algorithm’s step count', 0]] },
        { type: 'mcq', q: 'The three asymptotic notations used most often are…', options: ['$O$, $\\Omega$ and $\\Theta$', '$O$, $\\pi$ and $\\Sigma$', '$\\Delta$, $\\nabla$ and $\\partial$'], answer: 0 },
      ],
    },
    {
      id: 'd9-2', type: 'quest', title: 'Big O: The Ceiling', desc: 'f(n) ≤ c·g(n) for all n ≥ n₀.',
      steps: [
        { type: 'learn', html: r`<h3>Big O bounds from above</h3>
          <p>For a function $g(n)$, $O(g(n))$ is the <b>set</b> of functions</p>
          $$O(g(n)) = \{\, f(n) : \exists\, c > 0,\ n_0 > 0 \text{ such that } 0 \le f(n) \le c\,g(n)\ \ \forall n \ge n_0 \,\}$$
          <p>From some point $n_0$ onward, $f$ never rises above the ceiling $c\cdot g(n)$.</p>
          <ul><li>$c$ hides machine speed: a faster computer only changes the constant.</li><li>$n_0$ lets us ignore small inputs where things may be odd (e.g. $\log n$ is $0$ at $n = 1$).</li></ul>`,
          plot: { xmin: 0, xmax: 10, ymin: 0, ymax: 40, xlabel: 'n', ylabel: '', vlines: [{ x: 1 }], curves: [{ f: (n) => 2 * n + 3, color: '#f97316', width: 3 }, { f: (n) => 5 * n, color: '#14b8a6', width: 3, dash: [6, 4] }] } },
        { type: 'mcq', q: 'Insertion sort takes linear time in its best case and quadratic time in its worst case. Its time complexity is…', options: ['$O(n^2)$', '$O(n)$', '$O(1)$', '$O(\\log n)$'], answer: 0, explain: 'Big O is an upper bound, and $O(n^2)$ also covers the linear best case.' },
        { type: 'lab', q: r`Slide Example 1: show $f(n) = 2n + 3$ is $O(n)$. Move $c$ and $n_0$ until the orange $f(n)$ stays <b>under</b> $c\cdot n$ for every $n \ge n_0$.`,
          params: { c: 2, n0: 1 }, controls: { c: [1, 12, 1], n0: [1, 10, 1] }, labels: { c: '$c$', n0: '$n_0$' },
          view: (p, hit) => ({ xmin: 0, xmax: 12, ymin: 0, ymax: 40, xlabel: 'n', ylabel: '', vlines: [{ x: p.n0, color: '#94a3b8' }], curves: [{ f: (n) => 2 * n + 3, color: '#f97316', width: 3 }, { f: (n) => p.c * n, color: hit ? '#34d399' : '#60a5fa', width: 3 }] }),
          readout: (p, hit) => `At n = n₀ = ${p.n0}: f = <b>${2 * p.n0 + 3}</b>, c·n = <b>${p.c * p.n0}</b>. ${hit ? '<b class="good">✓ 2n + 3 ≤ ' + p.c + 'n for all n ≥ ' + p.n0 + '</b>' : p.c <= 2 ? 'With c ≤ 2 the line never catches up.' : 'Still above the line at n₀. Raise c or n₀.'}`,
          check: bigO, hint: r`You need $2n + 3 \le cn$, i.e. $c \ge 2 + \frac{3}{n}$ for every $n \ge n_0$.`,
          explain: r`The slide uses $c = 10,\ n_0 = 1$ (and $c = 5,\ n_0 = 1$). Many pairs work: $c = 3,\ n_0 = 3$ or $c = 4,\ n_0 = 2$. Big O only asks that <b>some</b> pair exists.` },
        { type: 'input', q: r`With $n_0 = 1$, what is the <b>smallest</b> whole number $c$ with $2n + 3 \le cn$ for all $n \ge 1$?`, prefix: '$c =$', num: 5, show: '5', hint: 'The worst case is $n = 1$: $2(1) + 3 \\le c$.', explain: r`$2n + 3 \le 2n + 3n = 5n$ for $n \ge 1$, exactly the slide’s second bound.` },
        { type: 'input', q: r`Now fix $c = 3$. What is the smallest $n_0$ with $2n + 3 \le 3n$ for all $n \ge n_0$?`, prefix: '$n_0 =$', num: 3, show: '3', explain: r`$2n + 3 \le 3n \iff n \ge 3$. A smaller $c$ forces a later $n_0$.` },
        { type: 'mcq', q: r`The slide also says $2n + 3 = O(n^2)$. Is that true?`, options: ['Yes: $2n + 3 \\le 5n^2$ for all $n \\ge 1$', 'No: Big O must be the smallest bound', 'No: $n^2$ is a different shape'], answer: 0, explain: 'Big O is a ceiling. Any higher ceiling also works, it is just less informative.' },
      ],
    },
    {
      id: 'd9-3', type: 'puzzle', title: 'Slide Examples: Spot the Dominant Term', desc: 'Keep the fastest-growing term, drop the constant.',
      problem: r`Find the Big O of $\;f(n) = 3n^2 + 2n + 1000\log n + 5000\;$ and $\;f(x) = 3x^2(2x + 1)$.`,
      steps: [
        { type: 'mcq', q: r`In $3n^2 + 2n + 1000\log n + 5000$, which term dominates for large $n$?`, options: ['$3n^2$', '$5000$', '$1000\\log n$', '$2n$'], answer: 0, explain: r`Big constants like 5000 or 1000 do not matter in the long run: at $n = 10^6$, $3n^2 = 3\times10^{12}$ while $1000\log_2 n \approx 20\,000$.`, trail: r`dominant term: $3n^2$` },
        { type: 'mcq', q: 'So $f(n) = $…', options: ['$O(n^2)$', '$O(3n^2)$', '$O(5000)$', '$O(n^2 + \\log n)$'], answer: 0, explain: 'Drop the constant factor 3 and the lower-order terms.', trail: r`$f(n) = O(n^2)$` },
        { type: 'mcq', q: r`For $f(x) = 3x^2(2x + 1)$, what is the first move?`, options: ['Expand: $6x^3 + 3x^2$', 'Take the largest factor, $3x^2$', 'Set $x = 0$'], answer: 0, why: { 1: '$3x^2$ is multiplied by $(2x + 1)$, which also grows. Expand first.' }, trail: r`$f(x) = 6x^3 + 3x^2$` },
        { type: 'input', q: r`Then $f(x) = O(g(x))$ with $g(x) = $ ? (no constants)`, prefix: '$g(x) =$', expr: 'x^3', vars: ['x'], ranges: { x: [1, 5] }, show: '$x^3$', explain: r`$6x^3$ grows fastest; ignore the 6: $f(x) = O(x^3)$.`, trail: r`$\boxed{f(x) = O(x^3)}$` },
      ],
    },
    {
      id: 'd9-4', type: 'quest', title: 'The Growth Ladder', desc: 'From O(1) to O(n!): who grows fastest?',
      steps: [
        { type: 'learn', html: r`<h3>The common complexity classes</h3>
          <table class="models">
          <tr><td>$O(1)$</td><td>constant: read one array element</td></tr>
          <tr><td>$O(\log n)$</td><td>logarithmic: binary search</td></tr>
          <tr><td>$O(n)$</td><td>linear: scan a list once</td></tr>
          <tr><td>$O(n\log n)$</td><td>linearithmic: merge sort</td></tr>
          <tr><td>$O(n^2)$</td><td>quadratic: insertion sort (worst case)</td></tr>
          <tr><td>$O(2^n)$</td><td>exponential: try every subset</td></tr>
          <tr><td>$O(n!)$</td><td>factorial: try every ordering</td></tr></table>
          <p class="tip">🔎 Slide check: the slide lists “Logarithmic time: $O(n\log n)$”. Logarithmic is $O(\log n)$; $O(n\log n)$ is called <b>linearithmic</b> (or log-linear).</p>` },
        { type: 'order', q: 'Tap from <b>slowest</b> growth (most efficient) to <b>fastest</b> growth.', ends: ['most efficient', 'least efficient'],
          items: ['$1$', '$\\log n$', '$\\sqrt n$', '$n$', '$n\\log n$', '$n^2$', '$n^3$', '$2^n$'],
          explain: r`$O(1) < O(\log n) < O(\sqrt n) < O(n) < O(n\log n) < O(n^2) < O(n^3) < O(2^n)$` },
        { type: 'order', q: 'The top of the ladder. Tap from slowest to fastest growth.', items: ['$2^n$', '$3^n$', '$n!$', '$n^n$'],
          explain: r`$2^n < 3^n < n! < n^n$. At $n = 5$: $32,\ 243,\ 120,\ 3125$, and from $n = 7$ on, $n!$ beats $3^n$ for good.` },
        { type: 'mcq', q: r`The slide ends its ladder with $O(n^n) < O(n!)$. Which is actually larger for big $n$?`, options: ['$n^n$ is larger', '$n!$ is larger', 'They are equal'], answer: 0,
          explain: r`$n! = 1\cdot2\cdots n \le n\cdot n\cdots n = n^n$, the slide’s own Theta Example 4. At $n = 5$: $5! = 120$ but $5^5 = 3125$. So the correct order is $O(n!) < O(n^n)$.` },
        { type: 'sort', q: 'Is each function in $O(n^2)$?', buckets: ['Yes', 'No'],
          items: [['$5000$', 0], ['$\\sqrt n$', 0], ['$n\\log n$', 0], ['$100n^2 + 5$', 0], ['$n^3$', 1], ['$n^2\\log n$', 1], ['$2^n$', 1]] },
        { type: 'mcq', q: 'An algorithm is $O(n^2)$. Roughly how does its running time change when the input size doubles?', options: ['×4', '×2', '+1 step', 'it squares'], answer: 0, explain: r`$(2n)^2 = 4n^2$. For $O(n)$ it doubles; for $O(\log n)$ it grows by one step; for $O(2^n)$ it squares.` },
      ],
    },
    {
      id: 'd9-5', type: 'quest', title: 'Omega: The Floor', desc: 'c·g(n) ≤ f(n) for all n ≥ n₀.',
      steps: [
        { type: 'learn', html: r`<h3>$\Omega$ bounds from below</h3>
          $$\Omega(g(n)) = \{\, f(n) : \exists\, c > 0,\ n_0 > 0 \text{ such that } 0 \le c\,g(n) \le f(n)\ \ \forall n \ge n_0 \,\}$$
          <p>Big O is a ceiling, $\Omega$ is a floor. It describes the <b>least</b> work an algorithm must do.</p>
          <p>It is the least used of the three: a best-case guarantee rarely helps (insertion sort is $\Omega(n)$, which says little).</p>`,
          plot: { xmin: 0, xmax: 10, ymin: 0, ymax: 25, xlabel: 'n', ylabel: '', curves: [{ f: (n) => 2 * n + 3, color: '#f97316', width: 3 }, { f: (n) => n, color: '#14b8a6', width: 3, dash: [6, 4] }] } },
        { type: 'mcq', q: r`Slide example: $2n + 3 \ge 1\cdot n$ for all $n \ge 1$. This proves…`, options: ['$2n + 3 = \\Omega(n)$', '$2n + 3 = O(1)$', '$2n + 3 = \\Omega(n^2)$'], answer: 0, explain: 'Here $c = 1$, $n_0 = 1$, $g(n) = n$.' },
        { type: 'input', q: r`What is the <b>largest</b> $c$ with $2n + 3 \ge cn$ for every $n \ge 1$?`, prefix: '$c =$', num: 2, show: '2', explain: r`$c = 2$ works since $2n + 3 \ge 2n$. Any $c > 2$ fails for large $n$, because $\frac{2n+3}{n} \to 2$.` },
        { type: 'sort', q: r`Is $f(n) = 2n + 3$ in $\Omega(g(n))$ for this $g$?`, buckets: ['Yes', 'No'],
          items: [['$g(n) = n$', 0], ['$g(n) = \\sqrt n$', 0], ['$g(n) = \\log n$', 0], ['$g(n) = 1$', 0], ['$g(n) = n^2$', 1], ['$g(n) = n\\log n$', 1]] },
        { type: 'mcq', q: r`The slide writes “Also, $f(n) = \Omega(n)$” twice before $\Omega(\sqrt n)$. What is the point of that list?`, options: ['Any slower-growing $g$ is also a valid lower bound', 'A function has exactly one $\\Omega$', '$\\Omega$ must equal Big O'], answer: 0, explain: r`Just as every higher ceiling is a valid Big O, every lower floor ($\log n$, $\sqrt n$, $1$) is a valid $\Omega$. The repeated line was probably meant to be $\Omega(\log n)$.` },
      ],
    },
    {
      id: 'd9-6', type: 'quest', title: 'Theta: The Sandwich', desc: 'Floor and ceiling at once: the exact growth.',
      steps: [
        { type: 'learn', html: r`<h3>$\Theta$ is a tight bound</h3>
          $$\Theta(g(n)) = \{\, f(n) : \exists\, c_1, c_2, n_0 > 0 \text{ such that } 0 \le c_1 g(n) \le f(n) \le c_2 g(n)\ \ \forall n \ge n_0 \,\}$$
          <p>$f$ is <b>sandwiched</b> between two multiples of $g$. So $f = \Theta(g) \iff f = O(g)$ and $f = \Omega(g)$.</p>
          <p class="tip">⚡ Shortcut: drop the lower-order terms and ignore the leading constant: $3n^3 + 6n^2 + 6000 = \Theta(n^3)$.</p>
          <p class="tip">🔎 Slide check: the slide titles this set $\Omega(g(n))$. With $c_1$ and $c_2$ it is the $\Theta$ definition. In Example 1, “$f(n) = (n)$” is missing its $\Theta$.</p>` },
        { type: 'lab', q: r`Slide Example 2: $f(n) = 2n^2 + 3n + 4$, $g(n) = n^2$, $n_0 = 1$. Choose $c_1$ and $c_2$ so the orange $f$ is squeezed between the two lines for every $n \ge 1$.`,
          params: { c1: 3, c2: 4, n0: 1 }, controls: { c1: [0.5, 4, 0.5], c2: [1, 12, 1] }, labels: { c1: '$c_1$', c2: '$c_2$', n0: '$n_0$' },
          view: (p, hit) => ({ xmin: 0, xmax: 5, ymin: 0, ymax: 80, xlabel: 'n', ylabel: '', vlines: [{ x: 1, color: '#94a3b8' }], curves: [{ f: (n) => p.c2 * n * n, color: hit ? '#34d399' : '#60a5fa', width: 2 }, { f: (n) => 2 * n * n + 3 * n + 4, color: '#f97316', width: 3 }, { f: (n) => p.c1 * n * n, color: hit ? '#34d399' : '#a78bfa', width: 2 }] }),
          readout: (p, hit) => { const lo = holds((n) => p.c1 * n * n, (n) => 2 * n * n + 3 * n + 4, 1), hi = holds((n) => 2 * n * n + 3 * n + 4, (n) => p.c2 * n * n, 1);
            return `floor c₁n²: ${lo ? '<b class="good">✓ below f</b>' : '<b>✗ pokes above f for large n</b>'} · ceiling c₂n²: ${hi ? '<b class="good">✓ above f</b>' : `<b>✗ f(1) = 9 > ${p.c2}</b>`}`; },
          check: theta, hint: r`At $n = 1$, $f(1) = 9$, so the ceiling needs $c_2 \ge 9$. For large $n$, $\frac{f(n)}{n^2} \to 2$, so the floor needs $c_1 \le 2$.`,
          explain: r`The slide: $1\cdot n^2 \le 2n^2 + 3n + 4 \le 9n^2$ for all $n \ge 1$, so $f(n) = \Theta(n^2)$. Any $c_1 \le 2$ and $c_2 \ge 9$ work.` },
        { type: 'input', q: r`Using $2n^2 + 3n + 4 \le 2n^2 + 3n^2 + 4n^2$ for $n \ge 1$, what $c_2$ does the slide get?`, prefix: '$c_2 =$', num: 9, show: '9' },
        { type: 'mcq', q: r`$3n^3 + 6n^2 + 6000 = $…`, options: ['$\\Theta(n^3)$', '$\\Theta(n^2)$', '$\\Theta(6000)$', '$\\Theta(3n^3 + 6n^2)$'], answer: 0, explain: 'Drop lower-order terms and the leading constant.' },
        { type: 'sort', q: r`True or false for $f(n) = 2n + 3$?`, buckets: ['True', 'False'],
          items: [['$f = O(n)$', 0], ['$f = \\Omega(n)$', 0], ['$f = \\Theta(n)$', 0], ['$f = O(n^2)$', 0], ['$f = \\Theta(n^2)$', 1], ['$f = \\Omega(n^2)$', 1]] },
      ],
    },
    {
      id: 'd9-7', type: 'puzzle', title: 'Slide Examples: Tight or Not?', desc: 'n² log n + n, and the strange case of n!',
      problem: r`Bound $\;f(n) = n^2\log n + n\;$ and $\;f(n) = n!$ from above and below.`,
      steps: [
        { type: 'mcq', q: r`$n^2\log n \le n^2\log n + n \le 10\,n^2\log n$. What follows?`, options: ['$f = \\Theta(n^2\\log n)$', '$f = \\Theta(n^2)$', '$f = \\Theta(n)$', 'Only $f = O(n^2\\log n)$'], answer: 0, explain: 'The same $g$ appears on both sides, so it is a tight bound: $\\Omega$, $O$ and $\\Theta$ of $n^2\\log n$.', trail: r`$n^2\log n + n = \Theta(n^2\log n)$` },
        { type: 'mcq', q: r`Why do we need $n_0 = 2$ (not 1) for the upper inequality, with $\log = \log_2$?`, options: ['At $n = 1$, $\\log n = 0$, so $10n^2\\log n = 0 < 1 = f(1)$', 'Because $n!$ is undefined at 1', '$n_0$ must always be 2'], answer: 0, explain: 'This is exactly why the definition allows a threshold $n_0$.', trail: r`valid for all $n \ge 2$` },
        { type: 'mcq', q: r`For $n! = 1\times2\times\cdots\times n$, the slide bounds each factor between 1 and $n$. This gives…`, options: ['$1 \\le n! \\le n^n$', '$n \\le n! \\le n^2$', '$2^n \\le n! \\le 3^n$'], answer: 0, trail: r`$1 \le n! \le n^n$` },
        { type: 'mcq', q: r`So $n! = \Omega(1)$ and $n! = O(n^n)$. Why is there no $\Theta$ from this?`, options: ['The floor and ceiling use different $g$, so nothing is squeezed', '$n!$ is not a function', '$\\Theta$ only works for polynomials'], answer: 0, explain: r`$\Theta$ needs the <b>same</b> $g$ on both sides. $1$ and $n^n$ are far apart: $n!$ is neither $\Theta(1)$ nor $\Theta(n^n)$.`, trail: r`$\Omega(1)$ and $O(n^n)$; no tight bound from these` },
      ],
    },
    {
      id: 'd9-8', type: 'mission', title: 'Mission: One Million MoMo Records', desc: 'Why fintech engineers care about Big O.',
      problem: r`A mobile-money company stores <b>1,000,000</b> customer records, sorted by phone number. A lookup must feel instant.`,
      steps: [
        { type: 'mcq', q: 'Linear search checks the records one by one. In the worst case it is…', options: ['$O(n)$', '$O(\\log n)$', '$O(1)$', '$O(n^2)$'], answer: 0, trail: 'linear search: $O(n)$' },
        { type: 'input', q: 'Worst-case comparisons for linear search on 1,000,000 records?', prefix: 'comparisons =', num: 1000000, show: '1 000 000', trail: 'up to $10^6$ comparisons' },
        { type: 'input', q: r`Binary search halves the list each step, $O(\log n)$. How many steps at most for $10^6$ records? (Hint: $2^{20} = 1\,048\,576$.)`, prefix: 'steps =', num: 20, show: '20', explain: r`$\lceil\log_2 10^6\rceil = 20$.`, trail: 'binary search: at most 20 comparisons' },
        { type: 'input', q: r`At 1 microsecond per comparison, how many <b>seconds</b> does the worst-case linear search take?`, prefix: 't =', num: 1, show: '1 s (binary search: 20 µs)', explain: r`$10^6 \times 10^{-6}$ s $= 1$ s per lookup. With thousands of users per second, the servers would never keep up.` },
        { type: 'input', q: r`Sorting $n = 10^5$ transactions: an $O(n^2)$ sort does about $n^2$ steps. At $10^8$ steps per second, how many seconds?`, prefix: 't =', num: 100, show: '100 s', explain: r`$\frac{10^{10}}{10^8} = 100$ s. An $O(n\log n)$ sort needs about $10^5 \times 17 \approx 1.7\times10^6$ steps: <b>0.017 s</b>.` },
        { type: 'learn', html: r`<h3>Where this is used</h3>`, career: [
          { role: 'Software engineer (fintech)', text: r`Mobile money, banking apps and payment switches handle millions of records. Choosing $O(\log n)$ over $O(n)$ is the difference between instant and unusable.` },
          { role: 'Data scientist', text: r`An $O(n^2)$ step that is fine on 1,000 rows takes hours on 10 million. Complexity tells you before you run it.` },
          { role: 'Telecom / network engineer', text: r`Routing algorithms must scale with the number of towers and users; their Big O decides how large a network can grow.` },
          { role: 'Technical interviews', text: r`Almost every software job interview asks “what is the time complexity of your solution?”.` }] },
      ],
    },
    {
      id: 'd9-boss', type: 'boss', title: 'BOSS: The Complexity Colossus', desc: '3 hearts. 75 s per question.', hearts: 3, time: 75,
      steps: [
        { type: 'mcq', q: 'Big O notation gives…', options: ['an upper bound', 'a lower bound', 'a tight bound', 'the exact running time'], answer: 0 },
        { type: 'mcq', q: '$\\Omega$ notation gives…', options: ['a lower bound', 'an upper bound', 'a tight bound', 'the average case'], answer: 0 },
        { type: 'mcq', q: r`$f(n) = 5n^3 + 2n^2\log n + 7 = $…`, options: ['$\\Theta(n^3)$', '$\\Theta(n^2\\log n)$', '$\\Theta(5n^3)$', '$\\Theta(n^5)$'], answer: 0 },
        { type: 'mcq', q: r`$f(x) = 4x(3x^2 - 1)$ is…`, options: ['$O(x^3)$', '$O(x)$', '$O(x^2)$', '$O(12)$'], answer: 0, explain: 'Expand: $12x^3 - 4x$.' },
        { type: 'mcq', q: 'Which grows fastest?', options: ['$n^n$', '$n!$', '$3^n$', '$n^{10}$'], answer: 0 },
        { type: 'mcq', q: 'Which grows slowest?', options: ['$\\log n$', '$\\sqrt n$', '$n$', '$n\\log n$'], answer: 0 },
        { type: 'mcq', q: r`$f = \Theta(g)$ exactly when…`, options: ['$f = O(g)$ and $f = \\Omega(g)$', '$f = O(g)$ only', '$f = \\Omega(g)$ only', '$f \\le g$ for all $n$'], answer: 0 },
        { type: 'input', q: r`Smallest whole $c$ with $3n + 4 \le cn$ for all $n \ge 1$:`, prefix: '$c =$', num: 7, show: '7', explain: '$3n + 4 \\le 3n + 4n = 7n$' },
        { type: 'input', q: r`Binary search on 1024 sorted items needs at most how many halvings?`, prefix: 'steps =', num: 10, show: '10', explain: '$\\log_2 1024 = 10$' },
        { type: 'mcq', q: r`An $O(n)$ algorithm takes 2 s for $n = 10^6$. About how long for $n = 3\times10^6$?`, options: ['6 s', '2 s', '18 s', '8 s'], answer: 0 },
        { type: 'mcq', q: 'Insertion sort is best described by…', options: ['$O(n^2)$ worst case, $\\Omega(n)$ best case', '$\\Theta(n)$ always', '$O(\\log n)$', '$\\Theta(n!)$'], answer: 0 },
      ],
    },
  ],
  flashcards: [
    { id: 'fd9-1', front: 'Why asymptotic analysis?', back: 'It measures algorithm efficiency independent of machine constants, without implementing and timing programs.' },
    { id: 'fd9-2', front: 'Definition of $O(g(n))$', back: r`$f(n) = O(g(n))$ if $\exists\,c, n_0 > 0$ with $0 \le f(n) \le c\,g(n)$ for all $n \ge n_0$ (upper bound)` },
    { id: 'fd9-3', front: 'Definition of $\\Omega(g(n))$', back: r`$\exists\,c, n_0 > 0$ with $0 \le c\,g(n) \le f(n)$ for all $n \ge n_0$ (lower bound)` },
    { id: 'fd9-4', front: 'Definition of $\\Theta(g(n))$', back: r`$\exists\,c_1, c_2, n_0 > 0$ with $c_1g(n) \le f(n) \le c_2g(n)$ for all $n \ge n_0$ (tight bound)` },
    { id: 'fd9-5', front: 'Quick way to find $\\Theta$ of a sum', back: 'Drop the lower-order terms and ignore the leading constant: $3n^3 + 6n^2 + 6000 = \\Theta(n^3)$' },
    { id: 'fd9-6', front: 'Growth order (slowest → fastest)', back: r`$1 < \log n < \sqrt n < n < n\log n < n^2 < n^3 < 2^n < 3^n < n! < n^n$` },
    { id: 'fd9-7', front: 'What does the constant $c$ hide?', back: 'Machine speed: a faster or slower computer only changes the constant factor.' },
    { id: 'fd9-8', front: 'Why the threshold $n_0$?', back: 'Small inputs can behave oddly (e.g. $\\log n = 0$ at $n = 1$); $n_0$ lets us ignore them.' },
    { id: 'fd9-9', front: '$2n + 3$: $O$, $\\Omega$, $\\Theta$?', back: r`$\Theta(n)$: $\;1\cdot n \le 2n + 3 \le 5n$ for $n \ge 1$` },
    { id: 'fd9-10', front: 'Bounds on $n!$', back: r`$1 \le n! \le n^n$: $\;n! = \Omega(1)$ and $O(n^n)$, but no $\Theta$ from these` },
    { id: 'fd9-11', front: 'Binary search vs linear search', back: r`$O(\log n)$ vs $O(n)$: for $10^6$ items, 20 steps vs $10^6$ steps` },
    { id: 'fd9-12', front: 'Time complexity of insertion sort', back: r`$O(n^2)$ worst case (quadratic), $\Omega(n)$ best case (linear)` },
  ],
};
