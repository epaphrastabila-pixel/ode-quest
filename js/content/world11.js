// WORLD 11 — Final Frontier. Aligned to MATH 251 Lectures Fourteen & Fifteen: non-homogeneous systems
// X' = AX + g(t), solved by undetermined coefficients and by variation of parameters x_p = X ∫ X⁻¹ g dt.
// The final boss mixes questions from every world.
const r = String.raw;
const M = (s) => r`\begin{pmatrix}` + s + r`\end{pmatrix}`;
const MM = (s) => `$${M(s)}$`;

export default {
  id: 'w11',
  num: 11,
  name: 'Final Frontier',
  icon: '🚀',
  color: '#ef4444',
  blurb: 'Non-homogeneous systems x = x_c + x_p, then the final boss: the whole course in one battle.',
  source: 'Lectures Fourteen & Fifteen: Non-Homogeneous Systems of Linear ODEs',
  levels: [
    {
      id: 'w11-1', type: 'quest', title: 'x = x_c + x_p', desc: 'The same idea as World 9, now with vectors.',
      steps: [
        { type: 'learn', html: r`<h3>Non-homogeneous systems</h3>
          $$\vec X' = A\vec X + g(t),\qquad g(t) \ne 0$$
          <p>The general solution is $\vec x = \vec x_c + \vec x_p$:</p>
          <ul><li>$\vec x_c = c_1\vec x_1 + c_2\vec x_2$ from the eigenvalues (World 10)</li><li>$\vec x_p$ by <b>undetermined coefficients</b> (guess with vector constants) or by <b>variation of parameters</b> $\;\vec x_p = X\int X^{-1}g\,dt$</li></ul>` },
        { type: 'mcq', q: r`For $g(t) = ${M(r`-8t \\ 2t + 3`)}$, the trial $\vec x_p$ is…`, options: [r`$\vec at + \vec b = ${M(r`a_1 \\ a_2`)}t + ${M(r`b_1 \\ b_2`)}$`, r`$\vec at$`, r`$\vec ae^{t}$`], answer: 0, explain: r`Linear in $t$ needs a vector slope $\vec a$ <b>and</b> a vector intercept $\vec b$.` },
        { type: 'mcq', q: r`For $g(t) = e^{2t}${M(r`6 \\ -1`)}$ (and 2 is not an eigenvalue), the trial is…`, options: [r`$\vec ce^{2t}$`, r`$\vec cte^{2t}$`, r`$\vec at + \vec b$`], answer: 0 },
        { type: 'mcq', q: r`In $\vec x_p = X\int X^{-1}g\,dt$, what is $X$?`, options: [r`The fundamental matrix: its columns are the homogeneous solutions $\vec x_1, \vec x_2$`, r`The coefficient matrix $A$`, r`The identity matrix`], answer: 0 },
      ],
    },
    {
      id: 'w11-2', type: 'puzzle', title: 'Slide Example 1: Undetermined Coefficients', desc: 'x₁′ = 4x₁ + 2x₂ − 8t, x₂′ = 3x₁ − x₂ + 2t + 3',
      problem: r`Solve $\;\vec x' = ${M(r`4 & 2 \\ 3 & -1`)}\vec x + ${M(r`-8t \\ 2t + 3`)}$.`,
      steps: [
        { type: 'mcq', q: r`$\vec x_c$ (from World 10):`, options: [r`$A${M(r`1 \\ -3`)}e^{-2t} + B${M(r`2 \\ 1`)}e^{5t}$`, r`$A${M(r`-1 \\ 1`)}e^{-t} + B${M(r`2 \\ 3`)}e^{4t}$`, r`$A${M(r`1 \\ 1`)}e^{-2t}$`], answer: 0, trail: r`$\vec x_c = A${M(r`1 \\ -3`)}e^{-2t} + B${M(r`2 \\ 1`)}e^{5t}$` },
        { type: 'learn', html: r`<h3>Substitute $\vec x_p = \vec at + \vec b$</h3>
          <p>$\vec x_p' = \vec a$, so $\;${M(r`a_1 \\ a_2`)} = ${M(r`4a_1 + 2a_2 - 8 \\ 3a_1 - a_2 + 2`)}t + ${M(r`4b_1 + 2b_2 \\ 3b_1 - b_2 + 3`)}$.</p>
          <p>Compare the $t$ terms: $\;4a_1 + 2a_2 = 8$ and $3a_1 - a_2 = -2$.<br>Compare the constants: $\;4b_1 + 2b_2 = a_1$ and $3b_1 - b_2 + 3 = a_2$.</p>` },
        { type: 'input', q: r`Solve for $a_1$.`, prefix: r`$a_1 =$`, num: 0.4, show: r`$\frac25$`, hint: r`From the second equation $a_2 = 3a_1 + 2$. Substitute into the first: $10a_1 + 4 = 8$.` },
        { type: 'input', q: r`$a_2 = ?$`, prefix: r`$a_2 =$`, num: 3.2, show: r`$\frac{16}{5}$`, trail: r`$\vec a = ${M(r`2/5 \\ 16/5`)}$` },
        { type: 'input', q: r`Now $4b_1 + 2b_2 = \frac25$ and $3b_1 - b_2 = \frac15$. Find $b_1$.`, prefix: r`$b_1 =$`, num: 0.08, show: r`$\frac{2}{25}$`, explain: r`$b_1 = \frac{2}{25}$ and $b_2 = \frac{1}{25}$ ✓ (slide)`, trail: r`$\boxed{\vec x = \vec x_c + ${M(r`2/5 \\ 16/5`)}t + ${M(r`2/25 \\ 1/25`)}}$` },
      ],
    },
    {
      id: 'w11-3', type: 'puzzle', title: 'Slide Example 2: Spot the Slip', desc: 'A = [4 2; 3 2], g = (2t, −4t)',
      problem: r`Solve $\;\vec x' = ${M(r`4 & 2 \\ 3 & 2`)}\vec x + ${M(r`2t \\ -4t`)}$.`,
      steps: [
        { type: 'mcq', q: r`First, $\vec x_c$. The eigenvalues of $${M(r`4 & 2 \\ 3 & 2`)}$ solve $\lambda^2 - 6\lambda + 2 = 0$, so…`, options: [r`$\lambda = 3 \pm \sqrt7$`, r`$\lambda = -1,\ 4$`, r`$\lambda = 2,\ 4$`], answer: 0,
          why: { 1: r`$-1$ and $4$ belong to $${M(r`1 & 2 \\ 3 & 2`)}$ (World 10). Check: the trace is 6 and the determinant is $8 - 6 = 2$.` },
          explain: r`🔎 <b>Slide check:</b> this example reuses $\vec x_c = A${M(r`-1 \\ 1`)}e^{-t} + B${M(r`2 \\ 3`)}e^{4t}$, which belongs to a different matrix. The correct one is $\vec x_c = c_1${M(r`2 \\ -1 + \sqrt7`)}e^{(3 + \sqrt7)t} + c_2${M(r`2 \\ -1 - \sqrt7`)}e^{(3 - \sqrt7)t}$.` },
        { type: 'learn', html: r`<h3>The particular part is still fine</h3>
          <p>$\vec x_p = \vec at + \vec b$ gives $\;4a_1 + 2a_2 + 2 = 0,\ 3a_1 + 2a_2 - 4 = 0,\ 4b_1 + 2b_2 = a_1,\ 3b_1 + 2b_2 = a_2$.</p>` },
        { type: 'input', q: r`Subtract the first two equations to find $a_1$.`, prefix: r`$a_1 =$`, num: -6, show: '-6', hint: r`$(4a_1 + 2a_2 + 2) - (3a_1 + 2a_2 - 4) = a_1 + 6 = 0$`, explain: r`$a_1 = -6$ and $a_2 = 11$` },
        { type: 'input', q: r`$4b_1 + 2b_2 = -6$ and $3b_1 + 2b_2 = 11$. Find $b_1$.`, prefix: r`$b_1 =$`, num: -17, show: '-17', explain: r`$b_1 = -17$ and $b_2 = 31$ ✓ (slide)` },
        { type: 'input', q: r`So the first component of $\vec x_p$ is…`, prefix: r`$x_{p,1} =$`, expr: '-6t - 17', vars: ['t'], show: r`$-6t - 17$`, trail: r`$\boxed{\vec x_p = ${M(r`-6 \\ 11`)}t + ${M(r`-17 \\ 31`)}}$` },
      ],
    },
    {
      id: 'w11-4', type: 'puzzle', title: 'Variation of Parameters for Systems', desc: 'Slide Example: A = [−5 1; 4 −2], g = e²ᵗ(6, −1)',
      problem: r`Solve $\;\vec x' = ${M(r`-5 & 1 \\ 4 & -2`)}\vec x + e^{2t}${M(r`6 \\ -1`)}$.`,
      steps: [
        { type: 'mcq', q: r`$\vec x_c = c_1${M(r`1 \\ 4`)}e^{-t} + c_2${M(r`-1 \\ 1`)}e^{-6t}$. The fundamental matrix $X$ is…`, options: [MM(r`e^{-t} & -e^{-6t} \\ 4e^{-t} & e^{-6t}`), MM(r`1 & -1 \\ 4 & 1`), MM(r`e^{-t} & 4e^{-t} \\ -e^{-6t} & e^{-6t}`)], answer: 0, explain: 'Each solution vector is a column.' },
        { type: 'input', q: r`$\det X = e^{-t}e^{-6t} + 4e^{-7t} = ?$`, prefix: r`$\det X =$`, expr: '5e^(-7t)', vars: ['t'], show: r`$5e^{-7t}$`, trail: r`$X^{-1} = ${M(r`\frac15e^{t} & \frac15e^{t} \\ -\frac45e^{6t} & \frac15e^{6t}`)}$` },
        { type: 'mcq', q: r`$X^{-1}g = ${M(r`\frac15e^{t}(6e^{2t} - e^{2t}) \\ \frac15e^{6t}(-24e^{2t} - e^{2t})`)} = ?$`, options: [MM(r`e^{3t} \\ -5e^{8t}`), MM(r`6e^{3t} \\ -5e^{8t}`), MM(r`e^{3t} \\ 5e^{8t}`)], answer: 0, explain: r`🔎 The slide's intermediate line shows "$6e^{3t}$" but then integrates $e^{3t}$ correctly.` },
        { type: 'mcq', q: r`$\int X^{-1}g\,dt = ?$`, options: [MM(r`\frac13e^{3t} \\ -\frac58e^{8t}`), MM(r`3e^{3t} \\ -40e^{8t}`), MM(r`\frac13e^{3t} \\ \frac58e^{8t}`)], answer: 0 },
        { type: 'input', q: r`$\vec x_p = X${M(r`\frac13e^{3t} \\ -\frac58e^{8t}`)} = e^{2t}${M(r`c_1 \\ c_2`)}$. Find $c_1 = \frac13 + \frac58$.`, prefix: r`$c_1 =$`, num: 23 / 24, show: r`$\frac{23}{24}$` },
        { type: 'input', q: r`And $c_2 = \frac43 - \frac58$.`, prefix: r`$c_2 =$`, num: 17 / 24, show: r`$\frac{17}{24}$`,
          explain: r`$\vec x_p = e^{2t}${M(r`23/24 \\ 17/24`)}$ ✓ (slide). Quick check by undetermined coefficients: $(2I - A)\vec c = ${M(r`6 \\ -1`)}$ gives the same $\vec c$.`, trail: r`$\boxed{\vec x = c_1${M(r`1 \\ 4`)}e^{-t} + c_2${M(r`-1 \\ 1`)}e^{-6t} + e^{2t}${M(r`23/24 \\ 17/24`)}}$` },
      ],
    },
    {
      id: 'w11-5', type: 'puzzle', title: 'Variation of Parameters with Resonance', desc: 'Slide Example: A = [4 −1; 5 −2], g = e⁻ᵗ(1, 2)',
      problem: r`Solve $\;\vec x' = ${M(r`4 & -1 \\ 5 & -2`)}\vec x + e^{-t}${M(r`1 \\ 2`)}$.`,
      steps: [
        { type: 'mcq', q: r`$\vec x_c = c_1${M(r`1 \\ 1`)}e^{3t} + c_2${M(r`1 \\ 5`)}e^{-t}$. Why is undetermined coefficients awkward here?`, options: [r`$e^{-t}$ already appears in $\vec x_c$ (resonance), so the trial needs $t$ terms`, 'The matrix is singular', 'g is not continuous'], answer: 0, explain: 'Variation of parameters handles this automatically.' },
        { type: 'input', q: r`$X = ${M(r`e^{3t} & e^{-t} \\ e^{3t} & 5e^{-t}`)}$. Find $\det X$.`, prefix: r`$\det X =$`, expr: '4e^(2t)', vars: ['t'], show: r`$4e^{2t}$` },
        { type: 'mcq', q: r`So $X^{-1} = \frac{1}{4e^{2t}}${M(r`5e^{-t} & -e^{-t} \\ -e^{3t} & e^{3t}`)} =$…`, options: [MM(r`\frac54e^{-3t} & -\frac14e^{-3t} \\ -\frac14e^{t} & \frac14e^{t}`), MM(r`\frac54e^{-3t} & \frac14e^{-3t} \\ -\frac14e^{t} & \frac14e^{t}`)], answer: 0,
          why: { 1: r`The top-right entry must be negative: swap the diagonal, <b>negate</b> the off-diagonal, then divide by $\det X$.` },
          explain: r`🔎 <b>Slide check:</b> the slide prints $+\frac14e^{-3t}$ in the top-right of $X^{-1}$. It should be $-\frac14e^{-3t}$ (check that $XX^{-1} = I$). This slip changes the final answer.` },
        { type: 'mcq', q: r`$X^{-1}g = ${M(r`\frac54e^{-4t} - \frac24e^{-4t} \\ -\frac14 + \frac24`)} = ?$`, options: [MM(r`\frac34e^{-4t} \\ \frac14`), MM(r`\frac74e^{-4t} \\ \frac14`), MM(r`\frac34e^{-4t} \\ \frac34`)], answer: 0, trail: r`$\int X^{-1}g\,dt = ${M(r`-\frac{3}{16}e^{-4t} \\ \frac t4`)}$` },
        { type: 'input', q: r`$\vec x_p = X${M(r`-\frac{3}{16}e^{-4t} \\ \frac t4`)}$. Write its <b>first</b> component.`, prefix: r`$x_{p,1} =$`, expr: 'e^(-t)*(-3/16 + t/4)', vars: ['t'], show: r`$e^{-t}\left(-\frac{3}{16} + \frac t4\right)$` },
        { type: 'input', q: r`And the <b>second</b> component.`, prefix: r`$x_{p,2} =$`, expr: 'e^(-t)*(-3/16 + 5t/4)', vars: ['t'], show: r`$e^{-t}\left(-\frac{3}{16} + \frac{5t}{4}\right)$`,
          explain: r`Substitute back and check: $\vec x_p' = A\vec x_p + g$ ✓. (With the slide's $-\frac{7}{16}$ this check fails.)`,
          trail: r`$\boxed{\vec x = c_1${M(r`1 \\ 1`)}e^{3t} + c_2${M(r`1 \\ 5`)}e^{-t} + e^{-t}${M(r`-\frac{3}{16} + \frac t4 \\ -\frac{3}{16} + \frac{5t}{4}`)}}$` },
      ],
    },
    {
      id: 'w11-boss', type: 'boss', title: 'FINAL BOSS: The Whole Course', desc: 'Every world in one battle. 4 hearts. 120 s per question.', hearts: 4, time: 120,
      steps: [
        { type: 'mcq', q: r`(World 1) Order and degree of $\;\left(\frac{d^2y}{dx^2}\right)^3 + \frac{dy}{dx} = x$:`, options: ['Order 2, degree 3', 'Order 3, degree 2', 'Order 2, degree 1'], answer: 0 },
        { type: 'mcq', q: r`(World 2) How many conditions does a 2nd-order IVP need?`, options: ['2, both at the same point', '2, at different points', '1'], answer: 0, explain: 'Conditions at different points make a BVP.' },
        { type: 'mcq', q: r`(World 4) $\frac{dy}{dx} = \frac{x + y}{x}$ is solved by…`, options: [r`$y = vx$ (homogeneous)`, 'Exactness', 'Bernoulli'], answer: 0 },
        { type: 'input', q: r`(World 5) Integrating factor of $\;y' + \frac2ty = t$:`, prefix: r`$\mu =$`, expr: 't^2', vars: ['t'], show: r`$t^2$` },
        { type: 'mcq', q: r`(World 6) $\;(2xy + 3)dx + (x^2 - 1)dy = 0$ is…`, options: [r`exact, with solution $x^2y + 3x - y = c$`, 'not exact', r`exact, with solution $x^2y = c$`], answer: 0 },
        { type: 'mcq', q: r`(World 7) $L = 1$, $R = 2$, $C = 1$, free circuit:`, options: ['critically damped', 'overdamped', 'underdamped'], answer: 0, explain: r`$R^2 = 4 = \frac{4L}{C}$` },
        { type: 'input', q: r`(World 8) $y'' - 2y' + y = 0,\ y(0) = 1,\ y'(0) = 3$.`, prefix: r`$y =$`, expr: '(1 + 2t)*e^t', vars: ['t'], show: r`$(1 + 2t)e^t$`, verify: { order: 2, v: 't', de: (t, y, d1, d2) => d2 - 2 * d1 + y, conds: [[0, 0, 1], [0, 1, 3]] } },
        { type: 'mcq', q: r`(World 9) Trial for $\;y'' + y = \sin t$:`, options: [r`$t(A\cos t + B\sin t)$`, r`$A\sin t$`, r`$A\cos t + B\sin t$`], answer: 0 },
        { type: 'mcq', q: r`(World 10) Eigenvalues of $${M(r`0 & 1 \\ -4 & 0`)}$:`, options: [r`$\pm 2i$`, r`$\pm 2$`, r`$0, 4$`], answer: 0, explain: r`$\lambda^2 + 4 = 0$` },
        { type: 'mcq', q: r`(World 11) For $\vec x' = A\vec x + ${M(r`1 \\ 0`)}$ with $A$ invertible, a constant particular solution is…`, options: [r`$\vec x_p = -A^{-1}${M(r`1 \\ 0`)}$`, r`$\vec x_p = A${M(r`1 \\ 0`)}$`, r`$\vec x_p = \vec 0$`], answer: 0, explain: r`$\vec 0 = A\vec x_p + \vec g \Rightarrow \vec x_p = -A^{-1}\vec g$` },
      ],
    },
  ],
  flashcards: [
    { id: 'f11-1', front: 'Non-homogeneous system: general solution', back: r`$\vec x = \vec x_c + \vec x_p$` },
    { id: 'f11-2', front: 'Undetermined coefficients for g = (linear in t)', back: r`$\vec x_p = \vec at + \vec b$; compare the $t$ and constant terms.` },
    { id: 'f11-3', front: 'Variation of parameters (systems)', back: r`$\vec x_p = X\int X^{-1}g\,dt$, where $X$ is the fundamental matrix.` },
    { id: 'f11-4', front: r`Inverse of a 2×2 matrix`, back: r`$${M(r`a & b \\ c & d`)}^{-1} = \frac{1}{ad - bc}${M(r`d & -b \\ -c & a`)}$` },
    { id: 'f11-5', front: 'Fundamental matrix X', back: r`Columns are the independent homogeneous solutions $\vec x_1(t), \vec x_2(t)$.` },
  ],
};
