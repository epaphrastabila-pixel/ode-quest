// EE 271 · WORLD 9 — Photon Fields. Lecture 9 "Other Two-Terminal Devices": Schottky barrier diodes,
// solar cells (solar constant, air mass, reflection, band-gap limits, equivalent circuit, Voc, cell types,
// losses), photodetectors (PIN, APD, photocurrent, cut-off wavelength, noise) and thermistors.
import { gCutoff, gSolar } from './gens.js';
import { reflectance, airMass } from '../../engine/semi.js';
const r = String.raw;

export default {
  id: 'e9', num: 9, name: 'Photon Fields', icon: '☀️', color: '#eab308',
  blurb: 'Two-terminal devices beyond the plain diode: Schottky diodes, solar cells, photodetectors and thermistors.',
  source: 'EE 271 Lecture 9: Other Two-Terminal Devices',
  levels: [
    {
      id: 'e9-1', type: 'quest', title: 'Schottky Barrier Diodes', desc: 'Metal on silicon: fast and low-drop.',
      steps: [
        { type: 'learn', html: r`<h3>A metal–semiconductor junction</h3>
          <p>A Schottky (hot-carrier) diode joins a <b>metal</b> (molybdenum, platinum, chromium or tungsten) to usually <b>n-type</b> silicon. The metal is the anode; the n-type side is the cathode.</p>
          <ul><li>Forward drop about <b>0.15–0.45 V</b> (vs 0.6–1.7 V for an ordinary silicon diode).</li><li>Conduction is by <b>majority carriers</b> only: no slow recombination, so <b>no reverse-recovery time</b> (a p-n diode needs hundreds of ns, fast ones under 100 ns).</li><li>Used in radar, Schottky TTL logic, mixers and detectors, instrumentation and ADCs.</li></ul>` },
        { type: 'mcq', q: 'Why does a Schottky diode switch faster than a p-n diode?', options: ['It conducts by majority carriers only, so there is no stored charge to recover', 'It has a larger band gap', 'It is made of germanium', 'It has no metal contact'], answer: 0 },
        { type: 'mcq', q: 'Typical Schottky forward drop?', options: ['0.15–0.45 V', '0.6–1.7 V', '3–6 V', '12 V'], answer: 0 },
        { type: 'mcq', q: 'Why are Schottky diodes called hot-carrier diodes?', options: ['Injected electrons have much higher kinetic energy than the metal’s electrons', 'They run at high temperature', 'They glow when conducting', 'They use heated filaments'], answer: 0 },
      ],
    },
    {
      id: 'e9-2', type: 'quest', title: 'Solar Cells', desc: 'From sunlight to current.',
      steps: [
        { type: 'learn', html: r`<h3>Sunlight</h3>
          <p>The <b>solar constant</b> (outside the atmosphere) is $1367$ W/m². On the ground, clouds and the atmosphere attenuate it depending on the path length: the <b>air mass</b> is $1/\cos\phi$, with $\phi$ the angle from vertical.</p>
          <p>A p-n solar cell has a shallow junction, front contact fingers, a full back contact, and an <b>anti-reflection coating</b>. Without it, about <b>31 %</b> of light is reflected at the air–silicon surface ($n = 3.5$): $R = \left(\frac{n-1}{n+1}\right)^2$.</p>` },
        { type: 'input', q: r`Air mass when the sun is $60^\circ$ from vertical?`, num: airMass(60), rel: 0.01, show: 'AM 2', explain: r`$1/\cos60^\circ = 2$.` },
        { type: 'input', q: r`Check the slide's 31 %: reflectance from air ($n = 1$) into silicon ($n = 3.5$), as a fraction.`, num: reflectance(1, 3.5), rel: 0.01, show: '≈ 0.309', explain: r`$(2.5/4.5)^2 = 0.309$.` },
        { type: 'learn', html: r`<h3>Photons and the band gap</h3>
          <ul><li>A photon with energy <b>below</b> $E_g$ contributes nothing.</li><li>A photon above $E_g$ contributes only $E_g$; the excess is lost as <b>heat</b> (thermalization loss).</li></ul>
          <p>Equivalent circuit: a light-generated current source $I_L$ in parallel with the junction diode, feeding the load: $I = I_S(e^{V/V_T} - 1) - I_L$. At open circuit $V_{oc} = V_T\ln(I_L/I_S + 1)$: a smaller $I_S$ gives a larger $V_{oc}$.</p>
          <p>Losses: thermalization, junction and contact voltage loss, recombination. Tandem cells stack band gaps (GaInP/GaAs/Ge about 40 %; ideal infinite stack 86.8 %).</p>` },
        { type: 'input', q: r`$I_L = 30$ mA, $I_S = 10^{-11}$ A, $V_T = 26$ mV. $V_{oc}$ (V)?`, num: 0.026 * Math.log(0.03 / 1e-11 + 1), rel: 0.01, show: '≈ 0.56 V', explain: r`$0.026\ln(3\times10^9) = 0.565$ V.` },
        { type: 'mcq', q: 'A photon with energy 2 eV hits silicon (Eg = 1.1 eV). What happens to the extra 0.9 eV?', options: ['It is lost as heat', 'It doubles the current', 'It is reflected', 'It is stored in the cell'], answer: 0 },
      ],
    },
    {
      id: 'e9-3', type: 'quest', title: 'Photodetectors and Thermistors', desc: 'PIN, APD, noise, NTC and PTC.',
      steps: [
        { type: 'learn', html: r`<h3>Photodetectors</h3>
          <p>They turn light back into current, proportional to the light intensity. A good one has high sensitivity at the signal wavelength, little added noise, fast response, low temperature sensitivity, a size that matches the fibre, reasonable cost and a long life.</p>
          <ul><li><b>PIN</b>: a lightly doped intrinsic layer between p and n, reverse biased. Photons with $E \ge E_g$ create electron–hole pairs (<b>photocarriers</b>); the field sweeps them out as <b>photocurrent</b>.</li><li><b>APD</b>: a high field gives internal gain $M$ through <b>impact ionization</b> (the avalanche effect).</li></ul>
          <p>Cut-off wavelength: $\lambda_c(\mu m) = 1.24/E_g(\text{eV})$. Noise: quantum (shot) noise, which is Poisson, plus bulk and surface <b>dark current</b>; uncorrelated noises add in mean square.</p>` },
        { type: 'input', q: r`Cut-off wavelength of a germanium ($E_g = 0.66$ eV) photodiode, in µm?`, num: 1.24 / 0.66, rel: 0.01, show: '≈ 1.88 µm', explain: '1.24 / 0.66.' },
        { type: 'learn', html: r`<h3>Thermistors</h3>
          <p>Resistors made of semiconductor oxides (Mn, Cu, Co, Ni) or Si/Ge whose resistance changes with temperature: <b>NTC</b> falls as temperature rises; <b>PTC</b> rises. A divider converts the resistance change to a voltage.</p>
          <p>Uses: air-conditioning, fuel injection, oil and coolant warnings, fan control, frost sensors. Pros: very sensitive, stable with use. Cons: limited range, fragile, some initial drift, decalibration beyond rating.</p>` },
        { type: 'sort', q: 'PIN or APD?', buckets: ['PIN photodiode', 'Avalanche photodiode'], items: [['Intrinsic layer, no internal gain', 0], ['Internal gain M', 1], ['Impact ionization', 1], ['Photocurrent equals the collected photocarriers', 0]] },
        { type: 'mcq', q: 'An NTC thermistor’s resistance as it heats up…', options: ['decreases', 'increases', 'stays fixed', 'becomes infinite'], answer: 0 },
      ],
    },
    {
      id: 'e9-boss', type: 'boss', title: 'BOSS: The Solar Sphinx', desc: '3 hearts. 75 s per question.', hearts: 3, time: 75,
      steps: [
        { type: 'mcq', q: 'The solar constant is about…', options: ['1367 W/m²', '100 W/m²', '86.8 W/m²', '10 kW/m²'], answer: 0 },
        { type: 'input', q: r`Cut-off wavelength for GaAs ($E_g = 1.4$ eV), µm?`, num: 1.24 / 1.4, rel: 0.01, show: '≈ 0.886 µm', explain: '1.24 / 1.4.' },
        { type: 'mcq', q: 'Dark current is…', options: ['current that flows with no light', 'the photocurrent', 'reflected light', 'the solar constant'], answer: 0 },
        { type: 'mcq', q: 'Schottky diodes conduct by…', options: ['majority carriers only', 'minority carriers only', 'holes in the metal', 'photons'], answer: 0 },
        { type: 'mcq', q: 'Ideal efficiency of an infinite tandem stack?', options: ['86.8 %', '31 %', '40 %', '100 %'], answer: 0 },
      ],
    },
  ],
  drills: [gCutoff(), gSolar()],
  flashcards: [
    { id: 'fe9-1', front: 'Schottky diode', back: 'Metal–semiconductor junction; 0.15–0.45 V drop; majority carriers; no reverse-recovery time.' },
    { id: 'fe9-2', front: 'Solar constant and air mass', back: '1367 W/m² outside the atmosphere; air mass = 1/cos φ.' },
    { id: 'fe9-3', front: 'Reflection loss of bare silicon', back: r`$((n-1)/(n+1))^2$ with n = 3.5: about 31 %.` },
    { id: 'fe9-4', front: 'Solar cell open-circuit voltage', back: r`$V_{oc} = V_T\ln(I_L/I_S + 1)$` },
    { id: 'fe9-5', front: 'Cut-off wavelength', back: r`$\lambda_c(\mu m) = 1.24/E_g(\text{eV})$` },
    { id: 'fe9-6', front: 'PIN vs APD', back: 'PIN: intrinsic layer, no gain. APD: internal gain M from impact ionization.' },
    { id: 'fe9-7', front: 'Photodetector noise', back: 'Quantum (shot) noise + bulk dark current + surface dark current, added in mean square.' },
    { id: 'fe9-8', front: 'NTC vs PTC', back: 'NTC: resistance falls with temperature. PTC: resistance rises.' },
  ],
};
