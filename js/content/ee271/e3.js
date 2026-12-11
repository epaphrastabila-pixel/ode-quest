// EE 271 · WORLD 3 — Diode Delta. Lecture 3 "PN Devices: Diodes and Circuits": ideal diode, series and
// anti-parallel diodes, OR gate, rectifiers, limiter, small-signal resistance, capacitor filter and ripple,
// full-wave bridge, Zener regulation (line vs load), diode as a switch. Includes a breadboard build.
import { gDiodeV, gRd, gRipple, gZener } from './gens.js';
const r = String.raw;
const LED_OK = [{ type: 'W', holes: ['T+3', 'a3'] }, { type: 'R', holes: ['b3', 'b8'], R: 330 }, { type: 'LED', holes: ['c8', 'c12'], color: 'red' }, { type: 'W', holes: ['d12', 'T-11'] }];

export default {
  id: 'e3', num: 3, name: 'Diode Delta', icon: '🔺', color: '#ef4444',
  blurb: 'Diodes as circuit elements: rectifiers, limiters, filters, Zener regulators, and your first breadboard build.',
  source: 'EE 271 Lecture 3: PN Devices, Diodes and Circuits',
  levels: [
    {
      id: 'e3-1', type: 'quest', title: 'The Ideal Diode', desc: 'A one-way valve for current.',
      steps: [
        { type: 'learn', html: r`<h3>Polarity matters</h3>
          <p>A diode is a two-terminal, <b>non-linear</b>, polarity-dependent device.</p>
          <ul><li><b>Forward bias</b>: $v_D > 0$ (anode above cathode).</li><li><b>Reverse bias</b>: $v_D < 0$.</li></ul>
          <p>The <b>ideal diode</b> is a short circuit when the voltage across it tends to exceed zero, and an open circuit otherwise: like a water pipe with a one-way valve.</p>
          <div class="tip">Anti-parallel ideal diodes act as a short for all voltages. A diode in series with a resistor gives zero current for negative voltages and Ohm's law for positive ones.</div>` },
        { type: 'mcq', q: 'An ideal diode with a negative voltage across it behaves as…', options: ['an open circuit', 'a short circuit', 'a 0.7 V source', 'a resistor'], answer: 0 },
        { type: 'learn', html: r`<h3>A diode OR gate</h3>
          <p>Two diodes from inputs A and B to a shared output (with a resistor to ground): the output follows the <b>higher</b> input. If either input is high, the output is high: an <b>OR</b> function.</p>` },
        { type: 'mcq', q: 'In the diode OR gate, if A = 5 V and B = 0 V (ideal diodes), the output is…', options: ['5 V', '0 V', '2.5 V', '-5 V'], answer: 0 },
        { type: 'mcq', q: 'Two ideal diodes connected anti-parallel behave as…', options: ['a short for all voltages', 'an open circuit', 'a rectifier', 'a capacitor'], answer: 0 },
      ],
    },
    {
      id: 'e3-2', type: 'quest', title: 'Rectifiers and Ripple', desc: 'Turning AC into DC.',
      steps: [
        { type: 'learn', html: r`<h3>Half-wave rectifier</h3>
          <p>A <b>rectifier</b> converts AC to DC by blocking current in one direction. With a diode in series with $R$: when $V_{in} > 0$ the diode conducts and $V_{out} = V_{in}$; when $V_{in} < 0$ no current flows and $V_{out} = 0$.</p>
          <p>The average of the rectified output is proportional to the input amplitude, so it can act as a <b>signal strength indicator</b>.</p>` },
        { type: 'learn', html: r`<h3>Adding a capacitor</h3>
          <p>Replace $R$ with a capacitor and the output holds the peak. Add a load and the capacitor discharges between peaks: <b>ripple</b>.</p>
          <p>$$V_r \approx \frac{V_p}{fR_LC}\ \text{(half-wave)}, \qquad V_r \approx \frac{V_p}{2fR_LC}\ \text{(full-wave)}$$</p>
          <ul><li>A larger $C$ gives smaller ripple, but bigger peak diode current.</li><li>Ripple becomes a problem above about <b>5–10 %</b> of the output.</li><li>A <b>bridge</b> (4 diodes) is a full-wave rectifier: it halves the ripple, but the input must exceed $2V_{D,on}$ to conduct (a dead zone).</li></ul>` },
        { type: 'input', q: r`Half-wave, $V_p = 10$ V, $f = 50$ Hz, $R_L = 1$ kΩ, $C = 1000\ \mu$F. Ripple (V)?`, num: 0.2, rel: 0.02, show: '0.2 V', explain: r`$10/(50\times1000\times10^{-3}) = 0.2$ V.` },
        { type: 'mcq', q: 'Changing that circuit to a full-wave rectifier makes the ripple…', options: ['half as large', 'twice as large', 'unchanged', 'zero'], answer: 0 },
        { type: 'mcq', q: 'Why does a bridge rectifier have a dead zone around 0 V?', options: [r`The input must exceed $2V_{D,on}$ to turn two diodes on`, 'The capacitor blocks it', 'The load is too small', 'Diodes conduct backwards'], answer: 0 },
      ],
    },
    {
      id: 'e3-3', type: 'quest', title: 'Small Signals and Regulators', desc: 'rd = VT/ID, limiters and Zener regulation.',
      steps: [
        { type: 'learn', html: r`<h3>Small-signal resistance</h3>
          <p>Around a bias point the exponential I–V curve is almost a straight line, so for small changes the diode acts as a resistor:</p>
          <p>$$r_d = \frac{V_T}{I_D}\qquad (26\ \Omega \text{ at } 1\ \text{mA})$$</p>
          <p>A small sinusoid on top of a DC bias gives a small sinusoidal current around the DC value.</p>` },
        { type: 'input', q: r`Find $r_d$ (Ω) at $I_D = 2$ mA ($V_T = 26$ mV).`, num: 13, rel: 0.01, show: '13 Ω', explain: '26 mV / 2 mA = 13 Ω.' },
        { type: 'learn', html: r`<h3>Limiters and regulators</h3>
          <ul><li>A <b>limiter</b> keeps the output below a level: a diode in series with a 1 V battery turns on once the input exceeds about 1 V (+ the diode drop).</li>
          <li>Three diodes in series form a primitive <b>regulator</b>; a <b>Zener</b> does it better, since its small $r_d$ means big input changes barely move the output.</li>
          <li><b>Line regulation</b>: suppressing changes in $V_{out}$ caused by $V_{in}$. <b>Load regulation</b>: suppressing changes caused by the load current.</li></ul>` },
        { type: 'sort', q: 'Line or load regulation?', buckets: ['Line regulation', 'Load regulation'], items: [['The mains voltage sags from 12 V to 11 V', 0], ['The circuit draws 20 mA more', 1], ['Battery runs down', 0], ['A motor switches on at the output', 1]] },
        { type: 'input', q: r`A 5.1 V Zener is fed from 12 V through 330 Ω. The load draws 10 mA. Zener current in mA?`, num: (12 - 5.1) / 330 * 1000 - 10, rel: 0.02, show: '≈ 10.9 mA', explain: 'Resistor: 6.9 V / 330 Ω = 20.9 mA. Load takes 10 mA, so the Zener carries 10.9 mA.' },
      ],
    },
    {
      id: 'e3-4', type: 'mission', title: 'Lab: Light an LED Safely', desc: 'Build the circuit on the breadboard.',
      steps: [
        { type: 'learn', html: r`<h3>Why the resistor?</h3>
          <p>An LED's current rises exponentially with voltage. Across 5 V on its own it would draw a huge current and burn out. A <b>series resistor</b> sets the current:</p>
          <p>$$I \approx \frac{V_S - V_{LED}}{R} = \frac{5 - 1.8}{330} \approx 9.7\ \text{mA}$$</p>
          <div class="tip">Breadboard rules: in each column, holes a–e are joined, and f–j are joined. The top − rail is ground; the + rail carries the supply. The LED's anode (long leg) goes towards +.</div>` },
        { type: 'circuit', q: 'Build a red LED circuit from the 5 V supply that runs the LED between 5 mA and 15 mA. Use the Wire, Resistor and LED tools (tap holes to place each part), then press Check.', supply: 5, tools: ['W', 'R', 'LED'],
          goal: (res, board) => { const leds = board.parts.filter((p) => p.type === 'LED'); if (!leds.length) return { ok: false, msg: 'Place an LED first.' }; const i = res.parts[leds[0].id].i; return i >= 0.005 && i <= 0.015 ? { ok: true } : { ok: false, msg: i > 0.015 ? `${(i * 1e3).toFixed(1)} mA is too much. Use a bigger resistor.` : i > 1e-5 ? `${(i * 1e3).toFixed(2)} mA is too dim. Use a smaller resistor.` : 'No current flows. Is the LED the right way round (anode towards +) and is the loop closed back to the − rail?' }; },
          solution: LED_OK, show: 'Wire + rail → column 3, 330 Ω from column 3 to 8, LED anode in 8 and cathode in 12, wire from column 12 to the − rail.', explain: r`$I = (5 - 1.8)/330 \approx 9.7$ mA.` },
        { type: 'mcq', q: 'With the same LED, which resistor gives about 20 mA from 5 V?', options: ['160 Ω', '330 Ω', '1 kΩ', '10 Ω'], answer: 0, explain: r`$(5 - 1.8)/0.02 = 160\ \Omega$.` },
      ],
    },
    {
      id: 'e3-boss', type: 'boss', title: 'BOSS: The Ripple Hydra', desc: '3 hearts. 75 s per question.', hearts: 3, time: 75,
      steps: [
        { type: 'mcq', q: 'A rectifier converts…', options: ['AC to DC', 'DC to AC', 'voltage to frequency', 'light to current'], answer: 0 },
        { type: 'input', q: r`$r_d$ at $I_D = 0.5$ mA (Ω)?`, num: 52, rel: 0.01, show: '52 Ω', explain: '26 mV / 0.5 mA.' },
        { type: 'mcq', q: 'To reduce ripple you should…', options: ['increase C', 'decrease C', 'remove the load', 'reverse the diode'], answer: 0 },
        { type: 'input', q: r`Full-wave, $V_p = 12$ V, 50 Hz, 500 Ω, 470 µF. Ripple (V)?`, num: 12 / (2 * 50 * 500 * 470e-6), rel: 0.02, show: '≈ 0.51 V', explain: r`$12/(2\times50\times500\times470\times10^{-6})$.` },
        { type: 'mcq', q: 'In the constant-voltage model, a silicon diode conducting has…', options: ['a fixed drop of about 0.7 V', 'zero drop', 'a 5 V drop', 'infinite resistance'], answer: 0 },
        { type: 'mcq', q: 'Load regulation is about changes in…', options: ['load current', 'input voltage', 'temperature', 'frequency'], answer: 0 },
      ],
    },
  ],
  drills: [gDiodeV(), gRd(), gRipple(), gZener()],
  flashcards: [
    { id: 'fe3-1', front: 'Ideal diode', back: 'Short circuit when forward biased, open circuit when reverse biased.' },
    { id: 'fe3-2', front: 'Small-signal resistance', back: r`$r_d = V_T/I_D$ (26 Ω at 1 mA).` },
    { id: 'fe3-3', front: 'Ripple of a capacitor filter', back: r`$V_r \approx V_p/(fR_LC)$ half-wave; $V_p/(2fR_LC)$ full-wave.` },
    { id: 'fe3-4', front: 'Bridge rectifier dead zone', back: r`The input must exceed $2V_{D,on}$ before the bridge conducts.` },
    { id: 'fe3-5', front: 'Zener regulator currents', back: r`$I_R = (V_{in} - V_Z)/R$, $I_Z = I_R - I_L$.` },
    { id: 'fe3-6', front: 'Line vs load regulation', back: 'Line: output steady when the input changes. Load: output steady when the load current changes.' },
    { id: 'fe3-7', front: 'LED series resistor', back: r`$R = (V_S - V_{LED})/I$; e.g. (5 − 1.8)/10 mA ≈ 330 Ω.` },
    { id: 'fe3-8', front: 'Diode OR gate', back: 'Output follows the higher input: high if A or B is high.' },
  ],
};
