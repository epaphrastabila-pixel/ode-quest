// WORLD 2 — Condition Crossroads: general vs particular solutions, IVP vs BVP.
// Aligned to Dr F. A. Wireko, MATH 251 Lecture Two (slides 3–8) incl. worked example & in-class exercises.
const r = String.raw;
const S3 = Math.sqrt(3);

export default {
  id: 'w2',
  num: 2,
  name: 'Condition Crossroads',
  icon: '🔀',
  color: '#60a5fa',
  blurb: 'Initial and boundary conditions: how to pick the ONE solution you need out of infinitely many.',
  source: 'Lecture Two: Initial Value and Boundary Value Problems',
  levels: [
    {
      id: 'w2-1', type: 'quest', title: 'General vs Particular', desc: 'From a family of curves to one curve.',
      steps: [
        { type: 'learn', html: r`<h3>The general solution is a family</h3>
          <p>$y' = 2x$ has <b>general solution</b> $y = x^2 + C$: infinitely many curves, one for each $C$.</p>
          <p>An $n$th-order ODE has $n$ arbitrary constants in its general solution.</p>
          <p>To pick <b>one</b> curve, we need extra information: <b>subsidiary conditions</b>.</p>`,
          plot: { xmin: -2.5, xmax: 2.5, ymin: -3, ymax: 6, curves: [-2, -1, 0, 1, 2, 3].map((C) => ({ f: (x) => x * x + C, color: '#5eead4', width: 1.6 })) } },
        { type: 'fit', q: r`Drag the slider to choose $C$ so that $y = x^2 + C$ passes through the point $(1, 3)$.`,
          family: (x, C) => x * x + C, C: [-4, 4, 0.1, 0], target: [1, 3], tol: 0.06,
          view: { xmin: -2.5, xmax: 2.5, ymin: -4, ymax: 8 },
          explain: r`$3 = 1^2 + C \Rightarrow C = 2$. The condition $y(1) = 3$ picked one curve: the <b>particular solution</b> $y = x^2 + 2$.` },
        { type: 'learn', html: r`<h3>Subsidiary conditions</h3>
          <p><em>From the slides:</em> subsidiary conditions are conditions on the DE that let us determine <b>which solution we are after</b>.</p>
          <p>When we use them to find the constants, the result is the <b>particular</b> (actual) solution.</p>` },
        { type: 'fit', q: r`Choose $C$ so that $y = Ce^{-x}$ satisfies $y(1) = 1$.`,
          family: (x, C) => C * Math.exp(-x), C: [0, 5, 0.01, 1], target: [1, 1], tol: 0.03,
          view: { xmin: -0.5, xmax: 3, ymin: 0, ymax: 4 },
          explain: r`$1 = Ce^{-1} \Rightarrow C = e \approx 2.718$. You don't need a slider in the exam: just substitute and solve!` },
        { type: 'mcq', q: 'How many arbitrary constants are in the general solution of a 2nd-order ODE?', options: ['1', '2', '3', 'Infinitely many'], answer: 1, explain: 'Order n means n constants. A 2nd-order ODE needs 2 conditions to find a particular solution.' },
      ],
    },
    {
      id: 'w2-2', type: 'quest', title: 'IVP or BVP?', desc: 'Where are the conditions given?',
      steps: [
        { type: 'learn', html: r`<h3>Initial Value Problem (IVP)</h3>
          <p>All conditions are given at the <b>same</b> value of the independent variable.</p>
          $$y'' = y' - 5x + 2,\qquad y(0) = 2,\ y'(0) = 1$$
          <p>Both conditions are at $x = 0$, so they are <b>initial conditions</b>.</p>` },
        { type: 'learn', html: r`<h3>Boundary Value Problem (BVP)</h3>
          <p>The conditions are given at <b>more than one</b> value of the independent variable.</p>
          $$y'' = y' - 5x + 2,\qquad y(0) = 2,\ y'(1) = 1$$
          <p>One condition at $x = 0$ and one at $x = 1$, so they are <b>boundary conditions</b>.</p>
          <p class="tip">💡 Look only at the <b>x-values inside the brackets</b>. Same x: IVP. Different x: BVP.</p>` },
        { type: 'sort', q: 'Classify each problem.', buckets: ['IVP', 'BVP'],
          items: [
            [r`$y'' + 2y' = e^x,\ y(\pi) = 1,\ y'(\pi) = 2$`, 0],
            [r`$y'' + 2y' = e^x,\ y(0) = 1,\ y(1) = 1$`, 1],
            [r`$y' = 3y,\ y(0) = 5$`, 0],
            [r`$y'' + y = 0,\ y(0) = 0,\ y(\frac{\pi}{2}) = 1$`, 1],
            [r`$y'' - y = 0,\ y(1) = 0,\ y'(1) = 4$`, 0],
            [r`$y'' + 4y = 0,\ y(0) = -2,\ y(\frac{\pi}{4}) = 10$`, 1],
          ],
          explain: r`The first two are the slide examples (1) and (2). The conditions in (1) are both at $x = \pi$, so it is an IVP. In (2) they are at $x = 0$ and $x = 1$, so it is a BVP.` },
        { type: 'mcq', q: r`A first-order ODE with a single condition $y(2) = 7$ is always…`, options: ['an IVP', 'a BVP', 'neither', 'both'], answer: 0, explain: 'With only one condition, it is given at only one x-value, so it is an IVP.' },
        { type: 'mcq', q: 'A solution to an IVP or BVP must…', options: ['solve the DE only', 'satisfy the conditions only', 'solve the DE AND satisfy all given conditions', 'contain arbitrary constants'], answer: 2, explain: 'From the slides: it is a function y(x) that both solves the DE and satisfies ALL the subsidiary conditions. So it has no arbitrary constants left.' },
      ],
    },
    {
      id: 'w2-3', type: 'puzzle', title: 'Crack the IVP', desc: 'Slide worked example, step by step.',
      problem: r`Solve the IVP $\;y'' - 2y' - 3y = 0,\;\; y(0) = 3,\; y'(0) = 4$, given the general solution $y = c_1e^{-x} + c_2e^{3x}$.`,
      steps: [
        { type: 'mcq', q: 'What is the best first move?', options: [r`Substitute $x = 0$ into the general solution and use $y(0) = 3$`, 'Integrate the DE twice', r`Set $c_1 = c_2$`, 'Differentiate the conditions'], answer: 0,
          why: { 1: 'The general solution is already given. Our job is just to find c1 and c2.', 2: 'There is no reason for the constants to be equal. Let the conditions decide.', 3: 'Conditions are numbers. Differentiating them gives nothing.' },
          explain: r`Use $y(0) = 3$: $\;c_1e^{0} + c_2e^{0} = 3$`, trail: r`$y(0) = c_1 + c_2 = 3 \quad (i)$` },
        { type: 'input', q: r`To use $y'(0) = 4$ we need $y'$. Differentiate $y = c_1e^{-x} + c_2e^{3x}$. (Type <code>c1</code>, <code>c2</code>.)`, prefix: r`$y' =$`,
          expr: '-c1*exp(-x)+3*c2*exp(3*x)', vars: ['x', 'c1', 'c2'], show: r`$-c_1e^{-x} + 3c_2e^{3x}$`,
          hint: r`$\frac{d}{dx}e^{-x} = -e^{-x}$ and $\frac{d}{dx}e^{3x} = 3e^{3x}$.`, explain: 'Chain rule on each exponential.', trail: r`$y' = -c_1e^{-x} + 3c_2e^{3x}$` },
        { type: 'mcq', q: r`Now apply $y'(0) = 4$. Which equation do you get?`, options: [r`$-c_1 + 3c_2 = 4$`, r`$c_1 + 3c_2 = 4$`, r`$-c_1 + c_2 = 4$`, r`$-c_1 - 3c_2 = 4$`], answer: 0,
          why: { 1: r`Careful with the sign: the derivative of $e^{-x}$ is $-e^{-x}$.`, 2: r`You lost the 3 from the derivative of $e^{3x}$.` },
          explain: r`$e^0 = 1$, so $y'(0) = -c_1 + 3c_2 = 4$.`, trail: r`$-c_1 + 3c_2 = 4 \quad (ii)$` },
        { type: 'input', q: r`Add equations (i) and (ii) to eliminate $c_1$. What is $c_2$?`, prefix: r`$c_2 =$`, num: 7 / 4, show: r`$\frac{7}{4}$`,
          hint: r`$(c_1 + c_2) + (-c_1 + 3c_2) = 3 + 4$ gives $4c_2 = 7$.`, explain: r`$4c_2 = 7 \Rightarrow c_2 = \frac{7}{4}$`, trail: r`$c_2 = \frac{7}{4}$` },
        { type: 'input', q: r`Use (i): $c_1 = 3 - c_2$. What is $c_1$?`, prefix: r`$c_1 =$`, num: 5 / 4, show: r`$\frac{5}{4}$`, hint: r`$3 - \frac{7}{4}$`, explain: r`$c_1 = 3 - \frac{7}{4} = \frac{5}{4}$`, trail: r`$c_1 = \frac{5}{4}$` },
        { type: 'input', q: 'Write the particular solution.', prefix: r`$y =$`, expr: '5/4*exp(-x)+7/4*exp(3*x)', vars: ['x'], show: r`$\frac{5}{4}e^{-x} + \frac{7}{4}e^{3x}$`,
          hint: 'Put c1 and c2 back into the general solution.',
          explain: r`$y = \frac{5}{4}e^{-x} + \frac{7}{4}e^{3x}$. This matches equation (11) in the slides. Check: $y(0) = 3$ ✓ and $y'(0) = -\frac{5}{4} + \frac{21}{4} = 4$ ✓`,
          trail: r`$\boxed{y = \frac{5}{4}e^{-x} + \frac{7}{4}e^{3x}}$`,
          verify: { order: 2, de: (x, y, d1, d2) => d2 - 2 * d1 - 3 * y, conds: [[0, 0, 3], [0, 1, 4]] } },
      ],
    },
    {
      id: 'w2-4', type: 'puzzle', title: 'In-class Exercise 1 (BVP)', desc: 'Trig general solution with boundary conditions.',
      problem: r`Solve the BVP $\;y'' + 4y = 0,\;\; y(0) = -2,\; y\!\left(\frac{\pi}{4}\right) = 10$, given $y = c_1\sin 2x + c_2\cos 2x$.`,
      steps: [
        { type: 'input', q: r`Apply $y(0) = -2$. (Recall $\sin 0 = 0$ and $\cos 0 = 1$.) What is $c_2$?`, prefix: r`$c_2 =$`, num: -2, show: '-2',
          hint: r`$y(0) = c_1\cdot 0 + c_2 \cdot 1$`, explain: r`$y(0) = c_2 = -2$`, trail: r`$y(0) = c_2 = -2$` },
        { type: 'mcq', q: r`At $x = \frac{\pi}{4}$: $2x = \frac{\pi}{2}$. Which equation does $y(\frac{\pi}{4}) = 10$ give?`, options: [r`$c_1 = 10$`, r`$c_2 = 10$`, r`$c_1 + c_2 = 10$`, r`$\frac{\sqrt2}{2}(c_1 + c_2) = 10$`], answer: 0,
          why: { 3: r`That would be true at $2x = \frac{\pi}{4}$, but here $2x = \frac{\pi}{2}$, where $\sin = 1$ and $\cos = 0$.` },
          explain: r`$\sin\frac{\pi}{2} = 1$ and $\cos\frac{\pi}{2} = 0$, so $c_1 = 10$.`, trail: r`$c_1 = 10$` },
        { type: 'input', q: 'Write the solution of the BVP.', prefix: r`$y =$`, expr: '10*sin(2*x)-2*cos(2*x)', vars: ['x'], show: r`$10\sin 2x - 2\cos 2x$`,
          hint: 'Put c1 = 10 and c2 = -2 into the general solution.', explain: r`$y = 10\sin 2x - 2\cos 2x$`, trail: r`$\boxed{y = 10\sin 2x - 2\cos 2x}$`,
          verify: { order: 2, de: (x, y, d1, d2) => d2 + 4 * y, conds: [[0, 0, -2], [Math.PI / 4, 0, 10]] } },
      ],
    },
    {
      id: 'w2-5', type: 'puzzle', title: 'In-class Exercise 2 (BVP)', desc: 'Same idea, uglier numbers.',
      problem: r`Solve $\;y'' + 3y = 0,\;\; y(0) = 0,\; y\!\left(\frac{\pi}{2}\right) = 10$, given $y = c_1\cos(\sqrt3 x) + c_2\sin(\sqrt3 x)$.`,
      steps: [
        { type: 'input', q: r`Apply $y(0) = 0$. What is $c_1$?`, prefix: r`$c_1 =$`, num: 0, show: '0', hint: r`$\cos 0 = 1$ and $\sin 0 = 0$.`, explain: r`$y(0) = c_1 = 0$`, trail: r`$c_1 = 0$` },
        { type: 'input', q: r`Apply $y(\frac{\pi}{2}) = 10$: $\;c_2\sin\!\left(\frac{\sqrt3\pi}{2}\right) = 10$. Find $c_2$. You can type an expression like <code>10/sin(sqrt(3)*pi/2)</code>, or a decimal to 2 d.p.`,
          prefix: r`$c_2 =$`, num: 10 / Math.sin((S3 * Math.PI) / 2), tol: 0.01, show: r`$\frac{10}{\sin(\sqrt3\pi/2)} \approx 24.47$`,
          hint: r`Divide both sides by $\sin\!\left(\frac{\sqrt3\pi}{2}\right) \approx 0.4086$. Make sure your calculator is in <b>radians</b>!`,
          explain: r`$c_2 = \frac{10}{\sin(\sqrt3\pi/2)} \approx 24.47$`, trail: r`$c_2 = \frac{10}{\sin(\sqrt3\pi/2)} \approx 24.47$` },
        { type: 'input', q: 'Write the solution.', prefix: r`$y =$`, expr: '10*sin(sqrt(3)*x)/sin(sqrt(3)*pi/2)', vars: ['x'], show: r`$\frac{10\sin(\sqrt3 x)}{\sin(\sqrt3\pi/2)}$`,
          hint: r`$c_1 = 0$, so only the sine term survives.`, explain: r`$y = \frac{10}{\sin(\sqrt3\pi/2)}\sin(\sqrt3 x) \approx 24.47\sin(\sqrt3 x)$`,
          trail: r`$\boxed{y = \frac{10\sin(\sqrt3 x)}{\sin(\sqrt3\pi/2)}}$`,
          verify: { order: 2, de: (x, y, d1, d2) => d2 + 3 * y, conds: [[0, 0, 0], [Math.PI / 2, 0, 10]] } },
        { type: 'learn', html: r`<h3>⚠️ Plot twist: a BVP can have NO solution</h3>
          <p>Try $y'' + 4y = 0,\ y(0) = 0,\ y(\frac{\pi}{2}) = 1$ with $y = c_1\sin 2x + c_2\cos 2x$:</p>
          <p>$y(0) = 0 \Rightarrow c_2 = 0$. Then $y(\frac{\pi}{2}) = c_1\sin\pi = 0$. But this must equal $1$, and $0 \ne 1$!</p>
          <p>IVPs (nice ones) always have exactly one solution. <b>BVPs can have none, one, or infinitely many.</b></p>`,
          plot: { xmin: 0, xmax: Math.PI, ymin: -2, ymax: 2, xfmt: (v) => (Math.abs(v - Math.PI / 2) < 0.3 ? 'π/2' : Math.abs(v - Math.PI) < 0.3 ? 'π' : String(Math.round(v * 10) / 10)), curves: [0.5, 1, 1.5].map((c) => ({ f: (x) => c * Math.sin(2 * x), color: '#5eead4', width: 1.6 })), points: [{ x: 0, y: 0, color: '#34d399' }, { x: Math.PI / 2, y: 1, color: '#f87171', label: 'unreachable!' }] } },
        { type: 'mcq', q: r`How many solutions does $y'' + 4y = 0,\ y(0) = 0,\ y(\pi) = 0$ have? (General solution: $y = c_1\sin 2x + c_2\cos 2x$.)`, options: ['None', 'Exactly one', 'Infinitely many'], answer: 2,
          explain: r`$c_2 = 0$, and $y(\pi) = c_1\sin 2\pi = 0$ holds for <b>every</b> $c_1$. So $y = c_1\sin 2x$ gives infinitely many solutions.` },
      ],
    },
    {
      id: 'w2-boss', type: 'boss', title: 'BOSS: Gatekeeper of Conditions', desc: '3 hearts. 90 s per question.', hearts: 3, time: 90,
      steps: [
        { type: 'mcq', q: r`$y'' + y = x,\ y(2) = 0,\ y'(2) = 5$ is…`, options: ['an IVP', 'a BVP'], answer: 0, explain: 'Both conditions are at x = 2, so it is an IVP.' },
        { type: 'mcq', q: r`$y'' + y = x,\ y(0) = 0,\ y'(3) = 5$ is…`, options: ['an IVP', 'a BVP'], answer: 1, explain: 'The conditions are at x = 0 and x = 3, so it is a BVP.' },
        { type: 'input', q: r`$y = Ce^{2x}$ and $y(0) = 7$. Find $C$.`, num: 7, show: '7', explain: r`$y(0) = C = 7$` },
        { type: 'input', q: r`$y = c_1 + c_2x$, $y(0) = 1$, $y(1) = 4$. Find $c_2$.`, num: 3, show: '3', explain: r`$c_1 = 1$, and $1 + c_2 = 4$ gives $c_2 = 3$.` },
        { type: 'input', q: r`$y = c_1e^{x} + c_2e^{-x}$, $y(0) = 2$, $y'(0) = 0$. Find $c_1$.`, num: 1, show: '1', explain: r`$c_1 + c_2 = 2$ and $c_1 - c_2 = 0$, so $c_1 = c_2 = 1$.` },
        { type: 'input', q: r`$y = c_1\sin x + c_2\cos x$, $y(0) = 3$, $y(\frac{\pi}{2}) = -1$. Write $y$.`, prefix: r`$y =$`, expr: '-sin(x)+3*cos(x)', vars: ['x'], show: r`$-\sin x + 3\cos x$`, explain: r`$c_2 = 3$ and $c_1 = -1$.` },
        { type: 'mcq', q: 'Which statement is TRUE?', options: ['Every BVP has exactly one solution', 'A BVP may have no solution', 'IVPs have conditions at different x-values', 'A particular solution contains arbitrary constants'], answer: 1, explain: r`Remember $y'' + 4y = 0,\ y(0) = 0,\ y(\frac{\pi}{2}) = 1$: no solution!` },
      ],
    },
  ],
  flashcards: [
    { id: 'f2-1', front: 'General solution', back: 'A solution containing arbitrary constants (n of them for an nth-order ODE): a family of curves.' },
    { id: 'f2-2', front: 'Particular (actual) solution', back: 'The solution obtained after using the conditions to fix all the constants.' },
    { id: 'f2-3', front: 'Subsidiary conditions', back: 'Conditions on the unknown function and its derivatives that pick out the solution we are after.' },
    { id: 'f2-4', front: 'IVP', back: r`All conditions are given at the SAME value of the independent variable, e.g. $y(0) = 2,\ y'(0) = 1$.` },
    { id: 'f2-5', front: 'BVP', back: r`The conditions are given at DIFFERENT values of the independent variable, e.g. $y(0) = 2,\ y'(1) = 1$.` },
    { id: 'f2-6', front: 'Can a BVP fail to have a solution?', back: r`Yes. BVPs can have none, one, or infinitely many solutions, e.g. $y'' + 4y = 0,\ y(0) = 0,\ y(\pi/2) = 1$ has none.` },
  ],
};
