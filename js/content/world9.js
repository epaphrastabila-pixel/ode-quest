// WORLD 9 — Particular Plains. Aligned to MATH 251 Lecture Seven: non-homogeneous ODEs y = y_c + Y_p,
// the method of undetermined coefficients (incl. the "multiply by t" rule), the Wronskian, and variation of parameters.
const r = String.raw;

export default {
  id: 'w9',
  num: 9,
  name: 'Particular Plains',
  icon: '🌾',
  color: '#14b8a6',
  blurb: 'Non-homogeneous ODEs: y = y_c + Y_p. Guess Y_p (undetermined coefficients) or build it (variation of parameters).',
  source: 'Lecture Seven: Non-Homogeneous Differential Equations',
  levels: [
    {
      id: 'w9-1', type: 'quest', title: 'y = y_c + Y_p', desc: 'Complementary plus particular.',
      steps: [
        { type: 'learn', html: r`<h3>The structure of the solution</h3>
          <p>For $\;y'' + p(t)y' + q(t)y = g(t)$ with $g \ne 0$:</p>
          $$y(t) = y_c(t) + Y_p(t)$$
          <p>$y_c$ is the <b>complementary</b> solution: solve the homogeneous part (World 8). $Y_p$ is <b>any one</b> particular function that produces $g(t)$.</p>
          <h3>Undetermined coefficients: the trial table</h3>
          <table class="models">
          <tr><td>$g$ = polynomial of degree $n$</td><td>$A_nt^n + \cdots + A_1t + A_0$</td></tr>
          <tr><td>$g = e^{\beta t}$</td><td>$Ae^{\beta t}$</td></tr>
          <tr><td>$g = \cos\beta t$ or $\sin\beta t$</td><td>$A\cos\beta t + B\sin\beta t$</td></tr></table>
          <p class="tip">⚠️ If the trial already appears in $y_c$, multiply it by $t$ (or by $t^2$ for a repeated root).</p>` },
        { type: 'mcq', q: r`For $\;y'' - 5y' + 6y = 2t + 3$, the trial $Y_p$ is…`, options: [r`$At + B$`, r`$At$`, r`$Ae^{t}$`, r`$At^2 + Bt + C$`], answer: 0, explain: 'A linear right side needs a full linear trial, constant term included.' },
        { type: 'mcq', q: r`For $\;y'' - 5y' + 6y = 12e^{5t}$:`, options: [r`$Ae^{5t}$`, r`$Ate^{5t}$`, r`$A\cos5t + B\sin5t$`], answer: 0, explain: r`$e^{5t}$ is not in $y_c = C_1e^{3t} + C_2e^{2t}$, so no $t$ is needed.` },
        { type: 'mcq', q: r`For $\;y'' - 5y' + 6y = 5e^{2t}$:`, options: [r`$Ate^{2t}$`, r`$Ae^{2t}$`, r`$At^2e^{2t}$`], answer: 0, why: { 1: r`$Ae^{2t}$ is part of $y_c$, so it would give $0$ on the left!` } },
        { type: 'mcq', q: r`For $\;y'' - 4y' + 4y = 2e^{2t}$ (with $y_c = C_1e^{2t} + C_2te^{2t}$):`, options: [r`$At^2e^{2t}$`, r`$Ate^{2t}$`, r`$Ae^{2t}$`], answer: 0, explain: r`Both $e^{2t}$ and $te^{2t}$ are in $y_c$ (repeated root), so multiply by $t^2$.` },
      ],
    },
    {
      id: 'w9-2', type: 'puzzle', title: 'Slide Example: Polynomial Right Side', desc: 'y″ − 5y′ + 6y = 2t + 3',
      problem: r`Solve $\;y'' - 5y' + 6y = 2t + 3$.`,
      steps: [
        { type: 'mcq', q: r`Complementary solution ($r^2 - 5r + 6 = 0$):`, options: [r`$C_1e^{3t} + C_2e^{2t}$`, r`$C_1e^{-3t} + C_2e^{-2t}$`, r`$(C_1 + C_2t)e^{3t}$`], answer: 0, trail: r`$y_c = C_1e^{3t} + C_2e^{2t}$` },
        { type: 'mcq', q: r`With $Y_p = At + B$: $\;0 - 5A + 6(At + B) = 2t + 3$. Compare coefficients:`, options: [r`$6A = 2$ and $6B - 5A = 3$`, r`$6A = 3$ and $6B = 2$`, r`$-5A = 2$ and $6B = 3$`], answer: 0, trail: r`$6A = 2,\ 6B - 5A = 3$` },
        { type: 'input', q: 'Find $A$.', prefix: r`$A =$`, num: 1 / 3, show: r`$\frac13$` },
        { type: 'input', q: 'Find $B$.', prefix: r`$B =$`, num: 7 / 9, show: r`$\frac79$`, explain: r`$6B = 3 + \frac53 = \frac{14}{3} \Rightarrow B = \frac79$` },
        { type: 'input', q: r`So $Y_p = ?$`, prefix: r`$Y_p =$`, expr: 't/3 + 7/9', vars: ['t'], show: r`$\frac13t + \frac79$`, trail: r`$\boxed{y = C_1e^{3t} + C_2e^{2t} + \frac13t + \frac79}$`,
          verify: { order: 2, v: 't', de: (t, y, d1, d2) => d2 - 5 * d1 + 6 * y - (2 * t + 3), conds: [] } },
      ],
    },
    {
      id: 'w9-3', type: 'puzzle', title: 'Slide Examples: Exponential Right Side', desc: '12e^{5t}, then 5e^{2t} (which needs the extra t)',
      problem: r`(a) $\;y'' - 5y' + 6y = 12e^{5t}$. &nbsp; (b) $\;y'' - 5y' + 6y = 5e^{2t}$.`,
      steps: [
        { type: 'input', q: r`(a) $Y_p = Ae^{5t}$: $\;25A - 25A + 6A = 12$. Find $A$.`, prefix: r`$A =$`, num: 2, show: '2', explain: r`$Y_p = 2e^{5t}$. 🔎 The slide's equation (14) prints $25Ae^{2t}$ for the first term; it should be $25Ae^{5t}$.`, trail: r`(a) $y = C_1e^{3t} + C_2e^{2t} + 2e^{5t}$` },
        { type: 'learn', html: r`<h3>(b) Careful, this is the slide's tricky one</h3>
          <p>$Y_p = Ate^{2t}$ gives $Y_p' = A(1 + 2t)e^{2t}$ and $Y_p'' = A(4 + 4t)e^{2t}$. Substitute:</p>
          $$A e^{2t}\left[(4 + 4t) - 5(1 + 2t) + 6t\right] = 5e^{2t}$$
          <p>Collect the bracket: the $t$ terms cancel ($4t - 10t + 6t = 0$). What constant is left?</p>` },
        { type: 'input', q: r`The bracket $(4 + 4t) - 5(1 + 2t) + 6t$ simplifies to…`, prefix: r`$=$`, num: -1, show: '-1', hint: r`$4 - 5 = -1$, and the $t$ terms cancel.` },
        { type: 'input', q: r`So $-A = 5$. Find $A$.`, prefix: r`$A =$`, num: -5, show: '-5',
          explain: r`$A = -5$, so $Y_p = -5te^{2t}$. 🔎 <b>Slide check:</b> the slide gets "$4A = 5$, $A = \frac54$". That is incorrect: substituting $\frac54te^{2t}$ back gives $-\frac54e^{2t}$, not $5e^{2t}$. (The slide wrote $-5Ate^{2t}(1 + 2t)$ instead of $-5Ae^{2t}(1 + 2t)$.)` },
        { type: 'input', q: r`(b) Write $Y_p$.`, prefix: r`$Y_p =$`, expr: '-5t*e^(2t)', vars: ['t'], show: r`$-5te^{2t}$`, trail: r`(b) $\boxed{y = C_1e^{3t} + C_2e^{2t} - 5te^{2t}}$`,
          verify: { order: 2, v: 't', de: (t, y, d1, d2) => d2 - 5 * d1 + 6 * y - 5 * Math.exp(2 * t), conds: [] } },
      ],
    },
    {
      id: 'w9-4', type: 'puzzle', title: 'Slide Examples: Double Trouble', desc: 'y″ − 4y′ + 4y = 2e^{2t} and y″ + y = cos t',
      problem: r`(a) $\;y'' - 4y' + 4y = 2e^{2t}$. &nbsp; (b) $\;y'' + y = \cos t$.`,
      steps: [
        { type: 'input', q: r`(a) With $Y_p = At^2e^{2t}$, the left side becomes $2Ae^{2t}$. Find $Y_p$.`, prefix: r`$Y_p =$`, expr: 't^2*e^(2t)', vars: ['t'], show: r`$t^2e^{2t}$`,
          verify: { order: 2, v: 't', de: (t, y, d1, d2) => d2 - 4 * d1 + 4 * y - 2 * Math.exp(2 * t), conds: [] } },
        { type: 'mcq', q: r`(a) The general solution is…`, options: [r`$C_1e^{2t} + C_2te^{2t} + t^2e^{2t}$`, r`$C_1e^{3t} + C_2te^{2t} + t^2e^{2t}$`, r`$C_1e^{2t} + t^2e^{2t}$`], answer: 0,
          why: { 1: r`The roots are $2, 2$, so there is no $e^{3t}$. The slide prints $C_1e^{3t}$ here as a slip.` }, explain: r`🔎 Slide check: the last line of this example shows $C_1e^{3t}$. It should be $C_1e^{2t}$.`, trail: r`(a) $y = (C_1 + C_2t)e^{2t} + t^2e^{2t}$` },
        { type: 'mcq', q: r`(b) $y_c = C_1\cos t + C_2\sin t$. The trial $Y_p$ is…`, options: [r`$t(A\cos t + B\sin t)$`, r`$A\cos t + B\sin t$`, r`$At\cos t$`], answer: 0, why: { 1: 'That is already in y_c, so it would produce 0.' } },
        { type: 'mcq', q: r`(b) Substituting gives $-2A\sin t + 2B\cos t = \cos t$. So…`, options: [r`$A = 0,\ B = \frac12$`, r`$A = \frac12,\ B = 0$`, r`$A = -\frac12,\ B = \frac12$`], answer: 0, explain: r`🔎 The slide calls the first constant "$C$" by mistake: "$C = 0$" means $A = 0$.` },
        { type: 'input', q: '(b) Write $Y_p$.', prefix: r`$Y_p =$`, expr: 't/2*sin(t)', vars: ['t'], show: r`$\frac{t}{2}\sin t$`,
          explain: r`General solution: $y = C_1\cos t + C_2\sin t + \frac{t}{2}\sin t$. (The slide's "$y = 3\cos t + \frac t2\sin t$" is one particular choice of constants. Keep $C_1$ and $C_2$ when no conditions are given.)`,
          verify: { order: 2, v: 't', de: (t, y, d1, d2) => d2 + y - Math.cos(t), conds: [] } },
      ],
    },
    {
      id: 'w9-5', type: 'quest', title: 'Guess the Form', desc: 'Slide drills: write the trial Y_p.',
      steps: [
        { type: 'mcq', q: r`$g = 4\cos6t - 9\sin6t$ (no resonance):`, options: [r`$A\cos6t + B\sin6t$`, r`$A\cos6t$`, r`$A\cos6t - 9B\sin6t$`], answer: 0, explain: 'One frequency means one cos–sin pair, even if only one of them appears in g.' },
        { type: 'mcq', q: r`$g = -2\sin t + \sin14t - 5\cos14t$:`, options: [r`$A\cos t + B\sin t + C\cos14t + D\sin14t$`, r`$A\sin t + B\sin14t$`, r`$A\cos15t + B\sin15t$`], answer: 0, explain: 'Two frequencies need two pairs.' },
        { type: 'mcq', q: r`$g = t^2\cos t - 5t\sin t$:`, options: [r`$(At^2 + Bt + C)\cos t + (Dt^2 + Et + F)\sin t$`, r`$At^2\cos t + Bt\sin t$`, r`$(At^2 + Bt + C)\cos t$`], answer: 0, explain: 'A polynomial of degree 2 multiplies both cos and sin, with full polynomials.' },
        { type: 'mcq', q: r`$y'' + 8y' + 16y = e^{-4t} + (t^2 + 5)e^{-4t}$ ($r = -4$ repeated):`, options: [r`$t^2(At^2 + Bt + C)e^{-4t}$`, r`$(At^2 + Bt + C)e^{-4t}$`, r`$t(At^2 + Bt + C)e^{-4t}$`], answer: 0, explain: r`Combine into $(t^2 + 6)e^{-4t}$, then multiply by $t^2$ because $e^{-4t}$ and $te^{-4t}$ are both in $y_c$.` },
        { type: 'input', q: r`Exercise: find $Y_p$ for $\;y'' + 9y = e^{2t}$.`, prefix: r`$Y_p =$`, expr: 'e^(2t)/13', vars: ['t'], show: r`$\frac{1}{13}e^{2t}$`, hint: r`$4A + 9A = 1$`,
          verify: { order: 2, v: 't', de: (t, y, d1, d2) => d2 + 9 * y - Math.exp(2 * t), conds: [] } },
        { type: 'input', q: r`Exercise: find $Y_p$ for $\;y'' + 4y = 3\sin2t$.`, prefix: r`$Y_p =$`, expr: '-3/4*t*cos(2t)', vars: ['t'], show: r`$-\frac34t\cos2t$`, hint: r`Resonance: try $t(A\cos2t + B\sin2t)$. This gives $-4A\sin2t + 4B\cos2t = 3\sin2t$.`,
          verify: { order: 2, v: 't', de: (t, y, d1, d2) => d2 + 4 * y - 3 * Math.sin(2 * t), conds: [] } },
        { type: 'input', q: r`Exercise: find $Y_p$ for $\;y'' - 4y' - 12y = te^{4t}$.`, prefix: r`$Y_p =$`, expr: '-(t/12 + 1/36)*e^(4t)', vars: ['t'], show: r`$-\left(\frac{t}{12} + \frac{1}{36}\right)e^{4t}$`, hint: r`Roots $6$ and $-2$, so no resonance. Try $(At + B)e^{4t}$: you get $-12A = 1$ and $4A - 12B = 0$.`,
          verify: { order: 2, v: 't', de: (t, y, d1, d2) => d2 - 4 * d1 - 12 * y - t * Math.exp(4 * t), conds: [] } },
        { type: 'input', q: r`Exercise: find $Y_p$ for $\;y'' - 4y' - 12y = 2t^3 - t + 3$.`, prefix: r`$Y_p =$`, expr: '-t^3/6 + t^2/6 - t/9 - 5/27', vars: ['t'], show: r`$-\frac{t^3}{6} + \frac{t^2}{6} - \frac{t}{9} - \frac{5}{27}$`,
          hint: r`Try $At^3 + Bt^2 + Ct + D$. Match $t^3$: $-12A = 2$; $t^2$: $-12A - 12B = 0$; $t$: $6A - 8B - 12C = -1$; constant: $2B - 4C - 12D = 3$.`,
          verify: { order: 2, v: 't', de: (t, y, d1, d2) => d2 - 4 * d1 - 12 * y - (2 * t ** 3 - t + 3), conds: [] } },
      ],
    },
    {
      id: 'w9-6', type: 'quest', title: 'The Wronskian', desc: 'Are two solutions really independent?',
      steps: [
        { type: 'learn', html: r`<h3>Wronskian</h3>
          $$W(y_1, y_2) = \begin{vmatrix} y_1 & y_2 \\ y_1' & y_2' \end{vmatrix} = y_1y_2' - y_2y_1'$$
          <p>$W \ne 0$: <b>linearly independent</b>. $W = 0$: <b>linearly dependent</b>.</p>
          <p><em>Slide examples:</em> $W(\cos t, \sin t) = \cos^2t + \sin^2t = 1$ and $W(e^t, te^t) = e^{2t}$. Both pairs are independent.</p>` },
        { type: 'input', q: r`Exercise: $W(e^{2t}, e^{-3t/2})$.`, prefix: r`$W =$`, expr: '-7/2*e^(t/2)', vars: ['t'], show: r`$-\frac72e^{t/2}$`, hint: r`$e^{2t}\cdot(-\frac32e^{-3t/2}) - e^{-3t/2}\cdot 2e^{2t}$` },
        { type: 'input', q: r`Exercise: $W(e^t\sin t,\ e^t\cos t)$.`, prefix: r`$W =$`, expr: '-e^(2t)', vars: ['t'], show: r`$-e^{2t}$`, hint: r`$y_1y_2' - y_2y_1'$ with $y_1' = e^t(\sin t + \cos t)$ and $y_2' = e^t(\cos t - \sin t)$.` },
        { type: 'input', q: r`Exercise: $W(x,\ xe^x)$.`, prefix: r`$W =$`, expr: 'x^2*e^x', vars: ['x'], show: r`$x^2e^x$`, hint: r`$x(e^x + xe^x) - xe^x$` },
        { type: 'mcq', q: r`Exercise: $\cos^2\theta$ and $1 + \cos2\theta$ are…`, options: ['Linearly dependent (W = 0)', 'Linearly independent'], answer: 0, explain: r`$1 + \cos2\theta = 2\cos^2\theta$: one is a constant multiple of the other, so $W = 0$.` },
      ],
    },
    {
      id: 'w9-7', type: 'puzzle', title: 'Variation of Parameters: sec t', desc: 'Slide Example: y″ + y = sec t',
      problem: r`Solve $\;y'' + y = \sec t$. (Undetermined coefficients cannot guess a trial for $\sec t$!)`,
      steps: [
        { type: 'learn', html: r`<h3>Variation of parameters</h3>
          <p>With $y_c = C_1y_1 + C_2y_2$ and $W = W(y_1, y_2)$:</p>
          $$Y_p = -y_1\int\frac{y_2\,g}{W}dt + y_2\int\frac{y_1\,g}{W}dt$$
          <p class="tip">💡 It works for <b>any</b> $g(t)$: $\sec t$, $\tan t$, $\ln t$, … The cost is two integrals.</p>` },
        { type: 'input', q: r`$y_1 = \cos t$, $y_2 = \sin t$. Find $W$.`, prefix: r`$W =$`, num: 1, show: '1', trail: r`$W = 1$` },
        { type: 'mcq', q: r`$\int\frac{y_2g}{W}dt = \int\sin t\sec t\,dt = \int\tan t\,dt = ?$`, options: [r`$-\ln|\cos t|$`, r`$\ln|\cos t|$`, r`$\sec^2t$`], answer: 0, explain: r`$\int\tan t\,dt = \ln|\sec t| = -\ln|\cos t|$`, trail: r`$\int\tan t\,dt = -\ln|\cos t|$` },
        { type: 'mcq', q: r`$\int\frac{y_1g}{W}dt = \int\cos t\sec t\,dt = ?$`, options: [r`$t$`, r`$\sin t$`, r`$\ln|\sec t|$`], answer: 0, trail: r`$\int 1\,dt = t$` },
        { type: 'input', q: r`Assemble $Y_p = -\cos t\cdot(-\ln\cos t) + \sin t\cdot t$.`, prefix: r`$Y_p =$`, expr: 'cos(t)*ln(cos(t)) + t*sin(t)', vars: ['t'], ranges: { t: [-1.2, 1.2] }, show: r`$\cos t\ln|\cos t| + t\sin t$`,
          trail: r`$\boxed{y = A\cos t + B\sin t + \cos t\ln|\cos t| + t\sin t}$`,
          verify: { order: 2, v: 't', de: (t, y, d1, d2) => d2 + y - 1 / Math.cos(t), conds: [], at: [-1, -0.3, 0.4, 1.1] } },
      ],
    },
    {
      id: 'w9-8', type: 'puzzle', title: 'Variation of Parameters: Two Exponentials', desc: 'Slide Example: y″ − 3y′ + 2y = eᵗ + e²ᵗ',
      problem: r`Solve $\;y'' - 3y' + 2y = e^t + e^{2t}$ by variation of parameters.`,
      steps: [
        { type: 'mcq', q: r`$y_c$ and the Wronskian:`, options: [r`$y_c = Ae^t + Be^{2t}$, $W = e^{3t}$`, r`$y_c = Ae^{-t} + Be^{-2t}$, $W = e^{-3t}$`, r`$y_c = Ae^t + Be^{2t}$, $W = 2e^{3t}$`], answer: 0, explain: r`$W = e^t\cdot2e^{2t} - e^{2t}\cdot e^t = e^{3t}$`, trail: r`$y_1 = e^t,\ y_2 = e^{2t},\ W = e^{3t}$` },
        { type: 'mcq', q: r`$\int\frac{y_2g}{W}dt = \int e^{-t}(e^t + e^{2t})dt = ?$`, options: [r`$t + e^t$`, r`$t - e^{-t}$`, r`$e^t$`], answer: 0, explain: r`$\int(1 + e^t)dt = t + e^t$` },
        { type: 'mcq', q: r`$\int\frac{y_1g}{W}dt = \int e^{-2t}(e^t + e^{2t})dt = ?$`, options: [r`$-e^{-t} + t$`, r`$e^{-t} + t$`, r`$t$`], answer: 0 },
        { type: 'input', q: r`$Y_p = -e^t(t + e^t) + e^{2t}(t - e^{-t})$. Simplify.`, prefix: r`$Y_p =$`, expr: 'e^(2t)*(t-1) - e^t*(t+1)', vars: ['t'], show: r`$e^{2t}(t - 1) - e^t(t + 1)$`,
          explain: r`✓ (slide). The $-e^{2t}$ and $-e^t$ pieces are already in $y_c$, so you may drop them: $Y_p = te^{2t} - te^t$ works too. (The slide's extra "$+ C$" is not needed: the constants already live in $y_c$.)`,
          trail: r`$\boxed{y = Ae^t + Be^{2t} + te^{2t} - te^t}$`,
          verify: { order: 2, v: 't', de: (t, y, d1, d2) => d2 - 3 * d1 + 2 * y - Math.exp(t) - Math.exp(2 * t), conds: [] } },
      ],
    },
    {
      id: 'w9-boss', type: 'boss', title: 'BOSS: The Harvest Titan', desc: '3 hearts. 100 s per question.', hearts: 3, time: 100,
      steps: [
        { type: 'mcq', q: r`Trial $Y_p$ for $\;y'' + y' = 3t$ (note $r = 0$ is a root):`, options: [r`$t(At + B)$`, r`$At + B$`, r`$At$`], answer: 0, explain: r`Constants are in $y_c = C_1 + C_2e^{-t}$, so multiply the linear trial by $t$.` },
        { type: 'input', q: r`Find $Y_p$ for $\;y'' - y = 4e^{3t}$.`, prefix: r`$Y_p =$`, expr: 'e^(3t)/2', vars: ['t'], show: r`$\frac12e^{3t}$`, verify: { order: 2, v: 't', de: (t, y, d1, d2) => d2 - y - 4 * Math.exp(3 * t), conds: [] } },
        { type: 'input', q: r`Find $Y_p$ for $\;y'' - y = 2e^{t}$.`, prefix: r`$Y_p =$`, expr: 't*e^t', vars: ['t'], show: r`$te^t$`, hint: r`Resonance: try $Ate^t$. You get $2A = 2$.`, verify: { order: 2, v: 't', de: (t, y, d1, d2) => d2 - y - 2 * Math.exp(t), conds: [] } },
        { type: 'mcq', q: r`$W(e^{3t}, e^{3t}) = ?$`, options: ['0, so they are dependent', r`$e^{6t}$`, r`$3e^{6t}$`], answer: 0 },
        { type: 'mcq', q: r`Which method is needed for $\;y'' + 4y = \tan2t$?`, options: ['Variation of parameters', 'Undetermined coefficients', 'Separation of variables'], answer: 0, explain: r`$\tan$ is not in the trial table (its derivatives never repeat a pattern).` },
        { type: 'input', q: r`Find $Y_p$ for $\;y'' + 2y' + y = 4$.`, prefix: r`$Y_p =$`, num: 4, show: '4' },
        { type: 'mcq', q: r`In $y = y_c + Y_p$ for a damped system, which part disappears over time?`, options: [r`$y_c$ (the transient)`, r`$Y_p$`, 'Neither'], answer: 0 },
      ],
    },
  ],
  flashcards: [
    { id: 'f9-1', front: 'General solution of a non-homogeneous ODE', back: r`$y = y_c + Y_p$` },
    { id: 'f9-2', front: 'Trial for a polynomial of degree n', back: r`$A_nt^n + \cdots + A_1t + A_0$ (all powers)` },
    { id: 'f9-3', front: r`Trial for $e^{\beta t}$`, back: r`$Ae^{\beta t}$ (times $t$ or $t^2$ if it is already in $y_c$)` },
    { id: 'f9-4', front: r`Trial for $\cos\beta t$ or $\sin\beta t$`, back: r`$A\cos\beta t + B\sin\beta t$` },
    { id: 'f9-5', front: 'Wronskian', back: r`$W = y_1y_2' - y_2y_1'$; $W \ne 0$ means independent.` },
    { id: 'f9-6', front: 'Variation of parameters formula', back: r`$Y_p = -y_1\int\frac{y_2g}{W}dt + y_2\int\frac{y_1g}{W}dt$` },
    { id: 'f9-7', front: 'When to use variation of parameters', back: r`When $g(t)$ is not polynomial/exponential/sine-cosine, e.g. $\sec t$, $\tan t$, $\ln t$.` },
  ],
};
