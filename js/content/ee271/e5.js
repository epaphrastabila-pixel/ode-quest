// EE 271 · WORLD 5 — Amplifier Arsenal. Lecture 5 "Bipolar Amplifiers": Q-point, input/output impedance,
// the three master rules, biasing methods (fixed, divider, collector-feedback/self-bias), stability factor,
// CE stage (gain, intrinsic gain, current gain), emitter degeneration, CB stage and impedance matching.
import { gFixedBias, gCEGain } from './gens.js';
import { dividerBias } from '../../engine/semi.js';
const r = String.raw;
const DB = dividerBias({ VCC: 12, R1: 47e3, R2: 10e3, RC: 3.3e3, RE: 1e3 });

export default {
  id: 'e5', num: 5, name: 'Amplifier Arsenal', icon: '📢', color: '#a855f7',
  blurb: 'Biasing a BJT at a stable Q-point, then using it as a common-emitter or common-base amplifier.',
  source: 'EE 271 Lecture 5: Bipolar Amplifiers',
  levels: [
    {
      id: 'e5-1', type: 'quest', title: 'Q-Point and Impedances', desc: 'Where to bias, and what each terminal looks like.',
      steps: [
        { type: 'learn', html: r`<h3>The Q-point</h3>
          <p>A BJT amplifies when biased in the <b>forward-active</b> region. The DC operating point between saturation and cut-off is the <b>Q-point</b>. Choose it so an AC signal never pushes the transistor into saturation or cut-off.</p>
          <p>The Q-point also sets the small-signal parameters, the gain, the input/output resistance, the largest signal swing, and the power consumption.</p>` },
        { type: 'learn', html: r`<h3>Three master rules (small signal)</h3>
          <ol><li>Looking into the <b>base</b>: $r_\pi$ (emitter AC-grounded).</li><li>Looking into the <b>collector</b>: $r_o$ (emitter AC-grounded).</li><li>Looking into the <b>emitter</b>: $1/g_m$ (base AC-grounded, Early effect neglected).</li></ol>
          <p>To find an impedance at a port, ground the other terminal and apply a test source.</p>` },
        { type: 'sort', q: 'What impedance do you see?', buckets: [r`$r_\pi$`, r`$r_o$`, r`$1/g_m$`], items: [['Into the base, emitter grounded', 0], ['Into the collector, emitter grounded', 1], ['Into the emitter, base grounded', 2]] },
        { type: 'mcq', q: 'Why must the Q-point stay away from saturation and cut-off?', options: ['So the AC signal is not clipped', 'To make the transistor cooler', 'To raise β', 'To lower the supply voltage'], answer: 0 },
      ],
    },
    {
      id: 'e5-2', type: 'quest', title: 'Biasing the BJT', desc: 'Fixed bias, voltage divider, self-bias.',
      steps: [
        { type: 'learn', html: r`<h3>Fixed (base-resistor) bias</h3>
          <p>$$I_B = \frac{V_{CC} - V_{BE}}{R_B},\quad I_C = \beta I_B,\quad V_{CE} = V_{CC} - I_CR_C$$</p>
          <p>Simple, with easy calculations and no loading of the source. But $I_C$ is directly proportional to $\beta$, so the bias point moves with every transistor. Its <b>stability factor</b> is $S = \beta + 1$ (very high), which risks <b>thermal runaway</b>.</p>` },
        { type: 'input', q: r`Fixed bias: $V_{CC} = 12$ V, $R_B = 470$ kΩ, $R_C = 2.2$ kΩ, $\beta = 100$, $V_{BE} = 0.7$ V. Find $V_{CE}$ (V).`, num: 12 - 100 * (11.3 / 470e3) * 2200, rel: 0.01, show: '≈ 6.71 V', explain: r`$I_B = 11.3/470\text{k} = 24.0\ \mu$A, $I_C = 2.40$ mA, $V_{CE} = 12 - 2.40\times2.2 = 6.71$ V.` },
        { type: 'learn', html: r`<h3>Better: voltage-divider bias</h3>
          <p>$R_1$ and $R_2$ set the base voltage; an emitter resistor $R_E$ sets the current:</p>
          <p>$$V_B = V_{CC}\frac{R_2}{R_1 + R_2},\qquad I_E = \frac{V_B - V_{BE}}{R_E}$$</p>
          <p>If the base current is small compared with the divider current, $I_C$ hardly depends on $\beta$.</p>
          <p><b>Self-bias (collector feedback)</b>: $R_B$ goes from collector to base. The collector is always above the base, which guarantees active operation; the negative feedback reduces gain.</p>` },
        { type: 'input', q: r`Divider bias: $V_{CC} = 12$ V, $R_1 = 47$ kΩ, $R_2 = 10$ kΩ, $R_E = 1$ kΩ, $R_C = 3.3$ kΩ. Find $I_C$ in mA (neglect base current).`, num: DB.IC * 1e3, rel: 0.02, show: `≈ ${(DB.IC * 1e3).toFixed(2)} mA`, explain: r`$V_B = 12\times10/57 = 2.105$ V, $I_E = (2.105 - 0.7)/1\text{k} = 1.405$ mA ≈ $I_C$.` },
        { type: 'sort', q: 'Advantage or disadvantage of fixed bias?', buckets: ['Advantage', 'Disadvantage'], items: [['Only one resistor needed', 0], ['Calculations are simple', 0], ['Poor stabilisation', 1], ['Stability factor β + 1', 1], ['No loading of the source', 0], ['Risk of thermal runaway', 1]] },
      ],
    },
    {
      id: 'e5-3', type: 'quest', title: 'CE and CB Stages', desc: 'Gain, degeneration and impedance matching.',
      steps: [
        { type: 'learn', html: r`<h3>Common-emitter stage</h3>
          <p>Input at the base, output at the collector, emitter grounded:</p>
          <p>$$A_v = -g_mR_C,\qquad R_{in} = r_\pi,\qquad R_{out} = R_C \parallel r_o$$</p>
          <ul><li>As $R_C \to \infty$ the gain reaches the <b>intrinsic gain</b> $g_mr_o$, independent of bias current.</li><li>The current gain of a CE stage is $\beta$.</li><li>To measure $R_{out}$, set $V_{in} = 0$.</li></ul>` },
        { type: 'learn', html: r`<h3>Emitter degeneration</h3>
          <p>A resistor $R_E$ in series with the emitter lowers the gain but improves linearity and input impedance:</p>
          <p>$$A_v = -\frac{R_C}{1/g_m + R_E}$$</p>
          <p>Gain = (total load resistance at the collector) ÷ (1/g<sub>m</sub> + resistance in series with the emitter).</p>
          <p><b>Common-base</b>: base at a fixed voltage, signal into the emitter, output at the collector. Its input impedance is low (about $1/g_m$), useful to match a <b>50 Ω</b> line or an antenna and avoid reflections.</p>` },
        { type: 'input', q: r`CE stage: $I_C = 1$ mA, $R_C = 2$ kΩ, no degeneration. Voltage gain (with sign)?`, num: -2000 / 26, rel: 0.01, show: '≈ −76.9', explain: r`$-g_mR_C = -(1/26)\times2000$.` },
        { type: 'input', q: r`Same stage with $R_E = 200\ \Omega$. Gain?`, num: -2000 / 226, rel: 0.01, show: '≈ −8.85', explain: r`$-2000/(26 + 200)$: degeneration trades gain for linearity.` },
        { type: 'mcq', q: 'Why use a common-base stage after an antenna?', options: ['Its low input impedance matches the antenna’s low output impedance', 'It has the highest voltage gain', 'It inverts the signal', 'It needs no bias'], answer: 0 },
      ],
    },
    {
      id: 'e5-boss', type: 'boss', title: 'BOSS: The Q-Point Kraken', desc: '3 hearts. 90 s per question.', hearts: 3, time: 90,
      steps: [
        { type: 'mcq', q: 'The stability factor of fixed bias is…', options: [r`$\beta + 1$`, '0', '1', r`$1/\beta$`], answer: 0 },
        { type: 'mcq', q: 'Looking into the emitter (base AC-grounded) you see about…', options: [r`$1/g_m$`, r`$r_\pi$`, r`$r_o$`, r`$\beta R_C$`], answer: 0 },
        { type: 'input', q: r`Intrinsic gain magnitude with $g_m = 40$ mA/V and $r_o = 50$ kΩ?`, num: 2000, rel: 0.01, show: '2000', explain: r`$g_mr_o = 0.04\times50000$.` },
        { type: 'mcq', q: 'Emitter degeneration…', options: ['reduces gain but improves linearity', 'increases gain', 'removes the need for bias', 'lowers input impedance'], answer: 0 },
        { type: 'mcq', q: 'Which bias makes IC nearly independent of β?', options: ['Voltage divider with emitter resistor', 'Fixed base resistor', 'No bias', 'Collector shorted to base'], answer: 0 },
        { type: 'mcq', q: 'The current gain of a CE stage is about…', options: [r`$\beta$`, '1', r`$g_mr_o$`, '0'], answer: 0 },
      ],
    },
  ],
  drills: [gFixedBias(), gCEGain()],
  flashcards: [
    { id: 'fe5-1', front: 'Q-point', back: 'The DC operating point between saturation and cut-off; it sets gain, impedances and swing.' },
    { id: 'fe5-2', front: 'Three master rules', back: r`Into base: $r_\pi$. Into collector: $r_o$. Into emitter: $1/g_m$.` },
    { id: 'fe5-3', front: 'Fixed bias equations', back: r`$I_B = (V_{CC}-V_{BE})/R_B$, $I_C = \beta I_B$, $V_{CE} = V_{CC} - I_CR_C$. S = β + 1.` },
    { id: 'fe5-4', front: 'Voltage-divider bias', back: r`$V_B = V_{CC}R_2/(R_1+R_2)$, $I_E = (V_B - V_{BE})/R_E$.` },
    { id: 'fe5-5', front: 'CE stage gain', back: r`$A_v = -g_mR_C$; with degeneration $-R_C/(1/g_m + R_E)$.` },
    { id: 'fe5-6', front: 'Intrinsic gain', back: r`$g_mr_o$: the largest gain a single transistor can give.` },
    { id: 'fe5-7', front: 'Common-base stage', back: r`Low input impedance ≈ $1/g_m$: used to match 50 Ω and antennas.` },
    { id: 'fe5-8', front: 'Self-bias (collector feedback)', back: 'RB from collector to base; guarantees active operation; negative feedback lowers gain.' },
  ],
};
