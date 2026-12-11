// EE 271 · WORLD 4 — Transistor Towers. Lecture 4 "Bipolar Junction Transistors": structure and symbols,
// terminal voltages/currents (KVL, KCL), β and α, regions of operation, Ebers–Moll, transconductance,
// small-signal model, Early effect, and the three configurations (CB, CE, CC). Includes a breadboard build.
import { gAlphaBeta, gGm } from './gens.js';
const r = String.raw;
const BASE = [{ type: 'W', holes: ['T+2', 'a2'] }, { type: 'R', holes: ['b2', 'b9'], R: 330 }, { type: 'LED', holes: ['c9', 'c13'], color: 'green' }, { type: 'NPN', holes: ['d13', 'f15', 'f17'], beta: 100 }, { type: 'W', holes: ['j17', 'T-17'] }];
const SWITCHED = [...BASE, { type: 'R', holes: ['T+19', 'g15'], R: 10000 }];

export default {
  id: 'e4', num: 4, name: 'Transistor Towers', icon: '🗼', color: '#8b5cf6',
  blurb: 'The bipolar junction transistor: a small base current steering a large collector current.',
  source: 'EE 271 Lecture 4: Bipolar Junction Transistors',
  levels: [
    {
      id: 'e4-1', type: 'quest', title: 'Inside the BJT', desc: 'Emitter, base, collector; NPN and PNP.',
      steps: [
        { type: 'learn', html: r`<h3>Two junctions, very close together</h3>
          <p>A BJT is two PN junctions sandwiched in one crystal. The thin middle region is the <b>base</b>; the outer regions are the <b>emitter</b> and <b>collector</b>, doped the opposite type.</p>
          <ul><li><b>NPN</b>: n emitter, p base, n collector. <b>PNP</b>: the reverse.</li><li>The arrow on the emitter points in the direction of positive (conventional) current: <b>out</b> of the emitter for NPN, <b>in</b> for PNP.</li></ul>
          <p>A transistor is a <b>voltage-controlled current source</b>: small changes in base voltage cause large changes in collector current.</p>` },
        { type: 'learn', html: r`<h3>Voltages and currents</h3>
          <p>$V_{BE} = V_B - V_E$, $V_{CB} = V_C - V_B$, $V_{CE} = V_C - V_E$, so by <b>KVL</b>: $V_{CE} = V_{BE} + V_{CB}$.</p>
          <p>For an NPN, $I_C$ and $I_B$ flow <b>in</b>, $I_E$ flows <b>out</b>, so by <b>KCL</b>: $I_E = I_C + I_B$.</p>
          <p>$$\beta = \frac{I_C}{I_B}\ (\text{about } 20\text{–}300), \qquad \alpha = \frac{I_C}{I_E} = \frac{\beta}{\beta+1}$$</p>
          <div class="tip">One slide says the base and collector currents flow <i>out</i> with both flowing <i>in</i> through the emitter: that is the PNP picture (from Horowitz). For the NPN used in this course, $I_B$ and $I_C$ flow in and $I_E$ flows out, as the KCL slide states.</div>` },
        { type: 'mcq', q: 'For a BJT, Kirchhoff’s current law gives…', options: [r`$I_E = I_C + I_B$`, r`$I_C = I_E + I_B$`, r`$I_B = I_C + I_E$`, r`$I_E = I_C - I_B$`], answer: 0 },
        { type: 'input', q: r`$I_B = 20\ \mu$A and $\beta = 150$. Find $I_C$ in mA.`, num: 3, rel: 0.01, show: '3 mA', explain: r`$I_C = \beta I_B = 150\times20\ \mu\text{A}$.` },
        { type: 'input', q: r`With $\beta = 99$, find $\alpha$.`, num: 0.99, rel: 0.001, show: '0.99', explain: r`$\alpha = 99/100$.` },
        { type: 'mcq', q: 'On an NPN symbol the emitter arrow points…', options: ['outwards (current leaves the emitter)', 'inwards', 'towards the collector', 'there is no arrow'], answer: 0 },
      ],
    },
    {
      id: 'e4-2', type: 'quest', title: 'Regions and Models', desc: 'Active, saturation, cut-off; Ebers–Moll; gm.',
      steps: [
        { type: 'learn', html: r`<h3>Three regions of operation</h3>
          <table class="ct"><tr><th>Region</th><th>Junctions</th><th>Behaviour</th></tr>
          <tr><td><b>Active</b></td><td>BE forward, BC reverse</td><td>$I_C = \beta I_B$; flat output curves: the region for <b>amplifiers</b></td></tr>
          <tr><td><b>Saturation</b></td><td>both forward</td><td>$V_{CE}$ about 0.2 V: a closed switch</td></tr>
          <tr><td><b>Cut-off</b></td><td>both reverse</td><td>no current: an open switch</td></tr></table>` },
        { type: 'learn', html: r`<h3>Ebers–Moll and transconductance</h3>
          <p>The collector current is set by the forward bias on the base–emitter diode:</p>
          <p>$$I_C = I_S\left(e^{V_{BE}/V_T} - 1\right), \qquad g_m = \frac{dI_C}{dV_{BE}} = \frac{I_C}{V_T}$$</p>
          <ul><li>$g_m$ is the slope of $I_C$ vs $V_{BE}$: a larger $I_C$ gives a larger $g_m$.</li><li>Doubling the emitter area doubles $I_S$, so doubles $I_C$ and $g_m$ at the same $V_{BE}$.</li>
          <li>Small-signal model: $r_\pi = \beta/g_m$ between base and emitter, a current source $g_mv_{be}$ from collector to emitter, and (Early effect) $r_o = V_A/I_C$ in parallel.</li>
          <li>The supply is an <b>AC ground</b> in small-signal analysis.</li></ul>` },
        { type: 'sort', q: 'Which region?', buckets: ['Active', 'Saturation', 'Cut-off'], items: [['Amplifier operation', 0], ['Closed switch', 1], ['Open switch', 2], ['Both junctions reverse biased', 2], ['VCE ≈ 0.2 V, both junctions forward', 1], ['BE forward, BC reverse', 0]] },
        { type: 'input', q: r`$I_C = 2$ mA. Find $g_m$ in mA/V ($V_T = 26$ mV).`, num: 2 / 0.026, rel: 0.01, show: '≈ 76.9 mA/V', explain: '2 mA / 26 mV.' },
        { type: 'mcq', q: 'The Early effect means that as VCE increases…', options: ['IC rises slightly because the effective base narrows', 'IC falls to zero', 'the transistor enters cut-off', 'β becomes zero'], answer: 0 },
        { type: 'mcq', q: 'Which configuration is also called the emitter follower?', options: ['Common collector', 'Common emitter', 'Common base', 'Cascode'], answer: 0 },
      ],
    },
    {
      id: 'e4-3', type: 'mission', title: 'Lab: Transistor Switch', desc: 'Use a small base current to switch an LED.',
      steps: [
        { type: 'learn', html: r`<h3>A switch with no moving parts</h3>
          <p>With no base current the transistor is <b>cut off</b> and the LED in its collector is dark. Push enough base current in and it <b>saturates</b>: the collector is pulled to about 0.2 V and the LED lights.</p>
          <p>With $R_B = 10$ kΩ from 5 V: $I_B \approx (5 - 0.7)/10\text{k} = 0.43$ mA, enough to saturate (the LED needs only about 10 mA, and $\beta I_B = 43$ mA).</p>` },
        { type: 'circuit', q: 'The LED and transistor are already on the board (collector in column 13, base in f15, emitter grounded). The base has no current, so the LED is off. Add a base resistor from the + rail to the base strip so the LED lights (transistor saturated), then Check.', supply: 5, tools: ['W', 'R'], parts: BASE,
          goal: (res, board) => { const q = board.parts.find((p) => p.type === 'NPN'), led = board.parts.find((p) => p.type === 'LED'); if (!q || !led) return { ok: false, msg: 'Keep the transistor and LED on the board.' }; const t = res.parts[q.id], i = res.parts[led.id].i; if (t.ib > 0.005) return { ok: false, msg: `The base current is ${(t.ib * 1e3).toFixed(1)} mA, far too high: it would damage the transistor. Use a resistor of a few kΩ.` }; return t.region === 'saturation' && i > 0.004 ? { ok: true } : { ok: false, msg: t.region === 'cut-off' ? 'Still cut off: no base current. Connect a resistor from the + rail to the base column (column 15, rows f–j).' : 'The LED is not fully on yet. Lower the base resistor so more base current flows.' }; },
          solution: SWITCHED, wrong: BASE, show: '10 kΩ from the + rail (e.g. hole T+19) to g15.', explain: r`$I_B \approx 0.43$ mA saturates the transistor; the LED current is about $(5 - 2.1 - 0.1)/330 \approx 8$ mA.` },
        { type: 'mcq', q: 'In that switch, the transistor is ON in which region?', options: ['saturation', 'active', 'cut-off', 'breakdown'], answer: 0 },
      ],
    },
    {
      id: 'e4-boss', type: 'boss', title: 'BOSS: The Beta Basilisk', desc: '3 hearts. 75 s per question.', hearts: 3, time: 75,
      steps: [
        { type: 'mcq', q: 'The base region of a BJT is…', options: ['thin, and doped opposite to emitter and collector', 'the thickest region', 'undoped', 'made of metal'], answer: 0 },
        { type: 'input', q: r`$I_C = 4$ mA, $I_B = 40\ \mu$A. $\beta$?`, num: 100, rel: 0.01, show: '100', explain: '4 mA / 40 µA.' },
        { type: 'input', q: r`$\beta = 100$, $I_C = 1$ mA. $r_\pi$ in kΩ?`, num: 2.6, rel: 0.01, show: '2.6 kΩ', explain: r`$g_m = 1/26$ A/V, $r_\pi = \beta/g_m = 2600\ \Omega$.` },
        { type: 'mcq', q: 'A BJT used as an amplifier is biased in the…', options: ['active region', 'saturation region', 'cut-off region', 'breakdown region'], answer: 0 },
        { type: 'mcq', q: r`KVL for the BJT terminals: $V_{CE} = $`, options: [r`$V_{BE} + V_{CB}$`, r`$V_{BE} - V_{CB}$`, r`$V_{CB} - V_{BE}$`, r`$I_CR_C$`], answer: 0 },
        { type: 'mcq', q: 'In small-signal analysis, the DC supply is treated as…', options: ['AC ground', 'an open circuit', 'a current source', 'a capacitor'], answer: 0 },
      ],
    },
  ],
  drills: [gAlphaBeta(), gGm()],
  flashcards: [
    { id: 'fe4-1', front: 'β and α', back: r`$\beta = I_C/I_B$ (20–300); $\alpha = I_C/I_E = \beta/(\beta+1)$.` },
    { id: 'fe4-2', front: 'BJT KCL and KVL', back: r`$I_E = I_C + I_B$; $V_{CE} = V_{BE} + V_{CB}$.` },
    { id: 'fe4-3', front: 'Regions of operation', back: 'Active (BE fwd, BC rev): amplifier. Saturation (both fwd): closed switch. Cut-off (both rev): open switch.' },
    { id: 'fe4-4', front: 'Ebers–Moll collector current', back: r`$I_C = I_S(e^{V_{BE}/V_T} - 1)$` },
    { id: 'fe4-5', front: 'Transconductance', back: r`$g_m = I_C/V_T$ (38.5 mA/V at 1 mA).` },
    { id: 'fe4-6', front: 'Small-signal parameters', back: r`$r_\pi = \beta/g_m$, $r_o = V_A/I_C$.` },
    { id: 'fe4-7', front: 'Early effect', back: 'Higher VCE widens the CB depletion region, narrows the base and raises IC slightly.' },
    { id: 'fe4-8', front: 'Three BJT configurations', back: 'Common base, common emitter, common collector (emitter follower).' },
  ],
};
