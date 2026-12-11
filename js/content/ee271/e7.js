// EE 271 · WORLD 7 — MOSFET Metropolis. Lecture 7 "FET: MOSFET": channel charge, triode/linear resistance and
// switches, regions of operation, transconductance, BJT vs MOS, D-MOSFET and E-MOSFET, handling, PMOS, CMOS,
// biasing and current sources.
import { gMos } from './gens.js';
import { mosID } from '../../engine/semi.js';
const r = String.raw;

export default {
  id: 'e7', num: 7, name: 'MOSFET Metropolis', icon: '🏙️', color: '#0ea5e9',
  blurb: 'The transistor in every chip: triode and saturation, depletion vs enhancement, PMOS, NMOS and CMOS.',
  source: 'EE 271 Lecture 7: FET, MOSFET',
  levels: [
    {
      id: 'e7-1', type: 'quest', title: 'Triode and Saturation', desc: 'Channel charge, on-resistance, square law.',
      steps: [
        { type: 'learn', html: r`<h3>Charge in the channel</h3>
          <p>The channel charge per unit length is the gate capacitance times the gate voltage in excess of the threshold: $Q = WC_{ox}(V_{GS} - V_{TH})$. Current = charge density × velocity.</p>
          <table class="ct"><tr><th>Region</th><th>Condition</th><th>Drain current</th></tr>
          <tr><td>Cut-off</td><td>$V_{GS} < V_{TH}$</td><td>0</td></tr>
          <tr><td>Triode</td><td>$V_{DS} < V_{GS} - V_{TH}$</td><td>$\mu_nC_{ox}\frac{W}{L}\left[(V_{GS}-V_{TH})V_{DS} - \tfrac12V_{DS}^2\right]$</td></tr>
          <tr><td>Saturation</td><td>$V_{DS} \ge V_{GS} - V_{TH}$</td><td>$\tfrac12\mu_nC_{ox}\frac{W}{L}(V_{GS}-V_{TH})^2$</td></tr></table>` },
        { type: 'learn', html: r`<h3>The MOSFET as a switch</h3>
          <p>At small $V_{DS}$ it is a resistor set by the gate: $R_{on} = \dfrac{1}{\mu_nC_{ox}\frac{W}{L}(V_{GS} - V_{TH})}$.</p>
          <p>Example: a cordless phone uses one antenna for transmit and receive, with MOS switches choosing which is connected. To lose little signal, $R_{on}$ must be small: large $W/L$ and large $V_{GS}$.</p>` },
        { type: 'input', q: r`An E-MOSFET has $k = 0.5$ mA/V² and $V_T = 2$ V. In saturation at $V_{GS} = 4$ V, find $I_D$ in mA ($I_D = k(V_{GS}-V_T)^2$).`, num: mosID(4, 2, 0.5e-3) * 1e3, rel: 0.01, show: '2 mA', explain: r`$0.5\times(4-2)^2 = 2$ mA.` },
        { type: 'mcq', q: r`$V_{GS} = 3$ V, $V_{TH} = 1$ V, $V_{DS} = 0.5$ V. The NMOS is in…`, options: ['triode (linear)', 'saturation', 'cut-off', 'breakdown'], answer: 0, explain: r`$V_{DS} = 0.5 < V_{GS} - V_{TH} = 2$.` },
        { type: 'mcq', q: 'To make a MOS switch with a smaller on-resistance you should…', options: ['increase W/L and VGS', 'decrease W/L', 'reduce VGS to VTH', 'use a longer channel'], answer: 0 },
        { type: 'learn', html: r`<h3>Transconductance</h3>
          <p>$$g_m = \mu_nC_{ox}\frac{W}{L}(V_{GS} - V_{TH}) = \sqrt{2\mu_nC_{ox}\frac{W}{L}I_D} = \frac{2I_D}{V_{GS} - V_{TH}}$$</p>
          <p>Doubling $W/L$ is like two transistors in parallel: double the current and double $g_m$. For the same bias current a <b>BJT has a higher $g_m$</b>, thanks to its exponential law.</p>` },
        { type: 'input', q: r`$I_D = 2$ mA at $V_{GS} - V_{TH} = 0.5$ V. $g_m$ in mA/V?`, num: 8, rel: 0.01, show: '8 mA/V', explain: r`$2I_D/(V_{GS}-V_{TH}) = 4/0.5$.` },
      ],
    },
    {
      id: 'e7-2', type: 'quest', title: 'Depletion vs Enhancement', desc: 'D-MOSFET, E-MOSFET and safe handling.',
      steps: [
        { type: 'learn', html: r`<h3>Two kinds of MOSFET</h3>
          <table class="ct"><tr><th>D-MOSFET</th><th>E-MOSFET</th></tr>
          <tr><td>Has a built-in n-channel between the n-doped source and drain</td><td>No channel until the gate creates one</td></tr>
          <tr><td>Depletion mode ($V_{GS} \le 0$) like a JFET: $I_D = I_{DSS}(1 - V_{GS}/V_P)^2$; enhancement mode for $V_{GS} > 0$ gives $I_D > I_{DSS}$</td><td>$I_D = 0$ until $V_{GS} > V_T$; then $I_D = k(V_{GS} - V_T)^2$</td></tr></table>
          <p>p-channel versions work the same with polarities and current directions reversed.</p>
          <div class="tip"><b>Handling:</b> the thin SiO₂ layer is easily punctured by static. Transport MOSFETs in anti-static bags, wear a static strap, and use voltage limiters (e.g. back-to-back Zeners) between gate and source.</div>` },
        { type: 'sort', q: 'D-MOSFET or E-MOSFET?', buckets: ['D-MOSFET', 'E-MOSFET'], items: [['Conducts at VGS = 0', 0], ['ID = 0 until VGS > VT', 1], ['Can work in depletion and enhancement mode', 0], ['Only enhancement mode', 1], ['Transfer curve like a JFET', 0]] },
        { type: 'mcq', q: 'For a D-MOSFET with VGS > 0, the drain current is…', options: ['greater than IDSS', 'zero', 'less than IDSS', 'exactly IDSS'], answer: 0 },
        { type: 'mcq', q: 'Why handle MOSFETs with a static strap?', options: ['A small discharge can break the thin gate oxide', 'They are radioactive', 'They overheat in the hand', 'It improves β'], answer: 0 },
      ],
    },
    {
      id: 'e7-3', type: 'quest', title: 'PMOS, CMOS and Biasing', desc: 'Complementary MOS and current sources.',
      steps: [
        { type: 'learn', html: r`<h3>PMOS and CMOS</h3>
          <p>A <b>PMOS</b> has holes as the dominant carriers, like a PNP: it behaves as an NMOS with every polarity reversed. Growing an <b>n-well</b> in a p-substrate lets NMOS and PMOS sit on one chip: <b>CMOS</b> (complementary MOS).</p>
          <h3>Biasing</h3>
          <p>A divider $R_1$, $R_2$ from $V_{DD}$ sets the gate voltage (no gate current flows); solve for $V_{GS}$ and then $I_D$ from the square law. In <b>self-bias</b>, no current flows in $R_G$, so the gate sits at the drain voltage and the transistor stays in saturation.</p>
          <p>In saturation a MOSFET is a <b>current source</b>: NMOS <b>sinks</b> current to ground; PMOS <b>sources</b> current from $V_{DD}$.</p>` },
        { type: 'mcq', q: 'CMOS technology means…', options: ['NMOS and PMOS on the same substrate', 'only PMOS transistors', 'bipolar and MOS combined', 'a ceramic MOSFET'], answer: 0 },
        { type: 'mcq', q: 'An NMOS current source…', options: ['sinks current to ground', 'sources current from VDD', 'stores charge', 'only works in triode'], answer: 0 },
        { type: 'input', q: r`Divider bias: $V_{DD} = 12$ V, $R_1 = 80$ kΩ (top), $R_2 = 40$ kΩ (bottom), source grounded, $V_T = 2$ V, $k = 0.5$ mA/V². Find $I_D$ in mA (assume saturation).`, num: mosID(4, 2, 0.5e-3) * 1e3, rel: 0.01, show: '2 mA', explain: r`$V_G = 12\times40/120 = 4$ V $= V_{GS}$; $I_D = 0.5(4-2)^2 = 2$ mA.` },
      ],
    },
    {
      id: 'e7-boss', type: 'boss', title: 'BOSS: The CMOS Colossus', desc: '3 hearts. 75 s per question.', hearts: 3, time: 75,
      steps: [
        { type: 'mcq', q: r`Saturation condition for an NMOS?`, options: [r`$V_{DS} \ge V_{GS} - V_{TH}$`, r`$V_{DS} < V_{GS} - V_{TH}$`, r`$V_{GS} < V_{TH}$`, r`$V_{DS} = 0$`], answer: 0 },
        { type: 'input', q: r`$k = 1$ mA/V², $V_T = 1.5$ V, $V_{GS} = 3.5$ V (saturation). $I_D$ (mA)?`, num: 4, rel: 0.01, show: '4 mA', explain: '1 × 2² = 4 mA.' },
        { type: 'mcq', q: 'For the same bias current, which has the higher gm?', options: ['the BJT', 'the MOSFET', 'they are always equal', 'neither has a gm'], answer: 0 },
        { type: 'mcq', q: 'An E-MOSFET with VGS below VT…', options: ['conducts no drain current', 'conducts IDSS', 'is in triode', 'breaks down'], answer: 0 },
        { type: 'mcq', q: 'Doubling W/L at the same overdrive…', options: ['doubles ID and gm', 'halves ID', 'has no effect', 'quadruples VTH'], answer: 0 },
      ],
    },
  ],
  drills: [gMos()],
  flashcards: [
    { id: 'fe7-1', front: 'NMOS saturation current', back: r`$I_D = \tfrac12\mu_nC_{ox}\frac{W}{L}(V_{GS}-V_{TH})^2$, or $k(V_{GS}-V_T)^2$.` },
    { id: 'fe7-2', front: 'Triode region', back: r`$V_{DS} < V_{GS}-V_{TH}$: $I_D = \mu_nC_{ox}\frac{W}{L}[(V_{GS}-V_{TH})V_{DS} - V_{DS}^2/2]$.` },
    { id: 'fe7-3', front: 'On-resistance', back: r`$R_{on} = 1/[\mu_nC_{ox}\frac{W}{L}(V_{GS}-V_{TH})]$` },
    { id: 'fe7-4', front: 'MOSFET gm', back: r`$g_m = 2I_D/(V_{GS}-V_{TH}) = \sqrt{2\mu_nC_{ox}\frac WL I_D}$` },
    { id: 'fe7-5', front: 'D-MOSFET vs E-MOSFET', back: 'D: built-in channel, conducts at VGS = 0. E: no current until VGS > VT.' },
    { id: 'fe7-6', front: 'CMOS', back: 'NMOS and PMOS on one substrate, using an n-well in a p-substrate.' },
    { id: 'fe7-7', front: 'MOSFET handling', back: 'Static sensitive: anti-static bag, static strap, Zener protection between gate and source.' },
  ],
};
