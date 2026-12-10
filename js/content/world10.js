// WORLD 10 — System Station. Aligned to MATH 251 Lecture Eight (parts A & B): systems of linear ODEs,
// reduction of order, matrix form X' = AX + g, and the eigenvalue method for distinct, repeated and complex roots.
const r = String.raw;
const M = (s) => r`\begin{pmatrix}` + s + r`\end{pmatrix}`;
const MM = (s) => `$${M(s)}$`; // a matrix as a stand-alone option

export default {
  id: 'w10',
  num: 10,
  name: 'System Station',
  icon: '🛰️',
  color: '#818cf8',
  blurb: 'Several unknown functions at once: reduce order, write X′ = AX, and solve with eigenvalues and eigenvectors.',
  source: 'Lecture Eight: Systems of Ordinary Linear Differential Equations (A & B)',
  levels: [
    {
      id: 'w10-1', type: 'quest', title: 'Reduction of Order', desc: 'Any nth-order ODE becomes n first-order ones.',
      steps: [
        { type: 'learn', html: r`<h3>Why systems?</h3>
          <p>Real problems (populations, circuits with several loops, chemical reactions) involve <b>several unknown functions</b> of one variable: $x' = f(t, x, y)$, $y' = g(t, x, y)$.</p>
          <h3>Reduction of order</h3>
          <ol><li>Identify the order $n$.</li><li>Introduce new variables $x_1 = y,\ x_2 = y',\ \dots,\ x_n = y^{(n-1)}$.</li><li>Differentiate each one.</li><li>Rewrite the ODE using the new variables.</li><li>Rewrite the conditions too.</li></ol>` },
        { type: 'mcq', q: r`<em>Slide Example:</em> $\;2y'' - 5y' + y = 0$. With $x_1 = y$ and $x_2 = y'$, what is $x_1'$?`, options: [r`$x_2$`, r`$x_1$`, r`$y''$`, r`$0$`], answer: 0, explain: r`$x_1' = y' = x_2$` },
        { type: 'input', q: r`Now write $x_2' = y''$ in terms of $x_1$ and $x_2$.`, prefix: r`$x_2' =$`, expr: '-x1/2 + 5*x2/2', vars: ['x1', 'x2'], show: r`$-\frac12x_1 + \frac52x_2$`,
          hint: r`$2y'' = 5y' - y$, so $y'' = \frac52y' - \frac12y$.`, explain: r`$x_2' = -\frac12x_1 + \frac52x_2$ with $x_1(3) = 6$ and $x_2(3) = -1$.` },
        { type: 'mcq', q: r`So the matrix form is $\vec x' = A\vec x$ with $A =$…`, options: [MM(r`0 & 1 \\ -\frac12 & \frac52`), MM(r`0 & 1 \\ -\frac12 & -\frac52`), MM(r`1 & 0 \\ -\frac12 & \frac52`), MM(r`2 & -5 \\ 1 & 0`)], answer: 0,
          why: { 1: r`The sign of $\frac52$ is wrong. From $2y'' = 5y' - y$ it is $+\frac52$. (A later slide that re-converts this system prints $-\frac52$; that is a slip.)` },
          explain: r`🔎 Slide check: in "Converting SLDEs into Matrix Form" the same system appears as $x_2' = -\frac12x_1 - \frac52x_2$. It should be $+\frac52x_2$, as derived in the reduction-of-order example.` },
        { type: 'mcq', q: r`<em>Slide Example:</em> $\;3y^{(4)} - 5y'' - \sin(t)\,y' + 8y = t^2$. How many first-order equations do you get?`, options: ['4', '3', '2', '5'], answer: 0, explain: 'The order of the ODE equals the number of first-order equations.' },
        { type: 'input', q: r`For that equation, with $x_1 = y, \dots, x_4 = y'''$, write $x_4'$.`, prefix: r`$x_4' =$`, expr: '-8/3*x1 + sin(t)/3*x2 + 5/3*x3 + t^2/3', vars: ['x1', 'x2', 'x3', 't'], show: r`$-\frac83x_1 + \frac13\sin(t)x_2 + \frac53x_3 + \frac13t^2$`,
          hint: r`$3y^{(4)} = 5y'' + \sin(t)y' - 8y + t^2$, then divide by 3.` },
      ],
    },
    {
      id: 'w10-2', type: 'quest', title: 'Matrix Form', desc: 'X′ = AX + g(t)',
      steps: [
        { type: 'learn', html: r`<h3>From equations to matrices</h3>
          <p>$x_1' = 4x_1 + 7x_2$ and $x_2' = -2x_1 - 5x_2$ become</p>
          $$\vec X' = ${M(r`4 & 7 \\ -2 & -5`)}\vec X,\qquad \vec X = ${M(r`x_1 \\ x_2`)}$$
          <p>In general $\vec X' = A\vec X + g(t)$. It is <b>homogeneous</b> if $g(t) = 0$ and <b>non-homogeneous</b> otherwise.</p>` },
        { type: 'mcq', q: r`Write $\;x_1' = 4x_1 + 2x_2,\ x_2' = 3x_1 - x_2\;$ as $\vec x' = A\vec x$. $A =$`, options: [MM(r`4 & 2 \\ 3 & -1`), MM(r`4 & 3 \\ 2 & -1`), MM(r`4 & 2 \\ -1 & 3`)], answer: 0, explain: 'Row i holds the coefficients of the equation for x_i′.' },
        { type: 'mcq', q: r`$x_1' = 4x_1 + 2x_2 - 8t,\ x_2' = 3x_1 - x_2 + 2t + 3$. What is $g(t)$?`, options: [MM(r`-8t \\ 2t + 3`), MM(r`8t \\ -2t - 3`), MM(r`-8 \\ 2`)], answer: 0, explain: 'This system is non-homogeneous. You will solve it in the Final Frontier (World 11).' },
        { type: 'sort', q: 'Homogeneous or non-homogeneous system?', buckets: ['Homogeneous', 'Non-homogeneous'],
          items: [[r`$\vec x' = ${M(r`1 & 2 \\ 3 & 2`)}\vec x$`, 0], [r`$\vec x' = ${M(r`4 & 2 \\ 3 & 2`)}\vec x + ${M(r`2t \\ -4t`)}$`, 1], [r`$x_1' = -3x_1 + x_2,\ x_2' = -x_1 - x_2$`, 0], [r`$x_1' = x_2,\ x_2' = -x_1 + \cos t$`, 1]] },
      ],
    },
    {
      id: 'w10-3', type: 'puzzle', title: 'Distinct Eigenvalues', desc: 'Slide Exercise: x₁′ = 4x₁ + 2x₂, x₂′ = 3x₁ − x₂',
      problem: r`Find the general solution of $\;\vec x' = ${M(r`4 & 2 \\ 3 & -1`)}\vec x\;$ and describe it.`,
      steps: [
        { type: 'learn', html: r`<h3>The eigenvalue method</h3>
          <ol><li>Eigenvalues: $\det(A - \lambda I) = 0$.</li><li>Eigenvectors: $(A - \lambda_i I)\vec v_i = \vec 0$.</li><li>$\vec x_i(t) = \vec v_ie^{\lambda_it}$.</li><li>$\vec x(t) = c_1\vec x_1 + c_2\vec x_2$.</li></ol>
          <p class="tip">💡 Why does it work? Try $\vec x = \vec ve^{\lambda t}$: $\lambda\vec ve^{\lambda t} = A\vec ve^{\lambda t}$, so $A\vec v = \lambda\vec v$. That is exactly the eigenvalue problem.</p>` },
        { type: 'mcq', q: r`$\det(A - \lambda I) = (4 - \lambda)(-1 - \lambda) - 6 = ?$`, options: [r`$\lambda^2 - 3\lambda - 10$`, r`$\lambda^2 + 3\lambda - 10$`, r`$\lambda^2 - 3\lambda + 2$`], answer: 0, trail: r`$\lambda^2 - 3\lambda - 10 = (\lambda + 2)(\lambda - 5)$` },
        { type: 'input', q: 'Eigenvalues (comma separated):', prefix: r`$\lambda =$`, set: [-2, 5], show: r`$-2,\ 5$` },
        { type: 'mcq', q: r`For $\lambda = -2$: $\;6v_1 + 2v_2 = 0$. An eigenvector is…`, options: [MM(r`1 \\ -3`), MM(r`1 \\ 3`), MM(r`3 \\ 1`), MM(r`2 \\ 1`)], answer: 0, explain: r`$v_1 = 1 \Rightarrow v_2 = -3$` },
        { type: 'mcq', q: r`For $\lambda = 5$: $\;-v_1 + 2v_2 = 0$. An eigenvector is…`, options: [MM(r`2 \\ 1`), MM(r`1 \\ 2`), MM(r`1 \\ -3`)], answer: 0, trail: r`$\vec x = A${M(r`1 \\ -3`)}e^{-2t} + B${M(r`2 \\ 1`)}e^{5t}$` },
        { type: 'input', q: r`Describe it: compute $W = \begin{vmatrix} e^{-2t} & 2e^{5t} \\ -3e^{-2t} & e^{5t} \end{vmatrix}$.`, prefix: r`$W =$`, expr: '7e^(3t)', vars: ['t'], show: r`$7e^{3t}$`, explain: r`$e^{3t} + 6e^{3t} = 7e^{3t} \ne 0$, so the solutions are <b>linearly independent</b> ✓ (slide)` },
      ],
    },
    {
      id: 'w10-4', type: 'puzzle', title: 'An Eigen IVP', desc: 'Slide Exercise: A = [1 2; 3 2], x(0) = (0, −4)',
      problem: r`Solve $\;\vec x' = ${M(r`1 & 2 \\ 3 & 2`)}\vec x,\quad \vec x(0) = ${M(r`0 \\ -4`)}$.`,
      steps: [
        { type: 'input', q: r`$\lambda^2 - 3\lambda - 4 = 0$. Eigenvalues:`, prefix: r`$\lambda =$`, set: [-1, 4], show: r`$-1,\ 4$` },
        { type: 'mcq', q: 'Eigenvectors:', options: [r`$\lambda = -1$: ${M(r`-1 \\ 1`)}$; $\lambda = 4$: ${M(r`2 \\ 3`)}$`, r`$\lambda = -1$: ${M(r`1 \\ 1`)}$; $\lambda = 4$: ${M(r`3 \\ 2`)}$`, r`$\lambda = -1$: ${M(r`2 \\ 3`)}$; $\lambda = 4$: ${M(r`-1 \\ 1`)}$`], answer: 0,
          explain: r`$2v_1 + 2v_2 = 0$ and $-3v_1 + 2v_2 = 0$`, trail: r`$\vec x = A${M(r`-1 \\ 1`)}e^{-t} + B${M(r`2 \\ 3`)}e^{4t}$` },
        { type: 'lab', q: r`At $t = 0$: $-A + 2B = 0$, so $A = 2B$. Slide $B$ until the solution starts at $x_2(0) = -4$.`,
          params: { B: 0 }, controls: { B: [-2, 2, 0.05] }, labels: { B: '$B$' },
          view: (p, hit) => ({ xmin: 0, xmax: 0.5, ymin: -12, ymax: 12, xlabel: 't', ylabel: 'x₁, x₂', hlines: [{ y: 0, color: '#94a3b8' }], points: [{ x: 0, y: -4, color: '#fbbf24', label: 'x₂(0) = −4' }],
            curves: [{ f: (t) => -2 * p.B * Math.exp(-t) + 2 * p.B * Math.exp(4 * t), color: '#818cf8', width: 3 }, { f: (t) => 2 * p.B * Math.exp(-t) + 3 * p.B * Math.exp(4 * t), color: hit ? '#34d399' : '#f97316', width: 3 }] }),
          readout: (p, hit) => `A = ${(2 * p.B).toFixed(2)}, B = ${p.B.toFixed(2)}: &nbsp; x₁(0) = 0, &nbsp; x₂(0) = <b class="${hit ? 'good' : ''}">${(5 * p.B).toFixed(2)}</b> <small>(blue: x₁, orange: x₂)</small>`,
          check: (p) => Math.abs(5 * p.B + 4) < 0.03, hint: r`x₂(0) = A + 3B = 5B. You need 5B = −4.`, explain: r`$B = -\frac45$ and $A = -\frac85$ ✓ (slide)` },
        { type: 'input', q: r`Write $x_1(t)$, the first component of $-\frac85${M(r`-1 \\ 1`)}e^{-t} - \frac45${M(r`2 \\ 3`)}e^{4t}$.`, prefix: r`$x_1 =$`, expr: '8/5*e^(-t) - 8/5*e^(4t)', vars: ['t'], show: r`$\frac85e^{-t} - \frac85e^{4t}$`,
          trail: r`$\boxed{\vec x = -\frac85${M(r`-1 \\ 1`)}e^{-t} - \frac45${M(r`2 \\ 3`)}e^{4t}}$` },
      ],
    },
    {
      id: 'w10-5', type: 'puzzle', title: 'Repeated Eigenvalues', desc: 'Slide Examples: generalised eigenvector u',
      problem: r`(a) $\;x_1' = -3x_1 + x_2,\ x_2' = -x_1 - x_2$. &nbsp; (b) $\;\vec x' = ${M(r`7 & 1 \\ -4 & 3`)}\vec x,\ \vec x(0) = ${M(r`2 \\ -5`)}$.`,
      steps: [
        { type: 'learn', html: r`<h3>Only one eigenvector?</h3>
          <p>If $\lambda$ is repeated and gives only one eigenvector $\vec v$:</p>
          <ul><li>$\vec x_1 = \vec ve^{\lambda t}$</li><li>solve $(A - \lambda I)\vec u = \vec v$ for $\vec u$</li><li>$\vec x_2 = \vec vte^{\lambda t} + \vec ue^{\lambda t}$</li></ul>
          <p>This is the system version of "multiply by $t$" from World 8.</p>` },
        { type: 'input', q: r`(a) $\det\begin{vmatrix} -3 - \lambda & 1 \\ -1 & -1 - \lambda \end{vmatrix} = (\lambda + 2)^2$. The repeated eigenvalue is…`, prefix: r`$\lambda =$`, num: -2, show: '-2' },
        { type: 'mcq', q: r`(a) $-v_1 + v_2 = 0$ gives $\vec v = ${M(r`1 \\ 1`)}$. Solving $-u_1 + u_2 = 1$ with $u_1 = 0$ gives $\vec u =$…`, options: [MM(r`0 \\ 1`), MM(r`1 \\ 0`), MM(r`1 \\ 1`)], answer: 0, trail: r`(a) $\vec x = A${M(r`1 \\ 1`)}e^{-2t} + B${M(r`t \\ t + 1`)}e^{-2t}$` },
        { type: 'input', q: r`(b) $\lambda^2 - 10\lambda + 25 = 0$. Find $\lambda$.`, prefix: r`$\lambda =$`, num: 5, show: '5',
          explain: r`$\vec v = ${M(r`1 \\ -2`)}$ and $\vec u = ${M(r`0 \\ 1`)}$. 🔎 The slide's matrix $A - 5I$ shows "$-1$" in the bottom-left; it should be $-4$. The equations below it ($2v_1 + v_2 = 0$, $-4v_1 - 2v_2 = 0$) are correct.` },
        { type: 'mcq', q: r`(b) $\vec x = A${M(r`1 \\ -2`)}e^{5t} + B${M(r`t \\ 1 - 2t`)}e^{5t}$ with $\vec x(0) = ${M(r`2 \\ -5`)}$ gives…`, options: [r`$A = 2,\ B = -1$`, r`$A = 2,\ B = 1$`, r`$A = -5,\ B = 2$`], answer: 0, explain: r`$A = 2$ and $-2A + B = -5$ ✓`, trail: r`(b) $\boxed{\vec x = 2${M(r`1 \\ -2`)}e^{5t} - ${M(r`t \\ 1 - 2t`)}e^{5t}}$` },
      ],
    },
    {
      id: 'w10-6', type: 'puzzle', title: 'Complex Eigenvalues', desc: 'Slide Examples: Euler’s formula splits real and imaginary parts',
      problem: r`(a) $\;x_1' = -x_1 + 4x_2,\ x_2' = -2x_1 + 3x_2$. &nbsp; (b) $\;\vec x' = ${M(r`3 & -9 \\ 4 & -3`)}\vec x,\ \vec x(0) = ${M(r`2 \\ -4`)}$.`,
      steps: [
        { type: 'mcq', q: r`(a) $\lambda^2 - 2\lambda + 5 = 0$ gives…`, options: [r`$\lambda = 1 \pm 2i$`, r`$\lambda = -1 \pm 2i$`, r`$\lambda = 2 \pm i$`], answer: 0 },
        { type: 'learn', html: r`<h3>(a) Real and imaginary parts</h3>
          <p>For $\lambda = 1 + 2i$: $\vec v = ${M(r`2 \\ 1 + i`)}$. Then with $e^{2it} = \cos2t + i\sin2t$:</p>
          $$\vec ve^{\lambda t} = e^t${M(r`2\cos2t + 2i\sin2t \\ (\cos2t - \sin2t) + i(\cos2t + \sin2t)`)}$$
          <p>Both the real part and the imaginary part are real solutions:</p>
          $$\vec x = e^t\left[A${M(r`2\cos2t \\ \cos2t - \sin2t`)} + B${M(r`2\sin2t \\ \cos2t + \sin2t`)}\right]$$` },
        { type: 'input', q: r`(b) $\lambda^2 + 27 = 0$. Find the imaginary part $\beta$ of $\lambda = \pm\beta i$.`, prefix: r`$\beta =$`, num: 3 * Math.sqrt(3), tol: 0.005, show: r`$3\sqrt3$`, trail: r`(b) $\lambda = \pm3\sqrt3\,i$, $\vec v = ${M(r`3 \\ 1 - \sqrt3\,i`)}$` },
        { type: 'mcq', q: r`(b) Let $\omega = 3\sqrt3$. Expanding $(1 - \sqrt3i)(\cos\omega t + i\sin\omega t)$, the <b>real part</b> of $\vec ve^{i\omega t}$ is…`, options: [MM(r`3\cos\omega t \\ \cos\omega t + \sqrt3\sin\omega t`), MM(r`3\cos\omega t \\ \cos\omega t - \sqrt3\sin\omega t`), MM(r`3\cos\omega t \\ \sin\omega t - \sqrt3\cos\omega t`)], answer: 0,
          why: { 1: r`$(-\sqrt3i)(i\sin\omega t) = +\sqrt3\sin\omega t$, since $i^2 = -1$. Check it: $x_1' = -9\sqrt3\sin\omega t$ must equal $3x_1 - 9x_2$, and only the $+$ sign works.` },
          explain: r`🔎 <b>Slide check:</b> the slide's real part has $-\sqrt3\sin$ and its imaginary part has "$\cos + \sin$". Those vectors do not satisfy the system. The correct pair is: real part $${M(r`3\cos\omega t \\ \cos\omega t + \sqrt3\sin\omega t`)}$ and imaginary part $${M(r`3\sin\omega t \\ \sin\omega t - \sqrt3\cos\omega t`)}$. Some lines also print $\cos(\sqrt3t)$ for $\cos(3\sqrt3t)$.` },
        { type: 'input', q: r`(b) At $t = 0$: $A${M(r`3 \\ 1`)} + B${M(r`0 \\ -\sqrt3`)} = ${M(r`2 \\ -4`)}$. Find $A$.`, prefix: r`$A =$`, num: 2 / 3, show: r`$\frac23$` },
        { type: 'input', q: r`(b) Find $B$.`, prefix: r`$B =$`, num: 14 / (3 * Math.sqrt(3)), tol: 0.002, show: r`$\frac{14}{3\sqrt3} \approx 2.694$`, explain: r`$\frac23 - \sqrt3B = -4 \Rightarrow B = \frac{14}{3\sqrt3}$. This matches the slide's value of $B$, even though the slide's vectors had slips.` },
      ],
    },
    {
      id: 'w10-boss', type: 'boss', title: 'BOSS: The Station Core', desc: '3 hearts. 100 s per question.', hearts: 3, time: 100,
      steps: [
        { type: 'mcq', q: r`Reduce $\;y'' + 4y' + 3y = 0$ ($x_1 = y$, $x_2 = y'$). $A =$`, options: [MM(r`0 & 1 \\ -3 & -4`), MM(r`0 & 1 \\ 3 & 4`), MM(r`1 & 0 \\ -4 & -3`)], answer: 0 },
        { type: 'input', q: r`Eigenvalues of $${M(r`2 & 0 \\ 0 & -3`)}$:`, prefix: r`$\lambda =$`, set: [2, -3], show: r`$2,\ -3$`, explain: 'A diagonal matrix has its eigenvalues on the diagonal.' },
        { type: 'mcq', q: r`Eigenvector of $${M(r`2 & 1 \\ 1 & 2`)}$ for $\lambda = 3$:`, options: [MM(r`1 \\ 1`), MM(r`1 \\ -1`), MM(r`1 \\ 0`)], answer: 0, explain: r`$(A - 3I)\vec v = 0$: $-v_1 + v_2 = 0$` },
        { type: 'mcq', q: r`Eigenvalues $1 \pm 2i$ mean the solutions…`, options: ['spiral outward (oscillate and grow)', 'decay without oscillating', 'stay constant', 'spiral inward'], answer: 0, explain: r`$e^{t}$ grows and $\cos2t$, $\sin2t$ rotate.` },
        { type: 'mcq', q: r`A repeated eigenvalue with one eigenvector: $\vec x_2 =$`, options: [r`$\vec vte^{\lambda t} + \vec ue^{\lambda t}$ with $(A - \lambda I)\vec u = \vec v$`, r`$\vec ve^{2\lambda t}$`, r`$\vec ute^{\lambda t}$`], answer: 0 },
        { type: 'mcq', q: r`$W = \det X(t) = 7e^{3t}$ tells you…`, options: ['the two solutions are linearly independent', 'they are dependent', 'the system is non-homogeneous'], answer: 0 },
      ],
    },
  ],
  flashcards: [
    { id: 'f10-1', front: 'Reduction of order', back: r`$x_1 = y,\ x_2 = y', \dots$: an nth-order ODE becomes n first-order equations.` },
    { id: 'f10-2', front: 'Matrix form of a linear system', back: r`$\vec X' = A\vec X + g(t)$; homogeneous if $g = 0$.` },
    { id: 'f10-3', front: 'Eigenvalues', back: r`$\det(A - \lambda I) = 0$` },
    { id: 'f10-4', front: 'Distinct eigenvalues solution', back: r`$\vec x = c_1\vec v_1e^{\lambda_1t} + c_2\vec v_2e^{\lambda_2t}$` },
    { id: 'f10-5', front: 'Repeated eigenvalue (one eigenvector)', back: r`$\vec x_2 = \vec vte^{\lambda t} + \vec ue^{\lambda t}$, with $(A - \lambda I)\vec u = \vec v$` },
    { id: 'f10-6', front: 'Complex eigenvalues', back: r`Take $\vec ve^{\lambda t}$, expand with Euler's formula; the real and imaginary parts are two real solutions.` },
    { id: 'f10-7', front: 'Wronskian of a system', back: r`$W = \det X(t)$; $W \ne 0$ means independent.` },
  ],
};
