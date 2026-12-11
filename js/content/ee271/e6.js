// EE 271 · WORLD 6 — Channel Canyon. Lecture 6 "Field-Effect Transistors: JFET" (and its MOS introduction):
// unipolar operation, n/p channel, advantages over BJTs, transfer curve and Shockley's equation, ohmic /
// saturation / breakdown regions, applications, the MOS capacitor and channel formation, pinch-off.
import { gJfet } from './gens.js';
const r = String.raw;

export default {
  id: 'e6', num: 6, name: 'Channel Canyon', icon: '🌉', color: '#06b6d4',
  blurb: 'Field-effect transistors: a gate voltage squeezes a channel. The JFET, Shockley’s equation and pinch-off.',
  source: 'EE 271 Lecture 6: Field-Effect Transistors, JFET',
  levels: [
    {
      id: 'e6-1', type: 'quest', title: 'Why FETs?', desc: 'Unipolar, voltage-controlled, high input impedance.',
      steps: [
        { type: 'learn', html: r`<h3>A different way to control current</h3>
          <p>An FET uses an <b>electric field</b> on a single type of semiconductor, so it is a <b>unipolar</b> transistor: only majority carriers flow, from <b>source</b> to <b>drain</b>, controlled by the <b>gate</b>.</p>
          <ul><li>n-channel: electrons flow, so $V_{DS} > 0$. p-channel: holes, so $V_{DS} < 0$.</li><li>n-channel is more common because electrons conduct better than holes.</li><li>In a JFET the gate is the opposite type to the channel, so gate and channel form a <b>diode</b> (kept reverse-biased).</li></ul>` },
        { type: 'learn', html: r`<h3>FET vs BJT</h3>
          <table class="ct"><tr><th>FET advantages</th><th>FET drawbacks</th></tr>
          <tr><td>Voltage-controlled; very high input impedance (about $10^9$–$10^{12}\ \Omega$)</td><td>Lower transconductance and voltage gain</td></tr>
          <tr><td>Less noise; no minority-carrier storage, so faster turn-off</td><td>Larger spread in $V_{GS}$ (the “$V_{BE}$” equivalent)</td></tr>
          <tr><td>Small, low power; source and drain often interchangeable</td><td></td></tr></table>
          <p>A JFET's transconductance is proportional to $\sqrt{I_D}$.</p>` },
        { type: 'sort', q: 'FET or BJT?', buckets: ['FET', 'BJT'], items: [['Unipolar', 0], ['Current-controlled by base current', 1], ['Input impedance about 10¹² Ω', 0], ['Higher transconductance for the same current', 1], ['Gate, drain, source', 0], ['Emitter, base, collector', 1]] },
        { type: 'mcq', q: 'In an n-channel FET, the carriers that flow are…', options: ['electrons, source to drain', 'holes, drain to source', 'both electrons and holes', 'ions'], answer: 0 },
      ],
    },
    {
      id: 'e6-2', type: 'quest', title: 'JFET Characteristics', desc: 'Ohmic, saturation and breakdown; Shockley’s equation.',
      steps: [
        { type: 'learn', html: r`<h3>Three regions</h3>
          <ul><li><b>Ohmic</b> (small $V_{DS}$, below a volt or two): the JFET is a <b>voltage-controlled resistor</b>. Making $V_{GS}$ more negative widens the depletion regions and narrows the channel. Used for AGC and modulation.</li>
          <li><b>Saturation</b>: larger $V_{DS}$ <b>pinches off</b> the channel near the drain, and $I_D$ stops rising: a voltage-controlled current source.</li>
          <li><b>Breakdown</b>: above $V_B$, avalanche makes $I_D$ shoot up and can destroy the device.</li></ul>` },
        { type: 'learn', html: r`<h3>Shockley's equation (saturation)</h3>
          <p>$$I_D = I_{DSS}\left(1 - \frac{V_{GS}}{V_P}\right)^2$$</p>
          <p>$V_P$ is the <b>pinch-off voltage</b> (negative for n-channel) and $I_{DSS}$ is the drain current with the gate shorted to the source ($V_{GS} = 0$). At $V_{GS} = V_P$ the channel is fully pinched and $I_D = 0$.</p>
          <p>$$g_m = \frac{2I_{DSS}}{|V_P|}\left(1 - \frac{V_{GS}}{V_P}\right)$$</p>` },
        { type: 'input', q: r`$I_{DSS} = 10$ mA, $V_P = -4$ V, $V_{GS} = -2$ V. $I_D$ in mA?`, num: 2.5, rel: 0.01, show: '2.5 mA', explain: r`$10(1 - 0.5)^2 = 2.5$ mA.` },
        { type: 'input', q: r`Same JFET at $V_{GS} = 0$. $I_D$ in mA?`, num: 10, rel: 0.01, show: r`10 mA ($= I_{DSS}$)`, explain: 'With the gate shorted to the source, ID = IDSS.' },
        { type: 'sort', q: 'Which region?', buckets: ['Ohmic', 'Saturation', 'Breakdown'], items: [['Voltage-controlled resistor', 0], ['Channel pinched off, ID roughly constant', 1], ['Avalanche, ID shoots up', 2], ['Used for automatic gain control', 0], ['Amplifier operation', 1]] },
      ],
    },
    {
      id: 'e6-3', type: 'quest', title: 'Enter the MOSFET', desc: 'MOS capacitor, inversion layer, pinch-off.',
      steps: [
        { type: 'learn', html: r`<h3>The MOS capacitor and the channel</h3>
          <p>Metal (or poly-silicon) gate, silicon-dioxide insulator, p-type substrate: a parallel-plate capacitor. A positive gate voltage first repels holes (leaving a <b>depletion region</b>), then attracts electrons to the surface, forming an n-type <b>inversion layer</b>: the <b>channel</b>.</p>
          <ul><li>The device is symmetric: either n⁺ region can be the source.</li><li>Shorter gate length $L$ and thinner oxide $t_{ox}$ give lower channel resistance, so more current.</li><li>Wider $W$ gives more current (like two devices in parallel) but more gate capacitance, which limits speed.</li>
          <li>As the drain rises, the channel potential rises from source to drain, so the gate-to-channel voltage falls towards the drain. When $V_{GD}$ drops to $V_{th}$ the channel <b>pinches off</b> at the drain; beyond that the effective channel shortens.</li></ul>
          <div class="tip">The slide writes the condition as $V_D - V_G = V_{th}$; the sign is flipped. Pinch-off happens when $V_G - V_D = V_{th}$, i.e. $V_{DS} = V_{GS} - V_{th}$ (World 7 uses this as the edge of saturation).</div>` },
        { type: 'mcq', q: 'The MOSFET channel is formed by…', options: ['an inversion layer of electrons attracted by the gate', 'doping the oxide', 'a metal wire', 'holes injected from the drain'], answer: 0 },
        { type: 'mcq', q: 'Increasing the gate width W…', options: ['raises the current but also the gate capacitance', 'lowers the current', 'has no effect', 'removes the channel'], answer: 0 },
      ],
    },
    {
      id: 'e6-boss', type: 'boss', title: 'BOSS: The Pinch-Off Phantom', desc: '3 hearts. 75 s per question.', hearts: 3, time: 75,
      steps: [
        { type: 'mcq', q: 'An FET is called unipolar because…', options: ['only one type of carrier carries the current', 'it has one terminal', 'it works only on DC', 'it has one junction only'], answer: 0 },
        { type: 'input', q: r`$I_{DSS} = 12$ mA, $V_P = -6$ V, $V_{GS} = -3$ V. $I_D$ (mA)?`, num: 3, rel: 0.01, show: '3 mA', explain: r`$12(1 - 0.5)^2$.` },
        { type: 'mcq', q: r`At $V_{GS} = V_P$ the drain current is…`, options: ['zero', r`$I_{DSS}$`, r`$2I_{DSS}$`, 'infinite'], answer: 0 },
        { type: 'mcq', q: 'The JFET gate–channel junction is normally…', options: ['reverse biased', 'forward biased', 'shorted', 'open'], answer: 0 },
        { type: 'mcq', q: 'JFETs are especially used in…', options: ['analog and RF circuits', 'high-density memories', 'solar panels', 'LED displays'], answer: 0 },
      ],
    },
  ],
  drills: [gJfet()],
  flashcards: [
    { id: 'fe6-1', front: "Shockley's equation (JFET)", back: r`$I_D = I_{DSS}(1 - V_{GS}/V_P)^2$` },
    { id: 'fe6-2', front: 'IDSS and VP', back: r`$I_{DSS}$: drain current at $V_{GS} = 0$. $V_P$: pinch-off voltage, where $I_D = 0$.` },
    { id: 'fe6-3', front: 'JFET regions', back: 'Ohmic (voltage-controlled resistor), saturation (current source), breakdown (avalanche).' },
    { id: 'fe6-4', front: 'FET advantages', back: 'Voltage controlled, very high input impedance, low noise, fast turn-off, small and low power.' },
    { id: 'fe6-5', front: 'JFET transconductance', back: r`$g_m = \dfrac{2I_{DSS}}{|V_P|}(1 - V_{GS}/V_P)$, proportional to $\sqrt{I_D}$.` },
    { id: 'fe6-6', front: 'Inversion layer', back: 'Electrons attracted under the gate oxide form the n-channel of an NMOS transistor.' },
  ],
};
