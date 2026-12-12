// COE 261 · WORLD 4 — Digital Delta. Lecture 1 slides 19–27: analogue and digital information, sampling and
// quantizing, strengths and weaknesses of each, the regenerative repeater and decision threshold, limitations of
// digital systems (cliff effect), performance metrics (SNR, Pb) and design goals. Nyquist rate, PCM bit rate and
// decibels are taught as extra worked examples so the slide's numbers (64 kb/s, SNR in dB) make sense.
import { gBitRate, gDecibel, gThreshold, gBER } from './gens.js';
const r = String.raw;

export default {
  id: 'm4', num: 4, name: 'Digital Delta', icon: '💠', color: '#10b981',
  blurb: 'Analogue versus digital: sampling and quantizing, why digital repeaters beat noise, the cliff effect, and how engineers measure and trade off performance.',
  source: 'COE 261 Lecture 1: Introduction to Communication Systems (slides 19–27)',
  levels: [
    {
      id: 'm4-1', type: 'quest', title: 'Analogue and Digital Information', desc: 'Continuous waveforms, finite symbols, sampling and quantizing.',
      steps: [
        { type: 'learn', html: r`<h3>Everything travels as analogue</h3>
          <p>All transmission is <b>analogue</b> in one sense: it uses physical quantities (voltage, current, electromagnetic fields, sound pressure) that vary <b>continuously</b> in time and amplitude. A wire cannot carry a “1”; it carries a voltage.</p>
          <p>What can be analogue or digital is the <b>information</b> those quantities carry:</p>
          <table class="ct"><tr><th>Analogue information</th><th>Digital information</th></tr>
          <tr><td>A <b>continuous waveform</b>: it can take any value, and it follows the source smoothly</td><td>A sequence of <b>symbols from a finite set</b>, such as 0 and 1, or the letters of the alphabet</td></tr>
          <tr><td>Example: the audio on AM and FM radio</td><td>Example: text, a bank transfer, a digitised song</td></tr></table>
          <p class="hook">🌡️ An old mercury thermometer is analogue: the level can be anywhere. A digital thermometer showing 36.8 °C is digital: it can only show one of a fixed list of values (36.7, 36.8, 36.9…).</p>` },
        { type: 'learn', html: r`<h3>Turning analogue into digital: sampling and quantizing</h3>
          <p>An <b>A/D converter</b> (analogue-to-digital) does two things:</p>
          <ol><li><b>Sampling</b>: measure the waveform at regular instants, for example 8,000 times a second. The rate is the <b>sampling frequency</b> $f_s$.</li>
          <li><b>Quantizing</b>: round each measurement to the nearest of a fixed set of <b>levels</b>, then write that level as a binary number. With $n$ bits there are $2^n$ levels.</li></ol>
          <p><b>How fast must we sample?</b> (beyond the slide) The <b>Nyquist rule</b>: to rebuild a signal, sample at <b>at least twice its highest frequency</b>: $f_s \ge 2f_{max}$.</p>
          <p>The <b>bit rate</b> is then $R = f_s \times n$ bits per second.</p>
          <div class="recipe"><b>Worked example: where the slide's “64 kb/s” comes from</b><ol><li>A telephone voice channel is about 4 kHz wide, so $f_s = 2\times4 = 8$ kHz = 8,000 samples per second.</li>
          <li>Each sample uses $n = 8$ bits, giving $2^8 = 256$ levels.</li>
          <li>$R = 8000 \times 8 = 64{,}000$ bit/s $= 64$ kb/s. This is plain <b>PCM</b> (Pulse Code Modulation) voice.</li></ol></div>
          <div class="tip">Rounding to the nearest level loses a little information: the <b>quantization error</b>. More bits means smaller steps and less error, but a higher bit rate.</div>` },
        { type: 'sort', q: 'Is the <b>information</b> analogue or digital?', buckets: ['Analogue', 'Digital'],
          items: [['The audio on an FM broadcast', 0], ['An SMS text', 1], ['A song stored as an MP3 file', 1], ['The voltage from a microphone before the A/D converter', 0], ['Your mobile money balance', 1], ['The sound wave of your voice', 0]],
          explain: 'Analogue: continuous, any value. Digital: symbols from a finite set. Once an A/D converter has sampled and quantized a sound, it is digital.' },
        { type: 'input', q: r`A signal's highest frequency is 5 kHz. What is the <b>minimum</b> sampling rate in kHz?`, num: 10, tol: 0.01, prefix: r`$f_s =$`, show: '10 kHz', explain: r`Nyquist: $f_s \ge 2f_{max} = 2\times5 = 10$ kHz.`, hint: 'Twice the highest frequency.' },
        { type: 'input', q: r`Each sample is coded with 8 bits and there are 8,000 samples per second. Find the bit rate in kb/s.`, num: 64, tol: 0.01, prefix: r`$R =$`, show: '64 kb/s', explain: r`$R = f_s \times n = 8000\times8 = 64{,}000$ bit/s $= 64$ kb/s.` },
        gBitRate(),
      ],
    },
    {
      id: 'm4-2', type: 'quest', title: 'Strengths and Weaknesses', desc: 'What analogue does well, and why modern systems are almost all digital.',
      steps: [
        { type: 'learn', html: r`<h3>Analogue systems (slide 20)</h3>
          <table class="ct"><tr><th>Strengths</th><th>Weaknesses</th></tr>
          <tr><td><b>Simple, cheap receivers</b>: a basic AM set needs only a few parts</td><td><b>Noise and distortion add up</b> with every amplifier and link</td></tr>
          <tr><td><b>No A/D conversion</b>, so no quantization error</td><td>The receiver <b>cannot tell noise apart from the message</b>: both are just a varying voltage</td></tr>
          <tr><td><b>Very low delay</b>: no coding or buffering</td><td><b>Hard to encrypt, compress or error-correct</b></td></tr>
          <tr><td><b>Graceful degradation</b>: as noise rises, quality fades slowly (you hear more hiss but can still follow)</td><td>Hardware is <b>tied to one signal type and one service</b>: an FM radio cannot become a TV</td></tr></table>
          <p>Still in use: AM and FM broadcasting, aviation voice radio (pilots and the tower), and the analogue RF front end inside every digital radio.</p>` },
        { type: 'learn', html: r`<h3>Digital systems (slide 21)</h3>
          <p>Modern communication systems are almost all digital, because of six advantages:</p>
          <table class="ct"><tr><th>Advantage</th><th>What it means</th></tr>
          <tr><td><b>Regeneration</b></td><td>Repeaters rebuild clean pulses, so noise does not pile up (next quest)</td></tr>
          <tr><td><b>Error control</b></td><td>Channel codes detect and correct transmission errors (World 2)</td></tr>
          <tr><td><b>Compression</b></td><td>Source coding removes redundancy and saves bandwidth</td></tr>
          <tr><td><b>Security</b></td><td>Bits are easy to encrypt for privacy</td></tr>
          <tr><td><b>Integration</b></td><td>A bit is a bit: voice, video and data share one network (your phone uses one data connection for WhatsApp calls, photos and messages)</td></tr>
          <tr><td><b>Cheap, flexible hardware</b></td><td>VLSI chips (millions of transistors on one chip); behaviour is changed in software, even remotely (a phone update adds features)</td></tr></table>` },
        { type: 'sort', q: 'Is each one a strength of <b>analogue</b> or of <b>digital</b> systems?', buckets: ['Analogue strength', 'Digital strength'],
          items: [['No quantization error', 0], ['Easy to encrypt', 1], ['Very low delay, no buffering', 0], ['Repeaters regenerate clean pulses', 1], ['Quality fades slowly as noise rises', 0], ['Voice, video and data share one network', 1], ['Errors can be detected and corrected', 1], ['Very simple, cheap receivers', 0]],
          explain: 'Analogue wins on simplicity, delay, no quantization and graceful fading. Digital wins on regeneration, error control, compression, security, integration and flexible chips.' },
        { type: 'mcq', q: 'Why can an analogue receiver not remove noise from the message?', options: ['Noise and message are both just continuously varying voltages, so it cannot tell which part is which', 'Analogue receivers have no amplifier', 'Analogue signals contain no noise', 'The law forbids filtering analogue signals'], answer: 0, why: [null, 'They do have amplifiers, which boost the noise too.', 'Every channel adds noise.', 'There is no such law.'], explain: 'A digital receiver knows the signal must be one of a few allowed values. An analogue receiver has no such list, so any value could be message.' },
        { type: 'mcq', q: 'A phone receives a software update that adds a new calling feature. Which digital advantage does this show?', options: ['Cheap, flexible hardware whose behaviour can be changed in software', 'Regeneration', 'Graceful degradation', 'No quantization error'], answer: 0, why: [null, 'Regeneration is about repeaters cleaning pulses.', 'Graceful degradation is an analogue property.', 'That is an analogue strength.'] },
      ],
    },
    {
      id: 'm4-3', type: 'quest', title: 'The Regenerative Repeater', desc: 'Decision thresholds and why digital noise does not pile up.',
      steps: [
        { type: 'learn', html: r`<h3>The decision threshold</h3>
          <p>Suppose a link sends <b>0 V for a 0</b> and <b>5 V for a 1</b>. Noise changes the voltages a little. The receiver uses a <b>decision threshold</b> halfway between, at 2.5 V:</p>
          <ul><li>Sample <b>above</b> 2.5 V → decide <b>1</b>.</li><li>Sample <b>below</b> 2.5 V → decide <b>0</b>.</li></ul>
          <div class="recipe"><b>Worked example</b><ol><li>Sent bits: 1 0 1 1 0.</li><li>Noisy samples received: 4.1 V, 0.7 V, 3.2 V, 4.8 V, 1.9 V.</li><li>Compare with 2.5 V: 1, 0, 1, 1, 0.</li><li>Every bit is recovered <b>exactly</b>, even though no sample was exactly 0 V or 5 V.</li></ol></div>
          <p>The slide's key sentence: <b>as long as noise and distortion do not push a sample past the decision threshold, the bits are recovered exactly.</b> If a 1 is pushed down to 2.1 V, the receiver decides 0: a <b>bit error</b>.</p>` },
        { type: 'mcq', q: 'Levels 0 V and 5 V, threshold 2.5 V. The received samples are 3.9 V, 2.8 V, 0.4 V, 1.6 V. What bits are decided?', options: ['<code>1100</code>', '<code>1000</code>', '<code>1110</code>', '<code>0011</code>'], answer: 0, why: [null, '2.8 V is above 2.5 V, so it is a 1.', '1.6 V is below 2.5 V, so it is a 0.', 'Above the threshold is 1, not 0.'], explain: '3.9 → 1, 2.8 → 1, 0.4 → 0, 1.6 → 0.' },
        gThreshold(),
        { type: 'learn', html: r`<h3>Analogue amplifier vs digital repeater</h3>
          <p>On a long link the signal gets weak, so equipment is placed along the way to boost it.</p>
          <ul><li>An <b>analogue amplifier</b> boosts whatever arrives, <b>noise included</b>. Every link adds a bit more noise, and every amplifier boosts all of it. After ten amplifiers the noise from all ten links is in the signal.</li>
          <li>A <b>digital regenerative repeater</b> only has to <b>decide 0 or 1</b> for each pulse, then sends out a brand-new, clean pulse. The noise from the previous link is thrown away.</li></ul>
          <p class="hook">📝 Think of a message passed along a line of people. If each person repeats a whispered sentence as best they can (analogue), small mistakes pile up and the end is nonsense. If each person only has to say “yes” or “no” (digital), everyone gets it right unless someone mishears badly.</p>
          <p>So in an analogue system the output is the <b>noisy waveform</b>; in a digital system the output is the <b>original pulses</b>.</p>` },
        { type: 'mcq', q: 'Why does noise not pile up along a chain of digital repeaters?', options: ['Each repeater decides 0 or 1 and sends a fresh, clean pulse', 'Digital signals do not pick up noise', 'Repeaters amplify noise less than signal', 'Digital links are always shorter'], answer: 0, why: [null, 'They do pick up noise on every link.', 'Any amplifier boosts noise and signal together.', 'Length is not the reason.'], explain: 'Regeneration: decide, then rebuild. The old noise is discarded at every repeater.' },
        { type: 'mcq', q: 'A ten-link analogue chain and a ten-link digital chain carry the same signal. Which statement is true?', options: ['The analogue output contains noise from all ten links; the digital output is the original bits unless a threshold was crossed', 'Both outputs contain noise from all ten links', 'The digital output is noisier', 'Neither output contains any noise'], answer: 0, why: [null, 'The digital repeaters discard each link\'s noise when they regenerate the pulses.', 'Regeneration keeps the digital output clean; the analogue one collects noise.', 'Every link adds noise. The question is whether it is kept or thrown away.'], explain: 'Analogue amplifiers boost the noise they receive, so it accumulates. Digital repeaters decide and rebuild, so only a threshold crossing (a bit error) can spoil the output.' },
      ],
    },
    {
      id: 'm4-4', type: 'quest', title: 'Limits, Metrics and Goals', desc: 'The cliff effect, SNR in dB, bit error probability and design trade-offs.',
      steps: [
        { type: 'learn', html: r`<h3>Limitations of digital systems (slide 25)</h3>
          <ul><li><b>Synchronization</b>: the receiver must lock onto the carrier and onto <b>symbol and frame timing</b>, otherwise it samples at the wrong instants. (Like clapping along with music: clap off the beat and you misread it.)</li>
          <li><b>A/D conversion</b> at high sample rates costs power and hardware.</li>
          <li><b>Bandwidth</b>: plain PCM voice needs 64 kb/s for a 4 kHz channel. Modern codecs (speech compression) and QAM have narrowed this gap.</li>
          <li><b>Non-graceful degradation: the “cliff effect”.</b> Above a threshold SNR, digital quality is excellent and flat. Below it, quality <b>collapses</b> suddenly.</li></ul>
          <p class="hook">📺 Analogue TV with a weak signal got “snowy” bit by bit but you could still watch. Digital TV is perfect, perfect, perfect… then freezes into blocks and goes black. That sudden drop is the cliff.</p>` },
        { type: 'mcq', q: 'A digital TV picture is perfect, then suddenly freezes and breaks into blocks as a storm weakens the signal. This is…', options: ['the cliff effect (non-graceful degradation)', 'graceful degradation', 'quantization error', 'multicast'], answer: 0, why: [null, 'Graceful degradation is the slow fading of analogue quality.', 'Quantization error is a small, steady rounding error, not a sudden collapse.', 'Multicast is a communication mode.'] },
        { type: 'learn', html: r`<h3>Signal-to-noise ratio and decibels</h3>
          <p>The <b>signal-to-noise ratio</b> (SNR) compares the signal power $S$ with the noise power $N$: $\;\text{SNR} = S/N$. Bigger is better.</p>
          <p>Because these ratios can be huge (a million), engineers use <b>decibels</b> (dB), a logarithmic scale:</p>
          <p>$$\text{SNR}_{dB} = 10\log_{10}\frac{S}{N} \qquad \frac{S}{N} = 10^{\text{SNR}_{dB}/10}$$</p>
          <table class="ct"><tr><th>S/N</th><td>2</td><td>10</td><td>100</td><td>1,000</td><td>1,000,000</td></tr><tr><th>dB</th><td>3</td><td>10</td><td>20</td><td>30</td><td>60</td></tr></table>
          <div class="tip">Shortcuts: every ×10 adds 10 dB; every ×2 adds about 3 dB. So 200 = 100 × 2 → 20 + 3 = 23 dB.</div>` },
        { type: 'input', q: r`The signal power is 1,000 times the noise power. What is the SNR in dB?`, num: 30, tol: 0.05, prefix: 'SNR =', show: '30 dB', explain: r`$10\log_{10}(1000) = 10\times3 = 30$ dB.` },
        gDecibel(),
        { type: 'learn', html: r`<h3>Performance metrics (slide 26)</h3>
          <table class="ct"><tr><th>Analogue systems</th><th>Digital systems</th></tr>
          <tr><td>Goal: <b>fidelity</b>. The output should match the input: $\hat m(t) \approx m(t)$ (the hat means “estimate of”).</td><td>The receiver knows the set of possible symbols and <b>decides which one was sent</b>.</td></tr>
          <tr><td>Metric: the <b>output SNR</b>, usually in dB</td><td>Metrics: the <b>data rate</b> $R$ in bit/s, and the <b>bit error probability</b> $P_b = P(\hat b \ne b)$: the chance that a decided bit differs from the sent bit</td></tr></table>
          <div class="recipe"><b>Worked example</b><ol><li>A tester sends $10^6$ bits and counts 3 wrong ones.</li><li>$P_b \approx 3 / 10^6 = 3\times10^{-6}$.</li><li>Read it as: about 3 bits in every million are wrong.</li></ol></div>` },
        gBER(),
        { type: 'learn', html: r`<h3>Design goals and trade-offs (slide 27)</h3>
          <table class="ct"><tr><th>Metric</th><th>Goal</th><th>Meaning</th></tr>
          <tr><td>Transmission rate $R$</td><td>Maximize ↑</td><td>More bits per second</td></tr>
          <tr><td>System utilization $U$</td><td>Maximize ↑</td><td>Serve as many users as possible with the equipment</td></tr>
          <tr><td>Bit error probability $P_b$</td><td>Minimize ↓</td><td>Fewer wrong bits</td></tr>
          <tr><td>Bandwidth $W$</td><td>Minimize ↓</td><td>Use as little spectrum as possible (spectrum is limited and expensive)</td></tr>
          <tr><td>Complexity $C_x$</td><td>Minimize ↓</td><td>Simpler, cheaper hardware and software</td></tr>
          <tr><td>Required power $E_b/N_0$</td><td>Minimize ↓</td><td>Energy needed per bit compared with the noise level: less means longer battery life</td></tr></table>
          <p>These goals <b>fight each other</b>. The repetition code from World 2 lowers $P_b$ but cuts $R$ to a third (or needs three times the bandwidth). Sending with more power lowers $P_b$ but drains the battery. Engineering is choosing the best balance for each job.</p>` },
        { type: 'sort', q: 'Should the designer maximize or minimize each one?', buckets: ['Maximize ↑', 'Minimize ↓'], items: [['Transmission rate R', 0], ['Bit error probability Pb', 1], ['Bandwidth W', 1], ['System utilization U', 0], ['Complexity', 1], ['Required power Eb/N0', 1]], explain: 'Maximize the useful things (rate, utilization). Minimize the costs (errors, bandwidth, complexity, power).' },
        { type: 'mcq', q: 'Adding a 3× repetition code to a link will usually…', options: ['lower Pb but reduce the useful data rate (or need more bandwidth)', 'raise both Pb and R', 'lower Pb with no cost at all', 'remove the need for a receiver'], answer: 0, explain: 'Every gain in one metric is paid for in another: that is the design trade-off.' },
      ],
    },
    {
      id: 'm4-boss', type: 'boss', title: 'BOSS: The Noise Leviathan', desc: '3 hearts. 75 s per question. Everything from Lecture 1.', hearts: 3, time: 75,
      steps: [
        { type: 'mcq', q: 'Digital information is…', options: ['a sequence of symbols from a finite set', 'a continuous waveform', 'always sent without noise', 'only used for text'], answer: 0 },
        { type: 'mcq', q: 'The main reason a digital repeater beats an analogue amplifier is…', options: ['it regenerates clean pulses, so noise does not accumulate', 'it uses more power', 'it has no threshold', 'it removes the channel'], answer: 0 },
        { type: 'mcq', q: 'Which is an advantage of <b>analogue</b> systems?', options: ['Very low delay and graceful degradation', 'Easy encryption', 'Error correction', 'Integration of voice, video and data'], answer: 0 },
        { type: 'mcq', q: 'The cliff effect means…', options: ['below a threshold SNR, digital quality collapses suddenly', 'analogue quality fades slowly', 'signals fall off a tower', 'bit rate doubles'], answer: 0 },
        { type: 'mcq', q: 'For a digital system, the key metrics are…', options: ['data rate R and bit error probability Pb', 'output SNR only', 'fidelity only', 'antenna length'], answer: 0 },
        gBitRate(), gDecibel(), gThreshold(), gBER(),
      ],
    },
  ],
  drills: [gBitRate(), gDecibel(), gThreshold(), gBER()],
  flashcards: [
    { id: 'fm4-1', front: 'Analogue vs digital information', back: 'Analogue: continuous waveform (AM/FM audio). Digital: symbols from a finite set (text, bits).' },
    { id: 'fm4-2', front: 'Sampling and quantizing', back: 'Sample at fs ≥ 2·fmax (Nyquist), round each sample to one of 2ⁿ levels. Bit rate R = fs × n.' },
    { id: 'fm4-3', front: 'Why PCM voice is 64 kb/s', back: '4 kHz channel → 8,000 samples/s × 8 bits = 64,000 bit/s.' },
    { id: 'fm4-4', front: 'Regenerative repeater', back: 'Decides 0 or 1 at the threshold, then sends a clean pulse, so noise does not accumulate.' },
    { id: 'fm4-5', front: 'Cliff effect', back: 'Digital quality is flat above a threshold SNR and collapses below it (non-graceful degradation).' },
    { id: 'fm4-6', front: 'SNR in dB', back: '10·log₁₀(S/N). ×10 → +10 dB, ×2 → +3 dB. 1000 → 30 dB.' },
    { id: 'fm4-7', front: 'Bit error probability', back: 'Pb = P(decided bit ≠ sent bit) ≈ errors ÷ bits sent.' },
    { id: 'fm4-8', front: 'Design goals', back: 'Maximize R and U; minimize Pb, bandwidth W, complexity and Eb/N0. They trade off against each other.' },
    { id: 'fm4-9', front: 'Digital limitations', back: 'Synchronization, costly high-rate A/D, bandwidth (64 kb/s PCM), cliff effect.' },
  ],
};
