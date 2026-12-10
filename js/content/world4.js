// WORLD 4 — Substitution Swamp. Aligned to Dr F. A. Wireko, MATH 251 Lecture Three:
// separable equations (warm-up), homogeneous functions, ODEs with homogeneous coefficients (y = vx),
// reducible linear coefficients (Case 1: shift x = X+h, y = Y+k; Case 2: z = ax + by).
const r = String.raw;

export default {
  id: 'w4',
  num: 4,
  name: 'Substitution Swamp',
  icon: '🐊',
  color: '#22c55e',
  blurb: 'Separable equations, then the clever substitutions y = vx and z = ax + by that turn non-separable equations into separable ones.',
  source: 'Lecture Three: Separable & Non-Separable DEs, Homogeneous Coefficients',
  levels: [
    {
      id: 'w4-1', type: 'quest', title: 'Separable Warm-up', desc: 'Put all the y on one side and all the x on the other.',
      steps: [
        { type: 'learn', html: r`<h3>Separable equations</h3>
          <p>If $\frac{dy}{dx} = g(x)\,h(y)$, you can <b>separate</b> the variables:</p>
          $$\frac{dy}{h(y)} = g(x)\,dx \quad\Rightarrow\quad \int\frac{dy}{h(y)} = \int g(x)\,dx + C$$
          <p>Example: $\frac{dy}{dx} = xy \;\Rightarrow\; \frac{dy}{y} = x\,dx \;\Rightarrow\; \ln|y| = \frac{x^2}{2} + C \;\Rightarrow\; y = Ae^{x^2/2}$</p>` },
        { type: 'sort', q: 'Can each equation be separated?', buckets: ['Separable', 'Not separable'],
          items: [[r`$\frac{dy}{dx} = xy^2$`, 0], [r`$\frac{dy}{dx} = x + y$`, 1], [r`$\frac{dy}{dx} = e^{x+y}$`, 0], [r`$\frac{dy}{dx} = \frac{x^2 + y^2}{2xy}$`, 1], [r`$\frac{dy}{dx} = \frac{\cos x}{y}$`, 0], [r`$\frac{dy}{dx} = \sin(xy)$`, 1]],
          explain: r`$e^{x+y} = e^xe^y$ is a product, so it separates! $x + y$ and $\frac{x^2+y^2}{2xy}$ don't factor into $g(x)h(y)$. Those need the substitution tricks in this world.` },
        { type: 'input', q: r`Solve $\frac{dy}{dx} = 2xy$ with $y(0) = 3$.`, prefix: r`$y =$`, expr: '3*exp(x^2)', vars: ['x'], show: r`$3e^{x^2}$`,
          hint: r`$\frac{dy}{y} = 2x\,dx \Rightarrow \ln|y| = x^2 + C \Rightarrow y = Ae^{x^2}$. Then use $y(0) = 3$.`,
          explain: r`$y = Ae^{x^2}$ and $y(0) = A = 3$, so $y = 3e^{x^2}$.`,
          verify: { order: 1, de: (x, y, d1) => d1 - 2 * x * y, conds: [[0, 0, 3]] } },
        { type: 'learn', html: r`<h3>🌡️ Promise kept: deriving Newton's cooling</h3>
          <p>$\frac{dT}{dt} = -k(T - T_m)$ is separable:</p>
          $$\frac{dT}{T - T_m} = -k\,dt \;\Rightarrow\; \ln|T - T_m| = -kt + C \;\Rightarrow\; T - T_m = Ae^{-kt}$$
          <p>At $t = 0$: $A = T_0 - T_m$, which gives $T(t) = T_m + (T_0 - T_m)e^{-kt}$. This is the formula you played with in the Cooling Lab!</p>` },
        { type: 'mcq', q: r`Separate $\frac{dN}{dt} = kN$ (growth/decay). What is the solution with $N(0) = N_0$?`, options: [r`$N = N_0e^{kt}$`, r`$N = N_0 + kt$`, r`$N = e^{kN_0t}$`, r`$N = N_0kt$`], answer: 0, explain: r`$\frac{dN}{N} = k\,dt \Rightarrow \ln N = kt + C \Rightarrow N = N_0e^{kt}$` },
      ],
    },
    {
      id: 'w4-2', type: 'quest', title: 'Homogeneous Functions', desc: 'Scale x and y by λ: what comes out?',
      steps: [
        { type: 'learn', html: r`<h3>Homogeneous function of degree n</h3>
          $$f(\lambda x, \lambda y) = \lambda^n f(x, y)$$
          <p>Replace $x \to \lambda x$ and $y \to \lambda y$. If you can pull out exactly $\lambda^n$, then $f$ is homogeneous of degree $n$.</p>
          <p><em>Slide Example 1:</em> $f = \frac{2x + y}{x^2y^2}$</p>
          $$f(\lambda x, \lambda y) = \frac{\lambda(2x + y)}{\lambda^4x^2y^2} = \lambda^{-3}f(x, y)$$
          <p>So $f$ is homogeneous of degree $-3$. Negative degrees are allowed!</p>` },
        { type: 'input', q: r`What is the degree of homogeneity of $f(x, y) = x^3 + 4xy^2$?`, num: 3, show: '3', hint: r`$(\lambda x)^3 + 4(\lambda x)(\lambda y)^2 = \lambda^3(\dots)$`, explain: r`Every term has total power 3: $x^3$ and $x\cdot y^2$. So the degree is 3.` },
        { type: 'input', q: r`What is the degree of $f(x, y) = \sqrt{x^2 + y^2}$?`, num: 1, show: '1', hint: r`$\sqrt{\lambda^2(x^2 + y^2)} = \lambda\sqrt{x^2+y^2}$`, explain: r`$\sqrt{\lambda^2} = \lambda$, so the degree is 1.` },
        { type: 'mcq', q: r`<em>Slide Example 2:</em> is $f(x, y) = x^2 + \sin x\cos y$ homogeneous?`, options: ['Yes, degree 2', 'Yes, degree 0', 'No'], answer: 2,
          explain: r`$\sin(\lambda x)\cos(\lambda y)$ doesn't release a power of $\lambda$. So $f(\lambda x, \lambda y) \ne \lambda^2 f(x,y)$: not homogeneous.` },
        { type: 'mcq', q: r`<em>Slide Example 3:</em> what about $f(x, y) = e^{y/x} + \tan\frac{y}{x}$?`, options: ['Homogeneous, degree 0', 'Homogeneous, degree 1', 'Not homogeneous'], answer: 0,
          explain: r`$\frac{\lambda y}{\lambda x} = \frac{y}{x}$, so nothing changes: $f(\lambda x, \lambda y) = \lambda^0 f$. <b>Any function of $\frac{y}{x}$ is homogeneous of degree 0.</b>` },
        { type: 'sort', q: 'Homogeneous or not?', buckets: ['Homogeneous', 'Not homogeneous'],
          items: [[r`$x^2 - 3xy + y^2$`, 0], [r`$x^2 + y$`, 1], [r`$\frac{x - y}{x + y}$`, 0], [r`$x + 1$`, 1], [r`$xe^{y/x}$`, 0], [r`$\ln x + \ln y$`, 1]],
          explain: r`$x^2 + y$ mixes degrees 2 and 1. $x + 1$ has a constant term. $\ln(\lambda x) = \ln\lambda + \ln x$ adds instead of multiplying.` },
      ],
    },
    {
      id: 'w4-3', type: 'quest', title: 'The y = vx Trick', desc: 'Homogeneous coefficients become separable.',
      steps: [
        { type: 'learn', html: r`<h3>ODEs with homogeneous coefficients</h3>
          <p>$M(x,y)\,dx + N(x,y)\,dy = 0$ is <b>homogeneous</b> if $M$ and $N$ are homogeneous of the <b>same degree</b>.</p>
          <p>Then substitute</p>
          $$y = xv, \qquad \frac{dy}{dx} = v + x\frac{dv}{dx}$$
          <p>and the equation becomes <b>separable</b> in $v$ and $x$. After solving, put $v = \frac{y}{x}$ back.</p>` },
        { type: 'sort', q: 'Is the ODE homogeneous (M and N homogeneous of the same degree)?', buckets: ['Homogeneous ODE', 'Not homogeneous'],
          items: [[r`$(x^2 + y^2)\,dx - 2xy\,dy = 0$`, 0], [r`$(x + y)\,dx + (x - y)\,dy = 0$`, 0], [r`$(x^2 + y)\,dx + x\,dy = 0$`, 1], [r`$x\,dy - y\,dx - \sqrt{x^2 - y^2}\,dx = 0$`, 0], [r`$(x + 2y + 3)\,dx + (2x + 4y - 1)\,dy = 0$`, 1], [r`$y^2\,dx + x^3\,dy = 0$`, 1]],
          explain: r`$y^2$ has degree 2 but $x^3$ has degree 3, so the degrees don't match. The $+3$ and $-1$ constants spoil homogeneity (that is the "reducible" case at the end of this world).` },
        { type: 'mcq', q: r`If $y = xv$, what is $\frac{dy}{dx}$?`, options: [r`$v + x\frac{dv}{dx}$`, r`$\frac{dv}{dx}$`, r`$x\frac{dv}{dx}$`, r`$v$`], answer: 0, why: { 1: 'Use the product rule: y = x · v, and both factors vary.' }, explain: r`Product rule: $\frac{d}{dx}(xv) = 1\cdot v + x\frac{dv}{dx}$.` },
        { type: 'input', q: r`Write $\frac{dy}{dx} = \frac{x + y}{x}$ in terms of $v = \frac{y}{x}$ only.`, prefix: r`$\frac{dy}{dx} =$`, expr: '1 + v', vars: ['v'], show: r`$1 + v$`,
          hint: r`Divide the top and bottom by $x$.`, explain: r`$\frac{x + y}{x} = 1 + \frac{y}{x} = 1 + v$. Then $v + xv' = 1 + v \Rightarrow xv' = 1 \Rightarrow v = \ln x + C$, so $y = x\ln x + Cx$.` },
      ],
    },
    {
      id: 'w4-4', type: 'puzzle', title: 'Slide Example 4', desc: '(x² + y²)dx − 2xy dy = 0',
      problem: r`Solve $\;(x^2 + y^2)\,dx - 2xy\,dy = 0$.`,
      steps: [
        { type: 'mcq', q: 'Why does the y = vx method apply?', options: [r`$M = x^2 + y^2$ and $N = -2xy$ are both homogeneous of degree 2`, 'Because it is separable already', 'Because it is linear', r`Because $M = N$`], answer: 0, explain: 'Same degree (2), so it is a homogeneous ODE.', trail: r`$M, N$ homogeneous of degree 2` },
        { type: 'input', q: r`Rewrite $\frac{dy}{dx} = \frac{x^2 + y^2}{2xy}$ in terms of $v = \frac{y}{x}$.`, prefix: r`$\frac{dy}{dx} =$`, expr: '(1+v^2)/(2*v)', vars: ['v'], show: r`$\frac{1 + v^2}{2v}$`,
          hint: r`Divide the top and bottom by $x^2$.`, explain: r`$\frac{x^2(1 + v^2)}{2x^2v} = \frac{1+v^2}{2v}$`, trail: r`$v + x\frac{dv}{dx} = \frac{1 + v^2}{2v}$` },
        { type: 'input', q: r`Subtract $v$: $\;x\frac{dv}{dx} = ?$`, prefix: r`$x\frac{dv}{dx} =$`, expr: '(1-v^2)/(2*v)', vars: ['v'], show: r`$\frac{1 - v^2}{2v}$`,
          hint: r`$\frac{1 + v^2}{2v} - \frac{2v^2}{2v}$`, explain: r`$\frac{1 + v^2 - 2v^2}{2v} = \frac{1 - v^2}{2v}$`, trail: r`$x\frac{dv}{dx} = \frac{1 - v^2}{2v}$` },
        { type: 'mcq', q: 'Separate the variables:', options: [r`$\frac{dx}{x} = \frac{2v}{1 - v^2}\,dv$`, r`$x\,dx = \frac{1 - v^2}{2v}\,dv$`, r`$\frac{dx}{x} = \frac{1 - v^2}{2v}\,dv$`, r`$dx = 2v\,dv$`], answer: 0,
          explain: r`This matches the slide: $\frac{1}{x}dx = \frac{2v}{1 - v^2}dv$`, trail: r`$\frac{dx}{x} = \frac{2v}{1 - v^2}dv$` },
        { type: 'mcq', q: 'Integrate both sides:', options: [r`$\ln|x| = -\ln|1 - v^2| + \ln|c|$`, r`$\ln|x| = \ln|1 - v^2| + c$`, r`$x = v^2 + c$`, r`$\ln|x| = 2\ln|v| + c$`], answer: 0,
          why: { 1: r`Careful with the sign: $\frac{d}{dv}(1 - v^2) = -2v$, so $\int\frac{2v}{1 - v^2}dv = -\ln|1 - v^2|$.` },
          explain: r`$\int\frac{2v\,dv}{1 - v^2} = -\ln|1 - v^2|$. Writing the constant as $\ln|c|$ makes combining the logs easy.`, trail: r`$\ln|x| = \ln\left|\frac{c}{1 - v^2}\right|$` },
        { type: 'mcq', q: r`Undo the logs and put $v = \frac{y}{x}$ back. The solution is…`, options: [r`$x^2 - y^2 = cx$`, r`$x^2 + y^2 = cx$`, r`$y = cx^2$`, r`$x - y = c$`], answer: 0,
          explain: r`$x = \frac{c}{1 - y^2/x^2} = \frac{cx^2}{x^2 - y^2} \Rightarrow x^2 - y^2 = cx$ ✓ (slide answer)`, trail: r`$\boxed{x^2 - y^2 = cx}$` },
      ],
    },
    {
      id: 'w4-5', type: 'puzzle', title: 'Slide Example 5 (+ spot the typo)', desc: 'x dy − y dx − √(x² − y²) dx = 0',
      problem: r`Solve $\;x\,dy - y\,dx - \sqrt{x^2 - y^2}\,dx = 0 \quad (x > 0)$.`,
      steps: [
        { type: 'mcq', q: 'The class should explain why it is homogeneous. Of what degree?', options: ['1', '2', '0', 'It is not homogeneous'], answer: 0,
          explain: r`$x$, $y$ and $\sqrt{x^2 - y^2}$ all scale by exactly $\lambda$, so the degree is 1.`, trail: 'Homogeneous of degree 1' },
        { type: 'mcq', q: r`Substitute $y = xv$, $dy = v\,dx + x\,dv$ and divide by $x$. What remains?`, options: [r`$x\,dv - \sqrt{1 - v^2}\,dx = 0$`, r`$v\,dx - \sqrt{1 - v^2}\,dv = 0$`, r`$x\,dv + v\,dx = 0$`, r`$dv = \sqrt{1 - v^2}\,dx$`], answer: 0,
          explain: r`$v\,dx + x\,dv - v\,dx - \sqrt{1 - v^2}\,dx = 0$. The $v\,dx$ terms cancel!`, trail: r`$x\,dv = \sqrt{1 - v^2}\,dx$` },
        { type: 'mcq', q: r`Integrate $\int\frac{dv}{\sqrt{1 - v^2}} = \int\frac{dx}{x}$:`, options: [r`$\sin^{-1}v = \ln x + c$`, r`$\cos^{-1}v = \ln x + c$`, r`$\sqrt{1 - v^2} = \ln x + c$`, r`$\tan^{-1}v = x + c$`], answer: 0, explain: r`The standard integral $\int\frac{dv}{\sqrt{1 - v^2}} = \sin^{-1}v$.`, trail: r`$\sin^{-1}\frac{y}{x} = \ln x + c$` },
        { type: 'mcq', q: r`🔎 Now solve for $y$. (Careful: some copies of the slide show a different final line!)`, options: [r`$y = x\sin(\ln x + c)$`, r`$y = x\sin(x + c)$`, r`$y = \sin(\ln x + c)$`, r`$y = x\ln x + c$`], answer: 0,
          why: { 1: r`That is the version printed in the slides, but it's a typo! Taking $\sin$ of both sides of $\sin^{-1}\frac{y}{x} = \ln x + c$ gives $\frac{y}{x} = \sin(\ln x + c)$. The $\ln$ must stay.`, 2: r`Don't forget to multiply by $x$: $\frac{y}{x} = \sin(\cdots)$.` },
          explain: r`$\frac{y}{x} = \sin(\ln x + c) \Rightarrow y = x\sin(\ln x + c)$. ✅ You can check it: it satisfies the ODE. (The slide's $x\sin(x + c)$ does not.)`, trail: r`$\boxed{y = x\sin(\ln x + c)}$` },
      ],
    },
    {
      id: 'w4-6', type: 'puzzle', title: 'Lecture Exercises (IVPs)', desc: 'Exercises (2) and (3) from the slides.',
      problem: r`(2) $\;xy' = y + 3x^4\cos^2(y/x),\;\; y(1) = 0$`,
      steps: [
        { type: 'mcq', q: r`With $y = xv$: $x(v + xv') = xv + 3x^4\cos^2 v$. Simplify and separate:`, options: [r`$\sec^2v\,dv = 3x^2\,dx$`, r`$\cos^2v\,dv = 3x^2\,dx$`, r`$\sec^2v\,dv = 3x^3\,dx$`, r`$dv = 3x^4\,dx$`], answer: 0,
          why: { 2: r`After cancelling $xv$ you get $x^2v' = 3x^4\cos^2v$. Divide by $x^2$: $v' = 3x^2\cos^2 v$.` },
          explain: r`$x^2v' = 3x^4\cos^2v \Rightarrow \frac{dv}{\cos^2v} = 3x^2dx$, i.e. $\sec^2v\,dv = 3x^2dx$.`, trail: r`$\sec^2v\,dv = 3x^2\,dx \Rightarrow \tan v = x^3 + C$` },
        { type: 'input', q: r`Use $y(1) = 0$, so $v(1) = 0$. Find $C$ in $\tan v = x^3 + C$.`, prefix: r`$C =$`, num: -1, show: '-1', hint: r`$\tan 0 = 0 = 1 + C$`, explain: r`$0 = 1 + C \Rightarrow C = -1$`, trail: r`$C = -1$` },
        { type: 'input', q: r`Write $y$. (Type <code>arctan</code>, <code>atan</code> or <code>tan^-1</code>.)`, prefix: r`$y =$`, expr: 'x*atan(x^3-1)', vars: ['x'], ranges: { x: [0.3, 1.5] }, show: r`$x\tan^{-1}(x^3 - 1)$`,
          hint: r`$\tan\frac{y}{x} = x^3 - 1 \Rightarrow \frac{y}{x} = \tan^{-1}(x^3 - 1)$`, explain: r`$y = x\tan^{-1}(x^3 - 1)$`, trail: r`$\boxed{y = x\tan^{-1}(x^3 - 1)}$`,
          verify: { order: 1, de: (x, y, d1) => x * d1 - y - 3 * x ** 4 * Math.cos(y / x) ** 2, conds: [[1, 0, 0]] } },
        { type: 'learn', html: r`<h3>Exercise (3): $\;xy' = (y - x)^3 + y,\;\; y(1) = \frac{3}{2}$</h3>
          <p>With $y = xv$: $x^2v' = x^3(v - 1)^3$, so $\frac{dv}{(v - 1)^3} = x\,dx$.</p>
          <p>Integrate: $-\frac{1}{2(v - 1)^2} = \frac{x^2}{2} + C$.</p>` },
        { type: 'input', q: r`With $v(1) = \frac{3}{2}$, find $C$.`, prefix: r`$C =$`, num: -2.5, show: r`$-\frac{5}{2}$`, hint: r`$v - 1 = \frac{1}{2}$, so the left side is $-\frac{1}{2\cdot\frac14} = -2$.`, explain: r`$-2 = \frac{1}{2} + C \Rightarrow C = -\frac{5}{2}$`, trail: r`(3): $C = -\frac{5}{2}$` },
        { type: 'input', q: r`Solve for $y$. (Hint: $(v - 1)^2 = \frac{1}{5 - x^2}$, and take the positive root since $v(1) - 1 > 0$.)`, prefix: r`$y =$`, expr: 'x + x/sqrt(5-x^2)', vars: ['x'], ranges: { x: [0.2, 2] }, show: r`$x + \frac{x}{\sqrt{5 - x^2}}$`,
          hint: r`$v = 1 + \frac{1}{\sqrt{5 - x^2}}$, and $y = xv$.`, explain: r`$y = x + \frac{x}{\sqrt{5 - x^2}}$, valid for $|x| < \sqrt5$. Check: $y(1) = 1 + \frac12 = \frac32$ ✓`, trail: r`$\boxed{y = x + \frac{x}{\sqrt{5 - x^2}}}$`,
          verify: { order: 1, de: (x, y, d1) => x * d1 - (y - x) ** 3 - y, conds: [[1, 0, 1.5]] } },
      ],
    },
    {
      id: 'w4-7', type: 'quest', title: 'Reducible Linear Coefficients', desc: '(ax + by + c)dx + (fx + gy + d)dy = 0',
      steps: [
        { type: 'learn', html: r`<h3>When the constants spoil homogeneity</h3>
          $$(ax + by + c)\,dx + (fx + gy + d)\,dy = 0$$
          <p>Compare the ratios $\frac{f}{a}$ and $\frac{g}{b}$:</p>
          <p><b>Case 1: $\frac{f}{a} \ne \frac{g}{b}$</b> (the lines intersect). Solve $ax + by + c = 0$, $fx + gy + d = 0$ to get the point $(h, k)$. Then shift: $x = X + h$, $y = Y + k$. The result is homogeneous in $X, Y$.</p>
          <p><b>Case 2: $\frac{f}{a} = \frac{g}{b}$</b> (parallel lines). Let $z = ax + by$, so $\frac{dz}{dx} = a + b\frac{dy}{dx}$. The result is separable in $x, z$.</p>` },
        { type: 'mcq', q: r`<em>Slide Example 6:</em> $(x + 2y + 3)\,dx + (2x + 4y - 1)\,dy = 0$. Which case?`, options: [r`Case 2, since $\frac{f}{a} = \frac{2}{1} = \frac{g}{b} = \frac{4}{2}$`, r`Case 1, since $\frac{f}{a} \ne \frac{g}{b}$`, 'Already homogeneous', 'Already separable'], answer: 0,
          explain: r`$a = 1, b = 2, f = 2, g = 4$, so both ratios are 2: Case 2. Let $z = x + 2y$.` },
        { type: 'mcq', q: r`With $z = x + 2y$ (so $dy = \frac{dz - dx}{2}$), the equation becomes…`, options: [r`$7\,dx + (2z - 1)\,dz = 0$`, r`$(z + 3)\,dx + (2z - 1)\,dz = 0$`, r`$7\,dz + (2z - 1)\,dx = 0$`, r`$(z + 3)\,dz = 0$`], answer: 0,
          why: { 1: r`You forgot the $-dx$ part of $dy = \frac{dz - dx}{2}$.` },
          explain: r`$(z + 3)dx + (2z - 1)\frac{dz - dx}{2} = 0$. Multiply by 2: $(2z + 6 - 2z + 1)dx + (2z - 1)dz = 0$, i.e. $7dx + (2z - 1)dz = 0$ (slide eq. 12).` },
        { type: 'mcq', q: 'Integrate and substitute back. The solution is…', options: [r`$7x + (x + 2y)^2 - (x + 2y) = c$`, r`$7x + (x + 2y) = c$`, r`$7x + z^2 = c$`, r`$x^2 + 2y = c$`], answer: 0,
          explain: r`$\int 7\,dx + \int(2z - 1)\,dz = 7x + z^2 - z = c$, with $z = x + 2y$.` },
        { type: 'mcq', q: r`<em>Slide Example 7:</em> $(x - 2y + 1)\,dx + (4x - 3y - 6)\,dy = 0$. Which case?`, options: [r`Case 1, since $\frac{f}{a} = 4 \ne \frac{g}{b} = \frac32$`, 'Case 2', 'Already homogeneous'], answer: 0, explain: r`$a = 1, b = -2, f = 4, g = -3$: $\frac{4}{1} \ne \frac{-3}{-2}$, so Case 1.` },
        { type: 'input', q: r`Solve $x - 2y + 1 = 0$ and $4x - 3y - 6 = 0$. What is $h$ (the $x$-value)? <br><small>🔎 Some copies of the slide print the second line as "$4x - 3y - 5 = 0$". That is a typo: the original equation has $-6$.</small>`, prefix: r`$h =$`, num: 3, show: '3',
          hint: r`$x = 2y - 1 \Rightarrow 4(2y - 1) - 3y - 6 = 0 \Rightarrow 5y = 10$.`, explain: r`$y = k = 2$ and $x = h = 3$. With the typo $-5$ you would get $y = \frac95$, which doesn't match the slide's $(3, 2)$.` },
        { type: 'mcq', q: r`After the shift $x = X + 3$, $y = Y + 2$, the slide solves the homogeneous equation and gets…`, options: [r`$x - y - 1 = c(x + 3y - 9)^5$`, r`$x - y = c(x + 3y)^5$`, r`$X - Y = c$`, r`$x + y = c$`], answer: 0,
          explain: r`$X - Y = c(X + 3Y)^5$, then substituting $X = x - 3$, $Y = y - 2$ gives $x - y - 1 = c(x + 3y - 9)^5$.` },
      ],
    },
    {
      id: 'w4-boss', type: 'boss', title: 'BOSS: The Swamp Serpent', desc: '3 hearts. 90 s per question.', hearts: 3, time: 90,
      steps: [
        { type: 'mcq', q: r`Degree of homogeneity of $f = \frac{x^2 + y^2}{x + y}$?`, options: ['1', '2', '3', 'Not homogeneous'], answer: 0, explain: r`$\frac{\lambda^2}{\lambda} = \lambda^1$` },
        { type: 'mcq', q: r`Which substitution should you use for $(x^2 - xy)\,dx + y^2\,dy = 0$?`, options: [r`$y = vx$`, r`$z = x + y$`, r`$x = X + h$`, 'None. It is separable'], answer: 0, explain: 'M and N are both homogeneous of degree 2.' },
        { type: 'input', q: r`Solve $\frac{dy}{dx} = -\frac{x}{y}$ with $y(0) = 2$ ($y > 0$).`, prefix: r`$y =$`, expr: 'sqrt(4-x^2)', vars: ['x'], ranges: { x: [-1.5, 1.5] }, show: r`$\sqrt{4 - x^2}$`, explain: r`$y\,dy = -x\,dx \Rightarrow y^2 = -x^2 + C$, and $C = 4$.` },
        { type: 'mcq', q: r`$(2x + y - 1)\,dx + (4x + 2y + 5)\,dy = 0$ falls under…`, options: [r`Case 2: $z = 2x + y$`, 'Case 1: shift the origin', r`$y = vx$ directly`], answer: 0, explain: r`$\frac{f}{a} = \frac42 = 2$ and $\frac{g}{b} = \frac21 = 2$. They are equal, so Case 2.` },
        { type: 'mcq', q: r`If $\frac{dy}{dx} = F\!\left(\frac{y}{x}\right)$ and $y = vx$, then…`, options: [r`$x\frac{dv}{dx} = F(v) - v$`, r`$\frac{dv}{dx} = F(v)$`, r`$x\frac{dv}{dx} = F(v) + v$`, r`$v = F(v)$`], answer: 0, explain: r`$v + xv' = F(v) \Rightarrow xv' = F(v) - v$, which is separable.` },
        { type: 'input', q: r`$\frac{dy}{dx} = \frac{x + y}{x}$, $y(1) = 0$, $x > 0$. Find $y$.`, prefix: r`$y =$`, expr: 'x*ln(x)', vars: ['x'], show: r`$x\ln x$`, explain: r`$xv' = 1 \Rightarrow v = \ln x + C$, and $C = 0$.` },
        { type: 'mcq', q: r`Which is the correct general solution of Example 5, $x\,dy - y\,dx - \sqrt{x^2 - y^2}\,dx = 0$?`, options: [r`$y = x\sin(\ln x + c)$`, r`$y = x\sin(x + c)$`, r`$y = x\cos(\ln x + c)$`], answer: 0, explain: r`From $\sin^{-1}\frac{y}{x} = \ln x + c$.` },
      ],
    },
  ],
  flashcards: [
    { id: 'f4-1', front: 'Separable equation', back: r`$\frac{dy}{dx} = g(x)h(y)$. Separate to $\int\frac{dy}{h(y)} = \int g(x)\,dx + C$.` },
    { id: 'f4-2', front: 'Homogeneous function of degree n', back: r`$f(\lambda x, \lambda y) = \lambda^n f(x, y)$ for all $\lambda$.` },
    { id: 'f4-3', front: 'Homogeneous ODE', back: r`$M\,dx + N\,dy = 0$ where $M$ and $N$ are homogeneous of the SAME degree.` },
    { id: 'f4-4', front: 'Substitution for homogeneous ODEs', back: r`$y = xv$, $\frac{dy}{dx} = v + x\frac{dv}{dx}$. This makes the equation separable in $v$ and $x$.` },
    { id: 'f4-5', front: r`Degree of any function of $\frac{y}{x}$`, back: r`0, since $\frac{\lambda y}{\lambda x} = \frac{y}{x}$.` },
    { id: 'f4-6', front: r`$(ax + by + c)dx + (fx + gy + d)dy = 0$ with $\frac{f}{a} \ne \frac{g}{b}$`, back: r`Case 1: solve the two lines for $(h, k)$, put $x = X + h$, $y = Y + k$, and the equation becomes homogeneous.` },
    { id: 'f4-7', front: r`Same form, but $\frac{f}{a} = \frac{g}{b}$`, back: r`Case 2: put $z = ax + by$, with $\frac{dz}{dx} = a + b\frac{dy}{dx}$. The equation becomes separable.` },
    { id: 'f4-8', front: "Newton's cooling, derived", back: r`$\frac{dT}{T - T_m} = -k\,dt \Rightarrow T = T_m + (T_0 - T_m)e^{-kt}$` },
  ],
};
