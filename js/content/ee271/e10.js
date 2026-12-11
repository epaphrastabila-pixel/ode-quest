// EE 271 · WORLD 10 — Thyristor Citadel. Lecture 10 "PNPN Devices": SCR structure, states and two-transistor
// model, SCS, TRIAC, DIAC, the unijunction transistor (UJT) and the IGBT.
import { gUjt } from './gens.js';
const r = String.raw;

export default {
  id: 'e10', num: 10, name: 'Thyristor Citadel', icon: '🏰', color: '#dc2626',
  blurb: 'Four-layer switches for power electronics: SCR, TRIAC, DIAC, the UJT that triggers them, and the IGBT.',
  source: 'EE 271 Lecture 10: PNPN Devices',
  levels: [
    {
      id: 'e10-1', type: 'quest', title: 'The SCR', desc: 'A latching four-layer switch.',
      steps: [
        { type: 'learn', html: r`<h3>Silicon-controlled rectifier</h3>
          <p>The SCR is the parent of the <b>thyristor</b> family: a four-layer <b>p–n–p–n</b> structure that blocks current between anode and cathode until a small signal on the <b>gate</b> turns it on. It has two states: high-current, low-impedance <b>ON</b> and low-current, high-impedance <b>OFF</b>. It is forward-conducting and reverse-blocking, and used in high-power electronics such as switch-mode power supplies.</p>` },
        { type: 'learn', html: r`<h3>Three states</h3>
          <table class="ct"><tr><th>State</th><th>Junctions</th><th>Behaviour</th></tr>
          <tr><td>Forward blocking</td><td>j1, j3 forward; j2 reverse</td><td>the applied voltage sits across j2; tiny current</td></tr>
          <tr><td>Forward conducting</td><td>all three forward</td><td>after the break-over voltage $V_p$ (or a gate pulse): small drop, large current</td></tr>
          <tr><td>Reverse blocking</td><td>j1, j3 reverse; j2 forward</td><td>small saturation current until avalanche at thousands of volts</td></tr></table>` },
        { type: 'learn', html: r`<h3>The two-transistor model</h3>
          <p>A p–n–p–n is one <b>pnp</b> and one <b>npn</b> sharing terminals: each one's collector feeds the other's base:</p>
          <p>$$I_{C1} = \alpha_1 i + I_{CO1} = I_{B2},\qquad I_{C2} = \alpha_2 i + I_{CO2} = I_{B1}$$</p>
          <p>As $\alpha_1 + \alpha_2 \to 1$ the loop regenerates and the device latches ON. A gate current of only a few mA is enough, so very little gate power switches a large load.</p>` },
        { type: 'order', q: 'Put the forward turn-on of an SCR in order.', items: ['Forward bias: j2 reverse-biased, device blocking', 'A gate current pulse is applied', 'α₁ + α₂ approaches 1 and the loop regenerates', 'All junctions forward-biased: low-impedance ON state'] },
        { type: 'mcq', q: 'In the forward-blocking state the voltage appears mainly across…', options: ['the reverse-biased centre junction j2', 'junction j1', 'junction j3', 'the gate'], answer: 0 },
        { type: 'mcq', q: 'How much gate current does an SCR typically need to turn on?', options: ['a few milliamperes', 'several amperes', 'none at all, ever', 'kiloamperes'], answer: 0 },
      ],
    },
    {
      id: 'e10-2', type: 'quest', title: 'SCS, TRIAC and DIAC', desc: 'Two gates, two directions.',
      steps: [
        { type: 'learn', html: r`<h3>The family</h3>
          <ul><li><b>SCS</b> (semiconductor-controlled switch): an SCR with two gates, G1 on n1 (anode gate) and G2 on p2 (cathode gate). Turn on with a negative pulse at the anode gate or a positive pulse at the cathode gate.</li>
          <li><b>TRIAC</b> = TRIode + AC: a <b>bidirectional</b> three-terminal thyristor for AC power control. Triggers with either polarity; one heat sink and one fuse. But lower dv/dt rating, trickier trigger design, lower reliability than SCRs. Used in motor speed control, mixers and drills, lamp dimmers and heaters, zero-voltage AC relays.</li>
          <li><b>DIAC</b>: two Shockley diodes in parallel facing opposite ways: a <b>two-terminal</b> bidirectional switch. Unlike a BJT all three layers are <b>equally doped</b>. Key ratings: break-over voltage, voltage symmetry, break-back voltage, break-over current, low dissipation (½–1 W).</li></ul>` },
        { type: 'sort', q: 'Which device?', buckets: ['SCR', 'TRIAC', 'DIAC'], items: [['Bidirectional, three terminals', 1], ['Unidirectional, gate-triggered', 0], ['Two terminals, bidirectional', 2], ['Lamp dimmer power switch', 1], ['Equally doped layers', 2], ['Reverse-blocking', 0]] },
        { type: 'mcq', q: 'A disadvantage of the TRIAC compared with the SCR is…', options: ['a lower dv/dt rating', 'it can only conduct one way', 'it needs two heat sinks', 'it has no gate'], answer: 0 },
      ],
    },
    {
      id: 'e10-3', type: 'quest', title: 'UJT and IGBT', desc: 'The trigger and the modern power switch.',
      steps: [
        { type: 'learn', html: r`<h3>Unijunction transistor</h3>
          <p>A lightly doped n-type bar with ohmic contacts <b>B1</b> and <b>B2</b> at the ends and a heavily doped p-type <b>emitter</b> alloyed in, closer to B2. The bar's <b>inter-base resistance</b> $R_B = R_{B1} + R_{B2}$ (a few kΩ), with $R_{B1} > R_{B2}$.</p>
          <p>The internal point by the emitter sits at $V_x = \eta V_{BB}$, where the <b>intrinsic stand-off ratio</b> $\eta = \dfrac{R_{B1}}{R_{B1}+R_{B2}}$ (typically 0.5–0.8). The UJT stays <b>OFF</b> until the emitter reaches the peak voltage $V_P = \eta V_{BB} + V_D$; then holes flood the B1 region, $R_{B1}$ collapses and it turns <b>ON</b> (negative resistance).</p>
          <div class="tip">The slide writes $V_P = [V_{BB}/(R_{B1}+R_{B2})]R_{B1} = \eta R_{B1}$. The last step should read $\eta V_{BB}$: η is a ratio, so η·R would be a resistance, not a voltage.</div>` },
        { type: 'input', q: r`$R_{B1} = 6$ kΩ, $R_{B2} = 4$ kΩ. Find $\eta$.`, num: 0.6, rel: 0.001, show: '0.6', explain: '6 / (6 + 4).' },
        { type: 'input', q: r`Same UJT with $V_{BB} = 10$ V and $V_D = 0.7$ V. Peak-point voltage $V_P$?`, num: 6.7, rel: 0.005, show: '6.7 V', explain: r`$0.6\times10 + 0.7$.` },
        { type: 'learn', html: r`<h3>UJT uses and the IGBT</h3>
          <p>UJTs switch fast and are used to trigger SCRs and TRIACs, in relaxation and sawtooth oscillators, and in phase-control and timing circuits. Ratings: maximum peak emitter current, maximum reverse emitter voltage, maximum inter-base voltage, emitter leakage current.</p>
          <p>The <b>IGBT</b> combines a power MOSFET's insulated gate with a power BJT's conduction: a voltage-controlled power switch with blocking and conducting modes. Its symbol is an npn power transistor with an insulated gate in place of the base.</p>` },
        { type: 'mcq', q: 'The IGBT combines the advantages of…', options: ['a power BJT and a power MOSFET', 'a diode and a capacitor', 'a JFET and a Zener', 'an SCR and a DIAC'], answer: 0 },
        { type: 'mcq', q: 'A UJT is most often used to…', options: ['trigger SCRs and TRIACs / make oscillators', 'amplify audio linearly', 'store charge', 'regulate voltage like a Zener'], answer: 0 },
      ],
    },
    {
      id: 'e10-boss', type: 'boss', title: 'BOSS: The Thyristor Titan', desc: '3 hearts. 90 s per question.', hearts: 3, time: 90,
      steps: [
        { type: 'mcq', q: 'An SCR is a… structure', options: ['four-layer p–n–p–n', 'two-layer p–n', 'three-layer n–p–n', 'metal–semiconductor'], answer: 0 },
        { type: 'mcq', q: 'In the conducting state, the SCR junctions are…', options: ['all forward biased', 'all reverse biased', 'j2 reverse only', 'j1 reverse only'], answer: 0 },
        { type: 'input', q: r`UJT: $R_{B1} = 7$ kΩ, $R_{B2} = 3$ kΩ, $V_{BB} = 20$ V, $V_D = 0.7$ V. $V_P$?`, num: 14.7, rel: 0.005, show: '14.7 V', explain: r`$\eta = 0.7$; $0.7\times20 + 0.7$.` },
        { type: 'mcq', q: 'The TRIAC is used in…', options: ['AC power control such as lamp dimmers', 'only DC logic', 'solar cells', 'optical fibre receivers'], answer: 0 },
        { type: 'mcq', q: 'The DIAC differs from a BJT because…', options: ['all its layers are equally doped and it has two terminals', 'it has four terminals', 'it is unipolar', 'it has a gate'], answer: 0 },
        { type: 'mcq', q: 'In the two-transistor SCR model, latching happens as…', options: [r`$\alpha_1 + \alpha_2 \to 1$`, r`$\alpha_1 = 0$`, r`$\beta \to 0$`, r`$I_{CO} \to \infty$`], answer: 0 },
      ],
    },
  ],
  drills: [gUjt()],
  flashcards: [
    { id: 'fe10-1', front: 'SCR', back: 'Four-layer p–n–p–n thyristor: forward-blocking until gated, then latches ON; reverse-blocking.' },
    { id: 'fe10-2', front: 'SCR two-transistor model', back: r`pnp + npn feeding each other's bases; latches as $\alpha_1 + \alpha_2 \to 1$.` },
    { id: 'fe10-3', front: 'TRIAC', back: 'Bidirectional three-terminal thyristor for AC power control (dimmers, motor speed).' },
    { id: 'fe10-4', front: 'DIAC', back: 'Two-terminal bidirectional switch; equally doped layers; used to trigger TRIACs.' },
    { id: 'fe10-5', front: 'UJT stand-off ratio', back: r`$\eta = R_{B1}/(R_{B1}+R_{B2})$, typically 0.5–0.8.` },
    { id: 'fe10-6', front: 'UJT peak-point voltage', back: r`$V_P = \eta V_{BB} + V_D$` },
    { id: 'fe10-7', front: 'IGBT', back: 'Insulated-gate bipolar transistor: MOSFET gate + BJT conduction; voltage-controlled power switch.' },
    { id: 'fe10-8', front: 'SCS', back: 'SCR with two gates (anode gate G1 on n1, cathode gate G2 on p2).' },
  ],
};
