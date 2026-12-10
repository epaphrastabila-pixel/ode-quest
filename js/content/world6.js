// WORLD 6 — Exact Fortress. Aligned to MATH 251 Lecture Five:
// total differential, exactness test M_y = N_x, the solving procedure, slide Examples 1–3 and the exercise,
// non-exact equations and integrating factors μ(x), μ(y), and integrating factors by inspection.
const r = String.raw;

export default {
  id: 'w6',
  num: 6,
  name: 'Exact Fortress',
  icon: '🏰',
  color: '#f472b6',
  blurb: 'Exact equations: when M dx + N dy is the total differential of some f(x, y). How to test it, solve it, and how to make a non-exact equation exact.',
  source: 'Lecture Five: Exact and Non-Exact Differential Equations',
  levels: [
    {
      id: 'w6-1', type: 'quest', title: 'The Exactness Test', desc: 'Is M dx + N dy a total differential?',
      steps: [
        { type: 'learn', html: r`<h3>Total differential</h3>
          <p>For a function $f(x, y)$:</p>
          $$df = \frac{\partial f}{\partial x}dx + \frac{\partial f}{\partial y}dy$$
          <p>Along a level curve $f(x, y) = c$ we have $df = 0$. So <b>the curves $f = c$ solve</b> $f_x\,dx + f_y\,dy = 0$.</p>
          <p>So if $M = \frac{\partial f}{\partial x}$ and $N = \frac{\partial f}{\partial y}$, then $M\,dx + N\,dy = 0$ is <b>exact</b>, and its solution is $f(x, y) = c$.</p>` },
        { type: 'learn', html: r`<h3>The test (Clairaut)</h3>
          <p>Mixed partial derivatives are equal: $f_{xy} = f_{yx}$. That gives the test:</p>
          $$\boxed{\frac{\partial M}{\partial y} = \frac{\partial N}{\partial x}} \;\Rightarrow\; \text{exact}$$
          <p class="tip">💡 Differentiate $M$ (the $dx$ partner) with respect to <b>$y$</b>, and $N$ (the $dy$ partner) with respect to <b>$x$</b>. It's a criss-cross!</p>` },
        { type: 'input', q: r`<em>Slide Example 1:</em> $M = 2xy - 9x^2$. Find $\frac{\partial M}{\partial y}$.`, prefix: r`$M_y =$`, expr: '2*x', vars: ['x', 'y'], show: r`$2x$`, hint: r`Treat $x$ as a constant: $-9x^2$ disappears.`, explain: r`$M_y = 2x$` },
        { type: 'mcq', q: r`The slide writes "$\frac{\partial M}{\partial x} = 2x$" for $M = 2xy - 9x^2$. What is actually being computed?`, options: [r`$\frac{\partial M}{\partial y} = 2x$. The label is a typo`, r`$\frac{\partial M}{\partial x} = 2x$ is correct`, r`$\frac{\partial M}{\partial x} = 2y$`], answer: 0,
          why: { 1: r`$\frac{\partial M}{\partial x} = 2y - 18x$, not $2x$. The test needs $M_y$ anyway.`, 2: r`$\frac{\partial M}{\partial x} = 2y - 18x$, and it isn't what the test needs.` },
          explain: r`The exactness test compares $M_y$ with $N_x$. Here $M_y = 2x = N_x$ ✓` },
        { type: 'sort', q: r`Exact or not? (Test $M_y = N_x$.)`, buckets: ['Exact', 'Not exact'],
          items: [[r`$(2xy - 9x^2)dx + (2y + x^2 + 1)dy = 0$`, 0], [r`$(3xy + y^2)dx + (x^2 + xy)dy = 0$`, 1], [r`$(2xy^2 + 4)dx + (2x^2y - 6)dy = 0$`, 0], [r`$y\,dx - x\,dy = 0$`, 1], [r`$e^x\sin y\,dx + e^x\cos y\,dy = 0$`, 0], [r`$(x + y)dx + (x - y)dy = 0$`, 0]],
          explain: r`$(3xy + y^2)$: $M_y = 3x + 2y$ but $N_x = 2x + y$, so not exact. $y\,dx - x\,dy$: $M_y = 1$ but $N_x = -1$, so not exact.` },
      ],
    },
    {
      id: 'w6-2', type: 'puzzle', title: 'Slide Example 1', desc: '2xy − 9x² + (2y + x² + 1)y′ = 0, y(0) = −3',
      problem: r`Solve $\;2xy - 9x^2 + (2y + x^2 + 1)\frac{dy}{dx} = 0,\quad y(0) = -3$.`,
      steps: [
        { type: 'mcq', q: r`$M_y = 2x$ and $N_x = 2x$. Now integrate $M$ with respect to $x$:`, options: [r`$f = x^2y - 3x^3 + h(y)$`, r`$f = x^2y - 3x^3 + c$`, r`$f = 2y - 18x + h(y)$`, r`$f = xy^2 - 9x^2y + h(x)$`], answer: 0,
          why: { 1: r`The "constant" of integrating with respect to $x$ can depend on $y$. Write $h(y)$!` },
          explain: r`$\int(2xy - 9x^2)dx = x^2y - 3x^3 + h(y)$`, trail: r`$f = x^2y - 3x^3 + h(y)$` },
        { type: 'input', q: r`Differentiate with respect to $y$ and set it equal to $N$: $\;x^2 + h'(y) = 2y + x^2 + 1$. Find $h'(y)$.`, prefix: r`$h'(y) =$`, expr: '2*y + 1', vars: ['y'], show: r`$2y + 1$`, hint: r`Cancel $x^2$ from both sides.`, explain: r`$h'(y) = 2y + 1$. It contains only $y$, which confirms the method worked.`, trail: r`$h'(y) = 2y + 1 \Rightarrow h = y^2 + y$` },
        { type: 'mcq', q: 'So the general solution is…', options: [r`$y^2 + (x^2 + 1)y - 3x^3 = c$`, r`$x^2y - 3x^3 = c$`, r`$y^2 + y = c$`, r`$2xy - 9x^2 = c$`], answer: 0, explain: r`$f = x^2y - 3x^3 + y^2 + y = y^2 + (x^2 + 1)y - 3x^3$`, trail: r`$y^2 + (x^2 + 1)y - 3x^3 = c$` },
        { type: 'input', q: r`Apply $y(0) = -3$. What is $c$ in $\;y^2 + (x^2 + 1)y - 3x^3 = c$?`, prefix: r`$c =$`, num: 6, show: '6', hint: r`$(-3)^2 + (1)(-3) - 0$`, explain: r`$9 - 3 = 6$. (The slide writes it as $\dots + c = 0$ with $c = -6$. That is the same thing.)`, trail: r`$y^2 + (x^2 + 1)y - 3x^3 - 6 = 0$` },
        { type: 'input', q: r`⭐ Bonus: solve the quadratic in $y$ for an <b>explicit</b> solution. Choose the root with $y(0) = -3$.`, prefix: r`$y =$`, expr: '(-(x^2+1) - sqrt((x^2+1)^2 + 12*x^3 + 24))/2', vars: ['x'], ranges: { x: [-1, 2] }, show: r`$\frac{-(x^2+1) - \sqrt{(x^2+1)^2 + 12x^3 + 24}}{2}$`,
          hint: r`Quadratic formula with $a = 1$, $b = x^2 + 1$, $c = -(3x^3 + 6)$. At $x = 0$: $\frac{-1 \pm 5}{2}$ gives $2$ or $-3$, so take the minus sign.`,
          explain: r`$y = \frac{-(x^2+1) - \sqrt{(x^2+1)^2 + 4(3x^3 + 6)}}{2}$`, trail: r`$\boxed{y^2 + (x^2+1)y - 3x^3 - 6 = 0}$`,
          verify: { order: 1, de: (x, y, d1) => 2 * x * y - 9 * x * x + (2 * y + x * x + 1) * d1, conds: [[0, 0, -3]], at: [-1, 0, 0.7, 1.5] } },
      ],
    },
    {
      id: 'w6-3', type: 'puzzle', title: 'Slide Example 2', desc: '2xy² + 4 = 2(3 − x²y)y′, y(−1) = 8',
      problem: r`Solve $\;2xy^2 + 4 = 2(3 - x^2y)\frac{dy}{dx},\quad y(-1) = 8$.`,
      steps: [
        { type: 'mcq', q: r`Bring everything to one side in the form $M + N y' = 0$. What is $N$?`, options: [r`$2x^2y - 6$`, r`$2(3 - x^2y)$`, r`$6 - 2x^2y$`, r`$2xy^2 + 4$`], answer: 0,
          why: { 1: 'Moving it to the left flips its sign.', 2: r`That is $-N$. Moving it to the left flips the sign: $-(6 - 2x^2y) = 2x^2y - 6$.` },
          explain: r`$2xy^2 + 4 + 2(x^2y - 3)y' = 0$, so $N = 2x^2y - 6$.`, trail: r`$M = 2xy^2 + 4,\ N = 2x^2y - 6$` },
        { type: 'input', q: r`Exactness check: find $M_y$.`, prefix: r`$M_y =$`, expr: '4*x*y', vars: ['x', 'y'], show: r`$4xy$`, explain: r`$M_y = 4xy = N_x$, so the equation is exact ✓`, trail: r`$M_y = N_x = 4xy$ ✓` },
        { type: 'mcq', q: r`This time integrate $N$ with respect to $y$:`, options: [r`$f = x^2y^2 - 6y + h(x)$`, r`$f = x^2y^2 - 6y + h(y)$`, r`$f = 2x^2 - 6 + h(x)$`], answer: 0, why: { 1: 'Integrating with respect to y, the unknown function depends on x.' }, explain: r`$\int(2x^2y - 6)dy = x^2y^2 - 6y + h(x)$`, trail: r`$f = x^2y^2 - 6y + h(x)$` },
        { type: 'input', q: r`$f_x = 2xy^2 + h'(x)$ must equal $M = 2xy^2 + 4$. Find $h'(x)$.`, prefix: r`$h'(x) =$`, num: 4, show: '4', explain: r`$h'(x) = 4 \Rightarrow h = 4x$`, trail: r`$x^2y^2 - 6y + 4x = c$` },
        { type: 'input', q: r`Apply $y(-1) = 8$: $\;(1)(64) - 48 - 4 = c$. Find $c$.`, prefix: r`$c =$`, num: 12, show: '12', explain: r`$c = 12$, so $x^2y^2 - 6y + 4x - 12 = 0$ ✓ (slide answer)`, trail: r`$\boxed{x^2y^2 - 6y + 4x - 12 = 0}$` },
      ],
    },
    {
      id: 'w6-4', type: 'puzzle', title: 'Lecture Exercise', desc: 'An exact IVP with a log, y(5) = 0',
      problem: r`Solve $\;\left(\frac{2ty}{t^2 + 1} - 2t\right) - \left(2 - \ln(t^2 + 1)\right)\frac{dy}{dt} = 0,\quad y(5) = 0$.`,
      steps: [
        { type: 'mcq', q: r`With $M = \frac{2ty}{t^2+1} - 2t$ and $N = \ln(t^2 + 1) - 2$, is it exact?`, options: [r`Yes: $M_y = \frac{2t}{t^2+1} = N_t$`, 'No', r`Only if $t > 0$`], answer: 0, explain: r`$\frac{d}{dt}\ln(t^2+1) = \frac{2t}{t^2+1}$ ✓`, trail: r`$M_y = N_t = \frac{2t}{t^2 + 1}$ ✓` },
        { type: 'mcq', q: r`Integrating $N$ with respect to $y$ and matching $M$ gives…`, options: [r`$f = y\ln(t^2+1) - 2y - t^2$`, r`$f = y\ln(t^2+1) - t^2$`, r`$f = \ln(t^2+1) - 2y$`], answer: 0, explain: r`$\int N\,dy = y\ln(t^2+1) - 2y + h(t)$. Then $f_t = \frac{2ty}{t^2+1} + h' = M$ gives $h' = -2t$, so $h = -t^2$.`, trail: r`$y\ln(t^2+1) - 2y - t^2 = c$` },
        { type: 'input', q: r`Apply $y(5) = 0$. Find $c$.`, prefix: r`$c =$`, num: -25, show: '-25', explain: r`$0 - 0 - 25 = c$`, trail: r`$c = -25$` },
        { type: 'input', q: r`This one can be solved explicitly for $y$! Write $y(t)$.`, prefix: r`$y =$`, expr: '(t^2 - 25)/(ln(t^2+1) - 2)', vars: ['t'], ranges: { t: [3, 6] }, show: r`$\frac{t^2 - 25}{\ln(t^2 + 1) - 2}$`,
          hint: r`$y\left(\ln(t^2+1) - 2\right) = t^2 - 25$`, explain: r`$y = \frac{t^2 - 25}{\ln(t^2+1) - 2}$. Valid for $t > \sqrt{e^2 - 1} \approx 2.53$, where the denominator is positive.`,
          trail: r`$\boxed{y = \frac{t^2 - 25}{\ln(t^2+1) - 2}}$`,
          verify: { order: 1, v: 't', de: (t, y, d1) => (2 * t * y) / (t * t + 1) - 2 * t + (Math.log(t * t + 1) - 2) * d1, conds: [[5, 0, 0]], at: [3, 4, 5, 6] } },
      ],
    },
    {
      id: 'w6-5', type: 'quest', title: 'Making It Exact', desc: 'Integrating factors μ(x) and μ(y).',
      steps: [
        { type: 'learn', html: r`<h3>Non-exact? Multiply by μ</h3>
          <p>If $M_y \ne N_x$, look for $\mu$ so that $\mu M\,dx + \mu N\,dy = 0$ <b>is</b> exact.</p>
          <p><b>μ depending on x only:</b> if $\;\xi = \frac{M_y - N_x}{N}\;$ depends on $x$ alone, then $\mu(x) = e^{\int\xi(x)dx}$.</p>
          <p><b>μ depending on y only:</b> if $\;\psi = \frac{N_x - M_y}{M}\;$ depends on $y$ alone, then $\mu(y) = e^{\int\psi(y)dy}$.</p>
          <p class="tip">💡 Note the order flips: for μ(x) it is $M_y - N_x$ over $N$, and for μ(y) it is $N_x - M_y$ over $M$.</p>` },
        { type: 'input', q: r`<em>Slide Example 3:</em> $(3xy + y^2) + (x^2 + xy)y' = 0$. Compute $\xi = \frac{M_y - N_x}{N}$ and simplify.`, prefix: r`$\xi =$`, expr: '1/x', vars: ['x', 'y'], show: r`$\frac{1}{x}$`,
          hint: r`$M_y - N_x = (3x + 2y) - (2x + y) = x + y$, and $N = x(x + y)$.`, explain: r`$\frac{x + y}{x(x + y)} = \frac{1}{x}$. It depends on $x$ only, so μ(x) works!` },
        { type: 'input', q: r`So $\mu(x) = e^{\int\frac{1}{x}dx} = ?$`, prefix: r`$\mu =$`, expr: 'x', vars: ['x'], show: r`$x$`, explain: r`$e^{\ln x} = x$` },
        { type: 'mcq', q: r`Which test would you use if $\frac{N_x - M_y}{M}$ simplifies to $\frac{2}{y}$?`, options: [r`$\mu(y) = e^{\int\frac{2}{y}dy} = y^2$`, r`$\mu(x) = x^2$`, r`$\mu = \frac{2}{y}$`, 'No integrating factor exists'], answer: 0, explain: r`It depends on $y$ only, so $\mu(y) = e^{2\ln y} = y^2$.` },
      ],
    },
    {
      id: 'w6-6', type: 'puzzle', title: 'Slide Example 3', desc: '(3xy + y²) + (x² + xy)y′ = 0',
      problem: r`Solve $\;(3xy + y^2) + (x^2 + xy)\frac{dy}{dx} = 0$.`,
      steps: [
        { type: 'mcq', q: r`$M_y = 3x + 2y$ and $N_x = 2x + y$. So…`, options: ['Not exact. Find an integrating factor', 'Exact', 'Separable'], answer: 0, explain: 'They differ, so it is not exact.', trail: r`$M_y \ne N_x$, not exact` },
        { type: 'mcq', q: r`Multiply by $\mu = x$. The new equation is…`, options: [r`$(3x^2y + xy^2) + (x^3 + x^2y)y' = 0$`, r`$(3xy + y^2) + x(x^2 + xy)y' = 0$`, r`$(3x^2y + xy^2) + (x^2 + xy)y' = 0$`], answer: 0, explain: r`Multiply <b>both</b> $M$ and $N$. Now $M_y = 3x^2 + 2xy = N_x$ ✓ Exact!`, trail: r`$(3x^2y + xy^2)\,dx + (x^3 + x^2y)\,dy = 0$, exact` },
        { type: 'mcq', q: r`Integrate the new $M$ with respect to $x$:`, options: [r`$x^3y + \frac12x^2y^2 + \psi(y)$`, r`$x^3y + xy^2 + \psi(y)$`, r`$3x^2 + 2xy + \psi(y)$`], answer: 0, explain: r`$\int 3x^2y\,dx = x^3y$ and $\int xy^2\,dx = \frac{x^2y^2}{2}$`, trail: r`$f = x^3y + \frac12x^2y^2 + \psi(y)$` },
        { type: 'mcq', q: r`$f_y = x^3 + x^2y + \psi'(y)$ must equal $N = x^3 + x^2y$. So $\psi$ is…`, options: [r`a constant ($\psi' = 0$)`, r`$y^2$`, r`$x^3$`], answer: 0, explain: r`$\psi'(y) = 0$, so $\psi = $ constant.`, trail: r`$\boxed{x^3y + \frac12x^2y^2 = c}$` },
      ],
    },
    {
      id: 'w6-7', type: 'quest', title: 'Integrating Factors by Inspection', desc: 'Spot the exact group.',
      steps: [
        { type: 'learn', html: r`<h3>Recognise these groups</h3>
          <table class="models">
          <tr><td>$\frac{x\,dy - y\,dx}{x^2}$</td><td>$= d\!\left(\frac{y}{x}\right)$</td></tr>
          <tr><td>$\frac{y\,dx - x\,dy}{y^2}$</td><td>$= d\!\left(\frac{x}{y}\right)$</td></tr>
          <tr><td>$\frac{x\,dy - y\,dx}{xy}$</td><td>$= d\!\left(\ln\frac{y}{x}\right)$</td></tr>
          <tr><td>$\frac{x\,dy - y\,dx}{x^2 + y^2}$</td><td>$= d\!\left(\tan^{-1}\frac{y}{x}\right)$</td></tr>
          <tr><td>$\frac{y\,dx + x\,dy}{xy}$</td><td>$= d\left(\ln(xy)\right)$</td></tr>
          <tr><td>$x\,dx + y\,dy$</td><td>$= \frac12 d(x^2 + y^2)$</td></tr></table>
          <p class="tip">🔎 Slide check: Observation 1 prints "$x\,dy + y\,dy$". It should be $x\,dx + y\,dy = \frac12d(x^2 + y^2)$.</p>` },
        { type: 'mcq', q: r`Solve $\;x\,dy - y\,dx = 0$ by dividing by $x^2$.`, options: [r`$y = cx$`, r`$y = x^2 + c$`, r`$xy = c$`, r`$y = ce^x$`], answer: 0, explain: r`$d\!\left(\frac{y}{x}\right) = 0 \Rightarrow \frac{y}{x} = c$` },
        { type: 'input', q: r`Solve $\;x\,dy - y\,dx = x^2\,dx$. (Divide by $x^2$; take the constant as $c = 0.7$ to type it.)`, prefix: r`$y =$`, expr: 'x^2 + 0.7*x', vars: ['x'], show: r`$x^2 + cx$ (here $x^2 + 0.7x$)`,
          hint: r`$d\!\left(\frac{y}{x}\right) = dx \Rightarrow \frac{y}{x} = x + c$`, explain: r`$\frac{y}{x} = x + c \Rightarrow y = x^2 + cx$`,
          verify: { order: 1, de: (x, y, d1) => x * d1 - y - x * x, conds: [] } },
        { type: 'mcq', q: r`Which integrating factor makes $\;y\,dx + x\,dy = 0$ an exact $d(\ln xy)$?`, options: [r`$\frac{1}{xy}$`, r`$\frac{1}{x^2}$`, r`$x^2 + y^2$`, r`$e^x$`], answer: 0, explain: r`$\frac{y\,dx + x\,dy}{xy} = \frac{dx}{x} + \frac{dy}{y} = d(\ln xy)$. (Of course $y\,dx + x\,dy = d(xy)$ is already exact too!)` },
      ],
    },
    {
      id: 'w6-boss', type: 'boss', title: 'BOSS: The Fortress Guardian', desc: '3 hearts. 90 s per question. Includes the Lecture 5 quiz!', hearts: 3, time: 90,
      steps: [
        { type: 'mcq', q: r`Is $\;(2x + y)\,dx + (x + 2y)\,dy = 0$ exact?`, options: ['Yes', 'No'], answer: 0, explain: r`$M_y = 1 = N_x$` },
        { type: 'mcq', q: r`Its solution is…`, options: [r`$x^2 + xy + y^2 = c$`, r`$x^2 + y^2 = c$`, r`$2x + y = c$`], answer: 0, explain: r`$\int(2x + y)dx = x^2 + xy + h(y)$. Then $h' = 2y$, so $h = y^2$.` },
        { type: 'input', q: r`For $\;y\,dx + (x^2y - x)\,dy = 0$: compute $\psi = \frac{N_x - M_y}{M}$ or $\xi = \frac{M_y - N_x}{N}$. Which one depends on one variable only? Enter it.`, expr: '-2/x', vars: ['x', 'y'], show: r`$\xi = \frac{M_y - N_x}{N} = \frac{1 - (2xy - 1)}{x(xy - 1)} = -\frac{2}{x}$`,
          hint: r`$M_y = 1$, $N_x = 2xy - 1$. Try $\xi$: $\frac{2 - 2xy}{x(xy - 1)}$.`, explain: r`$\xi = -\frac{2}{x}$, so $\mu = x^{-2}$.` },
        { type: 'mcq', q: r`Lecture 5 quiz (1): to make $\frac{dy}{dx} = \frac{2x + y - 5}{x - 2y + 4}$ homogeneous, shift the origin to…`, options: [r`$\left(\frac65, \frac{13}{5}\right)$`, r`$(5, -4)$`, r`$(0, 0)$`, r`$(1, 3)$`], answer: 0,
          explain: r`Solve $2x + y = 5$ and $x - 2y = -4$: $x = \frac65$, $y = \frac{13}{5}$. Then $x = X + \frac65$, $y = Y + \frac{13}{5}$ gives $\frac{dY}{dX} = \frac{2X + Y}{X - 2Y}$.` },
        { type: 'mcq', q: r`Lecture 5 quiz (2): to make $\frac{dy}{dx} + y = xy^2$ linear, use…`, options: [r`$z = y^{-1}$, giving $z' - z = -x$`, r`$z = y^2$`, r`$y = vx$`, r`$z = x + y$`], answer: 0, explain: r`Bernoulli with $n = 2$: $z = y^{1-2}$ and $(1-n) = -1$.` },
        { type: 'mcq', q: r`Integrating factor that turns $x\,dy - y\,dx$ into $d(\tan^{-1}\frac{y}{x})$:`, options: [r`$\frac{1}{x^2 + y^2}$`, r`$\frac{1}{x^2}$`, r`$\frac{1}{xy}$`], answer: 0, explain: 'From the inspection table.' },
        { type: 'mcq', q: r`For an exact equation, integrating $M$ with respect to $x$ gives $f = F(x,y) + h(y)$. Why $h(y)$ and not just $c$?`, options: ['Anything depending only on y vanishes when you differentiate with respect to x', 'It is a typo', 'Because N depends on y'], answer: 0, explain: r`$\frac{\partial}{\partial x}h(y) = 0$, so it is invisible to $\int\cdots dx$ and must be recovered by matching $f_y = N$.` },
      ],
    },
  ],
  flashcards: [
    { id: 'f6-1', front: 'Exact equation', back: r`$M\,dx + N\,dy = 0$ with $M = f_x$, $N = f_y$ for some $f$. The solution is $f(x, y) = c$.` },
    { id: 'f6-2', front: 'Exactness test', back: r`$\frac{\partial M}{\partial y} = \frac{\partial N}{\partial x}$ (criss-cross).` },
    { id: 'f6-3', front: 'Solving an exact equation', back: r`$f = \int M\,dx + h(y)$, then set $f_y = N$ to find $h'(y)$, integrate, and write $f = c$.` },
    { id: 'f6-4', front: 'Integrating factor μ(x)', back: r`If $\xi = \frac{M_y - N_x}{N}$ depends on $x$ only: $\mu = e^{\int\xi\,dx}$.` },
    { id: 'f6-5', front: 'Integrating factor μ(y)', back: r`If $\psi = \frac{N_x - M_y}{M}$ depends on $y$ only: $\mu = e^{\int\psi\,dy}$.` },
    { id: 'f6-6', front: r`$\frac{x\,dy - y\,dx}{x^2}$`, back: r`$d\!\left(\frac{y}{x}\right)$` },
    { id: 'f6-7', front: r`$\frac{x\,dy - y\,dx}{x^2 + y^2}$`, back: r`$d\!\left(\tan^{-1}\frac{y}{x}\right)$` },
    { id: 'f6-8', front: 'Total differential', back: r`$df = f_x\,dx + f_y\,dy$` },
  ],
};
