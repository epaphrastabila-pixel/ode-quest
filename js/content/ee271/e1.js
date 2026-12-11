// EE 271 · WORLD 1 — Silicon Foundry. Lecture 1 "Introduction to Semiconductors": materials and band gaps,
// covalent bonds, electrons and holes, intrinsic semiconductors, doping (n/p-type), mass action, drift and diffusion.
import { gMinority } from './gens.js';
const r = String.raw;

export default {
  id: 'e1', num: 1, name: 'Silicon Foundry', icon: '💎', color: '#f59e0b',
  blurb: 'Why silicon is special: band gaps, electrons and holes, and how doping turns a poor conductor into a device.',
  source: 'EE 271 Lecture 1: Introduction to Semiconductors',
  levels: [
    {
      id: 'e1-1', type: 'quest', title: 'Conductors, Insulators, Semiconductors', desc: 'Valence shells, band gaps and the electron-volt.',
      steps: [
        { type: 'learn', html: r`<h3>Three kinds of material</h3>
          <p>Most electronic devices are built from <b>conductors</b>, <b>insulators</b> and <b>semiconductors</b>. What separates them is the outer (<b>valence</b>) shell:</p>
          <table class="ct"><tr><th>Material</th><th>Valence shell</th></tr><tr><td>Conductor</td><td>mostly empty (about 1 electron)</td></tr><tr><td>Insulator</td><td>mostly full</td></tr><tr><td>Semiconductor</td><td>half full: silicon and germanium are group 4, with <b>4 valence electrons</b></td></tr></table>
          <p>Germanium was used in the early days; <b>silicon</b> is used now; <b>GaAs</b> for high-speed and optical devices; <b>SiC</b> for high-voltage Schottky diodes.</p>` },
        { type: 'learn', html: r`<h3>The energy band gap $E_g$</h3>
          <p>Neighbouring silicon atoms share valence electrons in <b>covalent bonds</b>. To break a bond and become free, an electron must gain at least the <b>band-gap energy</b> $E_g$.</p>
          <ul><li>Insulators: large gap, about <b>3–6 eV</b>, so essentially no free electrons at room temperature.</li><li>Conductors: very small gap, so many free electrons.</li><li>Semiconductors: about <b>1 eV</b>: Si = 1.1 eV, GaAs = 1.4 eV, Ge = 0.66 eV.</li></ul>
          <p>An <b>electron-volt</b> (eV) is the energy an electron gains when accelerated through 1 volt.</p>
          <div class="tip">At 0 K every bond is filled, so silicon is an <b>insulator</b>. As temperature rises, bonds break and free electrons appear.</div>` },
        { type: 'mcq', q: 'Silicon has how many valence electrons?', options: ['1', '3', '4', '5'], answer: 2, explain: 'Silicon and germanium are group 4 elements.' },
        { type: 'sort', q: 'Sort by the size of the band gap.', buckets: ['Insulator (3–6 eV)', 'Semiconductor (about 1 eV)'], items: [['Silicon, 1.1 eV', 1], ['Diamond-like 5.5 eV', 0], ['GaAs, 1.4 eV', 1], ['Germanium, 0.66 eV', 1], ['A 4 eV material', 0]] },
        { type: 'mcq', q: 'At 0 K, pure silicon behaves as…', options: ['an insulator', 'a perfect conductor', 'a superconductor', 'a p-type semiconductor'], answer: 0, explain: 'Every electron is in its lowest energy state and bound in a covalent bond, so a small field moves nothing.' },
        { type: 'mcq', q: 'Which semiconductor is preferred for high-speed and optical devices?', options: ['Gallium arsenide (GaAs)', 'Germanium (Ge)', 'Silicon carbide (SiC)', 'Copper'], answer: 0 },
      ],
    },
    {
      id: 'e1-2', type: 'quest', title: 'Electrons and Holes', desc: 'Intrinsic semiconductors and carrier concentration.',
      steps: [
        { type: 'learn', html: r`<h3>Breaking a bond makes two carriers</h3>
          <p>When a valence electron breaks free, it leaves behind a positively charged <b>empty state</b>. A neighbouring electron can hop into it, which moves the empty state the other way.</p>
          <p>We model the moving empty state as a positive particle: a <b>hole</b>. So a semiconductor has <b>two</b> kinds of current carrier: free <b>electrons</b> (−) and <b>holes</b> (+).</p>
          <p><b>Carrier concentration</b> is the number of carriers per unit volume, in $\#/\text{cm}^3$.</p>` },
        { type: 'learn', html: r`<h3>Intrinsic semiconductors</h3>
          <p>An <b>intrinsic</b> semiconductor is a single pure crystal (pure Si, Ge or GaAs). Each broken bond makes one electron <i>and</i> one hole, so</p>
          <p>$$n_i = p_i, \qquad n_i = B\,T^{3/2}\,e^{-E_g/2kT}$$</p>
          <p>with $B$ a material constant, $T$ in kelvin and $k = 86.2\times10^{-6}$ eV/K. For silicon at 300 K, $n_i \approx 1.5\times10^{10}\ \text{cm}^{-3}$: tiny compared with about $5\times10^{22}$ atoms/cm³.</p>
          <p><b>Energy band picture:</b> bonding electrons sit in the <b>valence band</b>, free electrons in the <b>conduction band</b>, holes are empty states in the valence band. Electron energy increases upwards; hole energy increases downwards.</p>` },
        { type: 'mcq', q: 'In an intrinsic semiconductor…', options: ['the electron and hole concentrations are equal', 'there are more electrons than holes', 'there are no holes', 'holes come from donor atoms'], answer: 0 },
        { type: 'mcq', q: 'How does $n_i$ change when temperature rises?', options: ['It increases (exponentially)', 'It decreases', 'It stays the same', 'It becomes zero'], answer: 0, explain: r`$n_i \propto T^{3/2}e^{-E_g/2kT}$: more thermal energy breaks more bonds.` },
        { type: 'mcq', q: 'A material with a larger band gap has, at the same temperature…', options: ['fewer free carriers', 'more free carriers', 'the same number', 'only holes'], answer: 0, explain: r`The exponent $-E_g/2kT$ is more negative.` },
      ],
    },
    {
      id: 'e1-3', type: 'quest', title: 'Doping: n-type and p-type', desc: 'Donors, acceptors and the mass-action law.',
      steps: [
        { type: 'learn', html: r`<h3>Adding impurities</h3>
          <p>Pure silicon carries only small currents, so we <b>dope</b> it with group 3 or group 5 atoms.</p>
          <table class="ct"><tr><th></th><th>Donor (n-type)</th><th>Acceptor (p-type)</th></tr>
          <tr><td>Element</td><td>Group 5: phosphorus, arsenic</td><td>Group 3: boron</td></tr>
          <tr><td>What happens</td><td>4 electrons bond; the 5th is loosely held and is free at room temperature</td><td>Only 3 bonds; the open bond takes an electron from silicon, creating a hole</td></tr>
          <tr><td>Fixed ion left</td><td>positive (cannot move)</td><td>negative (cannot move)</td></tr>
          <tr><td>Majority carrier</td><td>electrons</td><td>holes</td></tr></table>` },
        { type: 'learn', html: r`<h3>The mass-action law</h3>
          <p>For <b>any</b> semiconductor in thermal equilibrium: $$n_0\,p_0 = n_i^2$$</p>
          <ul><li>n-type with $N_d \gg n_i$: $n_0 \approx N_d$ and $p_0 = n_i^2/N_d$.</li><li>p-type with $N_a \gg n_i$: $p_0 \approx N_a$ and $n_0 = n_i^2/N_a$.</li></ul>
          <div class="tip">Example: $N_d = 10^{16}$ gives $p_0 = (1.5\times10^{10})^2/10^{16} = 2.25\times10^4\ \text{cm}^{-3}$. Doping raises one carrier and pushes the other down.</div>` },
        { type: 'sort', q: 'Which type of semiconductor does each make?', buckets: ['n-type', 'p-type'], items: [['Phosphorus', 0], ['Boron', 1], ['Arsenic', 0], ['Group 3 impurity', 1], ['Group 5 impurity', 0], ['Acceptor', 1], ['Donor', 0]] },
        { type: 'input', q: r`Silicon ($n_i = 1.5\times10^{10}$) is doped with $N_d = 10^{16}\ \text{cm}^{-3}$. Find the hole concentration $p_0$.`, num: 2.25e4, rel: 0.02, show: r`$2.25\times10^4\ \text{cm}^{-3}$`, explain: r`$p_0 = n_i^2/N_d = 2.25\times10^{20}/10^{16}$.`, hint: 'Use n·p = ni². Type 2.25e4 or 2.25*10^4.' },
        { type: 'mcq', q: 'A donor atom, after giving up its electron, is…', options: ['a fixed positive ion', 'a mobile positive hole', 'a fixed negative ion', 'neutral'], answer: 0 },
        { type: 'learn', html: r`<h3>How carriers move: drift and diffusion</h3>
          <ul><li><b>Drift</b>: motion caused by an <b>electric field</b>.</li><li><b>Diffusion</b>: motion from high to low <b>concentration</b>, like ink spreading in water.</li></ul>
          <p>World 2 turns both into equations.</p>` },
        { type: 'mcq', q: 'Carriers moving because of a concentration difference is called…', options: ['diffusion', 'drift', 'doping', 'recombination'], answer: 0 },
      ],
    },
    {
      id: 'e1-boss', type: 'boss', title: 'BOSS: The Lattice Golem', desc: '3 hearts. 75 s per question.', hearts: 3, time: 75,
      steps: [
        { type: 'mcq', q: 'Band gap of silicon?', options: ['1.1 eV', '0.66 eV', '1.4 eV', '5 eV'], answer: 0 },
        { type: 'mcq', q: 'The most common p-type dopant for silicon is…', options: ['boron', 'phosphorus', 'arsenic', 'germanium'], answer: 0 },
        { type: 'input', q: r`$N_a = 5\times10^{17}\ \text{cm}^{-3}$ in silicon ($n_i = 1.5\times10^{10}$). Electron concentration $n_0$?`, num: 450, rel: 0.02, show: r`$450\ \text{cm}^{-3}$`, explain: r`$n_0 = n_i^2/N_a = 2.25\times10^{20}/5\times10^{17} = 450$.` },
        { type: 'mcq', q: r`$n_0p_0 = n_i^2$ holds for…`, options: ['any semiconductor in thermal equilibrium', 'intrinsic material only', 'n-type only', 'only at 0 K'], answer: 0 },
        { type: 'mcq', q: 'A hole is best described as…', options: ['an empty bond state that behaves like a positive charge', 'a missing atom', 'a proton', 'a negative ion'], answer: 0 },
        { type: 'mcq', q: 'Which current is caused by an electric field?', options: ['drift', 'diffusion', 'leakage', 'recombination'], answer: 0 },
      ],
    },
  ],
  drills: [gMinority()],
  flashcards: [
    { id: 'fe1-1', front: 'Band gaps of Si, GaAs, Ge', back: 'Si 1.1 eV · GaAs 1.4 eV · Ge 0.66 eV. Insulators 3–6 eV.' },
    { id: 'fe1-2', front: 'Intrinsic carrier concentration', back: r`$n_i = BT^{3/2}e^{-E_g/2kT}$; silicon at 300 K ≈ $1.5\times10^{10}\ \text{cm}^{-3}$.` },
    { id: 'fe1-3', front: 'Mass-action law', back: r`$n_0p_0 = n_i^2$ in thermal equilibrium.` },
    { id: 'fe1-4', front: 'n-type silicon', back: 'Doped with group 5 donors (P, As). Majority carriers: electrons. n₀ ≈ Nd.' },
    { id: 'fe1-5', front: 'p-type silicon', back: 'Doped with group 3 acceptors (boron). Majority carriers: holes. p₀ ≈ Na.' },
    { id: 'fe1-6', front: 'Electron-volt', back: 'Energy an electron gains when accelerated through 1 V.' },
    { id: 'fe1-7', front: 'Drift vs diffusion', back: 'Drift: driven by an electric field. Diffusion: driven by a concentration gradient.' },
    { id: 'fe1-8', front: 'Hole', back: 'A moving empty bond state, modelled as a positive carrier.' },
  ],
};
