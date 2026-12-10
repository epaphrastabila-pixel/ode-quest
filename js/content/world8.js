// WORLD 8 — Characteristic Canyon. Aligned to MATH 251 Lecture Six: higher-order homogeneous linear ODEs
// with constant coefficients, the trial solution y = e^{rt}, the characteristic equation, and the three root cases.
const r = String.raw;

// y'' + b y' + c y = 0, y(0) = 1, y'(0) = 0: closed form (used by the Root Lab)
function homog(b, c) {
  const D = b * b - 4 * c;
  if (Math.abs(D) < 1e-9) { const m = -b / 2; return (t) => (1 - m * t) * Math.exp(m * t); }
  if (D > 0) { const s = Math.sqrt(D), m1 = (-b + s) / 2, m2 = (-b - s) / 2, c2 = -m1 / (m2 - m1), c1 = 1 - c2; return (t) => c1 * Math.exp(m1 * t) + c2 * Math.exp(m2 * t); }
  const a = -b / 2, be = Math.sqrt(-D) / 2;
  return (t) => Math.exp(a * t) * (Math.cos(be * t) - (a / be) * Math.sin(be * t));
}
const rootsText = (b, c) => {
  const D = b * b - 4 * c, f = (x) => (Math.round(x * 100) / 100).toString();
  if (Math.abs(D) < 1e-9) return `r = ${f(-b / 2)} (repeated)`;
  if (D > 0) return `r = ${f((-b + Math.sqrt(D)) / 2)}, ${f((-b - Math.sqrt(D)) / 2)} (real, distinct)`;
  return `r = ${f(-b / 2)} ± ${f(Math.sqrt(-D) / 2)}i (complex)`;
};

export default {
  id: 'w8',
  num: 8,
  name: 'Characteristic Canyon',
  icon: '🏜️',
  color: '#eab308',
  blurb: 'Second-order (and higher) homogeneous ODEs: guess e^{rt}, solve a polynomial, and read off the solution.',
  source: 'Lecture Six: Higher Order Differential Equations',
  levels: [
    {
      id: 'w8-1', type: 'quest', title: 'The Trial Solution', desc: 'y = e^{rt} turns calculus into algebra.',
      steps: [
        { type: 'learn', html: r`<h3>Homogeneous or not?</h3>
          <p>$a_n(t)y^{(n)} + \cdots + a_1(t)y' + a_0(t)y = g(t)$ is <b>homogeneous</b> when $g(t) = 0$ and <b>non-homogeneous</b> when $g(t) \ne 0$.</p>
          <p>For constant coefficients $\;ay'' + by' + cy = 0$, try $y = e^{rt}$:</p>
          $$y' = re^{rt},\quad y'' = r^2e^{rt} \;\Rightarrow\; (ar^2 + br + c)e^{rt} = 0$$
          <p>Since $e^{rt} \ne 0$: $\;\boxed{ar^2 + br + c = 0}$, the <b>characteristic equation</b>.</p>` },
        { type: 'sort', q: 'Homogeneous or non-homogeneous?', buckets: ['Homogeneous', 'Non-homogeneous'],
          items: [[r`$y'' + 11y' + 24y = 0$`, 0], [r`$y'' - 5y' + 6y = 2t + 3$`, 1], [r`$y''' + y' = 0$`, 0], [r`$y'' + y = \sec t$`, 1], [r`$16y'' - 40y' + 25y = 0$`, 0]] },
        { type: 'mcq', q: r`The characteristic equation of $\;2y'' - 5y' + 3y = 0$ is…`, options: [r`$2r^2 - 5r + 3 = 0$`, r`$2r - 5 + 3 = 0$`, r`$r^2 - 5r + 3 = 0$`, r`$2r^2 + 5r + 3 = 0$`], answer: 0 },
        { type: 'mcq', q: r`A third-order equation $\;ay''' + by'' + cy' + dy = 0$ gives a characteristic polynomial of degree…`, options: ['3', '2', '1', '4'], answer: 0, explain: r`$ar^3 + br^2 + cr + d = 0$. The order of the ODE equals the degree of the polynomial.` },
        { type: 'input', q: r`Find the roots of $\;r^2 + 11r + 24 = 0$ (separate them with a comma).`, prefix: r`$r =$`, set: [-8, -3], show: r`$-8,\ -3$`, hint: r`$(r + 8)(r + 3) = 0$`, explain: r`$r_1 = -8$ and $r_2 = -3$` },
      ],
    },
    {
      id: 'w8-2', type: 'quest', title: 'Three Kinds of Roots', desc: 'D = b² − 4ac decides the form.',
      steps: [
        { type: 'learn', html: r`<h3>Nature of the roots</h3>
          $$r_{1,2} = \frac{-b \pm\sqrt{D}}{2a},\qquad D = b^2 - 4ac$$
          <table class="models">
          <tr><td>$D > 0$: real, distinct</td><td>$y_c = C_1e^{r_1t} + C_2e^{r_2t}$</td></tr>
          <tr><td>$D = 0$: repeated</td><td>$y_c = C_1e^{rt} + C_2te^{rt}$</td></tr>
          <tr><td>$D < 0$: $r = \alpha \pm \beta i$</td><td>$y_c = e^{\alpha t}(C_1\cos\beta t + C_2\sin\beta t)$</td></tr></table>
          <p class="tip">💡 Why the extra $t$ when roots repeat? $C_1e^{rt} + C_2e^{rt}$ is just one constant times $e^{rt}$. A second-order ODE needs two independent solutions.</p>` },
        { type: 'sort', q: 'Which kind of roots?', buckets: ['Distinct', 'Repeated', 'Complex'],
          items: [[r`$y'' + 3y' - 10y = 0$`, 0], [r`$y'' - 4y' + 4y = 0$`, 1], [r`$y'' - 4y' + 9y = 0$`, 2], [r`$16y'' - 40y' + 25y = 0$`, 1], [r`$y'' - 8y' + 17y = 0$`, 2], [r`$y'' + 11y' + 24y = 0$`, 0]] },
        { type: 'mcq', q: r`Roots $r = 2 \pm \sqrt5\,i$. The general solution is…`, options: [r`$e^{2t}(A\cos\sqrt5t + B\sin\sqrt5t)$`, r`$Ae^{2t} + Be^{\sqrt5t}$`, r`$e^{\sqrt5t}(A\cos2t + B\sin2t)$`, r`$(A + Bt)e^{2t}$`], answer: 0, explain: r`$\alpha = 2$ goes in the exponential and $\beta = \sqrt5$ goes inside cos and sin.` },
        { type: 'mcq', q: r`Roots $r = \frac54, \frac54$. The general solution is…`, options: [r`$C_1e^{5t/4} + C_2te^{5t/4}$`, r`$C_1e^{5t/4} + C_2e^{5t/4}$`, r`$e^{5t/4}(C_1\cos t + C_2\sin t)$`], answer: 0 },
      ],
    },
    {
      id: 'w8-3', type: 'sim', title: 'Root Lab', desc: 'Slide b in y″ + by′ + 4y = 0 and watch the roots move.',
      steps: [
        { type: 'lab', q: r`For $\;y'' + by' + 4y = 0$ with $y(0) = 1$, $y'(0) = 0$: choose $b$ so the roots are <b>repeated</b>.`,
          params: { b: 1 }, controls: { b: [0, 6, 0.1] }, labels: { b: '$b$' },
          view: (p, hit) => ({ xmin: 0, xmax: 8, ymin: -1, ymax: 1.2, xlabel: 't', ylabel: 'y', hlines: [{ y: 0, color: '#94a3b8' }], curves: [{ f: homog(p.b, 4), color: hit ? '#34d399' : '#eab308', width: 3 }] }),
          readout: (p, hit) => `D = b² − 16 = <b>${(p.b * p.b - 16).toFixed(2)}</b>, <b class="${hit ? 'good' : ''}">${rootsText(p.b, 4)}</b>`,
          check: (p) => Math.abs(p.b - 4) < 0.05, hint: r`Repeated roots need D = b² − 4ac = 0.`, explain: r`$b^2 - 16 = 0 \Rightarrow b = 4$, giving $r = -2, -2$ and $y = (1 + 2t)e^{-2t}$.` },
        { type: 'lab', q: r`Now choose $b$ so the roots are complex with $\beta = \sqrt3 \approx 1.73$.`,
          params: { b: 5 }, controls: { b: [0, 6, 0.1] }, labels: { b: '$b$' },
          view: (p, hit) => ({ xmin: 0, xmax: 10, ymin: -1, ymax: 1.2, xlabel: 't', ylabel: 'y', hlines: [{ y: 0, color: '#94a3b8' }], curves: [{ f: homog(p.b, 4), color: hit ? '#34d399' : '#eab308', width: 3 }] }),
          readout: (p, hit) => `<b class="${hit ? 'good' : ''}">${rootsText(p.b, 4)}</b>`,
          check: (p) => { const D = p.b * p.b - 16; return D < 0 && Math.abs(Math.sqrt(-D) / 2 - Math.sqrt(3)) < 0.03; },
          hint: r`β = √(16 − b²)/2. Smaller b gives faster oscillation.`, explain: r`$\frac{\sqrt{16 - b^2}}{2} = \sqrt3 \Rightarrow b^2 = 4 \Rightarrow b = 2$: roots $-1 \pm \sqrt3\,i$.` },
      ],
    },
    {
      id: 'w8-4', type: 'puzzle', title: 'Slide Example 1: Distinct Roots', desc: 'y″ + 11y′ + 24y = 0, y(0) = 0, y′(0) = −7',
      problem: r`Solve $\;y'' + 11y' + 24y = 0,\quad y(0) = 0,\ y'(0) = -7$.`,
      steps: [
        { type: 'mcq', q: r`$r^2 + 11r + 24 = (r + 8)(r + 3) = 0$. The general solution is…`, options: [r`$y = C_1e^{-8t} + C_2e^{-3t}$`, r`$y = C_1e^{8t} + C_2e^{3t}$`, r`$y = (C_1 + C_2t)e^{-8t}$`], answer: 0, trail: r`$y = C_1e^{-8t} + C_2e^{-3t}$` },
        { type: 'mcq', q: 'The conditions give which system?', options: [r`$C_1 + C_2 = 0,\ -8C_1 - 3C_2 = -7$`, r`$C_1 + C_2 = -7,\ -8C_1 - 3C_2 = 0$`, r`$C_1 - C_2 = 0,\ 8C_1 + 3C_2 = -7$`], answer: 0, trail: r`$C_1 + C_2 = 0,\ -8C_1 - 3C_2 = -7$` },
        { type: 'input', q: 'Find $C_1$.', prefix: r`$C_1 =$`, num: 1.4, show: r`$\frac75$`, explain: r`$C_2 = -C_1$, so $-8C_1 + 3C_1 = -7 \Rightarrow C_1 = \frac75$ and $C_2 = -\frac75$.` },
        { type: 'input', q: 'Write the particular solution.', prefix: r`$y =$`, expr: '7/5*e^(-8t) - 7/5*e^(-3t)', vars: ['t'], show: r`$\frac75e^{-8t} - \frac75e^{-3t}$`, trail: r`$\boxed{y = \frac75e^{-8t} - \frac75e^{-3t}}$`,
          verify: { order: 2, v: 't', de: (t, y, d1, d2) => d2 + 11 * d1 + 24 * y, conds: [[0, 0, 0], [0, 1, -7]] } },
      ],
    },
    {
      id: 'w8-5', type: 'puzzle', title: 'Slide Example 2: Distinct Roots', desc: 'y″ + 3y′ − 10y = 0, y(0) = 4, y′(0) = −2',
      problem: r`Solve $\;y'' + 3y' - 10y = 0,\quad y(0) = 4,\ y'(0) = -2$.`,
      steps: [
        { type: 'mcq', q: r`Substituting $y = e^{rt}$ gives which characteristic equation?`, options: [r`$r^2 + 3r - 10 = 0$`, r`$r^2 + 11r + 24 = 0$`, r`$r^2 - 3r + 10 = 0$`], answer: 0, why: { 1: 'That is Example 1’s equation. The slide shows it here by mistake (a copy-paste slip in step 3).' },
          explain: r`🔎 Slide check: line 3 of this example prints $r^2e^{rt} + 11re^{rt} + 24e^{rt}$, copied from Example 1. The next line correctly uses $r^2 + 3r - 10$.`, trail: r`$(r + 5)(r - 2) = 0$` },
        { type: 'input', q: 'Roots (comma separated):', prefix: r`$r =$`, set: [-5, 2], show: r`$-5,\ 2$` },
        { type: 'input', q: r`From $C_1 + C_2 = 4$ and $-5C_1 + 2C_2 = -2$, find $C_1$.`, prefix: r`$C_1 =$`, num: 10 / 7, show: r`$\frac{10}{7}$`, explain: r`$C_2 = \frac{18}{7}$` },
        { type: 'input', q: 'Write $y(t)$.', prefix: r`$y =$`, expr: '10/7*e^(-5t) + 18/7*e^(2t)', vars: ['t'], show: r`$\frac{10}{7}e^{-5t} + \frac{18}{7}e^{2t}$`, trail: r`$\boxed{y = \frac{10}{7}e^{-5t} + \frac{18}{7}e^{2t}}$`,
          verify: { order: 2, v: 't', de: (t, y, d1, d2) => d2 + 3 * d1 - 10 * y, conds: [[0, 0, 4], [0, 1, -2]] } },
      ],
    },
    {
      id: 'w8-6', type: 'puzzle', title: 'Repeated Roots', desc: 'Slide Examples: y″ − 4y′ + 4y = 0 and 16y″ − 40y′ + 25y = 0',
      problem: r`(a) $\;y'' - 4y' + 4y = 0,\ y(0) = 12,\ y'(0) = -3$. &nbsp; (b) $\;16y'' - 40y' + 25y = 0,\ y(0) = 3,\ y'(0) = -\frac94$.`,
      steps: [
        { type: 'mcq', q: r`(a) $(r - 2)^2 = 0$. The general solution is…`, options: [r`$C_1e^{2t} + C_2te^{2t}$`, r`$C_1e^{2t} + C_2e^{-2t}$`, r`$C_1e^{2t}$`], answer: 0, trail: r`(a) $y = C_1e^{2t} + C_2te^{2t}$` },
        { type: 'input', q: r`(a) $y(0) = C_1 = 12$ and $y'(0) = 2C_1 + C_2 = -3$. Find $C_2$.`, prefix: r`$C_2 =$`, num: -27, show: '-27', hint: r`Differentiate with the product rule: $(te^{2t})' = e^{2t} + 2te^{2t}$, which equals 1 at $t = 0$.` },
        { type: 'input', q: '(a) Write $y(t)$.', prefix: r`$y =$`, expr: '12e^(2t) - 27t*e^(2t)', vars: ['t'], show: r`$12e^{2t} - 27te^{2t}$`, trail: r`(a) $\boxed{y = 12e^{2t} - 27te^{2t}}$`,
          verify: { order: 2, v: 't', de: (t, y, d1, d2) => d2 - 4 * d1 + 4 * y, conds: [[0, 0, 12], [0, 1, -3]] } },
        { type: 'input', q: r`(b) $16r^2 - 40r + 25 = (4r - 5)^2$. The repeated root is…`, prefix: r`$r =$`, num: 1.25, show: r`$\frac54$`, trail: r`(b) $y = C_1e^{5t/4} + C_2te^{5t/4}$` },
        { type: 'input', q: r`(b) $C_1 = 3$, and $\frac54C_1 + C_2 = -\frac94$. Write $y(t)$.`, prefix: r`$y =$`, expr: '3e^(5t/4) - 6t*e^(5t/4)', vars: ['t'], show: r`$3e^{5t/4} - 6te^{5t/4}$`, explain: r`$C_2 = -\frac94 - \frac{15}{4} = -6$ ✓ (slide)`, trail: r`(b) $\boxed{y = 3e^{5t/4} - 6te^{5t/4}}$`,
          verify: { order: 2, v: 't', de: (t, y, d1, d2) => 16 * d2 - 40 * d1 + 25 * y, conds: [[0, 0, 3], [0, 1, -2.25]] } },
      ],
    },
    {
      id: 'w8-7', type: 'puzzle', title: 'Complex Roots', desc: 'Slide Examples: y″ − 4y′ + 9y = 0 and y″ − 8y′ + 17y = 0',
      problem: r`(a) $\;y'' - 4y' + 9y = 0,\ y(0) = 0,\ y'(0) = -8$. &nbsp; (b) $\;y'' - 8y' + 17y = 0,\ y(0) = -4,\ y'(0) = -1$.`,
      steps: [
        { type: 'mcq', q: r`(a) Roots of $r^2 - 4r + 9 = 0$:`, options: [r`$2 \pm \sqrt5\,i$`, r`$-2 \pm \sqrt5\,i$`, r`$2 \pm 5i$`, r`$4 \pm 9i$`], answer: 0, explain: r`$\frac{4 \pm\sqrt{16 - 36}}{2} = 2 \pm \frac{\sqrt{-20}}{2} = 2 \pm \sqrt5\,i$`, trail: r`(a) $y = e^{2t}(A\cos\sqrt5t + B\sin\sqrt5t)$` },
        { type: 'input', q: r`(a) $y(0) = 0$ gives $A = 0$. Then $y'(0) = \sqrt5B = -8$. Find $B$.`, prefix: r`$B =$`, num: -8 / Math.sqrt(5), show: r`$-\frac{8}{\sqrt5}$`, explain: r`🔎 The slide once writes "$y'(0) = 8$" but correctly substitutes $-8$.` },
        { type: 'input', q: '(a) Write $y(t)$.', prefix: r`$y =$`, expr: '-8/sqrt(5)*e^(2t)*sin(sqrt(5)*t)', vars: ['t'], show: r`$-\frac{8}{\sqrt5}e^{2t}\sin\sqrt5t$`, trail: r`(a) $\boxed{y = -\frac{8}{\sqrt5}e^{2t}\sin\sqrt5t}$`,
          verify: { order: 2, v: 't', de: (t, y, d1, d2) => d2 - 4 * d1 + 9 * y, conds: [[0, 0, 0], [0, 1, -8]] } },
        { type: 'mcq', q: r`(b) Roots of $r^2 - 8r + 17 = 0$:`, options: [r`$4 \pm i$`, r`$-4 \pm i$`, r`$8 \pm i$`], answer: 0, trail: r`(b) $y = e^{4t}(A\cos t + B\sin t)$` },
        { type: 'input', q: r`(b) $A = -4$ and $4A + B = -1$. Write $y(t)$.`, prefix: r`$y =$`, expr: '-4e^(4t)*cos(t) + 15e^(4t)*sin(t)', vars: ['t'], show: r`$-4e^{4t}\cos t + 15e^{4t}\sin t$`, trail: r`(b) $\boxed{y = e^{4t}(-4\cos t + 15\sin t)}$`,
          verify: { order: 2, v: 't', de: (t, y, d1, d2) => d2 - 8 * d1 + 17 * y, conds: [[0, 0, -4], [0, 1, -1]] } },
      ],
    },
    {
      id: 'w8-8', type: 'quest', title: 'Lecture Exercises', desc: 'One from each root case, plus a third-order one.',
      steps: [
        { type: 'input', q: r`$y'' + y' - 6y = 0,\ y(0) = 2,\ y'(0) = 1$.`, prefix: r`$y =$`, expr: '7/5*e^(2t) + 3/5*e^(-3t)', vars: ['t'], show: r`$\frac75e^{2t} + \frac35e^{-3t}$`,
          hint: r`Roots $2$ and $-3$. Then $C_1 + C_2 = 2$ and $2C_1 - 3C_2 = 1$.`, verify: { order: 2, v: 't', de: (t, y, d1, d2) => d2 + d1 - 6 * y, conds: [[0, 0, 2], [0, 1, 1]] } },
        { type: 'input', q: r`$y'' - 5y' + 6y = 0,\ y(0) = 0,\ y'(0) = 2$.`, prefix: r`$y =$`, expr: '2e^(3t) - 2e^(2t)', vars: ['t'], show: r`$2e^{3t} - 2e^{2t}$`,
          hint: r`Roots 2 and 3.`, verify: { order: 2, v: 't', de: (t, y, d1, d2) => d2 - 5 * d1 + 6 * y, conds: [[0, 0, 0], [0, 1, 2]] } },
        { type: 'input', q: r`$9y'' - 12y' + 4y = 0,\ y(0) = 2,\ y'(0) = 1$.`, prefix: r`$y =$`, expr: '2e^(2t/3) - 1/3*t*e^(2t/3)', vars: ['t'], show: r`$2e^{2t/3} - \frac13te^{2t/3}$`,
          hint: r`$(3r - 2)^2 = 0$, so $r = \frac23$ (repeated). $C_1 = 2$ and $\frac23(2) + C_2 = 1$.`, verify: { order: 2, v: 't', de: (t, y, d1, d2) => 9 * d2 - 12 * d1 + 4 * y, conds: [[0, 0, 2], [0, 1, 1]] } },
        { type: 'input', q: r`$y'' - 6y' + 9y = 0,\ y(0) = 0,\ y'(0) = 2$.`, prefix: r`$y =$`, expr: '2t*e^(3t)', vars: ['t'], show: r`$2te^{3t}$`, verify: { order: 2, v: 't', de: (t, y, d1, d2) => d2 - 6 * d1 + 9 * y, conds: [[0, 0, 0], [0, 1, 2]] } },
        { type: 'input', q: r`$9y'' + 6y' + 82y = 0,\ y(0) = 1,\ y'(0) = 2$.`, prefix: r`$y =$`, expr: 'e^(-t/3)*(cos(3t) + 7/9*sin(3t))', vars: ['t'], show: r`$e^{-t/3}\left(\cos3t + \frac79\sin3t\right)$`,
          hint: r`$r = \frac{-6 \pm\sqrt{36 - 2952}}{18} = -\frac13 \pm 3i$. Then $A = 1$ and $-\frac13 + 3B = 2$.`, verify: { order: 2, v: 't', de: (t, y, d1, d2) => 9 * d2 + 6 * d1 + 82 * y, conds: [[0, 0, 1], [0, 1, 2]] } },
        { type: 'input', q: r`Third order! $\;y''' + y' = 0,\ y(0) = 0,\ y'(0) = 1,\ y''(0) = 2$.`, prefix: r`$y =$`, expr: '2 - 2cos(t) + sin(t)', vars: ['t'], show: r`$2 - 2\cos t + \sin t$`,
          hint: r`$r^3 + r = r(r^2 + 1) = 0$ gives $r = 0, \pm i$, so $y = C_1 + C_2\cos t + C_3\sin t$.`, explain: r`$C_3 = 1$, $-C_2 = 2$ and $C_1 + C_2 = 0$, so $y = 2 - 2\cos t + \sin t$.` },
        { type: 'mcq', q: r`🔎 One exercise reads "$y'' - 2y'' + 5y = 0$". What was most likely intended?`, options: [r`$y'' - 2y' + 5y = 0$, with roots $1 \pm 2i$`, r`$-y'' + 5y = 0$`, 'It is correct as printed'], answer: 0, explain: r`A dropped prime. With $y'' - 2y' + 5y = 0$: $y = e^t(A\cos2t + B\sin2t)$.` },
      ],
    },
    {
      id: 'w8-boss', type: 'boss', title: 'BOSS: The Canyon Sphinx', desc: '3 hearts. 90 s per question.', hearts: 3, time: 90,
      steps: [
        { type: 'mcq', q: r`General solution of $\;y'' - y' - 6y = 0$:`, options: [r`$C_1e^{3t} + C_2e^{-2t}$`, r`$C_1e^{-3t} + C_2e^{2t}$`, r`$(C_1 + C_2t)e^{3t}$`], answer: 0 },
        { type: 'mcq', q: r`General solution of $\;y'' + 6y' + 9y = 0$:`, options: [r`$(C_1 + C_2t)e^{-3t}$`, r`$C_1e^{3t} + C_2e^{-3t}$`, r`$C_1\cos3t + C_2\sin3t$`], answer: 0 },
        { type: 'mcq', q: r`General solution of $\;y'' + 2y' + 5y = 0$:`, options: [r`$e^{-t}(C_1\cos2t + C_2\sin2t)$`, r`$e^{-2t}(C_1\cos t + C_2\sin t)$`, r`$C_1e^{-t} + C_2e^{2t}$`], answer: 0, explain: r`$r = -1 \pm 2i$` },
        { type: 'input', q: r`$y'' + 4y = 0,\ y(0) = 3,\ y'(0) = 4$. Find $y(t)$.`, prefix: r`$y =$`, expr: '3cos(2t) + 2sin(2t)', vars: ['t'], show: r`$3\cos2t + 2\sin2t$`, verify: { order: 2, v: 't', de: (t, y, d1, d2) => d2 + 4 * y, conds: [[0, 0, 3], [0, 1, 4]] } },
        { type: 'mcq', q: r`Characteristic equation of $\;y''' - 6y'' + 11y' - 6y = 0$, and its roots:`, options: [r`$r^3 - 6r^2 + 11r - 6 = 0$: $r = 1, 2, 3$`, r`$r^2 - 6r + 11 = 0$: $r = 3 \pm \sqrt2i$`, r`$r^3 - 6r^2 + 11r - 6 = 0$: $r = -1, -2, -3$`], answer: 0, explain: r`$(r - 1)(r - 2)(r - 3)$, so $y = C_1e^t + C_2e^{2t} + C_3e^{3t}$.` },
        { type: 'mcq', q: r`A solution $y = 5te^{-t}$ tells you the characteristic equation had…`, options: [r`a repeated root $r = -1$`, r`complex roots`, r`roots $5$ and $-1$`], answer: 0 },
        { type: 'mcq', q: r`Which equation's solutions <b>oscillate and grow</b>?`, options: [r`$y'' - 2y' + 10y = 0$`, r`$y'' + 2y' + 10y = 0$`, r`$y'' - 5y' + 6y = 0$`, r`$y'' + 9y = 0$`], answer: 0, explain: r`$r = 1 \pm 3i$: since $\alpha = 1 > 0$, the amplitude $e^{t}$ grows.` },
      ],
    },
  ],
  flashcards: [
    { id: 'f8-1', front: 'Characteristic equation of ay″ + by′ + cy = 0', back: r`$ar^2 + br + c = 0$ (from $y = e^{rt}$)` },
    { id: 'f8-2', front: 'Distinct real roots r₁ ≠ r₂', back: r`$y = C_1e^{r_1t} + C_2e^{r_2t}$` },
    { id: 'f8-3', front: 'Repeated root r', back: r`$y = C_1e^{rt} + C_2te^{rt}$` },
    { id: 'f8-4', front: 'Complex roots α ± βi', back: r`$y = e^{\alpha t}(C_1\cos\beta t + C_2\sin\beta t)$` },
    { id: 'f8-5', front: 'Discriminant test', back: r`$D = b^2 - 4ac$: $D > 0$ distinct, $D = 0$ repeated, $D < 0$ complex.` },
    { id: 'f8-6', front: 'Homogeneous vs non-homogeneous', back: r`$g(t) = 0$ is homogeneous; $g(t) \ne 0$ is non-homogeneous.` },
    { id: 'f8-7', front: 'Order n ⇒ …', back: 'a degree-n characteristic polynomial, n roots, and n arbitrary constants.' },
  ],
};
