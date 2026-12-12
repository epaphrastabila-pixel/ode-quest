// COE 261 · WORLD 6 — Impairment Rapids. Lecture 2 slides 17–33 plus the "Transmission Impairment" practice
// question: attenuation and gain in decibels (examples 1–4), cascades, dB/km, distortion, noise, SNR and SNR_dB,
// the lecture's three practice problems, and the KNUST smart-reservoir link solved step by step.
import { gPowerDb, gSnr, gDbm } from './gens.js';
const r = String.raw;

export default {
  id: 'm6', num: 6, name: 'Impairment Rapids', icon: '🌊', color: '#ef4444',
  blurb: 'Why the received signal is never the transmitted one: attenuation and gain in decibels, distortion, noise, and the signal-to-noise ratio that measures quality.',
  source: 'COE 261 Lecture 2 (slides 17–34) and Practice Questions: Transmission Impairment',
  levels: [
    {
      id: 'm6-1', type: 'quest', title: 'Attenuation and the Decibel', desc: 'Losing power, gaining it back, and measuring both in dB.',
      steps: [
        { type: 'learn', html: r`<h3>Transmission impairment</h3>
          <p>Signals travel through <b>transmission media</b> (copper, fibre, air). These media are not perfect, so <b>transmission impairment</b> happens: <b>the received signal is different from the transmitted signal</b>.</p>
          <p>There are three causes: <b>attenuation</b>, <b>distortion</b> and <b>noise</b>. (You met them briefly in World 1. Now we measure them.)</p>
          <h3>Attenuation</h3>
          <p><b>Attenuation</b> is the reduction in signal strength as the signal travels through a medium. The signal loses energy overcoming the <b>resistance</b> of the medium (in copper, some of the energy becomes heat), so it arrives weaker.</p>
          <p><b>Amplifiers</b> are used to compensate: they boost the signal back up.</p>
          <p class="hook">🚰 Like water pressure in a long pipe from the Barekese reservoir: the farther it flows, the weaker the pressure, so pumping stations are placed along the way.</p>` },
        { type: 'learn', html: r`<h3>Measuring loss and gain: the decibel</h3>
          <p>$$\text{dB} = 10\log_{10}\frac{P_2}{P_1} \qquad P_1 = \text{input power},\; P_2 = \text{output power}$$</p>
          <ul><li>Output smaller than input ($P_2 < P_1$): the ratio is below 1, the log is <b>negative</b> → a <b>loss</b> (attenuation).</li><li>Output bigger ($P_2 > P_1$): <b>positive</b> dB → a <b>gain</b> (amplification).</li></ul>
          <div class="recipe"><b>Example 1 (slide 21): power reduced to one-half</b><ol><li>$P_2 = \tfrac12 P_1$.</li><li>$10\log_{10}\dfrac{0.5P_1}{P_1} = 10\log_{10}0.5 = 10(-0.3) = -3$ dB.</li><li>So <b>−3 dB means half the power is lost</b>. Remember this one.</li></ol></div>
          <div class="recipe"><b>Example 2 (slide 22): an amplifier increases power 10 times</b><ol><li>$P_2 = 10P_1$.</li><li>$10\log_{10}10 = 10(1) = 10$ dB gain.</li></ol></div>
          <div class="tip">Going backwards: $\dfrac{P_2}{P_1} = 10^{\text{dB}/10}$. So −10 dB means $P_2 = 0.1P_1$; +20 dB means $P_2 = 100P_1$.</div>` },
        { type: 'mcq', q: 'A medium reduces a signal\'s power to one-half. The attenuation is…', options: ['−3 dB', '−0.5 dB', '−50 dB', '+3 dB'], answer: 0, why: [null, 'You must take 10·log10 of the ratio, not use the ratio itself.', '10·log10(0.5) = −3, not −50.', 'A loss is negative.'], explain: r`$10\log_{10}0.5 = -3$ dB.` },
        { type: 'input', q: r`Practice problem 1: the attenuation of a signal is −10 dB. What is the final power if it was originally 5 W?`, num: 0.5, rel: 0.01, prefix: r`$P_2 =$`, show: '0.5 W', explain: r`$P_2 = 5\times10^{-10/10} = 5\times0.1 = 0.5$ W.`, hint: r`$P_2 = P_1\times10^{\text{dB}/10}$` },
        { type: 'input', q: r`Practice problem 2: at point A the power is 100 W; at point B it is 90 W. What is the attenuation in dB? (2 decimal places)`, num: -0.46, tol: 0.01, prefix: 'dB =', show: '−0.46 dB', explain: r`$10\log_{10}\dfrac{90}{100} = 10\log_{10}0.9 = -0.46$ dB.`, hint: 'The answer is negative because power was lost.' },
        { type: 'learn', html: r`<h3>Why engineers love decibels: cascades add</h3>
          <p>When a signal passes through several stages, the power ratios <b>multiply</b>. Logarithms turn multiplication into <b>addition</b>, so in decibels you simply <b>add</b> the stages.</p>
          <div class="recipe"><b>Example 3 (slide 23)</b><ol><li>Point 1 → 2: a transmission medium, −3 dB.</li><li>Point 2 → 3: an amplifier, +7 dB.</li><li>Point 3 → 4: another medium, −3 dB.</li><li>Overall: $-3 + 7 - 3 = +1$ dB. The signal at point 4 is 1 dB stronger than at point 1.</li></ol></div>
          <h3>Cable loss in dB/km</h3>
          <div class="recipe"><b>Example 4 (slide 24)</b>: a cable loses 0.3 dB/km. The signal enters at 2 mW. Power after 5 km?<ol><li>Total loss: $5\times(-0.3) = -1.5$ dB.</li><li>$-1.5 = 10\log_{10}\dfrac{P_2}{P_1} \Rightarrow \dfrac{P_2}{P_1} = 10^{-0.15} = 0.71$.</li><li>$P_2 = 0.71\times2 = 1.42$ mW.</li></ol></div>` },
        { type: 'input', q: r`A signal passes through −4 dB of cable, a +10 dB amplifier, then −2 dB of cable. What is the overall change in dB?`, num: 4, tol: 0.01, prefix: 'Total =', show: '+4 dB', explain: r`$-4 + 10 - 2 = +4$ dB. In dB, cascades simply add.` },
        { type: 'input', q: r`A fibre loses 0.5 dB/km. A 4 mW signal travels 20 km. Power at the end in mW? (2 d.p.)`, num: 0.4, rel: 0.02, prefix: r`$P_2 =$`, show: '0.40 mW', explain: r`Loss $= 20\times(-0.5) = -10$ dB, so $P_2 = 4\times10^{-1} = 0.4$ mW.`, hint: 'Multiply dB/km by km, then convert the dB back to a ratio.' },
        gPowerDb(),
      ],
    },
    {
      id: 'm6-2', type: 'quest', title: 'Distortion and Noise', desc: 'When the shape changes, and when unwanted signals sneak in.',
      steps: [
        { type: 'learn', html: r`<h3>Distortion: the shape changes</h3>
          <p><b>Distortion</b> means the signal changes its <b>form or shape</b>.</p>
          <p>It happens in <b>composite signals</b>: signals made of many frequency components added together. (Any real signal, like a voice or a square pulse, is a mix of many sine waves at different frequencies.)</p>
          <ol><li>Each frequency component has its <b>own propagation speed</b> through the medium.</li><li>So the components arrive at the receiver with <b>different delays</b>.</li><li>That means they have <b>different phases</b> at the receiver than they had at the source.</li><li>Added back together, they no longer make the original shape.</li></ol>
          <p class="hook">🏃 A relay team starts together, but each runner is a different speed. At the finish line they arrive spread out, and the “team photo” looks different from the start. The runners are all still there (no energy lost), but the shape is wrong.</p>` },
        { type: 'learn', html: r`<h3>Noise: unwanted signals added</h3>
          <p><b>Noise</b> is random, unwanted signals that interfere with the transmitted signal. It comes from two places:</p>
          <table class="ct"><tr><th>External noise</th><th>Internal noise</th></tr>
          <tr><td>Signals on <b>nearby channels</b> (crosstalk, another station)</td><td><b>Thermal noise</b>: random motion of charged particles (electrons) in conductors. It exists in every circuit above absolute zero.</td></tr>
          <tr><td><b>Human-made noise</b>: motors, switching power supplies, car ignitions</td><td><b>Random emission</b>: electrons crossing junctions in devices at random moments (shot noise)</td></tr>
          <tr><td><b>Electrical interference from storms</b> (lightning)</td><td></td></tr></table>
          <p>Noise is random, so it cannot be predicted and subtracted exactly. That is why we measure how strong the signal is compared with it.</p>` },
        { type: 'sort', q: 'External or internal noise?', buckets: ['External', 'Internal'], items: [['Lightning during a thunderstorm', 0], ['Thermal motion of electrons in a resistor', 1], ['A neighbouring radio channel', 0], ['A nearby grinding machine', 0], ['Random electron emission inside a transistor', 1]], explain: 'External noise comes from outside the system. Internal noise is created by the system\'s own components.' },
        { type: 'mcq', q: 'Why does distortion happen in composite signals?', options: ['Each frequency component travels at its own speed, so they arrive with different delays and phases', 'The medium adds random signals', 'The signal loses energy to resistance', 'The receiver amplifies noise'], answer: 0,
          why: [null, 'Adding random signals is noise.', 'Losing energy is attenuation.', 'That is about noise, not distortion.'], explain: 'Different speeds → different delays → different phases → a changed shape.' },
        { type: 'sort', q: 'Which impairment is it?', buckets: ['Attenuation', 'Distortion', 'Noise'], items: [['A pulse arrives spread out and rounded', 1], ['The signal is 20 dB weaker after a long cable', 0], ['Thermal motion of electrons adds a random hiss', 2], ['High-frequency parts of a voice arrive later than low ones', 1], ['Energy is lost overcoming the medium\'s resistance', 0], ['Interference from a nearby motor', 2]], explain: 'Weaker = attenuation. Changed shape from different delays = distortion. Random unwanted additions = noise.' },
      ],
    },
    {
      id: 'm6-3', type: 'quest', title: 'Signal-to-Noise Ratio', desc: 'SNR, SNR in dB, and what high and low SNR look like.',
      steps: [
        { type: 'learn', html: r`<h3>SNR: the quality measure</h3>
          <p>To measure the quality of a system, engineers use the <b>signal-to-noise ratio</b>: how strong the signal is compared with the noise.</p>
          <p>$$\text{SNR} = \frac{\text{average signal power}}{\text{average noise power}} \qquad \text{SNR}_{dB} = 10\log_{10}\text{SNR}$$</p>
          <div class="recipe"><b>Example (slide 30)</b>: signal 10 mW, noise 1 µW.<ol><li>Put both in watts: $10\times10^{-3}$ W and $1\times10^{-6}$ W.</li><li>$\text{SNR} = \dfrac{10\times10^{-3}}{1\times10^{-6}} = 10{,}000$.</li><li>$\text{SNR}_{dB} = 10\log_{10}10^4 = 40$ dB.</li></ol></div>
          <ul><li><b>High SNR</b>: the signal is much stronger than the noise; the received waveform still looks like the original. <b>Desired.</b></li>
          <li><b>Low SNR</b>: noise is comparable to the signal; the waveform is buried and errors are likely.</li></ul>
          <p><b>Noiseless channel</b> (slide 31): noise power = 0, so SNR = signal/0 = ∞ and SNR<sub>dB</sub> = ∞. This is an <b>ideal</b>: it never happens in real life, because thermal noise is always there.</p>` },
        { type: 'learn', html: r`<h3>Reading SNR values, and adding noise</h3>
          <table class="ct"><tr><th>SNR (ratio)</th><td>1</td><td>10</td><td>100</td><td>1,000</td><td>10,000</td></tr><tr><th>SNR<sub>dB</sub></th><td>0 dB</td><td>10 dB</td><td>20 dB</td><td>30 dB</td><td>40 dB</td></tr><tr><th>Meaning</th><td>Signal as strong as the noise: unusable</td><td>Poor</td><td>OK for voice</td><td>Good</td><td>Excellent</td></tr></table>
          <p><b>Several noise sources add up in watts.</b> If a signal passes through 10 devices and each adds 2 µW of noise, the total noise is $10\times2 = 20\ \mu$W. Add the watts first, then form the ratio and take the log. (Never add dB or dBm values of separate noise sources.)</p>
          <div class="recipe"><b>Steps for any SNR question</b><ol><li>Convert signal and noise to the same unit (watts).</li><li>Add up the noise if there are several sources.</li><li>SNR = signal ÷ noise.</li><li>SNR<sub>dB</sub> = 10·log10(SNR).</li></ol></div>` },
        { type: 'input', q: r`Signal power 5 mW, noise power 5 µW. Find $\text{SNR}_{dB}$.`, num: 30, tol: 0.05, prefix: r`$\text{SNR}_{dB} =$`, show: '30 dB', explain: r`$\text{SNR} = 5\times10^{-3}/5\times10^{-6} = 1000$, and $10\log_{10}1000 = 30$ dB.`, hint: 'Convert both to watts first, divide, then take 10·log10.' },
        { type: 'input', q: r`Practice problem 3: a 200 mW signal passes through 10 devices, each with an average noise of 2 µW. What is $\text{SNR}_{dB}$?`, num: 40, tol: 0.05, prefix: r`$\text{SNR}_{dB} =$`, show: 'SNR = 10,000, so 40 dB',
          explain: r`Total noise $= 10\times2\ \mu\text{W} = 20\ \mu\text{W}$. $\text{SNR} = 200\times10^{-3}/20\times10^{-6} = 10{,}000$, so $\text{SNR}_{dB} = 40$ dB.`, hint: 'The noise from each device adds up.' },
        { type: 'mcq', q: 'For a noiseless channel, SNR is…', options: ['infinite, an ideal never reached in practice', 'zero', '1', '0 dB'], answer: 0, why: [null, 'Zero SNR would mean no signal at all.', 'SNR = 1 means signal and noise are equally strong.', '0 dB is SNR = 1.'], explain: 'Dividing by zero noise gives ∞. Real circuits always have thermal noise.' },
        gSnr(),
      ],
    },
    {
      id: 'm6-4', type: 'mission', title: 'Mission: KNUST Smart Reservoirs', desc: 'Practice sheet: a sensor-to-server link, solved step by step.',
      problem: r`KNUST has deployed smart reservoirs to fight water shortages. Sensors radio their readings to a central server. Transmitter output $P_{tx} = 25$ mW, channel attenuation 43 dB, receiver noise 5 nW. How good is the link? (2 decimal places throughout.)`,
      steps: [
        { type: 'learn', html: r`<h3>Before you start: absolute vs relative</h3>
          <ul><li><b>dBm and dBW are absolute</b>: they are actual powers.</li><li><b>dB is relative</b>: a ratio, a change.</li>
          <li>So <b>dBm − dB = dBm</b> (a power after a loss), and the <b>difference</b> of two dBm values is in <b>dB</b>.</li>
          <li>You <b>cannot add two powers in dBm</b> (e.g. two noise sources). Convert them to watts first, add, then convert back.</li></ul>` },
        { type: 'input', q: r`1(a) Convert $P_{tx} = 25$ mW to dBm.`, num: 13.98, tol: 0.02, prefix: r`$P_{tx} =$`, show: '13.98 dBm', explain: r`$30 + 10\log_{10}(25\times10^{-3}) = 30 - 16.02 = 13.98$ dBm.`, trail: r`$P_{tx} = 13.98$ dBm $= -16.02$ dBW` },
        { type: 'input', q: r`1(b) Convert $P_{tx}$ to dBW.`, num: -16.02, tol: 0.02, prefix: r`$P_{tx} =$`, show: '−16.02 dBW', explain: r`$10\log_{10}(0.025) = -16.02$ dBW (always 30 less than dBm).` },
        { type: 'input', q: r`2. The channel takes away 43 dB. Find the received power $P_{rx}$ in dBm.`, num: -29.02, tol: 0.02, prefix: r`$P_{rx} =$`, show: '−29.02 dBm', explain: r`$P_{rx} = 13.98\text{ dBm} - 43\text{ dB} = -29.02$ dBm. An absolute power minus a ratio is still an absolute power.`, trail: r`$P_{rx} = -29.02$ dBm` },
        { type: 'input', q: r`3. Convert $P_{rx}$ to watts. (Give it like 1.25e-6.)`, num: 1.25e-6, rel: 0.01, prefix: r`$P_{rx} =$`, show: r`$1.25\times10^{-6}$ W`, explain: r`$-29.02 = 30 + 10\log_{10}P_{rx} \Rightarrow \log_{10}P_{rx} = -5.902 \Rightarrow P_{rx} = 10^{-5.902} = 1.25\times10^{-6}$ W.`, hint: 'Subtract 30, divide by 10, then raise 10 to that power.', trail: r`$P_{rx} = 1.25\ \mu$W` },
        { type: 'input', q: r`4. Find $\text{SNR}_{dB}$ at the receiver (noise = 5 nW).`, num: 23.98, tol: 0.02, prefix: r`$\text{SNR}_{dB} =$`, show: '23.98 dB', explain: r`$10\log_{10}\dfrac{1.25\times10^{-6}}{5\times10^{-9}} = 10\log_{10}250 = 23.98$ dB.`, trail: r`SNR $= 250 = 23.98$ dB` },
        { type: 'mcq', q: '5. A new antenna reduces the attenuation by 3 dB (43 → 40 dB). By what factor does the <b>linear</b> SNR increase?', options: ['About 2 (it doubles)', '3', '1.03', '30'], answer: 0, why: [null, '3 is the change in dB, not the linear factor.', 'A dB change is converted with 10^(dB/10), not by adding a percentage.', '30 would be about +15 dB.'],
          explain: r`New $P_{rx} = -26.02$ dBm $= 2.5\times10^{-6}$ W, so SNR $= 2.5\times10^{-6}/5\times10^{-9} = 500$, up from 250. A 3 dB improvement = $10^{0.3} \approx 2$: it doubles.`, trail: 'Cutting 3 dB of loss doubles the SNR' },
        { type: 'learn', html: r`<h3>Where this is used</h3>`, career: [
          { role: 'IoT engineer', text: 'Sizes the radio links of smart meters, water sensors and farm sensors so they work for years on a battery.' },
          { role: 'Link-budget / RF planner', text: 'Adds up every gain and loss in dB along a link to check the SNR is high enough before anything is built.' },
          { role: 'Network operations engineer', text: 'Reads received power in dBm on base stations and fibre links every day to find failing cables and antennas.' }] },
      ],
    },
    {
      id: 'm6-boss', type: 'boss', title: 'BOSS: The Static Hydra', desc: '3 hearts. 75 s per question.', hearts: 3, time: 75,
      steps: [
        { type: 'mcq', q: 'The three causes of transmission impairment are…', options: ['attenuation, distortion and noise', 'modulation, coding and noise', 'amplification, filtering and noise', 'energy, power and phase'], answer: 0 },
        { type: 'mcq', q: 'A −3 dB change means the power is…', options: ['halved', 'reduced by 3 W', 'tripled', 'reduced to a third'], answer: 0 },
        { type: 'mcq', q: 'Distortion happens because…', options: ['frequency components travel at different speeds and arrive out of phase', 'electrons move randomly', 'the medium has resistance', 'lightning interferes'], answer: 0 },
        { type: 'mcq', q: 'Thermal noise is…', options: ['internal noise', 'external noise', 'distortion', 'attenuation'], answer: 0 },
        { type: 'mcq', q: 'Which is true?', options: ['dB values of cascaded stages add', 'dBm values of two noise sources add', 'A positive dB value is a loss', 'SNR of 0 dB means no noise'], answer: 0, explain: 'Noise powers must be added in watts. 0 dB means signal = noise.' },
        gPowerDb(), gSnr(), gDbm(),
      ],
    },
  ],
  drills: [gPowerDb(), gSnr(), gDbm()],
  flashcards: [
    { id: 'fm6-1', front: 'Transmission impairment', back: 'The received signal differs from the transmitted one. Causes: attenuation, distortion, noise.' },
    { id: 'fm6-2', front: 'Decibel change', back: 'dB = 10·log10(P2/P1). Negative = loss, positive = gain. Back: P2/P1 = 10^(dB/10).' },
    { id: 'fm6-3', front: '−3 dB and +10 dB', back: '−3 dB = half the power. +10 dB = ten times. +20 dB = 100 times.' },
    { id: 'fm6-4', front: 'Cascaded stages', back: 'Add the dB values: −3 + 7 − 3 = +1 dB.' },
    { id: 'fm6-5', front: 'Cable loss', back: 'Total dB = (dB/km) × km, e.g. 0.3 dB/km × 5 km = −1.5 dB → ×0.71.' },
    { id: 'fm6-6', front: 'Distortion', back: 'Shape changes: each frequency component travels at its own speed, arriving with different delays and phases.' },
    { id: 'fm6-7', front: 'External vs internal noise', back: 'External: nearby channels, human-made, storms. Internal: thermal motion of charges, random emission.' },
    { id: 'fm6-8', front: 'SNR', back: 'Signal power / noise power. SNR_dB = 10·log10(SNR). 10 mW / 1 µW = 10⁴ = 40 dB. Noiseless = ∞ (ideal).' },
    { id: 'fm6-9', front: 'dBm vs dB', back: 'dBm/dBW are absolute powers; dB is a ratio. dBm − dB = dBm. Never add powers in dBm: convert to watts.' },
  ],
};
