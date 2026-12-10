// WORLD 5 — Integrating Factor Tower. Aligned to Dr F. A. Wireko, MATH 251 Lecture Four:
// linear first-order ODEs by integrating factor, Bernoulli equations, partial derivatives (prep for exact ODEs).
const r = String.raw;

export default {
  id: 'w5',
  num: 5,
  name: 'Integrating Factor Tower',
  icon: '🗼',
  color: '#a78bfa',
  blurb: 'Linear first-order ODEs solved with the magic multiplier μ(t), Bernoulli equations, and partial derivatives (your key to Exact Fortress).',
  source: 'Lecture Four: Integrating Factor, Bernoulli, Partial Derivatives',
  levels: [
    {
      id: 'w5-1', type: 'quest', title: 'The Magic Multiplier μ(t)', desc: 'Why multiplying by μ makes the equation integrable.',
      steps: [
        { type: 'learn', html: r`<h3>Linear first-order ODE</h3>
          $$\frac{dy}{dt} + p(t)\,y = g(t)$$
          <p>Multiply by an <b>integrating factor</b> $\mu(t)$ chosen so that $\mu' = \mu\,p$. Then the left side becomes a <b>product rule</b>:</p>
          $$\mu y' + \mu' y = (\mu y)' \quad\Rightarrow\quad (\mu y)' = \mu g$$
          <p>Solving $\frac{\mu'}{\mu} = p$ gives $(\ln\mu)' = p$, so</p>
          $$\boxed{\mu(t) = e^{\int p(t)\,dt}} \qquad y(t) = \frac{\int\mu g\,dt + c}{\mu}$$` },
        { type: 'learn', html: r`<h3>The 5-step recipe (from the slides)</h3>
          <ol><li>Put the DE in the form $y' + p(t)y = g(t)$. <b>The coefficient of $y'$ must be 1!</b></li>
          <li>Find $\mu(t) = e^{\int p\,dt}$.</li>
          <li>Multiply through by $\mu$ and write the left side as $(\mu y)'$.</li>
          <li>Integrate both sides, and don't forget $+c$.</li>
          <li>Solve for $y(t)$.</li></ol>` },
        { type: 'mcq', q: r`What is the FIRST thing to do with $\;t\,y' + 2y = t^2 - t + 1$?`, options: [r`Divide by $t$ so $y'$ has coefficient 1`, r`Find $\mu = e^{\int 2\,dt}$`, 'Integrate both sides', r`Multiply by $t$`], answer: 0,
          why: { 1: r`Not yet! $p(t)$ is only read off after $y'$ stands alone. Here $p(t) = \frac{2}{t}$, not 2.` }, explain: r`Dividing by $t$ gives $y' + \frac{2}{t}y = t - 1 + \frac{1}{t}$.` },
        { type: 'input', q: r`So for $\;y' + \frac{2}{t}y = t - 1 + \frac{1}{t}$, what is $p(t)$? <br><small>🔎 One slide line prints "$p(t) = 2t$". That is a typo: it is $\frac{2}{t}$.</small>`, prefix: r`$p(t) =$`, expr: '2/t', vars: ['t'], show: r`$\frac{2}{t}$`, hint: 'p(t) is the coefficient of y.', explain: r`$p(t) = \frac{2}{t}$` },
        { type: 'input', q: r`Find $\mu(t) = e^{\int \frac{2}{t}dt}$ (for $t > 0$).`, prefix: r`$\mu =$`, expr: 't^2', vars: ['t'], show: r`$t^2$`, hint: r`$\int\frac{2}{t}dt = 2\ln t$, and $e^{2\ln t} = e^{\ln t^2}$.`, explain: r`$e^{2\ln|t|} = |t|^2 = t^2$` },
        { type: 'input', q: r`Find the integrating factor for $\;\frac{dv}{dt} + 0.196v = 9.8$.`, prefix: r`$\mu =$`, expr: 'exp(0.196*t)', vars: ['t'], show: r`$e^{0.196t}$`, hint: r`$p = 0.196$ is constant.`, explain: r`$\int 0.196\,dt = 0.196t$, so $\mu = e^{0.196t}$.` },
        { type: 'mcq', q: r`What is $\mu$ for $\;y' + (\tan t)\,y = \dots$ ?`, options: [r`$\sec t$`, r`$\cos t$`, r`$e^{\tan t}$`, r`$\tan t$`], answer: 0,
          explain: r`$\int\tan t\,dt = -\ln|\cos t| = \ln|\sec t|$, so $\mu = e^{\ln\sec t} = \sec t$.` },
      ],
    },
    {
      id: 'w5-2', type: 'puzzle', title: 'Slide Example 1: The Falling Body', desc: 'dv/dt = 9.8 − 0.196v',
      problem: r`Solve $\;\frac{dv}{dt} = 9.8 - 0.196v$. (Velocity of a falling body with air resistance.)`,
      steps: [
        { type: 'mcq', q: 'Step 1: the correct form is…', options: [r`$\frac{dv}{dt} + 0.196v = 9.8$`, r`$\frac{dv}{dt} - 0.196v = 9.8$`, r`$\frac{dv}{dt} = 9.8$`], answer: 0, explain: r`Move $-0.196v$ to the left: $p = 0.196$, $g = 9.8$.`, trail: r`$v' + 0.196v = 9.8$` },
        { type: 'mcq', q: r`Multiply by $\mu = e^{0.196t}$. The left side becomes…`, options: [r`$\left(e^{0.196t}v\right)'$`, r`$e^{0.196t}v'$`, r`$(0.196v)'$`, r`$\left(e^{-0.196t}v\right)'$`], answer: 0, explain: 'That is the product rule in reverse, which is the whole point of μ.', trail: r`$\left(e^{0.196t}v\right)' = 9.8e^{0.196t}$` },
        { type: 'input', q: r`Integrate: $\;\int 9.8e^{0.196t}dt = ?\;$ (leave out $+c$)`, expr: '50*exp(0.196*t)', vars: ['t'], show: r`$50e^{0.196t}$`, hint: r`$\int e^{at}dt = \frac{1}{a}e^{at}$, and $\frac{9.8}{0.196} = 50$.`, explain: r`$\frac{9.8}{0.196}e^{0.196t} = 50e^{0.196t}$`, trail: r`$e^{0.196t}v = 50e^{0.196t} + c$` },
        { type: 'mcq', q: r`Divide by $e^{0.196t}$. The general solution is…`, options: [r`$v = 50 + ce^{-0.196t}$`, r`$v = 50e^{0.196t} + c$`, r`$v = 50 + ce^{0.196t}$`, r`$v = 50t + c$`], answer: 0, explain: r`$\frac{c}{e^{0.196t}} = ce^{-0.196t}$. This matches slide eq. (27).`, trail: r`$\boxed{v = 50 + ce^{-0.196t}}$` },
        { type: 'input', q: r`If the body starts from rest, $v(0) = 0$, write $v(t)$.`, prefix: r`$v =$`, expr: '50 - 50*exp(-0.196*t)', vars: ['t'], show: r`$50(1 - e^{-0.196t})$`, hint: r`$0 = 50 + c$`, explain: r`$c = -50$, so $v = 50(1 - e^{-0.196t})$. As $t \to \infty$, $v \to 50$ m/s: the <b>terminal velocity</b> $\frac{mg}{k}$ from World 3!`,
          verify: { order: 1, v: 't', de: (t, v, d1) => d1 - 9.8 + 0.196 * v, conds: [[0, 0, 0]] } },
      ],
    },
    {
      id: 'w5-3', type: 'puzzle', title: 'Slide Example 2: An IVP', desc: 'ty′ + 2y = t² − t + 1, y(1) = ½',
      problem: r`Solve $\;t\,y' + 2y = t^2 - t + 1,\quad y(1) = \frac{1}{2}$.`,
      steps: [
        { type: 'mcq', q: r`After dividing by $t$ and finding $\mu = t^2$, multiply through. What do you get?`, options: [r`$(t^2y)' = t^3 - t^2 + t$`, r`$(t^2y)' = t - 1 + \frac1t$`, r`$t^2y' = t^3 - t^2 + t$`, r`$(ty)' = t^2 - t + 1$`], answer: 0,
          explain: r`$t^2\left(t - 1 + \frac{1}{t}\right) = t^3 - t^2 + t$`, trail: r`$(t^2y)' = t^3 - t^2 + t$` },
        { type: 'mcq', q: 'Integrate both sides:', options: [r`$t^2y = \frac{t^4}{4} - \frac{t^3}{3} + \frac{t^2}{2} + c$`, r`$t^2y = 3t^2 - 2t + 1 + c$`, r`$t^2y = \frac{t^4}{4} - \frac{t^3}{3} + \frac{t^2}{2}$`, r`$y = \frac{t^4}{4} - \frac{t^3}{3} + \frac{t^2}{2} + c$`], answer: 0,
          why: { 2: r`Don't drop the $+c$. You need it for the initial condition!`, 3: r`The left side is $t^2y$, not $y$.` },
          explain: 'Power rule on each term, plus one constant.', trail: r`$t^2y = \frac{t^4}{4} - \frac{t^3}{3} + \frac{t^2}{2} + c$` },
        { type: 'input', q: r`Use $y(1) = \frac{1}{2}$ to find $c$.`, prefix: r`$c =$`, num: 1 / 12, show: r`$\frac{1}{12}$`, hint: r`At $t = 1$: $\frac12 = \frac14 - \frac13 + \frac12 + c$`, explain: r`$c = \frac13 - \frac14 = \frac{1}{12}$`, trail: r`$c = \frac{1}{12}$` },
        { type: 'input', q: r`Write $y(t)$.`, prefix: r`$y =$`, expr: 't^2/4 - t/3 + 1/2 + 1/(12*t^2)', vars: ['t'], show: r`$\frac{t^2}{4} - \frac{t}{3} + \frac{1}{2} + \frac{1}{12t^2}$`,
          hint: r`Divide everything by $t^2$.`, explain: r`$y = \frac{t^2}{4} - \frac{t}{3} + \frac12 + \frac{1}{12t^2}$ ✓ (slide answer)`, trail: r`$\boxed{y = \frac{t^2}{4} - \frac{t}{3} + \frac12 + \frac{1}{12t^2}}$`,
          verify: { order: 1, v: 't', de: (t, y, d1) => t * d1 + 2 * y - (t * t - t + 1), conds: [[1, 0, 0.5]], at: [0.5, 1, 2, 3] } },
      ],
    },
    {
      id: 'w5-4', type: 'puzzle', title: 'Exercise 1 (Trig IVP)', desc: 'cos t y′ + sin t y = 2cos³t sin t − 1',
      problem: r`Solve $\;\cos t\,y' + \sin t\,y = 2\cos^3t\sin t - 1,\quad y\!\left(\frac{\pi}{4}\right) = 3\sqrt2$.`,
      steps: [
        { type: 'mcq', q: r`Divide by $\cos t$. The correct form is…`, options: [r`$y' + (\tan t)y = 2\cos^2t\sin t - \sec t$`, r`$y' + (\sin t)y = 2\cos^3t\sin t - 1$`, r`$y' + (\cot t)y = 2\cos^2t\sin t - \sec t$`], answer: 0, explain: r`$\frac{\sin t}{\cos t} = \tan t$ and $\frac{1}{\cos t} = \sec t$.`, trail: r`$y' + (\tan t)y = 2\cos^2t\sin t - \sec t$` },
        { type: 'mcq', q: r`With $\mu = \sec t$, multiplying through gives…`, options: [r`$(y\sec t)' = 2\sin t\cos t - \sec^2t$`, r`$(y\sec t)' = 2\cos^3t\sin t$`, r`$(y\cos t)' = 2\sin t - 1$`], answer: 0, explain: r`$\sec t\cdot 2\cos^2t\sin t = 2\sin t\cos t$ and $\sec t\cdot\sec t = \sec^2t$.`, trail: r`$(y\sec t)' = 2\sin t\cos t - \sec^2t$` },
        { type: 'mcq', q: 'Integrate:', options: [r`$y\sec t = \sin^2t - \tan t + c$`, r`$y\sec t = \cos^2t + \tan t + c$`, r`$y\sec t = 2\sin t - \tan t + c$`], answer: 0, explain: r`$\int 2\sin t\cos t\,dt = \sin^2t$ and $\int\sec^2t\,dt = \tan t$.`, trail: r`$y = \cos t\sin^2t - \sin t + c\cos t$` },
        { type: 'input', q: r`Apply $y\!\left(\frac{\pi}{4}\right) = 3\sqrt2$ to $\;y = \cos t\sin^2t - \sin t + c\cos t$. Find $c$.`, prefix: r`$c =$`, num: 6.5, show: r`$\frac{13}{2}$`,
          hint: r`At $\frac{\pi}{4}$: $\sin = \cos = \frac{\sqrt2}{2}$. Divide everything by $\frac{\sqrt2}{2}$: $\frac12 - 1 + c = 6$.`, explain: r`$c = 6 + \frac12 = \frac{13}{2}$`, trail: r`$c = \frac{13}{2}$` },
        { type: 'input', q: r`Write $y(t)$.`, prefix: r`$y =$`, expr: 'cos(t)*sin(t)^2 - sin(t) + 6.5*cos(t)', vars: ['t'], ranges: { t: [0.1, 1.4] }, show: r`$\cos t\sin^2t - \sin t + \frac{13}{2}\cos t$`,
          explain: r`$y = \cos t\sin^2 t - \sin t + \frac{13}{2}\cos t$`, trail: r`$\boxed{y = \cos t\sin^2t - \sin t + \frac{13}{2}\cos t}$`,
          verify: { order: 1, v: 't', de: (t, y, d1) => Math.cos(t) * d1 + Math.sin(t) * y - (2 * Math.cos(t) ** 3 * Math.sin(t) - 1), conds: [[Math.PI / 4, 0, 3 * Math.SQRT2]], at: [0.3, 0.8, 1.2] } },
      ],
    },
    {
      id: 'w5-5', type: 'quest', title: "Bernoulli's Equation", desc: 'Nonlinear, but a substitution makes it linear.',
      steps: [
        { type: 'learn', html: r`<h3>Bernoulli equation</h3>
          $$y' + p(t)\,y = q(t)\,y^n \qquad (n \ne 0, 1)$$
          <p>It is <b>nonlinear</b> because of the $y^n$ on the right. (For $n = 0$ or $n = 1$ it is already linear.)</p>
          <p>The trick: divide by $y^n$ and let</p>
          $$z = y^{1-n} \quad\Rightarrow\quad z' + (1 - n)p(t)\,z = (1 - n)q(t)$$
          <p>Now it is <b>linear in $z$</b>, so use an integrating factor!</p>` },
        { type: 'sort', q: 'Classify each equation.', buckets: ['Linear', 'Bernoulli', 'Neither'],
          items: [[r`$y' + \frac{4}{t}y = t^3y^2$`, 1], [r`$y' + 0.196y = 9.8$`, 0], [r`$y' = 5y + e^{-2t}y^2$`, 1], [r`$y' = \sin y$`, 2], [r`$ty' + 2y = t^2$`, 0], [r`$y' = -\frac13y + e^ty^4$`, 1]],
          explain: r`Bernoulli means the linear form plus $q(t)y^n$ on the right. $\sin y$ is not a power of $y$, so it is neither.` },
        { type: 'input', q: r`For $\;y' + \frac{4}{t}y = t^3y^2$, what is $n$?`, num: 2, show: '2', explain: r`$y^2$, so $n = 2$, and $z = y^{1-2} = y^{-1}$.` },
        { type: 'mcq', q: r`For $n = 4$, the substitution is…`, options: [r`$z = y^{-3}$`, r`$z = y^{4}$`, r`$z = y^{-4}$`, r`$z = y^{3}$`], answer: 0, explain: r`$z = y^{1-n} = y^{1-4} = y^{-3}$` },
        { type: 'mcq', q: r`Why must $n \ne 0$ and $n \ne 1$?`, options: ['For those values the equation is already linear', 'Division by zero', 'The solution does not exist', 'No reason'], answer: 0,
          explain: r`$n = 0$ gives $y' + py = q$ (linear), and $n = 1$ gives $y' + (p - q)y = 0$ (linear). No trick needed.` },
      ],
    },
    {
      id: 'w5-6', type: 'puzzle', title: 'Slide Example 3 (Bernoulli IVP)', desc: 'y′ + (4/t)y = t³y², y(2) = −1',
      problem: r`Solve $\;y' + \frac{4}{t}y = t^3y^2,\quad y(2) = -1,\quad t > 0$.`,
      steps: [
        { type: 'mcq', q: r`Divide by $y^2$ and let $z = y^{-1}$ (so $z' = -y^{-2}y'$). The new equation is…`, options: [r`$z' - \frac{4}{t}z = -t^3$`, r`$z' + \frac{4}{t}z = t^3$`, r`$z' - \frac{4}{t}z = t^3$`, r`$z' + 4tz = -t^3$`], answer: 0,
          why: { 1: r`Both signs flip, because $y^{-2}y' = -z'$. Check with the formula $(1 - n) = -1$.` },
          explain: r`$(1 - n) = -1$: $z' + (-1)\frac{4}{t}z = (-1)t^3$, i.e. slide eq. (43).`, trail: r`$z' - \frac{4}{t}z = -t^3$` },
        { type: 'input', q: r`Find the integrating factor $\mu = e^{\int -\frac{4}{t}dt}$.`, prefix: r`$\mu =$`, expr: 't^(-4)', vars: ['t'], show: r`$t^{-4}$`, hint: r`$e^{-4\ln t} = t^{-4}$`, explain: r`$\mu = t^{-4}$`, trail: r`$(t^{-4}z)' = -t^{-1}$` },
        { type: 'mcq', q: 'Integrate and solve for z:', options: [r`$z = t^4(c - \ln t)$`, r`$z = t^4 + c$`, r`$z = -t^{-4}\ln t + c$`, r`$z = c - \ln t$`], answer: 0, explain: r`$t^{-4}z = -\ln t + c \Rightarrow z = t^4(c - \ln t)$`, trail: r`$\frac{1}{y} = t^4(c - \ln t)$` },
        { type: 'input', q: r`Apply $y(2) = -1$: $\;-1 = 16(c - \ln 2)$. Find $c$ (exact form or 4 d.p.).`, prefix: r`$c =$`, num: Math.log(2) - 1 / 16, tol: 0.0002, show: r`$\ln 2 - \frac{1}{16} \approx 0.6306$`, hint: r`Divide by 16: $c - \ln 2 = -\frac{1}{16}$.`, explain: r`$c = \ln 2 - \frac{1}{16}$`, trail: r`$c = \ln 2 - \frac{1}{16}$` },
        { type: 'input', q: r`Write $y(t)$.`, prefix: r`$y =$`, expr: '1/(t^4*(ln(2) - 1/16 - ln(t)))', vars: ['t'], ranges: { t: [2, 3] }, show: r`$\frac{1}{t^4\left(\ln 2 - \frac{1}{16} - \ln t\right)} = \frac{-16}{t^4\left(1 + 16\ln\frac{t}{2}\right)}$`,
          hint: r`$y = \frac{1}{z}$`, explain: r`$y = \frac{1}{t^4(\ln 2 - \frac1{16} - \ln t)}$. ⚠️ It blows up when $\ln t = \ln 2 - \frac{1}{16}$, i.e. $t = 2e^{-1/16} \approx 1.88$. So the solution is valid on $t > 1.88$ (the interval containing $t = 2$).`,
          trail: r`$\boxed{y = \frac{-16}{t^4(1 + 16\ln\frac{t}{2})}}$`,
          verify: { order: 1, v: 't', de: (t, y, d1) => d1 + (4 / t) * y - t ** 3 * y * y, conds: [[2, 0, -1]], at: [2, 2.4, 3] } },
      ],
    },
    {
      id: 'w5-7', type: 'puzzle', title: 'Slide Example 4 + Exercise', desc: 't²y − t³y′ = y⁴ cos t',
      problem: r`Solve $\;t^2y - t^3\frac{dy}{dt} = y^4\cos t$.`,
      steps: [
        { type: 'mcq', q: r`Divide by $-t^3$ to get the Bernoulli form:`, options: [r`$y' - \frac{1}{t}y = -\frac{\cos t}{t^3}y^4$`, r`$y' + \frac{1}{t}y = \frac{\cos t}{t^3}y^4$`, r`$y' - ty = \cos t\,y^4$`], answer: 0, explain: r`$p = -\frac1t$, $q = -\frac{\cos t}{t^3}$, $n = 4$ (slide eq. 44).`, trail: r`$y' - \frac{y}{t} = -\frac{\cos t}{t^3}y^4$` },
        { type: 'mcq', q: r`With $z = y^{-3}$, the linear equation is…`, options: [r`$z' + \frac{3}{t}z = \frac{3\cos t}{t^3}$`, r`$z' - \frac{3}{t}z = -\frac{3\cos t}{t^3}$`, r`$z' + \frac{1}{t}z = \frac{\cos t}{t^3}$`], answer: 0, explain: r`$(1 - n) = -3$: $z' + (-3)(-\frac1t)z = (-3)(-\frac{\cos t}{t^3})$`, trail: r`$z' + \frac{3}{t}z = \frac{3\cos t}{t^3}$` },
        { type: 'mcq', q: r`$\mu = t^3$ gives $(t^3z)' = 3\cos t$. Integrating, $t^3z = ?$ <br><small>🔎 The slide shows "$= \sin t + c$" on one line and "$3\sin t + c$" on the next.</small>`, options: [r`$3\sin t + c$`, r`$\sin t + c$`, r`$-3\sin t + c$`], answer: 0,
          why: { 1: r`The 3 doesn't disappear: $\int 3\cos t\,dt = 3\sin t$. The slide's first line drops it by mistake.` }, explain: r`$\int 3\cos t\,dt = 3\sin t$`, trail: r`$\frac{t^3}{y^3} = 3\sin t + c$` },
        { type: 'mcq', q: 'So the general solution is…', options: [r`$y^3 = \frac{t^3}{3\sin t + c}$`, r`$y = \frac{t}{3\sin t + c}$`, r`$y^3 = t^3(3\sin t + c)$`], answer: 0, explain: r`$z = y^{-3} = \frac{3\sin t + c}{t^3}$. Flip it.`, trail: r`$\boxed{y^3 = \frac{t^3}{3\sin t + c}}$` },
        { type: 'learn', html: r`<h3>Exercise (1): $\;y' = 5y + e^{-2t}y^2,\;\; y(0) = 2$</h3>
          <p>Form: $y' - 5y = e^{-2t}y^2$, with $n = 2$ and $z = y^{-1}$:</p>
          $$z' + 5z = -e^{-2t} \;\Rightarrow\; (e^{5t}z)' = -e^{3t} \;\Rightarrow\; z = -\frac{e^{-2t}}{3} + ce^{-5t}$$` },
        { type: 'input', q: r`Use $z(0) = \frac{1}{y(0)} = \frac12$ to find $c$.`, prefix: r`$c =$`, num: 5 / 6, show: r`$\frac56$`, hint: r`$\frac12 = -\frac13 + c$`, explain: r`$c = \frac12 + \frac13 = \frac56$` },
        { type: 'input', q: r`Write $y(t)$.`, prefix: r`$y =$`, expr: '1/(5/6*exp(-5*t) - exp(-2*t)/3)', vars: ['t'], ranges: { t: [0, 0.25] }, show: r`$\frac{1}{\frac56e^{-5t} - \frac13e^{-2t}}$`,
          explain: r`$y = \frac{1}{\frac56e^{-5t} - \frac13e^{-2t}}$. It blows up at $t = \frac{\ln 2.5}{3} \approx 0.305$.`,
          verify: { order: 1, v: 't', de: (t, y, d1) => d1 - 5 * y - Math.exp(-2 * t) * y * y, conds: [[0, 0, 2]], at: [0.02, 0.1, 0.2] } },
      ],
    },
    {
      id: 'w5-8', type: 'quest', title: 'Partial Derivatives', desc: 'Hold the others still. Your key to Exact Fortress.',
      steps: [
        { type: 'learn', html: r`<h3>Partial derivatives</h3>
          <p>For a function of several variables, $\frac{\partial f}{\partial x}$ is the rate of change as <b>only $x$ changes</b>. Treat every other variable as a <b>constant</b>.</p>
          <p><em>Slide example:</em> $f = x^2y + 3xy^2$</p>
          $$\frac{\partial f}{\partial x} = 2xy + 3y^2 \qquad \frac{\partial f}{\partial y} = x^2 + 6xy$$` },
        { type: 'input', q: r`$f = x^3y^2 + 5y$. Find $\frac{\partial f}{\partial x}$.`, prefix: r`$f_x =$`, expr: '3*x^2*y^2', vars: ['x', 'y'], show: r`$3x^2y^2$`, hint: r`Treat $y$ as a constant. $5y$ is a constant too, so its derivative is 0.`, explain: r`$f_x = 3x^2y^2$` },
        { type: 'input', q: r`Same $f = x^3y^2 + 5y$. Find $\frac{\partial f}{\partial y}$.`, prefix: r`$f_y =$`, expr: '2*x^3*y + 5', vars: ['x', 'y'], show: r`$2x^3y + 5$`, explain: r`$f_y = 2x^3y + 5$` },
        { type: 'input', q: r`<em>Slide example:</em> $f = x\sin(y + 3z)$. Find $\frac{\partial f}{\partial z}$.`, prefix: r`$f_z =$`, expr: '3*x*cos(y+3*z)', vars: ['x', 'y', 'z'], show: r`$3x\cos(y + 3z)$`, hint: r`Chain rule: $\frac{\partial}{\partial z}(y + 3z) = 3$.`, explain: r`$f_z = x\cos(y + 3z)\cdot 3$` },
        { type: 'input', q: r`"Try" from the slide: $\frac{\partial f}{\partial y}$ for $f = x\sin(y + 3z)$.`, prefix: r`$f_y =$`, expr: 'x*cos(y+3*z)', vars: ['x', 'y', 'z'], show: r`$x\cos(y + 3z)$`, explain: r`$\frac{\partial}{\partial y}(y + 3z) = 1$, so $f_y = x\cos(y + 3z)$.` },
        { type: 'input', q: r`And $\frac{\partial f}{\partial x}$ for $f = x\sin(y + 3z)$.`, prefix: r`$f_x =$`, expr: 'sin(y+3*z)', vars: ['x', 'y', 'z'], show: r`$\sin(y + 3z)$`, explain: r`$x$ appears only as a factor: $f_x = \sin(y + 3z)$.` },
      ],
    },
    {
      id: 'w5-boss', type: 'boss', title: 'BOSS: The Tower Keeper', desc: '3 hearts. 90 s per question.', hearts: 3, time: 90,
      steps: [
        { type: 'input', q: r`Integrating factor for $\;y' + 3y = e^{t}$?`, prefix: r`$\mu =$`, expr: 'exp(3*t)', vars: ['t'], show: r`$e^{3t}$`, explain: r`$e^{\int 3\,dt} = e^{3t}$` },
        { type: 'input', q: r`Integrating factor for $\;y' + \frac{1}{t}y = t$ ($t > 0$)?`, prefix: r`$\mu =$`, expr: 't', vars: ['t'], show: r`$t$`, explain: r`$e^{\ln t} = t$` },
        { type: 'input', q: r`Solve $\;y' + 2y = 4,\;\; y(0) = 0$.`, prefix: r`$y =$`, expr: '2 - 2*exp(-2*t)', vars: ['t'], show: r`$2 - 2e^{-2t}$`, explain: r`$(e^{2t}y)' = 4e^{2t} \Rightarrow y = 2 + ce^{-2t}$, and $c = -2$.` },
        { type: 'mcq', q: r`$y' + p(t)y = q(t)y^n$ with $n = 3$ uses which substitution?`, options: [r`$z = y^{-2}$`, r`$z = y^{3}$`, r`$z = y^{-3}$`, r`$z = y^2$`], answer: 0, explain: r`$z = y^{1-3} = y^{-2}$` },
        { type: 'mcq', q: r`The integrating factor is defined by which property?`, options: [r`$\mu' = \mu p$, so that $\mu y' + \mu py = (\mu y)'$`, r`$\mu = p$`, r`$\mu' = g$`, r`$\mu = \int g\,dt$`], answer: 0, explain: 'That is what turns the left side into a product rule.' },
        { type: 'input', q: r`$f = x^2y + 3xy^2$. Find $\frac{\partial f}{\partial y}$.`, prefix: r`$f_y =$`, expr: 'x^2 + 6*x*y', vars: ['x', 'y'], show: r`$x^2 + 6xy$`, explain: 'Slide example: hold x constant.' },
        { type: 'mcq', q: r`Before reading off $p(t)$ in $\;5y' + 10ty = t$, you must…`, options: [r`divide by 5, giving $p = 2t$`, r`take $p = 10t$`, r`take $p = 10$`, r`multiply by $t$`], answer: 0, explain: r`The coefficient of $y'$ must be 1: $y' + 2ty = \frac{t}{5}$.` },
      ],
    },
  ],
  flashcards: [
    { id: 'f5-1', front: 'Linear first-order ODE (standard form)', back: r`$y' + p(t)y = g(t)$, with the coefficient of $y'$ equal to 1.` },
    { id: 'f5-2', front: 'Integrating factor', back: r`$\mu(t) = e^{\int p(t)\,dt}$` },
    { id: 'f5-3', front: 'Why does μ work?', back: r`It satisfies $\mu' = \mu p$, so $\mu y' + \mu py = (\mu y)'$, which is a product rule you can integrate.` },
    { id: 'f5-4', front: 'General solution with μ', back: r`$y = \frac{\int\mu g\,dt + c}{\mu}$` },
    { id: 'f5-5', front: 'Bernoulli equation', back: r`$y' + p(t)y = q(t)y^n$, with $n \ne 0, 1$.` },
    { id: 'f5-6', front: 'Bernoulli substitution', back: r`$z = y^{1-n}$, which gives the linear equation $z' + (1-n)pz = (1-n)q$.` },
    { id: 'f5-7', front: 'Partial derivative ∂f/∂x', back: 'The rate of change of f as only x changes. Treat every other variable as a constant.' },
    { id: 'f5-8', front: r`$e^{2\ln t} = ?$`, back: r`$t^2$, since $e^{\ln a} = a$. This comes up in almost every μ!` },
  ],
};
