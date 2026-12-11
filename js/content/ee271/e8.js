// EE 271 · WORLD 8 — Op-Amp Observatory. Lecture 8 "Operational Amplifiers": ideal op-amp, virtual short,
// non-inverting and inverting amplifiers (finite A0 error), integrator/differentiator (and lossy versions),
// adder, precision rectifiers, log and square-root amplifiers, DC offsets.
import { gOpAmp } from './gens.js';
import { finiteGain } from '../../engine/semi.js';
const r = String.raw;

export default {
  id: 'e8', num: 8, name: 'Op-Amp Observatory', icon: '🔭', color: '#6366f1',
  blurb: 'The op-amp: a huge-gain difference amplifier tamed by feedback into precise gains, integrators and more.',
  source: 'EE 271 Lecture 8: Operational Amplifiers',
  levels: [
    {
      id: 'e8-1', type: 'quest', title: 'The Ideal Op-Amp', desc: 'Two inputs, one output, a virtual short.',
      steps: [
        { type: 'learn', html: r`<h3>What an op-amp is</h3>
          <p>Drawn as a triangle with an <b>inverting (−)</b> and a <b>non-inverting (+)</b> input, one output, and supply pins (no explicit ground). It amplifies the <b>difference</b> between its inputs: $V_{out} = A_0(V_+ - V_-)$.</p>
          <p>The <b>ideal</b> op-amp has infinite gain, infinite input impedance (no input current), zero output impedance and infinite speed. Real ones: gain around 200 000, FET inputs about $10^{12}\ \Omega$, speed limited to a few MHz.</p>` },
        { type: 'learn', html: r`<h3>The virtual short</h3>
          <p>With negative feedback and huge $A_0$, the output does whatever it takes to make $V_+ \approx V_-$. The two inputs sit at the same voltage, yet no current flows between them: a <b>virtual short</b>.</p>
          <p>Feeding the output straight back to − gives the <b>unity-gain buffer</b>: $V_{out} = V_{in}$.</p>` },
        { type: 'mcq', q: 'The ideal op-amp draws how much current into its inputs?', options: ['none', 'a few mA', r`$I_{DSS}$`, 'it depends on the load'], answer: 0 },
        { type: 'mcq', q: 'The “virtual short” means…', options: ['V+ and V− are forced to (almost) the same voltage', 'the inputs are wired together', 'the output is shorted to ground', 'the gain is zero'], answer: 0 },
        { type: 'mcq', q: 'A voltage follower (unity-gain buffer) has gain…', options: ['1', '0', '−1', r`$A_0$`], answer: 0 },
      ],
    },
    {
      id: 'e8-2', type: 'quest', title: 'Inverting and Non-Inverting', desc: 'Gains set by resistor ratios.',
      steps: [
        { type: 'learn', html: r`<h3>Non-inverting amplifier</h3>
          <p>The input drives +; a divider ($R_1$ from output to −, $R_2$ from − to ground) feeds back a fraction of the output.</p>
          <p>$$\frac{V_{out}}{V_{in}} = 1 + \frac{R_1}{R_2}$$</p>
          <p>With a <b>finite</b> $A_0$: $\dfrac{V_{out}}{V_{in}} = \dfrac{1 + R_1/R_2}{1 + (1 + R_1/R_2)/A_0}$: the larger the closed-loop gain, the larger the error. $R_2 = \infty$ gives the buffer; $R_2 = 0$ opens the loop.</p>` },
        { type: 'learn', html: r`<h3>Inverting amplifier</h3>
          <p>The + input is grounded, so the − input is a <b>virtual ground</b>. The current $V_{in}/R_1$ must flow through $R_F$:</p>
          <p>$$\frac{V_{out}}{V_{in}} = -\frac{R_F}{R_1}$$</p>
          <p>With impedances $Z_1$, $Z_F$ in place of resistors, the gain is still $-Z_F/Z_1$. A <b>voltage adder</b> sums several inputs: $V_{out} = -R_F(V_1/R_1 + V_2/R_2 + …)$.</p>` },
        { type: 'input', q: r`Non-inverting: $R_1 = 9$ kΩ (output to −), $R_2 = 1$ kΩ (− to ground). Gain?`, num: 10, rel: 0.001, show: '10', explain: '1 + 9/1.' },
        { type: 'input', q: r`Inverting: $R_1 = 2$ kΩ, $R_F = 10$ kΩ. Gain (with sign)?`, num: -5, rel: 0.001, show: '−5', explain: r`$-R_F/R_1$.` },
        { type: 'input', q: r`A gain-of-10 non-inverting amplifier uses an op-amp with $A_0 = 1000$. Actual gain? (3 s.f.)`, num: finiteGain(10, 1000), rel: 0.001, show: '≈ 9.90', explain: r`$10/(1 + 10/1000) = 9.90$: a 1 % error.` },
        { type: 'input', q: r`Adder: $R_F = 10$ kΩ, $V_1 = 1$ V via 10 kΩ, $V_2 = 0.5$ V via 5 kΩ. $V_{out}$?`, num: -2, rel: 0.001, show: '−2 V', explain: r`$-10\text{k}(1/10\text{k} + 0.5/5\text{k}) = -(1 + 1)$.` },
      ],
    },
    {
      id: 'e8-3', type: 'quest', title: 'Integrators and Nonlinear Circuits', desc: 'Calculus, rectifiers, logs and offsets.',
      steps: [
        { type: 'learn', html: r`<h3>Integrator and differentiator</h3>
          <ul><li><b>Integrator</b> (R in, C in feedback): $V_{out} = -\dfrac{1}{RC}\displaystyle\int V_{in}\,dt$. A pulse in gives a ramp out. The RC low-pass filter is its passive approximation. With finite $A_0$ it is <b>lossy</b>: the pole moves from 0 to $-1/[(1+A_0)RC]$ (C boosted by $A_0 + 1$).</li>
          <li><b>Differentiator</b> (C in, R in feedback): $V_{out} = -RC\,\dfrac{dV_{in}}{dt}$. The RC high-pass is its passive approximation; with finite gain the zero moves to $-(A_0+1)/RC$.</li></ul>` },
        { type: 'learn', html: r`<h3>Nonlinear functions</h3>
          <ul><li><b>Precision rectifier</b>: a diode inside the feedback loop. The huge gain cancels the diode drop, so even millivolt signals are rectified.</li><li><b>Log amplifier</b>: a BJT in the feedback, because its V–I law is logarithmic.</li><li><b>Square-root amplifier</b>: a MOSFET in the feedback (square-law device).</li></ul>
          <p><b>DC offsets</b> from input mismatch get amplified with the signal; in cascaded stages they can drive the next stage into saturation. In an integrator, a resistor across C “absorbs” the offset, at the cost of the pole at the origin.</p>` },
        { type: 'sort', q: 'What goes in the feedback path?', buckets: ['Capacitor', 'BJT', 'MOSFET', 'Diode'], items: [['Integrator', 0], ['Logarithmic amplifier', 1], ['Square-root amplifier', 2], ['Precision rectifier', 3]] },
        { type: 'mcq', q: 'A square pulse into an ideal integrator gives…', options: ['a ramp', 'a spike', 'a sine wave', 'no output'], answer: 0 },
        { type: 'mcq', q: 'Why does a resistor across the integrator capacitor help?', options: ['It stops a DC offset from being integrated into saturation', 'It raises the gain', 'It makes it a differentiator', 'It removes the need for supplies'], answer: 0 },
      ],
    },
    {
      id: 'e8-boss', type: 'boss', title: 'BOSS: The Feedback Leviathan', desc: '3 hearts. 75 s per question.', hearts: 3, time: 75,
      steps: [
        { type: 'mcq', q: 'In an inverting amplifier, the − input is a…', options: ['virtual ground', 'real ground', 'floating node', 'supply rail'], answer: 0 },
        { type: 'input', q: r`Inverting amp, $R_1 = 1$ kΩ, $R_F = 47$ kΩ, $V_{in} = 0.1$ V. $V_{out}$?`, num: -4.7, rel: 0.001, show: '−4.7 V', explain: '−47 × 0.1.' },
        { type: 'input', q: r`Non-inverting, $R_1 = 22$ kΩ, $R_2 = 2$ kΩ. Gain?`, num: 12, rel: 0.001, show: '12', explain: '1 + 22/2.' },
        { type: 'mcq', q: 'The larger the closed-loop gain, the…', options: ['larger the error caused by finite A0', 'smaller the error', 'faster the amplifier', 'lower the offset'], answer: 0 },
        { type: 'mcq', q: 'The passive approximation of an integrator is…', options: ['an RC low-pass filter', 'an RC high-pass filter', 'a Zener diode', 'a transformer'], answer: 0 },
      ],
    },
  ],
  drills: [gOpAmp()],
  flashcards: [
    { id: 'fe8-1', front: 'Ideal op-amp', back: 'Infinite gain, infinite input impedance, zero output impedance, infinite speed.' },
    { id: 'fe8-2', front: 'Virtual short', back: 'With negative feedback, V+ ≈ V− but no current flows between them.' },
    { id: 'fe8-3', front: 'Non-inverting gain', back: r`$1 + R_1/R_2$ ($R_1$ output→−, $R_2$ −→ground).` },
    { id: 'fe8-4', front: 'Inverting gain', back: r`$-R_F/R_1$` },
    { id: 'fe8-5', front: 'Finite open-loop gain', back: r`$G_{actual} = G/(1 + G/A_0)$` },
    { id: 'fe8-6', front: 'Integrator', back: r`$V_{out} = -\frac{1}{RC}\int V_{in}dt$; lossy with finite $A_0$.` },
    { id: 'fe8-7', front: 'Log and square-root amplifiers', back: 'BJT in feedback → log; MOSFET in feedback → square root.' },
    { id: 'fe8-8', front: 'Voltage adder', back: r`$V_{out} = -R_F(V_1/R_1 + V_2/R_2 + \dots)$` },
  ],
};
