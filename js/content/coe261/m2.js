// COE 261 · WORLD 2 — Signal Workshop. Lecture 1 slides 11–15: what the transmitter, channel and receiver do,
// why we modulate, the transformation chain (formatting, source coding, channel coding, modulation, multiplexing)
// and the receiver that mirrors it. Extra worked examples (wavelength, ASCII, repetition code, parity) go beyond
// the slides so that every term is understood before it is tested.
import { gWavelength, gRepetition, gParity } from './gens.js';
const r = String.raw;

export default {
  id: 'm2', num: 2, name: 'Signal Workshop', icon: '🛠️', color: '#6366f1',
  blurb: 'Open up the transmitter and receiver: why signals ride on a carrier, how data is formatted, compressed and protected, and how many users share one channel.',
  source: 'COE 261 Lecture 1: Introduction to Communication Systems (slides 11–15)',
  levels: [
    {
      id: 'm2-1', type: 'quest', title: 'Transmitter, Channel, Receiver', desc: 'What each block does, and why we need a carrier.',
      steps: [
        { type: 'learn', html: r`<h3>The transmitter's job</h3>
          <p>The transmitter <b>converts the signal into a form suited to the channel</b>. A voice signal straight from a microphone cannot travel 30 km through the air by itself. The main tool for this is <b>modulation</b>.</p>
          <p><b>Modulation</b>: the message is used to vary one property of a high-frequency wave called the <b>carrier</b>. A sine-wave carrier has only three properties you can vary:</p>
          <table class="ct"><tr><th>Vary the carrier's…</th><th>Analogue name</th><th>Digital name</th></tr>
          <tr><td><b>Amplitude</b> (how tall the wave is)</td><td>AM: Amplitude Modulation</td><td>ASK: Amplitude Shift Keying</td></tr>
          <tr><td><b>Frequency</b> (how fast it oscillates)</td><td>FM: Frequency Modulation</td><td>FSK: Frequency Shift Keying</td></tr>
          <tr><td><b>Phase</b> (where in its cycle it starts)</td><td>PM: Phase Modulation</td><td>PSK: Phase Shift Keying</td></tr></table>
          <p><b>QAM</b> (Quadrature Amplitude Modulation) varies amplitude <i>and</i> phase together, so each symbol carries several bits. It is what 4G, 5G and Wi-Fi use.</p>
          <p>“Keying” is the digital word: the carrier is switched between a few fixed values, one value per symbol. The transmitter also <b>filters</b> (removes unwanted frequencies) and <b>amplifies</b> (makes the signal strong enough to reach the receiver).</p>` },
        { type: 'learn', html: r`<h3>Why not just send the voice directly?</h3>
          <p>This goes beyond the slide, but it explains why modulation exists.</p>
          <p><b>1. Antenna size.</b> An antenna works well when it is about a quarter of the signal's <b>wavelength</b> $\lambda$ long. Wavelength is found from the frequency $f$ and the speed of light $c = 3\times10^8$ m/s:</p>
          <p>$$\lambda = \frac{c}{f}$$</p>
          <div class="recipe"><b>Worked example</b><ol><li>A voice tone at $f = 3$ kHz: $\lambda = 3\times10^8 / 3000 = 100{,}000$ m = 100 km. A quarter-wave antenna would be 25 km long. Impossible.</li>
          <li>Put the voice on an FM carrier at $f = 100$ MHz: $\lambda = 3\times10^8 / 10^8 = 3$ m. A quarter-wave antenna is 0.75 m. That fits on a car.</li></ol></div>
          <p><b>2. Sharing the air.</b> Every radio station's voices cover the same audio frequencies. If they all transmitted audio directly, they would all collide. Modulation moves each station to its own carrier frequency, which is why Accra has Joy FM on 99.7, Citi FM on 97.3 and so on.</p>` },
        { type: 'input', q: r`An FM station broadcasts on $f = 100$ MHz. Find the wavelength $\lambda$ in metres. ($c = 3\times10^8$ m/s)`, num: 3, rel: 0.01, prefix: r`$\lambda =$`, show: '3 m', explain: r`$\lambda = c/f = 3\times10^8 / 1\times10^8 = 3$ m.`, hint: r`$\lambda = c / f$ with $f = 100\times10^6$ Hz.` },
        { type: 'mcq', q: 'In <b>FM</b>, which property of the carrier does the message vary?', options: ['Frequency', 'Amplitude', 'Phase', 'Wavelength of the message'], answer: 0, why: [null, 'Varying amplitude is AM.', 'Varying phase is PM (or PSK in digital form).', 'The message itself is not changed; the carrier is.'], explain: 'FM = Frequency Modulation: the carrier speeds up and slows down with the message.' },
        { type: 'sort', q: 'Analogue or digital modulation?', buckets: ['Analogue', 'Digital'], items: [['AM', 0], ['FM', 0], ['ASK', 1], ['FSK', 1], ['PSK', 1], ['QAM in 4G phones', 1]], explain: 'AM and FM vary the carrier continuously. The “shift keying” methods and QAM switch between a fixed set of values: one per symbol.' },
        { type: 'learn', html: r`<h3>The channel and the receiver</h3>
          <table class="ct"><tr><th>Channel</th><th>Receiver</th></tr>
          <tr><td>The physical medium: <b>wire</b> (copper telephone line), <b>optical fibre</b> (glass carrying light) or <b>radio</b> (waves through the air or space)</td><td><b>Recovers the message</b> from the received signal</td></tr>
          <tr><td><b>Attenuates</b> and <b>distorts</b> the signal</td><td><b>Filters</b> (throws away frequencies outside the wanted band, and the noise in them), <b>amplifies</b>, <b>demodulates</b> (takes the message back off the carrier) and <b>detects</b> (decides which symbol was sent)</td></tr>
          <tr><td>Adds <b>noise</b> and <b>interference</b></td><td>Suppresses noise, but <b>cannot remove it entirely</b></td></tr>
          <tr><td><b>Not under the designer's control</b></td><td>Its output is an <b>estimate</b> of the message</td></tr></table>
          <div class="tip">An amplifier boosts everything it receives, noise included. That is why a receiver filters first: noise outside the wanted band is removed before it is amplified.</div>` },
        { type: 'mcq', q: 'Which is <b>not</b> a job of the receiver?', options: ['Choosing the path the signal takes through the air', 'Filtering', 'Demodulating', 'Detecting which symbol was sent'], answer: 0, why: [null, 'Filtering is a receiver job.', 'Demodulating is a receiver job.', 'Detection is a receiver job.'], explain: 'The path belongs to the channel, which the designer does not control.' },
      ],
    },
    {
      id: 'm2-2', type: 'quest', title: 'The Transformation Chain', desc: 'Formatting, source coding, channel coding, modulation, and the mirror image.',
      steps: [
        { type: 'learn', html: r`<h3>Inside a digital transmitter (slide 12)</h3>
          <p style="text-align:center"><b>Formatter → Source encoder → Channel encoder → Modulator</b> → channel</p>
          <p>Each block does one transformation:</p>
          <table class="ct"><tr><th>Block</th><th>What it does</th><th>Example</th></tr>
          <tr><td><b>Formatting</b></td><td>Turns the source output into digital symbols</td><td>A/D conversion for a voice; ASCII codes for text: the letter A becomes 65 = <code>01000001</code></td></tr>
          <tr><td><b>Source coding</b></td><td><b>Removes redundancy</b> to compress the data, so fewer bits are sent</td><td>Speech codecs; Huffman coding; WhatsApp shrinking a 4 MB photo to 200 kB</td></tr>
          <tr><td><b>Channel coding</b></td><td><b>Adds controlled redundancy</b> so errors can be detected and corrected</td><td>Parity bits; repetition codes; the error-correcting codes in 4G</td></tr>
          <tr><td><b>Modulation</b></td><td>Maps symbols onto waveforms suited to the channel</td><td>QAM, PSK, FSK</td></tr></table>` },
        { type: 'learn', html: r`<h3>Redundancy: removed, then added back?</h3>
          <p><b>Redundancy</b> means parts of a message that could be predicted from the rest. “Plz cm 2 class 2moro” is still readable because English is redundant.</p>
          <p><b>Source coding</b> removes the <i>useless</i> redundancy that came with the source. Morse code is an early example: the most common letter, E, gets the shortest code (one dot), so typical messages are shorter. Huffman coding does the same with bits.</p>
          <p><b>Channel coding</b> then adds <i>useful</i>, carefully designed redundancy, chosen so the receiver can spot and fix errors that the channel causes.</p>
          <p class="hook">📦 Packing a suitcase: first you squeeze the air out of your clothes (source coding). Then you wrap the fragile items in bubble wrap (channel coding). Both make sense together: remove waste, then add protection exactly where it helps.</p>` },
        { type: 'mcq', q: 'Slide question: which block <b>removes</b> redundancy?', options: ['The source encoder', 'The channel encoder', 'The modulator', 'The formatter'], answer: 0, why: [null, 'The channel encoder adds redundancy.', 'The modulator maps symbols onto waveforms; it does not compress.', 'The formatter turns the source into digital symbols.'], explain: 'Source coding = compression: it removes redundancy.' },
        { type: 'mcq', q: 'Slide question: which block <b>adds</b> redundancy?', options: ['The channel encoder', 'The source encoder', 'The demodulator', 'The output transducer'], answer: 0, why: [null, 'The source encoder removes redundancy.', 'The demodulator is in the receiver and recovers symbols.', 'Transducers only change the form of energy.'], explain: 'Channel coding adds controlled redundancy so the receiver can detect and correct errors.' },
        { type: 'order', q: 'Put the transmitter blocks in order.', items: ['Formatter', 'Source encoder', 'Channel encoder', 'Modulator'], explain: 'Format into symbols → compress → protect → put onto the carrier.' },
        { type: 'learn', html: r`<h3>The receiver is a mirror</h3>
          <p>The receiver undoes each step in <b>reverse order</b>, like taking off shoes then socks after putting on socks then shoes:</p>
          <p style="text-align:center">channel → <b>Demodulator → Channel decoder → Source decoder → Formatter</b> → destination</p>
          <ul><li><b>Demodulation</b> recovers the symbols from the received waveform, with <b>detection</b> deciding which symbol each one was.</li>
          <li>The <b>channel decoder</b> uses the added redundancy to find and fix errors, then removes it.</li>
          <li>The <b>source decoder</b> decompresses.</li><li>The <b>formatter</b> turns symbols back into the original form (D/A for voice, letters for text).</li></ul>
          <p>Real systems may also add <b>encryption</b> (scrambling bits with a secret key so only the intended receiver can read them), <b>multiplexing</b>, <b>frequency spreading</b> and <b>multiple access</b>.</p>` },
        { type: 'order', q: 'Put the receiver blocks in order, starting from the channel.', items: ['Demodulator', 'Channel decoder', 'Source decoder', 'Formatter'], explain: 'Exactly the reverse of the transmitter: the last thing done is the first thing undone.' },
        { type: 'learn', html: r`<h3>Sharing one channel: multiplexing and multiple access</h3>
          <p><b>Multiplexing / multiple access</b> lets many signals or users share one channel. The four methods on the slide:</p>
          <table class="ct"><tr><th>Method</th><th>Users are separated by…</th><th>Picture it as…</th></tr>
          <tr><td><b>FDMA</b>: Frequency Division Multiple Access</td><td>different <b>frequencies</b></td><td>FM stations: each has its own frequency, all on air at once</td></tr>
          <tr><td><b>TDMA</b>: Time Division Multiple Access</td><td>different <b>time slots</b></td><td>Students taking turns at one microphone, each for a few milliseconds (used in GSM)</td></tr>
          <tr><td><b>CDMA</b>: Code Division Multiple Access</td><td>different <b>codes</b></td><td>Several pairs talking in one room, each pair in a different language: you only understand your own (3G)</td></tr>
          <tr><td><b>OFDMA</b>: Orthogonal Frequency Division Multiple Access</td><td>groups of many narrow <b>sub-carriers</b></td><td>A wide road split into many lanes, with each user given some lanes (4G, 5G, Wi-Fi 6)</td></tr></table>` },
        { type: 'sort', q: 'Which transformation is each one?', buckets: ['Source coding', 'Channel coding', 'Multiplexing / access'],
          items: [['Compressing a voice recording before sending it', 0], ['Adding a parity bit to every byte', 1], ['Giving each FM station its own frequency', 2], ['Squeezing a photo from 4 MB to 200 kB', 0], ['Sending every bit three times', 1], ['GSM users taking turns in time slots', 2]],
          explain: 'Compress = source coding. Protect against errors = channel coding. Share the channel = multiplexing/access.' },
        { type: 'mcq', q: 'In <b>TDMA</b>, users share the channel by…', options: ['taking turns in different time slots', 'using different frequencies', 'using different codes', 'using different antennas'], answer: 0, why: [null, 'That is FDMA.', 'That is CDMA.', 'Antennas are not the sharing method here.'], explain: 'T for Time: each user gets short, repeating time slots.' },
      ],
    },
    {
      id: 'm2-3', type: 'puzzle', title: 'Codes in Action', desc: 'Hands-on: ASCII formatting, a repetition code and a parity check.',
      steps: [
        { type: 'learn', html: r`<h3>Formatting text with ASCII</h3>
          <p><b>ASCII</b> gives every character a number from 0 to 127, sent as 7 or 8 bits. Capital letters start at A = 65, so B = 66, C = 67 and so on.</p>
          <div class="recipe"><b>Worked example: the letter C</b><ol><li>C = 67.</li><li>Write 67 as a sum of powers of 2: 67 = 64 + 2 + 1.</li><li>Positions 128 64 32 16 8 4 2 1 → <code>0 1 0 0 0 0 1 1</code>.</li><li>So C is sent as <code>01000011</code>.</li></ol></div>` },
        { type: 'input', q: r`Using A = 65, what is the ASCII number for the letter <b>E</b>?`, num: 69, tol: 0.5, prefix: 'E =', show: '69', explain: 'A = 65, B = 66, C = 67, D = 68, E = 69.' },
        { type: 'learn', html: r`<h3>A repetition code: the simplest channel code</h3>
          <p>Send every bit <b>three times</b>. To send <code>1 0</code>, transmit <code>111 000</code>.</p>
          <p>The receiver uses <b>majority vote</b>: in each group of three, keep whichever bit appears at least twice.</p>
          <div class="recipe"><b>Worked example</b><ol><li>Sent: <code>111 000</code>.</li><li>Noise flips one bit in each group. Received: <code>101 010</code>.</li><li>Majority: <code>101</code> has two 1s → 1. <code>010</code> has two 0s → 0.</li><li>Decoded data: <code>10</code>. Both errors corrected.</li></ol></div>
          <p>The price: three bits sent for every data bit, so the useful data rate drops to a third. That is the trade-off of all channel coding: <b>more protection costs more bits</b>. If two bits in one group flip, the vote picks the wrong bit, so the code corrects only one error per group.</p>` },
        { type: 'mcq', q: 'With a 3× repetition code, the receiver gets <code>110 001</code>. What data does it decode?', options: ['<code>10</code>', '<code>11</code>', '<code>01</code>', '<code>00</code>'], answer: 0, explain: '<code>110</code> → two 1s → 1. <code>001</code> → two 0s → 0. Data = <code>10</code>.' },
        gRepetition(),
        { type: 'learn', html: r`<h3>Parity: detecting an error</h3>
          <p>With <b>even parity</b>, the sender adds one extra bit so the total number of 1s is even.</p>
          <div class="recipe"><b>Worked example</b><ol><li>Data <code>1011001</code> has four 1s: already even, so the parity bit is 0 → send <code>10110010</code>.</li><li>Data <code>1110000</code> has three 1s: odd, so the parity bit is 1 → send <code>11100001</code>.</li><li>If the receiver counts an <b>odd</b> number of 1s, it knows an error happened and asks for the data again.</li></ol></div>
          <p>Parity can <b>detect</b> one error but cannot tell <i>which</i> bit is wrong, so it cannot <b>correct</b> it. The repetition code can correct, but uses far more bits.</p>` },
        gParity(),
        { type: 'mcq', q: 'The receiver gets <code>10100010</code> on a link that uses even parity. What can it conclude?', options: ['An error happened somewhere in the byte', 'The data is definitely correct', 'The third bit is the wrong one', 'The sender used odd parity'], answer: 0,
          why: [null, 'Count the 1s: there are three. Even parity never produces an odd count, so something changed.', 'Parity can tell that an error happened, but not which bit it was.', 'The question says the link uses even parity.'],
          explain: '<code>10100010</code> has three 1s, which is odd. With even parity that cannot happen without an error, so the receiver asks for the byte again. It cannot tell which bit flipped.' },
      ],
    },
    {
      id: 'm2-boss', type: 'boss', title: 'BOSS: The Codebreaker', desc: '3 hearts. 75 s per question.', hearts: 3, time: 75,
      steps: [
        { type: 'mcq', q: 'Modulation means…', options: ['varying a carrier\'s amplitude, frequency or phase with the message', 'removing redundancy from the message', 'converting sound into a voltage', 'sharing a channel between users'], answer: 0, explain: 'Removing redundancy is source coding, sound → voltage is a transducer, sharing is multiplexing.' },
        { type: 'mcq', q: 'Why does a radio station put its audio on a high-frequency carrier?', options: ['So antennas are a practical size and stations can share the air on different frequencies', 'To remove noise completely', 'To make the audio louder', 'Because the law requires it'], answer: 0, explain: 'A 3 kHz tone has a 100 km wavelength. At 100 MHz it is 3 m. Different carriers keep stations apart.' },
        { type: 'mcq', q: 'Which block adds controlled redundancy to detect and correct errors?', options: ['Channel encoder', 'Source encoder', 'Formatter', 'Modulator'], answer: 0 },
        { type: 'order', q: 'Order the transmitter chain.', items: ['Formatter', 'Source encoder', 'Channel encoder', 'Modulator'] },
        { type: 'mcq', q: 'FM radio stations in Accra share the air using…', options: ['FDMA (different frequencies)', 'TDMA (time slots)', 'CDMA (codes)', 'parity bits'], answer: 0 },
        gWavelength(),
        gRepetition(),
      ],
    },
  ],
  drills: [gWavelength(), gRepetition(), gParity()],
  flashcards: [
    { id: 'fm2-1', front: 'Modulation', back: 'The message varies a carrier\'s amplitude (AM/ASK), frequency (FM/FSK) or phase (PM/PSK). QAM varies amplitude and phase together.' },
    { id: 'fm2-2', front: 'Why modulate?', back: 'Practical antenna sizes (λ = c/f; antenna ≈ λ/4) and many stations sharing the air on different carrier frequencies.' },
    { id: 'fm2-3', front: 'Transmitter chain', back: 'Formatter → source encoder → channel encoder → modulator.' },
    { id: 'fm2-4', front: 'Receiver chain', back: 'Demodulator (+ detection) → channel decoder → source decoder → formatter: the transmitter in reverse.' },
    { id: 'fm2-5', front: 'Source coding vs channel coding', back: 'Source coding removes redundancy (compression). Channel coding adds controlled redundancy (error detection/correction).' },
    { id: 'fm2-6', front: 'FDMA / TDMA / CDMA / OFDMA', back: 'Users separated by frequency / time slot / code / groups of sub-carriers.' },
    { id: 'fm2-7', front: '3× repetition code', back: 'Send each bit three times; majority vote corrects one flipped bit per group, at a third of the data rate.' },
    { id: 'fm2-8', front: 'Even parity', back: 'Add one bit so the number of 1s is even. Detects a single error, cannot correct it.' },
  ],
};
