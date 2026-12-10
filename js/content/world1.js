// WORLD 1 — Basics Village. Aligned to Dr F. A. Wireko, MATH 251 Lecture One:
// what DEs are, variables & parameters, classification (type, order, degree, linearity),
// solutions & intervals, general solutions, forming a DE by eliminating arbitrary constants.
const r = String.raw;

export default {
  id: 'w1',
  num: 1,
  name: 'Basics Village',
  icon: '🏡',
  color: '#34d399',
  blurb: 'What a differential equation is, how to classify it (type, order, degree, linearity), how to check a solution, and how to build a DE from its general solution.',
  source: 'Lecture One: Introduction to Differential Equations',
  levels: [
    {
      id: 'w1-1', type: 'quest', title: 'What is a Differential Equation?', desc: 'Laws of nature are about rates of change.',
      steps: [
        { type: 'learn', html: r`<h3>Nature talks in rates of change</h3>
          <p>Many laws of the natural world describe <b>how fast things change</b>. Written mathematically, those rates are <b>derivatives</b>, and the equations are <b>differential equations</b>.</p>
          <p><em>From the slides:</em> Newton's 2nd law says acceleration is proportional to force and inversely proportional to mass:</p>
          $$\frac{d^2x}{dt^2} = \frac{F}{m}$$
          <p>Here $\frac{d^2x}{dt^2}$ is the acceleration, the 2nd derivative of position $x$.</p>` },
        { type: 'learn', html: r`<h3>Definition</h3>
          <p class="tip">A <b>differential equation</b> is an equation that involves one or more <b>derivatives or differentials</b> of an unknown function, say $y(t)$.</p>
          <p>Physical examples from the lecture:</p>
          <table class="models">
          <tr><td>⚡ RLC circuit</td><td>$L\frac{d^2q}{dt^2} + R\frac{dq}{dt} + \frac{1}{C}q = \varepsilon_0\cos\omega t$</td></tr>
          <tr><td>🕰️ Pendulum</td><td>$ml\frac{d^2\theta}{dt^2} + cl\frac{d\theta}{dt} + mg\sin\theta = F_0\cos\omega t$</td></tr>
          <tr><td>💨 Diffusion</td><td>$\frac{\partial u}{\partial t} = D\left(\frac{\partial^2 u}{\partial x^2} + \frac{\partial^2 u}{\partial y^2} + \frac{\partial^2 u}{\partial z^2}\right)$</td></tr></table>
          <p>Solving one means finding the <b>function</b>. For example, $\frac{dy}{dx} = -4$ is solved by every line $y = -4x + c$: a whole <b>family</b>.</p>`,
          plot: { xmin: -2, xmax: 2, ymin: -6, ymax: 6, curves: [-3, -1.5, 0, 1.5, 3].map((c, i) => ({ f: (x) => -4 * x + c, color: i === 2 ? '#fbbf24' : '#5eead4', width: i === 2 ? 3 : 1.6 })), field: () => -4 } },
        { type: 'mcq', q: 'Which one is a differential equation?',
          options: [r`$x^2 + 3x - 4 = 0$`, r`$\frac{dy}{dt} + 2y = 0$`, r`$y = e^{2x}$`, r`$\int x\,dx = \frac{x^2}{2} + C$`],
          answer: 1,
          why: { 0: 'That is an algebraic equation. Its unknown is a number, and there is no derivative.', 2: 'That is a function, possibly a solution of a DE, but no derivative of an unknown appears.', 3: 'That is an integral identity, not an equation for an unknown function.' },
          explain: r`$\frac{dy}{dt} + 2y = 0$ (slide eq. 2) involves the derivative of the unknown function $y(t)$.` },
        { type: 'mcq', q: 'Which of these is NOT listed in the lecture as a physical phenomenon modelled by DEs?', options: ['Fluid motion', 'Spread of seismic waves', 'Population dynamics', 'Counting prime numbers'], answer: 3,
          explain: 'From the slides: fluid motion, electric circuits, heat dissipation, seismic waves and population dynamics. Primes are number theory, with no rates of change.' },
      ],
    },
    {
      id: 'w1-2', type: 'quest', title: 'Variables & Parameters', desc: 'Dependent, independent, or a constant?',
      steps: [
        { type: 'learn', html: r`<h3>Who depends on whom?</h3>
          <ul><li><b>Dependent variable:</b> the quantity that changes (position, temperature, population). <em>A variable is dependent if a derivative of it occurs in the equation.</em></li>
          <li><b>Independent variable:</b> the variable the change is measured <em>with respect to</em>.</li>
          <li><b>Parameter:</b> a constant in the equation, like $k$, $\omega$, $m$ or $L$.</li></ul>
          <p>Slide eq. (12), simple harmonic motion: $\frac{d^2z}{dt^2} + \omega^2 z = 0$</p>
          <p>Here $z$ is dependent, $t$ is independent and $\omega$ is a parameter.</p>
          <p class="tip">💡 In $\frac{d\,\square}{d\,\triangle}$: the top is dependent and the bottom is independent.</p>` },
        { type: 'mcq', q: r`In-class Exercise 2: in $\frac{dR}{dt} + kR = 0$, what is the dependent variable?`, options: ['R', 't', 'k', 'There is none'], answer: 0, explain: r`$R$ appears on top of $\frac{dR}{dt}$. $t$ is independent and $k$ is a parameter.` },
        { type: 'sort', q: r`For the circuit $L\frac{d^2i}{dt^2} + R\frac{di}{dt} + \frac{1}{C}i = E\omega\cos\omega t$, sort each symbol.`, buckets: ['Dependent', 'Independent', 'Parameter'],
          items: [[r`$i$`, 0], [r`$t$`, 1], [r`$L$`, 2], [r`$R$`, 2], [r`$C$`, 2], [r`$\omega$`, 2]],
          explain: r`The current $i(t)$ is the unknown. Time $t$ is what we differentiate with respect to. $L, R, C, E, \omega$ are fixed constants of the circuit.` },
        { type: 'mcq', q: r`In the Schrödinger equation $i\hbar\frac{\partial\psi}{\partial t} = -\frac{\hbar^2}{2m}\frac{\partial^2\psi}{\partial x^2} + V(x)\psi$, what are the independent variables?`, options: [r`$t$ and $x$`, r`$\psi$ only`, r`$m$ and $\hbar$`, r`$t$ only`], answer: 0,
          explain: r`From the slides: $\psi$ is dependent, $t$ and $x$ are independent, and $m, \hbar$ are parameters. Two independent variables means a PDE.` },
        { type: 'mcq', q: r`In $\frac{d^3x}{dy^3} + x\frac{dx}{dy} - 4xy = 0$, what is the dependent variable?`, options: ['x', 'y'], answer: 0,
          why: { 1: r`Look at the derivative: $\frac{dx}{dy}$ has $x$ on top. The letters are swapped from the usual!` },
          explain: r`Here $x$ is the unknown function of $y$. Don't assume $y$ is always dependent: <b>read the derivative</b>.` },
      ],
    },
    {
      id: 'w1-3', type: 'quest', title: 'Type, Order & Degree', desc: 'Classify like the lecturer.',
      steps: [
        { type: 'learn', html: r`<h3>Classification</h3>
          <p>DEs are classified by <b>type</b>, <b>order</b>, <b>degree</b> and <b>linearity</b>. The solving method depends heavily on the class!</p>
          <p><b>Type.</b> Only ordinary derivatives $\frac{dy}{dx}$ (one independent variable) means an <b>ODE</b>. Partial derivatives $\frac{\partial u}{\partial x}$ (two or more independent variables) means a <b>PDE</b>.</p>` },
        { type: 'sort', q: 'Type: ODE or PDE?', buckets: ['ODE', 'PDE'],
          items: [[r`$\frac{dy}{dx} = ky$ (growth)`, 0], [r`$\frac{\partial y}{\partial t} + c\frac{\partial y}{\partial x} = 0$ (transport)`, 1], [r`$\frac{dy}{dt} = k(A - y)$ (cooling)`, 0], [r`$\frac{\partial u}{\partial t} = \frac{\partial^2 u}{\partial x^2}$ (heat)`, 1], [r`$m\frac{d^2x}{dt^2} + c\frac{dx}{dt} + kx = f(t)$ (vibrations)`, 0], [r`$\frac{\partial^2 u}{\partial t^2} = \frac{\partial^2 u}{\partial x^2}$ (wave)`, 1]],
          explain: r`These are the ODE and PDE examples from the slides. The $\partial$ symbol means PDE.` },
        { type: 'learn', html: r`<h3>Order</h3>
          <p>The <b>order</b> is the order of the <b>highest derivative</b> in the equation.</p>
          <p>Slide examples: $\frac{dy}{dx} + 2y = 5$ is order 1, and $\frac{d^2y}{dx^2} + 3k\frac{dy}{dx} + y = 0$ is order 2.</p>
          <p class="tip">⚠️ A <em>power</em> of a derivative is not its <em>order</em>: $(y')^5$ is still 1st order.</p>` },
        { type: 'input', q: r`What is the order of $y^{(4)} + 10y'' - 4y' + 2y = \cos t$? (slide eq. 7)`, num: 4, show: '4', hint: r`$y^{(4)}$ means the 4th derivative.`, explain: r`The highest derivative is $y^{(4)}$, so the order is 4.` },
        { type: 'learn', html: r`<h3>Degree</h3>
          <p>The <b>degree</b> is the power of the <b>highest-order derivative</b>, after the equation is <b>rationalised and cleared of fractions</b> in all its derivatives.</p>
          <p><em>Slide eq. 23:</em> $\frac{d^3y}{dx^3} = \left[\left(\frac{dy}{dx}\right)^3 + e^x\right]^{3/2}$</p>
          <p>Square both sides: $\left(\frac{d^3y}{dx^3}\right)^2 = \left[\left(\frac{dy}{dx}\right)^3 + e^x\right]^3$</p>
          <p>That gives <b>order 3, degree 2</b>. Notice that the cube on $y'$ doesn't matter, because $y'$ is not the highest derivative.</p>` },
        { type: 'input', q: r`<em>Slide eq. 24:</em> $\left(\frac{d^3y}{dx^3}\right)^2 + \left(\frac{d^2y}{dx^2}\right)^5 + \frac{y}{x^2+1} = e^x$. What is its degree?`, num: 2, show: '2',
          hint: r`Which is the highest derivative? Ignore the power 5 on $y''$.`, explain: r`The highest derivative $y'''$ is squared, so the degree is 2 (order 3).` },
        { type: 'mcq', q: r`In-class Ex. 3(2): $\frac{d^2y}{dx^2} = \frac{m}{H}\sqrt{1 + \left(\frac{dy}{dx}\right)^2}$. What are its order and degree?`, options: ['Order 2, degree 1', 'Order 2, degree 2', 'Order 1, degree 2', 'Order 2, degree ½'], answer: 1,
          why: { 0: r`Rationalise first! Square both sides: $(y'')^2 = \frac{m^2}{H^2}\left(1 + (y')^2\right)$.`, 3: 'The degree is always found after clearing roots, so it is a whole number.' },
          explain: r`Squaring gives $(y'')^2 = \frac{m^2}{H^2}(1 + (y')^2)$: order 2, degree 2.` },
        { type: 'mcq', q: r`In-class Ex. 3(4): $\left(\frac{d^2y}{dx^2}\right)^3 + 3y\left(\frac{dy}{dx}\right)^7 + y^3\left(\frac{dy}{dx}\right)^3 = 5x$. What are its order and degree?`, options: ['Order 2, degree 3', 'Order 1, degree 7', 'Order 2, degree 7', 'Order 7, degree 2'], answer: 0,
          why: { 1: r`The highest derivative is $y''$, not $y'$.`, 2: r`The 7 is on $y'$. The degree uses the power of the <b>highest</b> derivative $y''$.`, 3: 'Order counts derivatives, not powers.' },
          explain: r`The highest derivative $y''$ is cubed: order 2, degree 3.` },
        { type: 'mcq', q: r`In-class Ex. 3(3): $\frac{d^2y}{dx^2} + \frac{g}{l}\sin y = 0$. What are its order and degree?`, options: ['Order 2, degree 1', 'Degree not defined', 'Order 1, degree 2', 'Order 2, degree 2'], answer: 0,
          why: { 1: r`$\sin$ acts on $y$, not on a derivative. The equation is still a polynomial in the derivatives.` },
          explain: r`$y''$ appears to power 1: order 2, degree 1. (The $\sin y$ makes it <b>nonlinear</b>, which is a different question!)` },
      ],
    },
    {
      id: 'w1-4', type: 'quest', title: 'Linear or Nonlinear?', desc: 'The classification that decides your method.',
      steps: [
        { type: 'learn', html: r`<h3>Linear DEs (slide eq. 25)</h3>
          $$a_n(x)y^{(n)} + a_{n-1}(x)y^{(n-1)} + \dots + a_1(x)y' + a_0(x)y = f(x)$$
          <p>The coefficients $a_k$ are functions of the <b>independent variable only</b>. The conditions:</p>
          <ol><li>The dependent variable and all its derivatives occur only to the <b>first power</b>.</li>
          <li>There are no <b>products</b> of $y$ and its derivatives.</li>
          <li>There are no <b>transcendental functions</b> of $y$ or its derivatives (trig, log, exponential).</li></ol>
          <p>Example: $3x^2y'' + 2\ln(x)\,y' + e^xy = 3\cos x$ is <b>linear</b>. The $\ln x$, $e^x$ and $\cos x$ only involve $x$!</p>` },
        { type: 'sort', q: 'Linear or nonlinear? (all from Lecture One)', buckets: ['Linear', 'Nonlinear'],
          items: [[r`$\frac{dy}{dx} + y = x^2$`, 0], [r`$3x^2y'' + 2\ln(x)y' + e^xy = 3\cos x$`, 0], [r`$\frac{dy}{dx} + y^2 = 0$`, 1], [r`$\left(\frac{dy}{dx}\right)^2 + cy = 0$`, 1], [r`$4yy'' - x^3y' + \cos y = e^{2x}$`, 1], [r`$\frac{d^3y}{dt^3} + t\frac{dy}{dt} + (\cos^2 t)y = t^5$`, 0], [r`$\frac{d^2y}{dt^2} + \sin(t + y) = \sin t$`, 1]],
          explain: r`Nonlinear because of: $y^2$ (power), $(y')^2$ (power), $yy''$ and $\cos y$ (product and transcendental), and $\sin(t + y)$ (a function of $y$). Functions of the <b>independent</b> variable, like $x^2$, $\ln x$ or $\cos^2 t$, are allowed.` },
        { type: 'mcq', q: r`Bed-time trial 3: $\frac{d^2y}{dx^2} - 0.1(1 - y^2)\frac{dy}{dx} + 9y = 0$ is…`, options: ['Linear, order 2', 'Nonlinear, order 2', 'Linear, order 1', 'Nonlinear, order 1'], answer: 1,
          explain: r`Expanding gives $-0.1y' + 0.1\,y^2y'$, a product of $y^2$ and $y'$, so it is nonlinear. (This is the famous Van der Pol oscillator from electronics.)` },
        { type: 'mcq', q: r`Bed-time trial 2: $y\left[1 + \left(\frac{dy}{dx}\right)^2\right] = c$ is…`, options: ['Order 1, degree 2, nonlinear', 'Order 2, degree 1, linear', 'Order 1, degree 1, linear', 'Order 2, degree 2, nonlinear'], answer: 0,
          explain: r`Only $y'$ appears (order 1), and it is squared (degree 2). The squared derivative and the product $y(y')^2$ make it nonlinear.` },
      ],
    },
    {
      id: 'w1-5', type: 'quest', title: 'Is it a Solution?', desc: 'Substitute, simplify, check the interval.',
      steps: [
        { type: 'learn', html: r`<h3>Testing a solution</h3>
          <p>A <b>solution</b> is any function that turns the DE into an <b>identity</b> on an interval. To test one:</p>
          <ol><li>Substitute $y(x)$ and its derivatives into the DE.</li><li>Simplify until both sides are equal.</li><li>Check the <b>interval</b> where it is valid.</li></ol>
          <p><em>Slide Example 1:</em> $y = c_1\cos x + c_2\sin x$ for $y'' + y = 0$:</p>
          $$y'' = -c_1\cos x - c_2\sin x \;\Rightarrow\; y'' + y = 0 \ \checkmark$$
          <p>This works for <b>any</b> $c_1, c_2$, on the whole real line $(-\infty, \infty)$.</p>` },
        { type: 'mcq', q: r`In-class (1): is $y = e^{-x} + \sin x$ a solution of $\frac{d^2y}{dx^2} + y = 2e^{-x}$?`, options: ['Yes', 'No'], answer: 0,
          why: { 1: r`Compute: $y'' = e^{-x} - \sin x$. Now add $y$.` },
          explain: r`$y'' + y = (e^{-x} - \sin x) + (e^{-x} + \sin x) = 2e^{-x}$ ✓` },
        { type: 'mcq', q: r`In-class (2): is $y = \pi e^{-\cos x}$ a solution of $y' = y\sin x$?`, options: ['Yes', 'No'], answer: 0,
          explain: r`By the chain rule, $y' = \pi e^{-\cos x}\cdot\sin x = y\sin x$ ✓` },
        { type: 'mcq', q: r`In-class (3): is $y = e^{3x} - \frac{e^x}{2}$ a solution of $y' = 3y + e^x$?`, options: ['Yes', 'No'], answer: 0,
          explain: r`$y' = 3e^{3x} - \frac{e^x}{2}$, and $3y + e^x = 3e^{3x} - \frac{3e^x}{2} + e^x = 3e^{3x} - \frac{e^x}{2}$ ✓` },
        { type: 'mcq', q: r`Is $y = e^{2x}$ a solution of $y'' - y = 0$?`, options: ['Yes', 'No'], answer: 1,
          explain: r`$y'' - y = 4e^{2x} - e^{2x} = 3e^{2x} \neq 0$. Not a solution. ($e^{x}$, $e^{-x}$ and $\cosh x$ are.)` },
        { type: 'input', q: r`Exercise 2(1): for $y = 3t + t^2$, compute $ty' - y$ and simplify.`, prefix: r`$ty' - y =$`, expr: 't^2', vars: ['t'], show: r`$t^2$`,
          hint: r`$y' = 3 + 2t$, so $ty' = 3t + 2t^2$.`, explain: r`$ty' - y = 3t + 2t^2 - 3t - t^2 = t^2$ ✓, so $y$ solves $ty' - y = t^2$.` },
        { type: 'learn', html: r`<h3>⚠️ The interval matters</h3>
          <p><em>Slide Example 2:</em> $y = \frac{1}{x^2 - 1}$ solves $y' + 2xy^2 = 0$ on $I = (-1, 1)$.</p>
          <p>But it is <b>undefined at $x = \pm1$</b>, so it can't be a solution on any interval containing those points.</p>`,
          plot: { xmin: -3, xmax: 3, ymin: -5, ymax: 5, curves: [{ f: (x) => (Math.abs(x) < 1 ? 1 / (x * x - 1) : NaN), color: '#34d399', width: 3 }, { f: (x) => (Math.abs(x) > 1.001 ? 1 / (x * x - 1) : NaN), color: '#5eead4', width: 1.4, dash: [5, 4] }], vlines: [{ x: -1, color: '#f87171' }, { x: 1, color: '#f87171' }] } },
        { type: 'mcq', q: r`On which interval is $y = \frac{1}{x^2 - 1}$ a valid solution containing $x = 0$?`, options: [r`$(-1, 1)$`, r`$(-\infty, \infty)$`, r`$[-1, 1]$`, r`$(0, \infty)$`], answer: 0,
          why: { 1: r`It blows up at $x = \pm1$.`, 2: r`$x = \pm1$ can't be included: $y$ is undefined there.`, 3: r`That interval contains $x = 1$, where $y$ is undefined.` },
          explain: r`It must avoid $x = \pm1$, so the largest interval containing 0 is $(-1, 1)$.` },
      ],
    },
    {
      id: 'w1-6', type: 'puzzle', title: 'Build the DE: Eliminate the Constants', desc: 'Slide Example 1, step by step.',
      problem: r`Find the differential equation whose general solution is $\;y = c_1e^{-2x} + c_2e^{3x}$.`,
      steps: [
        { type: 'learn', html: r`<h3>General solution → differential equation</h3>
          <p>The <b>general solution</b> is a formula giving all solutions: a <b>family</b> with $n$ arbitrary constants for an $n$th-order DE.</p>
          <p>To go backwards (from the slides):</p>
          <ol><li><b>Differentiate</b> $n$ times, where $n$ is the number of arbitrary constants.</li><li><b>Eliminate</b> the constants from the equations you get.</li></ol>` },
        { type: 'input', q: 'How many times should we differentiate?', num: 2, show: '2', hint: r`Count the arbitrary constants: $c_1, c_2$.`, explain: 'There are 2 constants, so we differentiate twice. The result will be a 2nd-order DE.', trail: r`2 constants, so differentiate twice` },
        { type: 'input', q: r`Find $y'$. (Type <code>c1</code>, <code>c2</code>.)`, prefix: r`$y' =$`, expr: '-2*c1*exp(-2*x)+3*c2*exp(3*x)', vars: ['x', 'c1', 'c2'], show: r`$-2c_1e^{-2x} + 3c_2e^{3x}$`,
          hint: r`$\frac{d}{dx}e^{-2x} = -2e^{-2x}$`, explain: 'Chain rule on each term.', trail: r`$y' = -2c_1e^{-2x} + 3c_2e^{3x}$` },
        { type: 'input', q: r`Find $y''$.`, prefix: r`$y'' =$`, expr: '4*c1*exp(-2*x)+9*c2*exp(3*x)', vars: ['x', 'c1', 'c2'], show: r`$4c_1e^{-2x} + 9c_2e^{3x}$`,
          hint: 'Differentiate y′ again.', explain: r`$(-2)^2 = 4$ and $3^2 = 9$.`, trail: r`$y'' = 4c_1e^{-2x} + 9c_2e^{3x}$` },
        { type: 'mcq', q: r`Kill $c_1$: what is $2y + y'$?`, options: [r`$5c_2e^{3x}$`, r`$c_2e^{3x}$`, r`$4c_1e^{-2x} + 5c_2e^{3x}$`, r`$0$`], answer: 0,
          explain: r`$2c_1e^{-2x} - 2c_1e^{-2x} = 0$ and $2c_2e^{3x} + 3c_2e^{3x} = 5c_2e^{3x}$.`, trail: r`$2y + y' = 5c_2e^{3x}$` },
        { type: 'mcq', q: r`Similarly $2y' + y'' = 15c_2e^{3x}$. Since that is $3\times(2y + y')$, the DE is…`, options: [r`$y'' - y' - 6y = 0$`, r`$y'' + y' - 6y = 0$`, r`$y'' - 6y = 0$`, r`$y'' - y' + 6y = 0$`], answer: 0,
          why: { 1: r`Expand carefully: $2y' + y'' = 6y + 3y' \Rightarrow y'' - y' - 6y = 0$.` },
          explain: r`$2y' + y'' = 6y + 3y' \Rightarrow y'' - y' - 6y = 0$, slide eq. (56). Check: $r^2 - r - 6 = (r+2)(r-3)$ has roots $-2$ and $3$ ✓`, trail: r`$\boxed{y'' - y' - 6y = 0}$` },
        { type: 'input', q: r`Slide Example 2: for $y = c_1e^x + c_2e^{-x} + 2x$, the constants eliminate to give $y'' = ?$ (in terms of $x$ and $y$)`, prefix: r`$y'' =$`, expr: 'y - 2*x', vars: ['x', 'y'], show: r`$y - 2x$`,
          hint: r`$y'' = c_1e^x + c_2e^{-x}$. Compare with $y = c_1e^x + c_2e^{-x} + 2x$.`, explain: r`$y'' = y - 2x$, i.e. $y'' - y + 2x = 0$ (slide eq. 66).` },
      ],
    },
    {
      id: 'w1-7', type: 'puzzle', title: 'Exercise 1: Elimination Drills', desc: 'The three exercises at the end of Lecture One.',
      problem: r`Eliminate the arbitrary constants to find each differential equation.`,
      steps: [
        { type: 'mcq', q: r`(1) $y = c_0 + c_1x + c_2x^2 + c_3x^3$. Which DE does it satisfy?`, options: [r`$\frac{d^4y}{dx^4} = 0$`, r`$\frac{d^3y}{dx^3} = 0$`, r`$\frac{d^4y}{dx^4} = 6$`, r`$y'' = 0$`], answer: 0,
          why: { 1: r`$y''' = 6c_3$, which still contains a constant. Differentiate once more.` },
          explain: r`4 constants, so differentiate 4 times: $y''' = 6c_3$, then $y^{(4)} = 0$.`, trail: r`(1) $y^{(4)} = 0$` },
        { type: 'learn', html: r`<h3>(2) $(x - c)^2 + y^2 = c^2$</h3>
          <p>1 constant, so differentiate once (implicitly): $2(x - c) + 2yy' = 0 \Rightarrow c = x + yy'$.</p>
          <p>Expanding the original: $x^2 - 2cx + y^2 = 0 \Rightarrow c = \frac{x^2 + y^2}{2x}$.</p>
          <p>Set the two expressions for $c$ equal and solve for $y'$.</p>` },
        { type: 'input', q: r`Find $y'$ in terms of $x$ and $y$.`, prefix: r`$y' =$`, expr: '(y^2 - x^2)/(2*x*y)', vars: ['x', 'y'], show: r`$\frac{y^2 - x^2}{2xy}$`,
          hint: r`$x + yy' = \frac{x^2 + y^2}{2x}$. Multiply by $2x$: $2x^2 + 2xyy' = x^2 + y^2$.`, explain: r`$2xyy' = y^2 - x^2$, so $y' = \frac{y^2 - x^2}{2xy}$. (This is a family of circles through the origin.)`, trail: r`(2) $2xy\,y' = y^2 - x^2$` },
        { type: 'mcq', q: r`(3) Eliminate $B$ and $a$ from $x = B\cos(\omega t + a)$, where $\omega$ is a parameter.`, options: [r`$\frac{d^2x}{dt^2} + \omega^2x = 0$`, r`$\frac{dx}{dt} + \omega x = 0$`, r`$\frac{d^2x}{dt^2} - \omega^2x = 0$`, r`$\frac{d^2x}{dt^2} = \omega^2$`], answer: 0,
          explain: r`$\dot x = -B\omega\sin(\omega t + a)$ and $\ddot x = -B\omega^2\cos(\omega t + a) = -\omega^2x$. That gives simple harmonic motion: springs, pendulums, AC circuits.`, trail: r`(3) $\ddot x + \omega^2 x = 0$` },
      ],
    },
    {
      id: 'w1-boss', type: 'boss', title: 'BOSS: The Classifier', desc: '3 hearts. 75 s per question.', hearts: 3, time: 75,
      steps: [
        { type: 'mcq', q: r`What is the order of $x\,y''' + (y'')^5 - y = 0$?`, options: ['5', '3', '2', '1'], answer: 1, explain: r`The highest derivative is $y'''$, so the order is 3. The 5 is a power.` },
        { type: 'mcq', q: r`What is the degree of $x\,y''' + (y'')^5 - y = 0$?`, options: ['5', '3', '1', 'Not defined'], answer: 2, explain: r`The degree is the power of the <b>highest</b> derivative $y'''$, which is 1.` },
        { type: 'mcq', q: 'Which equation is linear?', options: [r`$y' + y^2 = x$`, r`$y'' + e^y = 0$`, r`$x^3y'' - 2y' + y = \cos x$`, r`$y\,y'' = 1$`], answer: 2, explain: r`Only option 3 has $y, y', y''$ to the first power, with coefficients in $x$ only.` },
        { type: 'mcq', q: r`Bed-time trial 1: $\frac{\partial N}{\partial t} = \frac{\partial^2 N}{\partial r^2} + \frac{1}{r}\frac{\partial N}{\partial r} + kN$ is…`, options: ['ODE, order 2', 'PDE, order 2, linear', 'PDE, order 1', 'ODE, nonlinear'], answer: 1, explain: r`It has partial derivatives in $t$ and $r$, the highest is $\partial^2/\partial r^2$, and $N$ appears only to power 1.` },
        { type: 'mcq', q: r`Bed-time trial 4: $\frac{d^4y}{dx^4} = x(1 - x)$ is…`, options: ['ODE, order 4, degree 1, linear', 'ODE, order 4, nonlinear', 'ODE, order 1, degree 4', 'PDE, order 4'], answer: 0, explain: r`The right side involves only $x$. $y^{(4)}$ appears to power 1, so it is linear.` },
        { type: 'mcq', q: r`Is $y = e^x + \frac{\sin x}{2} - \frac{\cos x}{2}$ a solution of $y' = \cos x + y$?`, options: ['Yes', 'No'], answer: 0, explain: r`$y' = e^x + \frac{\cos x}{2} + \frac{\sin x}{2}$, and $\cos x + y$ gives exactly the same ✓` },
        { type: 'mcq', q: r`Is $y = t^{-2}$ a solution of $t^2y'' + 5ty' + 4y = 0$ for $t > 0$?`, options: ['Yes', 'No'], answer: 0, explain: r`$y' = -2t^{-3}$ and $y'' = 6t^{-4}$, so $6t^{-2} - 10t^{-2} + 4t^{-2} = 0$ ✓` },
        { type: 'mcq', q: r`Which DE has general solution $y = c_1e^{x} + c_2e^{2x}$?`, options: [r`$y'' - 3y' + 2y = 0$`, r`$y'' + 3y' + 2y = 0$`, r`$y'' - 2y = 0$`, r`$y' - 3y = 0$`], answer: 0, explain: r`Roots 1 and 2 give $(r-1)(r-2) = r^2 - 3r + 2$. Or eliminate $c_1, c_2$ by differentiating twice.` },
        { type: 'input', q: r`In $\frac{dQ}{dt} = 10 - \frac{Q}{20}$, how many independent variables are there?`, num: 1, show: '1 (t)', explain: r`Only $t$, so it is an ODE.` },
      ],
    },
  ],
  flashcards: [
    { id: 'f1-1', front: 'What is a differential equation?', back: 'An equation involving one or more derivatives or differentials of an unknown function, say y(t).' },
    { id: 'f1-2', front: 'ODE vs PDE?', back: r`ODE: only ordinary derivatives (one independent variable). PDE: partial derivatives $\partial$ (two or more independent variables).` },
    { id: 'f1-3', front: 'Order of a DE', back: 'The order of the highest derivative that appears.' },
    { id: 'f1-4', front: 'Degree of a DE', back: 'The power of the highest-order derivative, after the equation is rationalised and cleared of fractions in its derivatives.' },
    { id: 'f1-5', front: 'The 3 conditions for a linear DE', back: r`(1) $y$ and its derivatives only to the first power. (2) No products of $y$ with its derivatives. (3) No transcendental functions (trig, log, exp) of $y$ or its derivatives.` },
    { id: 'f1-6', front: 'How do you test a solution?', back: 'Substitute y and its derivatives into the DE, simplify to an identity, and check the interval of validity.' },
    { id: 'f1-7', front: 'Dependent vs independent vs parameter', back: 'Dependent: a derivative of it occurs (the unknown). Independent: we differentiate with respect to it. Parameter: a constant like k, ω, m.' },
    { id: 'f1-8', front: 'General solution', back: 'A formula giving all solutions of the DE: a family with n arbitrary constants for an nth-order DE.' },
    { id: 'f1-9', front: 'Forming a DE from a general solution', back: 'Differentiate n times (n = number of arbitrary constants), then eliminate the constants.' },
    { id: 'f1-10', front: r`Why is $y = \frac{1}{x^2 - 1}$ a solution only on $(-1, 1)$?`, back: r`It is undefined at $x = \pm 1$, so no valid interval can contain those points.` },
  ],
};
