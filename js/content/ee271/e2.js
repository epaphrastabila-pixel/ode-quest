// EE 271 · WORLD 2 — Junction Forge. Lecture 2 "Physics of Semiconductors": drift current and mobility,
// conductivity, diffusion and Einstein's relation, the PN junction in equilibrium / reverse / forward bias,
// depletion capacitance, breakdown, and diode types (Schottky, Zener, LED).
import { gConductivity, gBuiltIn } from './gens.js';
const r = String.raw;

export default {
  id: 'e2', num: 2, name: 'Junction Forge', icon: '⚡', color: '#f97316',
  blurb: 'Drift and diffusion currents, and what happens when p-type meets n-type: the PN junction.',
  source: 'EE 271 Lecture 2: Physics of Semiconductors',
  levels: [
    {
      id: 'e2-1', type: 'quest', title: 'Drift Current and Mobility', desc: 'Carriers pushed by an electric field.',
      steps: [
        { type: 'learn', html: r`<h3>Drift velocity</h3>
          <p>An electric field $E$ pushes holes <b>with</b> the field and electrons <b>against</b> it. Each reaches a steady drift velocity:</p>
          <p>$$v_{dn} = -\mu_n E, \qquad v_{dp} = \mu_p E$$</p>
          <p>$\mu$ is the <b>mobility</b> (cm²/V·s). For low-doped silicon $\mu_n \approx 1350$ and $\mu_p \approx 480$: <b>electrons are faster than holes</b>, which is why n-type devices are faster.</p>` },
        { type: 'learn', html: r`<h3>Drift current density and conductivity</h3>
          <p>Current density = charge per volume × velocity. Electron and hole currents flow in the <b>same direction</b> (opposite charges, opposite velocities), so they add:</p>
          <p>$$J_{drift} = q(\mu_n n + \mu_p p)\,E = \sigma E$$</p>
          <p>This is Ohm's law in another form, with conductivity $\sigma = q(\mu_n n + \mu_p p)$ and $q = 1.602\times10^{-19}$ C.</p>` },
        { type: 'mcq', q: 'Why are n-type devices faster than p-type ones?', options: [r`$\mu_n > \mu_p$: electrons are more mobile than holes`, 'Electrons have more charge', 'Holes are heavier atoms', 'n-type silicon has a smaller band gap'], answer: 0 },
        { type: 'mcq', q: 'In drift, the electron current and the hole current…', options: ['flow in the same direction and add', 'cancel each other', 'flow at right angles', 'only exist in metals'], answer: 0 },
        { type: 'input', q: r`n-type silicon with $n = 10^{16}\ \text{cm}^{-3}$, $\mu_n = 1350$. Ignoring holes, find $\sigma$ (S/cm).`, num: 2.1627, rel: 0.02, show: r`$\approx 2.16$ S/cm`, explain: r`$\sigma = q\mu_n n = 1.602\times10^{-19}\times1350\times10^{16} = 2.16$ S/cm.` },
      ],
    },
    {
      id: 'e2-2', type: 'quest', title: 'Diffusion and the PN Junction', desc: 'Depletion region, built-in potential, bias.',
      steps: [
        { type: 'learn', html: r`<h3>Diffusion current</h3>
          <p>Carriers spread from high to low concentration. The current is proportional to the <b>gradient</b>:</p>
          <p>$$J_n = qD_n\frac{dn}{dx}, \qquad J_p = -qD_p\frac{dp}{dx}$$</p>
          <p>A <b>linear</b> charge profile gives a constant diffusion current; a nonlinear one gives a varying current. <b>Einstein's relation</b> links the two mechanisms: $D/\mu = kT/q = V_T$.</p>` },
        { type: 'learn', html: r`<h3>The PN junction in equilibrium</h3>
          <ol><li>Each side has an excess of one carrier, so carriers <b>diffuse</b> across.</li><li>They leave behind fixed ions: the <b>depletion region</b>.</li><li>Those ions create an electric field, which drives a <b>drift</b> current back.</li><li>At equilibrium drift cancels diffusion: <b>net current zero</b>.</li></ol>
          <p>The field produces a <b>built-in potential</b> $V_0 = V_T\ln\dfrac{N_aN_d}{n_i^2}$ (about 0.7 V for silicon).</p>` },
        { type: 'order', q: 'Put the formation of the depletion region in order.', items: ['Carriers diffuse across the junction', 'Fixed ions are left behind', 'The ions create an electric field', 'The drift current balances the diffusion current'] },
        { type: 'learn', html: r`<h3>Reverse and forward bias</h3>
          <table class="ct"><tr><th>Reverse bias</th><th>Forward bias</th></tr>
          <tr><td>n side at a <b>higher</b> potential than p</td><td>p side at a higher potential than n</td></tr>
          <tr><td>Depletion region <b>widens</b>, field grows, almost no current</td><td>Depletion region <b>narrows</b>, minority carriers are injected, large diffusion current</td></tr>
          <tr><td>Acts as a voltage-dependent <b>capacitor</b> (used in VCOs)</td><td>Current rises <b>exponentially</b> with voltage</td></tr></table>
          <p>Two identical junctions in parallel act like one junction with twice the area, so twice the current.</p>` },
        { type: 'mcq', q: 'Under reverse bias, the depletion region…', options: ['widens', 'narrows', 'disappears', 'stays exactly the same'], answer: 0 },
        { type: 'mcq', q: 'A reverse-biased PN junction is used in a VCO because it behaves as…', options: ['a voltage-dependent capacitor', 'a constant resistor', 'an inductor', 'a battery'], answer: 0, explain: 'Changing VR changes the depletion width, so C, so the LC tank frequency.' },
        { type: 'input', q: r`Silicon junction: $N_a = N_d = 10^{16}\ \text{cm}^{-3}$, $n_i = 1.5\times10^{10}$, $V_T = 26$ mV. Built-in potential $V_0$ (V)?`, num: 0.026 * Math.log(1e32 / 2.25e20), rel: 0.01, show: r`$\approx 0.70$ V`, explain: r`$V_0 = 0.026\ln(10^{32}/2.25\times10^{20}) = 0.70$ V.` },
      ],
    },
    {
      id: 'e2-3', type: 'quest', title: 'Breakdown and Diode Types', desc: 'Zener vs avalanche; Schottky, Zener and LEDs.',
      steps: [
        { type: 'learn', html: r`<h3>Reverse breakdown</h3>
          <p>Under a large reverse voltage, the junction <b>breaks down</b> and a large current flows.</p>
          <ul><li><b>Zener breakdown</b>: the field in the depletion region is so strong it pulls electrons out of their covalent bonds.</li><li><b>Avalanche breakdown</b>: carriers gain enough energy to knock out more carriers when they collide with fixed ions.</li></ul>
          <p>The <b>constant-voltage model</b>: the diode is open if $V_D < V_{D,on}$, and a fixed source $V_{D,on}$ (about 0.7 V) once it conducts.</p>` },
        { type: 'learn', html: r`<h3>Three useful diode types</h3>
          <table class="ct"><tr><th>Type</th><th>What it is</th><th>Used for</th></tr>
          <tr><td>Schottky</td><td>metal bonded to n-type silicon</td><td>high speed, low capacitance, low drop</td></tr>
          <tr><td>Zener</td><td>controlled reverse breakdown (about 3.3–75 V), used <b>reverse-biased</b></td><td>voltage references and regulators</td></tr>
          <tr><td>LED</td><td>junction diode in GaAsP that <b>emits light</b> when forward biased</td><td>indicators, displays; forward drop about twice silicon's</td></tr></table>` },
        { type: 'sort', q: 'Zener or avalanche breakdown?', buckets: ['Zener', 'Avalanche'], items: [['The field tears electrons from their bonds', 0], ['Carriers collide with ions and free more carriers', 1], ['Multiplication by impact', 1], ['Very strong field across a thin depletion region', 0]] },
        { type: 'mcq', q: 'A Zener diode is normally operated…', options: ['reverse biased at its breakdown voltage', 'forward biased only', 'with no bias', 'as a capacitor'], answer: 0 },
        { type: 'mcq', q: 'A Schottky diode is made by…', options: ['bonding a metal to n-type semiconductor', 'joining two p-type layers', 'doping with gold', 'stacking four layers'], answer: 0 },
        { type: 'mcq', q: 'Compared with a silicon diode, an LED has…', options: ['about twice the forward voltage drop', 'half the drop', 'no drop', 'the same drop'], answer: 0 },
      ],
    },
    {
      id: 'e2-boss', type: 'boss', title: 'BOSS: The Depletion Wraith', desc: '3 hearts. 75 s per question.', hearts: 3, time: 75,
      steps: [
        { type: 'mcq', q: r`Typical electron mobility in low-doped silicon?`, options: [r`1350 cm²/V·s`, r`480 cm²/V·s`, r`26 cm²/V·s`, r`13 500 cm²/V·s`], answer: 0 },
        { type: 'mcq', q: 'At equilibrium, the net current across a PN junction is…', options: ['zero: drift cancels diffusion', 'the diffusion current', 'the drift current', 'infinite'], answer: 0 },
        { type: 'mcq', q: 'Forward bias makes the depletion region…', options: ['narrower', 'wider', 'unchanged', 'conductive like a metal'], answer: 0 },
        { type: 'mcq', q: "Einstein's relation links…", options: ['diffusion constant and mobility', 'band gap and temperature', 'current and voltage', 'charge and mass'], answer: 0 },
        { type: 'mcq', q: 'Diodes in parallel (same voltage) behave like…', options: ['one junction with the combined area', 'a short circuit', 'a single smaller diode', 'a capacitor'], answer: 0 },
        { type: 'mcq', q: 'Typical Zener voltages range from about…', options: ['3.3 V to 75 V', '0.1 V to 0.3 V', '1 kV to 5 kV', '0.6 V to 0.7 V'], answer: 0 },
      ],
    },
  ],
  drills: [gConductivity(), gBuiltIn()],
  flashcards: [
    { id: 'fe2-1', front: 'Drift current density', back: r`$J = q(\mu_nn + \mu_pp)E = \sigma E$` },
    { id: 'fe2-2', front: 'Mobilities in low-doped Si', back: r`$\mu_n \approx 1350$, $\mu_p \approx 480$ cm²/V·s. Electrons are faster.` },
    { id: 'fe2-3', front: 'Diffusion current', back: r`Proportional to the gradient: $J_n = qD_n\,dn/dx$, $J_p = -qD_p\,dp/dx$.` },
    { id: 'fe2-4', front: "Einstein's relation", back: r`$D/\mu = kT/q = V_T$` },
    { id: 'fe2-5', front: 'Built-in potential', back: r`$V_0 = V_T\ln\dfrac{N_aN_d}{n_i^2}$ ≈ 0.7 V for silicon.` },
    { id: 'fe2-6', front: 'Reverse bias', back: 'Depletion widens, tiny current, junction acts as a voltage-dependent capacitor.' },
    { id: 'fe2-7', front: 'Zener vs avalanche breakdown', back: 'Zener: strong field breaks bonds. Avalanche: carriers collide with ions and multiply.' },
    { id: 'fe2-8', front: 'Schottky diode', back: 'Metal on n-type silicon: fast switching, low capacitance, low forward drop.' },
  ],
};
