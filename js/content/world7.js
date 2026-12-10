// WORLD 7 — Application City. Aligned to the MATH 251 lecture "Applications of First-Order and Higher-Order
// Ordinary Linear Differential Equations": Kirchhoff's law, RL / RC / RLC circuits, Newton's law of cooling,
// free undamped / overdamped / critically damped / underdamped circuits, transient vs steady state.
const r = String.raw;

// charge q(t) of L q'' + R q' + q/C = 0 with q(0) = q0, q'(0) = i0 (closed form for every damping case)
export function rlcCharge(R, L, C, q0, i0) {
  const a = R / (2 * L), w0sq = 1 / (L * C), D = a * a - w0sq;
  if (Math.abs(D) < 1e-9 * w0sq) return (t) => (q0 + (i0 + a * q0) * t) * Math.exp(-a * t);
  if (D > 0) {
    const s = Math.sqrt(D), m1 = -a + s, m2 = -a - s, c2 = (i0 - m1 * q0) / (m2 - m1), c1 = q0 - c2;
    return (t) => c1 * Math.exp(m1 * t) + c2 * Math.exp(m2 * t);
  }
  const wd = Math.sqrt(-D);
  return (t) => Math.exp(-a * t) * (q0 * Math.cos(wd * t) + ((i0 + a * q0) / wd) * Math.sin(wd * t));
}
const damping = (R, L, C) => { const d = R * R - (4 * L) / C; return Math.abs(d) < 0.02 ? 'critically damped' : d > 0 ? 'overdamped' : 'underdamped'; };
const LBL = { R: r`$R$ (Ω)`, L: r`$L$ (H)`, C: r`$C$ (F)`, E: r`$E$ (V)` };

export default {
  id: 'w7',
  num: 7,
  name: 'Application City',
  icon: '🏙️',
  color: '#fb923c',
  blurb: 'Where ODEs earn money: RL, RC and RLC circuits, Newton cooling, and the three kinds of damping.',
  source: 'Lecture: Applications of First- and Higher-Order Linear ODEs',
  levels: [
    {
      id: 'w7-1', type: 'quest', title: 'Kirchhoff’s Voltage Law', desc: 'Three voltage drops make a circuit ODE.',
      steps: [
        { type: 'learn', html: r`<h3>⚡ The RLC series circuit</h3>
          <p><b>Kirchhoff:</b> the voltage drops around a closed loop add up to the impressed voltage $E(t)$.</p>
          <table class="models">
          <tr><td>Inductor (Faraday)</td><td>$E_L = L\frac{dI}{dt}$</td></tr>
          <tr><td>Resistor (Ohm)</td><td>$E_R = Ri$</td></tr>
          <tr><td>Capacitor</td><td>$E_C = \frac{1}{C}q$</td></tr></table>
          $$L\frac{di}{dt} + Ri + \frac{1}{C}q = E(t)$$
          <p>Units: $L$ in henrys (H), $R$ in ohms (Ω), $C$ in farads (F), $E$ in volts (V).</p>` },
        { type: 'mcq', q: r`A circuit has only a resistor and an inductor. Its equation is…`, options: [r`$L\frac{di}{dt} + Ri = E(t)$`, r`$R\frac{dq}{dt} + \frac{1}{C}q = E(t)$`, r`$L\frac{d^2q}{dt^2} + \frac{1}{C}q = 0$`], answer: 0, explain: r`Slide equation (6): the RL circuit.` },
        { type: 'mcq', q: r`A circuit has only a resistor and a capacitor. Using $i = \frac{dq}{dt}$, its equation is…`, options: [r`$R\frac{dq}{dt} + \frac{1}{C}q = E(t)$`, r`$L\frac{di}{dt} + Ri = E(t)$`, r`$R\frac{di}{dt} + Cq = E$`], answer: 0, explain: r`Slide equation (8): $Ri + \frac{q}{C} = E$ with $i = q'$.` },
        { type: 'mcq', q: r`Substitute $i = \frac{dq}{dt}$ into the full RLC equation. You get…`, options: [r`$L\frac{d^2q}{dt^2} + R\frac{dq}{dt} + \frac{1}{C}q = E(t)$`, r`$L\frac{dq}{dt} + Rq + \frac{1}{C} = E(t)$`, r`$\frac{d^2q}{dt^2} = E(t)$`], answer: 0, explain: r`Slide equation (16): a <b>second-order</b> linear ODE in $q$. You will solve these in Characteristic Canyon (World 8).` },
        { type: 'sort', q: 'Which law gives which voltage drop?', buckets: ['Faraday', 'Ohm', 'Capacitor law'],
          items: [[r`$L\frac{di}{dt}$`, 0], [r`$Ri$`, 1], [r`$\frac{q}{C}$`, 2]] },
      ],
    },
    {
      id: 'w7-2', type: 'puzzle', title: 'Slide Example: 12-Volt Battery', desc: 'RL circuit, L = ½ H, R = 10 Ω, i(0) = 0',
      problem: r`A 12-volt battery is connected to an RL series circuit with $L = \frac12$ H and $R = 10$ Ω. Find $i(t)$ if $i(0) = 0$.`,
      steps: [
        { type: 'mcq', q: 'The IVP to solve is…', options: [r`$\frac12\frac{di}{dt} + 10i = 12,\ i(0) = 0$`, r`$10\frac{di}{dt} + \frac12 i = 12$`, r`$\frac12\frac{di}{dt} + 10i = 0$`], answer: 0, trail: r`$\frac12 i' + 10i = 12,\ i(0) = 0$` },
        { type: 'input', q: r`Multiply by 2 to get $i' + 20i = ?$`, prefix: r`$i' + 20i =$`, num: 24, show: '24', explain: r`Now $p = 20$, so $\mu = e^{20t}$ and $\frac{d}{dt}\left[e^{20t}i\right] = 24e^{20t}$.`, trail: r`$\frac{d}{dt}[e^{20t}i] = 24e^{20t}$` },
        { type: 'input', q: r`Integrate: $e^{20t}i = \frac{24}{20}e^{20t} + c$. What is the steady current $\frac{24}{20}$ in simplest form?`, prefix: r`$\frac{24}{20} =$`, num: 1.2, show: r`$\frac65$`, explain: r`$i(t) = \frac65 + ce^{-20t}$`, trail: r`$i = \frac65 + ce^{-20t}$` },
        { type: 'input', q: r`Use $i(0) = 0$ to find $c$.`, prefix: r`$c =$`, num: -1.2, show: r`$-\frac65$`, explain: r`$0 = \frac65 + c$` },
        { type: 'input', q: r`Write the current $i(t)$.`, prefix: r`$i(t) =$`, expr: '6/5 - 6/5*e^(-20t)', vars: ['t'], show: r`$\frac65 - \frac65e^{-20t}$`,
          explain: r`As $t \to \infty$ the current settles at $\frac65 = 1.2$ A. The $e^{-20t}$ part dies out within about a quarter of a second.`, trail: r`$\boxed{i(t) = \frac65 - \frac65e^{-20t}}$`,
          verify: { order: 1, v: 't', de: (t, i, d1) => 0.5 * d1 + 10 * i - 12, conds: [[0, 0, 0]], at: [0, 0.05, 0.1, 0.3] } },
      ],
    },
    {
      id: 'w7-3', type: 'sim', title: 'RL Charging Lab', desc: 'Choose R so the current switches on fast enough.',
      steps: [
        { type: 'learn', html: r`<h3>🔬 RL circuit with a battery</h3>
          <p>Solving $L\,i' + Ri = E$ with $i(0) = 0$ in the same way gives</p>
          $$i(t) = \frac{E}{R}\left(1 - e^{-Rt/L}\right)$$
          <p>The number $\frac{L}{R}$ is the <b>time constant</b>: after one time constant the current has reached about 63% of its final value $\frac{E}{R}$.</p>` },
        { type: 'lab', q: r`An electric-motor designer needs the current to reach <b>90% of its final value by $t = 0.1$ s</b> (±2%). With $L = 0.5$ H and $E = 12$ V, choose $R$.`,
          params: { R: 2, L: 0.5, E: 12 }, controls: { R: [2, 30, 0.5] }, labels: LBL,
          view: (p, hit) => ({ xmin: 0, xmax: 0.4, ymin: 0, ymax: 6.5, xlabel: 't (s)', ylabel: 'i (A)',
            hlines: [{ y: p.E / p.R, color: '#94a3b8', label: `final ${(p.E / p.R).toFixed(2)} A` }],
            vlines: [{ x: 0.1, color: '#fbbf24' }],
            curves: [{ f: (t) => (p.E / p.R) * (1 - Math.exp((-p.R * t) / p.L)), color: hit ? '#34d399' : '#f97316', width: 3 }] }),
          readout: (p, hit) => `At t = 0.1 s the current is <b class="${hit ? 'good' : ''}">${(100 * (1 - Math.exp((-p.R * 0.1) / p.L))).toFixed(1)}%</b> of its final value (target 90 ± 2%)`,
          check: (p) => Math.abs(1 - Math.exp((-p.R * 0.1) / p.L) - 0.9) <= 0.02,
          hint: 'Bigger R means a smaller time constant L/R, so the current rises faster (but to a smaller final value).',
          explain: r`$1 - e^{-0.1R/0.5} = 0.9 \Rightarrow R = 5\ln 10 \approx 11.5$ Ω. The trade-off: the final current is only $\frac{12}{11.5} \approx 1.04$ A.` },
        { type: 'mcq', q: r`What does the time constant $\frac{L}{R}$ tell an engineer?`, options: ['How quickly the current settles to its final value', 'The final current', 'The battery voltage', 'Nothing useful'], answer: 0, explain: r`After about $5\frac{L}{R}$ the transient $e^{-Rt/L}$ is under 1%, so the circuit is effectively steady.` },
      ],
    },
    {
      id: 'w7-4', type: 'mission', title: 'Mission: The Cooling Body', desc: 'Slide example: 50 °F body outdoors at 100 °F.',
      problem: r`A body at $50^\circ$F is placed outdoors where it is $100^\circ$F. After 5 minutes it is at $60^\circ$F. Find (a) when it reaches $75^\circ$F and (b) its temperature after 20 minutes.`,
      steps: [
        { type: 'mcq', q: r`Newton’s law $\frac{dT}{dt} = -k(T - 100)$ is linear: $T' + kT = 100k$. Its general solution is…`, options: [r`$T = 100 + ce^{-kt}$`, r`$T = 100e^{-kt}$`, r`$T = ce^{kt} - 100$`], answer: 0, explain: r`Integrating factor $e^{kt}$, or separate variables (World 4).`, trail: r`$T = ce^{-kt} + 100$` },
        { type: 'input', q: r`Use $T(0) = 50$ to find $c$.`, prefix: r`$c =$`, num: -50, show: '-50', trail: r`$T = 100 - 50e^{-kt}$` },
        { type: 'input', q: r`Use $T(5) = 60$: $\;60 = 100 - 50e^{-5k}$. Find $k$ (4 decimal places).`, prefix: r`$k =$`, num: 0.0446, tol: 0.0006, show: r`$-\frac15\ln\frac{40}{50} \approx 0.0446$ (slide rounds to 0.045)`,
          hint: r`$e^{-5k} = \frac{40}{50}$, so $k = -\frac15\ln 0.8$.`, explain: r`$k = \frac15\ln\frac54 \approx 0.0446$ per minute.`, trail: r`$T = 100 - 50e^{-0.045t}$` },
        { type: 'input', q: r`(a) When does the body reach $75^\circ$F? (minutes, 1 d.p.)`, prefix: r`$t =$`, num: 15.5, tol: 0.25, show: r`$\approx 15.4$–$15.5$ min`,
          hint: r`$75 = 100 - 50e^{-kt} \Rightarrow e^{-kt} = \frac12$`, explain: r`$t = \frac{\ln 2}{k} \approx 15.4$ min (slide, with $k = 0.045$). With the exact $k$ it is $15.5$ min.` },
        { type: 'input', q: r`(b) Temperature after 20 minutes? (°F, 1 d.p.)`, prefix: r`$T(20) =$`, num: 79.5, tol: 0.3, show: r`$\approx 79.5^\circ$F`, explain: r`$T(20) = 100 - 50e^{-20k} = 100 - 50(0.8)^4 \approx 79.5^\circ$F ✓ (slide)` },
        { type: 'learn', html: r`<h3>Where this is used</h3>`, career: [
          { role: 'Food technologist', text: r`How long can cooked food sit before it enters the bacterial danger zone? Cooling curves set food-safety rules for restaurants and factories.` },
          { role: 'HVAC engineer', text: r`Sizing air-conditioners for offices and cold rooms: $T' = -k(T - T_m)$ for every wall and window.` },
          { role: 'Pharmacist / cold chain', text: r`Vaccines must stay cold during transport. The cooling law predicts how long a cool box keeps them safe.` }] },
      ],
    },
    {
      id: 'w7-5', type: 'quest', title: 'Damping: Over, Critical, Under', desc: 'R² − 4L/C decides everything.',
      steps: [
        { type: 'learn', html: r`<h3>Free RLC circuit ($E = 0$)</h3>
          $$L\frac{d^2q}{dt^2} + R\frac{dq}{dt} + \frac1Cq = 0 \quad\Rightarrow\quad Lm^2 + Rm + \frac1C = 0$$
          $$m_{1,2} = \frac{-R \pm \sqrt{R^2 - \frac{4L}{C}}}{2L}$$
          <table class="models">
          <tr><td>$R^2 - \frac{4L}{C} > 0$</td><td><b>Overdamped</b>: $c_1e^{m_1t} + c_2e^{m_2t}$, no oscillation</td></tr>
          <tr><td>$R^2 - \frac{4L}{C} = 0$</td><td><b>Critically damped</b>: $c_1e^{mt} + c_2te^{mt}$</td></tr>
          <tr><td>$R^2 - \frac{4L}{C} < 0$</td><td><b>Underdamped</b>: $e^{\alpha t}(c_1\cos\beta t + c_2\sin\beta t)$, decaying oscillation</td></tr></table>
          <p>With $R = 0$ the circuit is <b>undamped</b> (simple harmonic): $q = c_1\cos\frac{t}{\sqrt{LC}} + c_2\sin\frac{t}{\sqrt{LC}}$.</p>` },
        { type: 'sort', q: r`Classify each free circuit (compute $R^2 - \frac{4L}{C}$).`, buckets: ['Overdamped', 'Critical', 'Underdamped'],
          items: [[r`$L = 1,\ R = 5,\ C = \frac14$`, 0], [r`$L = 1,\ R = 4,\ C = \frac14$`, 1], [r`$L = 1,\ R = 2,\ C = \frac14$`, 2], [r`$L = \frac53,\ R = 10,\ C = \frac{1}{30}$`, 2], [r`$L = 2,\ R = 4,\ C = \frac12$`, 1], [r`$L = 2,\ R = 8,\ C = \frac12$`, 0]],
          explain: r`$\frac{4L}{C}$ is 16, 16, 16, 200, 16, 16. Compare with $R^2$: 25, 16, 4, 100, 16, 64.` },
        { type: 'input', q: r`An undamped LC circuit has $L = 0.25$ H and $C = 0.01$ F. Find its angular frequency $\omega = \frac{1}{\sqrt{LC}}$ (rad/s).`, prefix: r`$\omega =$`, num: 20, show: '20', explain: r`$\frac{1}{\sqrt{0.0025}} = \frac{1}{0.05} = 20$ rad/s. Radio tuners pick a station by adjusting $C$ until $\omega$ matches the station frequency.` },
        { type: 'mcq', q: r`In a damped forced circuit $q = q_c + q_p$. Why is $q_c$ called the <b>transient</b> solution?`, options: [r`$q_c \to 0$ as $t \to \infty$, so it dies out`, r`It changes sign`, r`It depends on $E(t)$`, r`It is always zero`], answer: 0, explain: r`The long-term behaviour is decided by $q_p$, the <b>steady-state</b> solution.` },
      ],
    },
    {
      id: 'w7-6', type: 'sim', title: 'Damping Lab', desc: 'Turn the resistance knob and watch the charge.',
      steps: [
        { type: 'lab', q: r`The capacitor starts with charge $q(0) = 1$ C and $i(0) = 0$. With $L = 1$ H and $C = 0.25$ F, choose $R$ to make the circuit <b>critically damped</b>: the fastest return to zero with no oscillation.`,
          params: { R: 1, L: 1, C: 0.25 }, controls: { R: [0, 8, 0.1] }, labels: LBL,
          view: (p, hit) => ({ xmin: 0, xmax: 8, ymin: -1, ymax: 1.2, xlabel: 't (s)', ylabel: 'q (C)', hlines: [{ y: 0, color: '#94a3b8' }],
            curves: [{ f: rlcCharge(p.R, p.L, p.C, 1, 0), color: hit ? '#34d399' : '#f97316', width: 3 }] }),
          readout: (p, hit) => `R² − 4L/C = <b>${(p.R * p.R - (4 * p.L) / p.C).toFixed(2)}</b>, so the circuit is <b class="${hit ? 'good' : ''}">${damping(p.R, p.L, p.C)}</b>`,
          check: (p) => Math.abs(p.R - 2 * Math.sqrt(p.L / p.C)) < 0.05,
          hint: r`Oscillating? Increase R. Slow, lazy decay? Decrease R. You need R² = 4L/C.`,
          explain: r`$R^2 = \frac{4L}{C} = 16 \Rightarrow R = 4$ Ω. Car shock absorbers and analogue meter needles are designed to be close to critically damped.` },
        { type: 'lab', q: r`Now make it <b>underdamped</b> with a ringing frequency of $\beta = 1.5$ rad/s (±0.08). Recall $m = \alpha \pm \beta i$ with $\beta = \frac{\sqrt{4L/C - R^2}}{2L}$.`,
          params: { R: 6, L: 1, C: 0.25 }, controls: { R: [0, 8, 0.1] }, labels: LBL,
          view: (p, hit) => ({ xmin: 0, xmax: 10, ymin: -1, ymax: 1.2, xlabel: 't (s)', ylabel: 'q (C)', hlines: [{ y: 0, color: '#94a3b8' }],
            curves: [{ f: rlcCharge(p.R, p.L, p.C, 1, 0), color: hit ? '#34d399' : '#f97316', width: 3 }] }),
          readout: (p, hit) => { const d = (4 * p.L) / p.C - p.R * p.R; return d > 0 ? `β = <b class="${hit ? 'good' : ''}">${(Math.sqrt(d) / (2 * p.L)).toFixed(3)}</b> rad/s (target 1.5)` : `No oscillation: the circuit is ${damping(p.R, p.L, p.C)}`; },
          check: (p) => { const d = (4 * p.L) / p.C - p.R * p.R; return d > 0 && Math.abs(Math.sqrt(d) / (2 * p.L) - 1.5) <= 0.08; },
          hint: 'Less resistance means faster ringing. β is largest (2 rad/s) when R = 0.',
          explain: r`$\frac{\sqrt{16 - R^2}}{2} = 1.5 \Rightarrow R^2 = 7 \Rightarrow R = \sqrt7 \approx 2.65$ Ω.` },
      ],
    },
    {
      id: 'w7-7', type: 'puzzle', title: 'Slide Example: Charging Capacitor', desc: 'L = 5/3, R = 10, C = 1/30, E = 300 V',
      problem: r`Find the charge on the capacitor of an RLC circuit with $L = \frac53$ H, $R = 10$ Ω, $C = \frac{1}{30}$ F and $E = 300$ V, given $q(0) = 0$ and $i(0) = 9$ A. What happens over time?`,
      steps: [
        { type: 'mcq', q: r`Substituting gives $\frac53q'' + 10q' + 30q = 300$. Multiplying by $\frac35$:`, options: [r`$q'' + 6q' + 18q = 180$`, r`$q'' + 6q' + 18q = 300$`, r`$q'' + 10q' + 30q = 180$`], answer: 0, trail: r`$q'' + 6q' + 18q = 180$` },
        { type: 'mcq', q: r`Roots of $m^2 + 6m + 18 = 0$:`, options: [r`$-3 \pm 3i$`, r`$3 \pm 3i$`, r`$-3,\ -6$`, r`$-6 \pm 3i$`], answer: 0, explain: r`$\frac{-6 \pm\sqrt{36 - 72}}{2} = -3 \pm 3i$, so it is underdamped.`, trail: r`$q_c = e^{-3t}(c_1\cos 3t + c_2\sin 3t)$` },
        { type: 'input', q: r`Try a constant $q_p = A$. Then $18A = 180$. Find $A$.`, prefix: r`$q_p =$`, num: 10, show: '10', trail: r`$q = e^{-3t}(c_1\cos3t + c_2\sin3t) + 10$` },
        { type: 'input', q: r`Apply $q(0) = 0$. Find $c_1$.`, prefix: r`$c_1 =$`, num: -10, show: '-10' },
        { type: 'input', q: r`Apply $q'(0) = 9$: $\;-3c_1 + 3c_2 = 9$. Find $c_2$.`, prefix: r`$c_2 =$`, num: -7, show: '-7', explain: r`$30 + 3c_2 = 9 \Rightarrow c_2 = -7$ ✓ (slide)` },
        { type: 'input', q: r`Write $q(t)$.`, prefix: r`$q(t) =$`, expr: 'e^(-3t)*(-10*cos(3t) - 7*sin(3t)) + 10', vars: ['t'], show: r`$e^{-3t}(-10\cos3t - 7\sin3t) + 10$`, trail: r`$\boxed{q = e^{-3t}(-10\cos3t - 7\sin3t) + 10}$`,
          verify: { order: 2, v: 't', de: (t, q, d1, d2) => d2 + 6 * d1 + 18 * q - 180, conds: [[0, 0, 0], [0, 1, 9]], at: [0.1, 0.5, 1, 2] } },
        { type: 'mcq', q: 'What happens to the charge over time?', options: ['It approaches a steady state of 10 C', 'It oscillates forever', 'It grows without bound', 'It returns to 0 C'], answer: 0, explain: r`The transient $e^{-3t}(\dots)$ decays; the steady-state charge is $q_p = 10$ C.` },
      ],
    },
    {
      id: 'w7-8', type: 'puzzle', title: 'Slide Example: Current in an RLC', desc: 'R = 10, C = 10⁻², L = ½, E = 12, all initially zero',
      problem: r`An RLC series circuit has $R = 10$ Ω, $C = 10^{-2}$ F, $L = \frac12$ H and $E = 12$ V. With no initial current or charge, find the current $I(t)$.`,
      steps: [
        { type: 'learn', html: r`<h3>Differentiate to get an equation in $I$</h3>
          <p>Differentiate $L\frac{dI}{dt} + RI + \frac{q}{C} = E$ (E is constant) and use $q' = I$:</p>
          $$\frac12 I'' + 10I' + 100I = 0 \;\Rightarrow\; I'' + 20I' + 200I = 0$$
          <p class="tip">🔎 Slide check: "L = 12 henry" in the slide text is $L = \frac12$ H (the fraction lost its bar), and the roots are $-10 \pm 10\,i$ (the $i$ is missing).</p>` },
        { type: 'mcq', q: r`Roots of $m^2 + 20m + 200 = 0$:`, options: [r`$-10 \pm 10i$`, r`$-10 \pm 10$`, r`$-20,\ -10$`, r`$10 \pm 10i$`], answer: 0, trail: r`$I = e^{-10t}(C_1\cos10t + C_2\sin10t)$` },
        { type: 'input', q: r`$I(0) = 0$ gives $C_1 = 0$. To get $I'(0)$, put $t = 0$ in the original equation: $\frac12I'(0) + 10(0) + \frac{0}{C} = 12$. Find $I'(0)$.`, prefix: r`$I'(0) =$`, num: 24, show: '24', trail: r`$I'(0) = 24$` },
        { type: 'input', q: r`$I = C_2e^{-10t}\sin10t$, so $I'(0) = 10C_2 = 24$. Find $C_2$.`, prefix: r`$C_2 =$`, num: 2.4, show: r`$\frac{12}{5}$` },
        { type: 'input', q: r`Write $I(t)$.`, prefix: r`$I(t) =$`, expr: '12/5*e^(-10t)*sin(10t)', vars: ['t'], show: r`$\frac{12}{5}e^{-10t}\sin10t$`, trail: r`$\boxed{I = \frac{12}{5}e^{-10t}\sin 10t}$`,
          verify: { order: 2, v: 't', de: (t, I, d1, d2) => d2 + 20 * d1 + 200 * I, conds: [[0, 0, 0], [0, 1, 24]], at: [0.05, 0.1, 0.3] } },
        { type: 'learn', html: r`<h3>Where this is used</h3>`, career: [
          { role: 'Electrical / power engineer', text: r`Switching surges on the national grid are RLC transients. Engineers add resistance to damp them before they damage transformers.` },
          { role: 'Telecom & radio technician', text: r`Tuning circuits are underdamped RLCs ringing at $\omega = 1/\sqrt{LC}$.` },
          { role: 'Electronics entrepreneur', text: r`Phone chargers, inverters and solar controllers all use RL/RC filters. Knowing the time constant avoids burnt components and returns.` }] },
      ],
    },
    {
      id: 'w7-boss', type: 'boss', title: 'BOSS: The Power Station Guardian', desc: '3 hearts. 90 s per question.', hearts: 3, time: 90,
      steps: [
        { type: 'mcq', q: r`Voltage drop across a capacitor:`, options: [r`$\frac{q}{C}$`, r`$Cq$`, r`$L\frac{di}{dt}$`, r`$Ri$`], answer: 0 },
        { type: 'input', q: r`RL circuit: $L = 1$ H, $R = 4$ Ω, $E = 8$ V, $i(0) = 0$. Find $i(t)$.`, prefix: r`$i =$`, expr: '2 - 2*e^(-4t)', vars: ['t'], show: r`$2 - 2e^{-4t}$`, explain: r`$i' + 4i = 8$, $i = 2 + ce^{-4t}$ and $c = -2$.`,
          verify: { order: 1, v: 't', de: (t, i, d1) => d1 + 4 * i - 8, conds: [[0, 0, 0]] } },
        { type: 'mcq', q: r`$L = 1$, $R = 6$, $C = \frac18$ (free circuit) is…`, options: ['Overdamped', 'Critically damped', 'Underdamped', 'Undamped'], answer: 0, explain: r`$R^2 = 36 > \frac{4L}{C} = 32$` },
        { type: 'mcq', q: r`$L = 2$, $R = 0$, $C = \frac18$, $E = 0$. The charge is…`, options: [r`$c_1\cos 2t + c_2\sin 2t$ (simple harmonic)`, r`$c_1e^{-2t} + c_2te^{-2t}$`, r`$c_1e^{2t}$`], answer: 0, explain: r`$\omega = \frac{1}{\sqrt{LC}} = \frac{1}{\sqrt{1/4}} = 2$` },
        { type: 'input', q: r`A pie at $200^\circ$C cools in a $20^\circ$C room with $k = 0.1$ per min. Its temperature after 10 min? (°C, 1 d.p.)`, prefix: r`$T =$`, num: 86.2, tol: 0.15, show: r`$20 + 180e^{-1} \approx 86.2$` },
        { type: 'mcq', q: r`In $q = e^{-2t}(3\cos t) + 5$, the steady-state charge is…`, options: ['5', '3', '0', '8'], answer: 0, explain: 'The transient decays; 5 remains.' },
        { type: 'mcq', q: r`Critical damping condition for $Lq'' + Rq' + q/C = 0$:`, options: [r`$R^2 = \frac{4L}{C}$`, r`$R = LC$`, r`$R^2 = 4LC$`, r`$R = 0$`], answer: 0 },
      ],
    },
  ],
  flashcards: [
    { id: 'f7-1', front: 'Kirchhoff’s voltage law (RLC)', back: r`$L\frac{di}{dt} + Ri + \frac1Cq = E(t)$` },
    { id: 'f7-2', front: 'RLC in terms of charge', back: r`$Lq'' + Rq' + \frac1Cq = E(t)$, using $i = q'$` },
    { id: 'f7-3', front: 'RL circuit current (battery E, i(0) = 0)', back: r`$i = \frac{E}{R}(1 - e^{-Rt/L})$` },
    { id: 'f7-4', front: 'Overdamped / critical / underdamped', back: r`$R^2 - \frac{4L}{C}$ is $> 0$ / $= 0$ / $< 0$` },
    { id: 'f7-5', front: 'Undamped LC frequency', back: r`$\omega = \frac{1}{\sqrt{LC}}$` },
    { id: 'f7-6', front: 'Transient vs steady state', back: r`Transient $q_c \to 0$; steady state $q_p$ decides the long-term behaviour.` },
    { id: 'f7-7', front: 'Newton’s law of cooling (solution)', back: r`$T = T_m + (T_0 - T_m)e^{-kt}$` },
  ],
};
