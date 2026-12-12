// COE 261 generated practice: fresh numbers or scenarios every time, answers computed here, never typed in.
// Each generator only asks about ideas that its world teaches first (see the learn steps in m1…m4).
import { pick, int, shuffle, mcq } from '../../engine/discrete.js';

const C = 3e8; // speed of light in air / free space, m/s
const nice = (x, d = 3) => +(+x).toPrecision(d);
/** LaTeX number in engineering style: 2.5\times10^{-6} */
export const sci = (x, d = 3) => {
  if (x === 0) return '0';
  const e = Math.floor(Math.log10(Math.abs(x)));
  if (e >= -2 && e <= 4) return String(nice(x, d));
  return `${nice(x / 10 ** e, d)}\\times10^{${e}}`;
};
const num = (q, ans, show, explain, extra = {}) => ({ type: 'input', q, num: ans, rel: 0.02, show, explain, hint: 'Answers within 2 % are accepted. Scientific notation like 2.5e-6 or 2.5*10^-6 works.', ...extra });

// ---------- World 1: the blocks of a communication system ----------
const ROLES = ['source', 'input transducer', 'transmitter', 'channel', 'receiver', 'output transducer', 'destination'];
const ROLE_NAME = { source: 'the <b>source</b> (where the message starts)', 'input transducer': 'the <b>input transducer</b>', transmitter: 'the <b>transmitter</b>', channel: 'the <b>channel</b>', receiver: 'the <b>receiver</b>', 'output transducer': 'the <b>output transducer</b>', destination: 'the <b>destination</b>' };
const SYSTEMS = [
  ['a Joy FM breakfast show heard on a car radio', ['the presenter speaking in the studio', 'the studio microphone', 'the FM transmitter on the station\'s mast', 'radio waves travelling through the air', 'the tuner and demodulator inside the car radio', 'the car\'s loudspeaker', 'the driver listening']],
  ['a WhatsApp video call from Kumasi to Tamale', ['the caller talking and waving', 'the caller\'s phone microphone and camera', 'the caller\'s phone: codec, encryption, coding and modulation', 'the radio links and the mobile network between the two phones', 'the other phone demodulating, decoding and decrypting', 'the other phone\'s earpiece and screen', 'the friend in Tamale']],
  ['GTV news watched on a TV set', ['the newsreader in the studio', 'the studio camera and microphone', 'the TV broadcast transmitter', 'the radio path from the mast to your roof antenna', 'the tuner and decoder in the TV set', 'the TV screen and speaker', 'the viewer in the living room']],
  ['a song played from your phone to Bluetooth earbuds', ['the music file on the phone', 'none: the song is already electrical data (no input transducer needed)', 'the phone\'s Bluetooth radio', 'the short radio path between the phone and your ears', 'the Bluetooth receiver chip in the earbuds', 'the tiny speakers in the earbuds', 'you, listening']],
  ['a lecturer\'s announcement typed and sent by email', ['the lecturer composing the announcement', 'the keyboard', 'the laptop\'s network card and Wi-Fi radio', 'the Wi-Fi link, the Internet and the server', 'your phone\'s Wi-Fi or mobile receiver', 'your phone\'s display', 'you, reading it']],
];
export const gBlock = () => ({ type: 'gen', make: (rand) => {
  const [sys, parts] = pick(rand, SYSTEMS);
  const usable = ROLES.map((role, i) => ({ role, i })).filter(({ i }) => !parts[i].startsWith('none'));
  const { role, i } = pick(rand, usable);
  const wrongs = shuffle(rand, parts.filter((p, j) => j !== i && !p.startsWith('none'))).slice(0, 3);
  return mcq(`Think about ${sys}. Which part plays ${ROLE_NAME[role]}?`, parts[i], wrongs,
    { explain: `Walk the chain in order: source → input transducer → transmitter → channel → receiver → output transducer → destination. Here: ${ROLES.map((r, j) => `<b>${r}</b>: ${parts[j]}`).join('; ')}.` });
} });

// ---------- World 2: wavelength, repetition code, parity ----------
const FREQS = [
  ['an FM radio station broadcasting on 104.3 MHz', 104.3e6], ['an FM station on 88.7 MHz', 88.7e6], ['an AM radio station on 540 kHz', 540e3],
  ['a GSM phone signal at 900 MHz', 900e6], ['a 4G signal at 1800 MHz', 1.8e9], ['Wi-Fi at 2.4 GHz', 2.4e9], ['Wi-Fi at 5 GHz', 5e9],
];
const hz = (f) => (f >= 1e9 ? `${nice(f / 1e9)}\\ \\text{GHz}` : f >= 1e6 ? `${nice(f / 1e6)}\\ \\text{MHz}` : `${nice(f / 1e3)}\\ \\text{kHz}`);
export const gWavelength = () => ({ type: 'gen', make: (rand) => {
  const [what, f] = pick(rand, FREQS), lam = C / f, quarter = rand() < 0.5;
  if (!quarter) return num(`Find the wavelength $\\lambda$ of ${what}. Use $c = 3\\times10^8$ m/s. Answer in metres.`, lam, `$${sci(lam)}$ m`,
    `$\\lambda = \\dfrac{c}{f} = \\dfrac{3\\times10^8}{${sci(f)}} = ${sci(lam)}$ m.`);
  return num(`A simple antenna is about a <b>quarter</b> of a wavelength long. How long (in metres) is a quarter-wave antenna for ${what}? Use $c = 3\\times10^8$ m/s.`, lam / 4, `$${sci(lam / 4)}$ m`,
    `First $\\lambda = c/f = 3\\times10^8 / ${sci(f)} = ${sci(lam)}$ m, then $\\lambda/4 = ${sci(lam / 4)}$ m.`);
} });

const bits = (rand, n) => Array.from({ length: n }, () => (rand() < 0.5 ? 1 : 0));
export const gRepetition = () => ({ type: 'gen', make: (rand) => {
  const n = int(rand, 2, 3), data = bits(rand, n);
  // each bit is sent three times; flip at most one bit per group so the decoder recovers the data
  const rx = data.map((b) => { const g = [b, b, b]; if (rand() < 0.7) g[int(rand, 0, 2)] ^= 1; return g; });
  const decoded = rx.map((g) => (g.reduce((a, x) => a + x, 0) >= 2 ? 1 : 0)).join('');
  const others = new Set(); while (others.size < 3) { const o = bits(rand, n).join(''); if (o !== decoded) others.add(o); }
  return mcq(`A <b>3× repetition code</b> sends every data bit three times. The receiver gets the groups <code>${rx.map((g) => g.join('')).join(' ')}</code>. What data does the majority-vote decoder output?`,
    `<code>${decoded}</code>`, [...others].map((o) => `<code>${o}</code>`),
    { explain: `Take each group of three and keep the bit that appears at least twice: ${rx.map((g) => `${g.join('')} → ${g.reduce((a, x) => a + x, 0) >= 2 ? 1 : 0}`).join(', ')}. One flipped bit per group is corrected.` });
} });

export const gParity = () => ({ type: 'gen', make: (rand) => {
  const w = bits(rand, 7), ones = w.reduce((a, x) => a + x, 0), p = ones % 2;
  return num(`Even parity: the sender adds one bit so the total number of 1s is <b>even</b>. What parity bit is added to <code>${w.join('')}</code>? (Type 0 or 1.)`, p, String(p),
    `<code>${w.join('')}</code> has ${ones} one${ones === 1 ? '' : 's'}. ${p ? 'That is odd, so the parity bit is 1 to make it even.' : 'That is already even, so the parity bit is 0.'}`, { rel: 0, tol: 0.01, hint: 'Count the 1s.' });
} });

// ---------- World 3: modes, duplex, delay ----------
const DUPLEX = [
  ['A soldier presses the button on a walkie-talkie to speak, then releases it to listen.', 'Half-duplex'],
  ['Two friends talk and laugh over each other on an MTN phone call.', 'Full-duplex'],
  ['Your phone receives GPS signals from satellites to find your location.', 'Simplex'],
  ['A family watches a football match on a TV broadcast.', 'Simplex'],
  ['A taxi driver and the dispatcher use a two-way radio, saying "over" when they finish.', 'Half-duplex'],
  ['A student and lecturer discuss a project over a Zoom video call.', 'Full-duplex'],
  ['A road-side screen shows adverts sent from a control room; nothing is ever sent back.', 'Simplex'],
];
export const gDuplex = () => ({ type: 'gen', make: (rand) => {
  const [s, a] = pick(rand, DUPLEX);
  const why = { Simplex: 'Information only ever flows one way.', 'Half-duplex': 'Both sides can send, but only one at a time: they take turns.', 'Full-duplex': 'Both sides send at the same time.' };
  return mcq(`${s} Which transmission method is this?`, a, ['Simplex', 'Half-duplex', 'Full-duplex'].filter((x) => x !== a), { explain: why[a] });
} });

const MODES = [
  ['A Citi FM news bulletin reaches every radio tuned to the station.', 'Broadcast'],
  ['You phone your sister.', 'Point-to-point'],
  ['A TV channel is streamed over IPTV only to the households that subscribed to it.', 'Multicast'],
  ['You send an email to one lecturer.', 'Point-to-point'],
  ['GPS satellites transmit timing signals to every receiver on Earth that can hear them.', 'Broadcast'],
  ['A university streams a graduation ceremony only to a selected list of registered viewers, who just watch.', 'Multicast'],
];
export const gMode = () => ({ type: 'gen', make: (rand) => {
  const [s, a] = pick(rand, MODES);
  const why = { Broadcast: 'One sender, every receiver in range (1 → all).', 'Point-to-point': 'One sender, one receiver (1 → 1).', Multicast: 'One sender, a selected group only (1 → group).' };
  return mcq(`${s} Which communication mode is this?`, a, ['Point-to-point', 'Broadcast', 'Multicast'].filter((x) => x !== a), { explain: why[a] });
} });

const LINKS = [
  ['a call relayed by a geostationary satellite: up 35,786 km and back down 35,786 km, at the speed of light', 71572e3, 3e8],
  ['a fibre cable from Accra to London, about 5,100 km long (light in glass travels at about $2\\times10^8$ m/s)', 5100e3, 2e8],
  ['a fibre link from Kumasi to Accra, about 250 km (light in glass: $2\\times10^8$ m/s)', 250e3, 2e8],
  ['a radio signal from the Earth to the Moon, 384,400 km away, at the speed of light', 384400e3, 3e8],
  ['an undersea fibre from Accra to Cape Town, about 6,000 km (light in glass: $2\\times10^8$ m/s)', 6000e3, 2e8],
];
export const gDelay = () => ({ type: 'gen', make: (rand) => {
  const [what, d, v] = pick(rand, LINKS), ms = (d / v) * 1000, ok = ms < 150;
  return num(`Find the one-way <b>propagation delay</b> in milliseconds for ${what}.`, ms, `$${nice(ms, 4)}$ ms`,
    `Delay $= \\dfrac{\\text{distance}}{\\text{speed}} = \\dfrac{${sci(d)}}{${sci(v)}} = ${sci(d / v)}$ s $= ${nice(ms, 4)}$ ms. That is ${ok ? 'below' : 'above'} the 150 ms one-way limit for comfortable voice${ok ? '' : ', so callers would notice it and talk over each other'}.`);
} });

// ---------- World 4: sampling, decibels, decisions, bit errors ----------
export const gBitRate = () => ({ type: 'gen', make: (rand) => {
  const fmax = pick(rand, [3.4, 4, 5, 8, 10, 15, 20]), n = pick(rand, [8, 10, 12, 16]), fs = 2 * fmax, R = fs * n;
  if (rand() < 0.5) return num(`A signal whose highest frequency is ${fmax} kHz is sampled at the <b>minimum</b> (Nyquist) rate and each sample is coded with ${n} bits. Find the bit rate in kb/s.`, R, `$${nice(R, 4)}$ kb/s`,
    `Minimum sampling rate $f_s = 2f_{max} = 2\\times${fmax} = ${nice(fs, 4)}$ kHz. Bit rate $R = f_s \\times n = ${nice(fs, 4)}\\times${n} = ${nice(R, 4)}$ kb/s.`);
  return num(`A quantizer uses ${n} bits per sample. How many different levels can it represent?`, 2 ** n, `$${2 ** n}$`, `$n$ bits give $2^n$ levels: $2^{${n}} = ${2 ** n}$.`, { rel: 0, tol: 0.5, hint: 'Levels = 2 to the power of the number of bits.' });
} });

export const gDecibel = () => ({ type: 'gen', make: (rand) => {
  if (rand() < 0.5) {
    const ratio = pick(rand, [2, 10, 20, 50, 100, 200, 1000, 5000, 1e4, 1e5]), db = 10 * Math.log10(ratio);
    return num(`The signal power is ${sci(ratio)} times the noise power. Find the SNR in dB.`, db, `$${nice(db, 4)}$ dB`,
      `$\\text{SNR}_{dB} = 10\\log_{10}\\dfrac{S}{N} = 10\\log_{10}(${sci(ratio)}) = ${nice(db, 4)}$ dB.`, { rel: 0.01 });
  }
  const db = pick(rand, [3, 10, 13, 20, 23, 30, 40]), ratio = 10 ** (db / 10);
  return num(`A link has an SNR of ${db} dB. How many times stronger is the signal power than the noise power?`, ratio, `$${sci(ratio)}$`,
    `$\\dfrac{S}{N} = 10^{\\text{dB}/10} = 10^{${db}/10} = ${sci(ratio)}$.`);
} });

export const gThreshold = () => ({ type: 'gen', make: (rand) => {
  const V = pick(rand, [1, 3.3, 5]), th = V / 2, n = 5, sent = bits(rand, n);
  // noise moves each sample but (in this question) never past the threshold
  const rx = sent.map((b) => +(b ? V - rand() * (V * 0.45) : rand() * (V * 0.45)).toFixed(2));
  const out = sent.join(''), others = new Set(); while (others.size < 3) { const o = bits(rand, n).join(''); if (o !== out) others.add(o); }
  return mcq(`A digital link sends 0 V for a 0 and ${V} V for a 1. The receiver's decision threshold is ${th} V. The noisy samples arrive as <b>${rx.join(' V, ')} V</b>. Which bits does the receiver decide?`,
    `<code>${out}</code>`, [...others].map((o) => `<code>${o}</code>`), { explain: `Compare each sample with ${th} V: above → 1, below → 0. ${rx.map((x) => `${x} → ${x > th ? 1 : 0}`).join(', ')}. The noise changed the voltages but not the decisions, so the bits are recovered exactly.` });
} });

export const gBER = () => ({ type: 'gen', make: (rand) => {
  const errs = int(rand, 1, 9) * pick(rand, [1, 10]), total = pick(rand, [1e5, 1e6, 1e7, 5e6, 2e6]), pb = errs / total;
  return num(`A receiver checked ${sci(total)} bits and found ${errs} of them were wrong. Estimate the bit error probability $P_b$.`, pb, `$${sci(pb)}$`,
    `$P_b \\approx \\dfrac{\\text{bits in error}}{\\text{bits sent}} = \\dfrac{${errs}}{${sci(total)}} = ${sci(pb)}$.`);
} });

// ================= Lecture 2: signals, decibels, impairments =================
const lg = Math.log10, l2 = Math.log2;
const pw = (w) => (w >= 1 ? `${nice(w)}\\ \\text{W}` : w >= 1e-3 ? `${nice(w * 1e3)}\\ \\text{mW}` : w >= 1e-6 ? `${nice(w * 1e6)}\\ \\mu\\text{W}` : `${nice(w * 1e9)}\\ \\text{nW}`);

const KINDS = [
  ['the voltage from a microphone while someone speaks', 'Continuous-time, analog'], ['an ECG trace of a heartbeat', 'Continuous-time, analog'],
  ['hourly temperature readings at the KNUST weather station', 'Discrete-time, analog'], ['the exact rainfall recorded each day', 'Discrete-time, analog'],
  ['a traffic light (red, amber or green at every instant)', 'Continuous-time, digital'], ['a motion sensor that is either ON or OFF at every instant', 'Continuous-time, digital'],
  ['the result of each roll of a dice', 'Discrete-time, digital'], ['weekly class attendance counts', 'Discrete-time, digital'], ['the characters of a text message', 'Discrete-time, digital'],
];
export const gSignalKind = () => ({ type: 'gen', make: (rand) => {
  const [s, a] = pick(rand, KINDS);
  return mcq(`Classify ${s}.`, a, ['Continuous-time, analog', 'Discrete-time, analog', 'Continuous-time, digital', 'Discrete-time, digital'].filter((x) => x !== a),
    { explain: 'Two separate questions. <b>Time axis</b>: is there a value at every instant (continuous-time) or only at separate instants (discrete-time)? <b>Amplitude axis</b>: can the value be anything in a range (analog) or only one of a finite set (digital)?' });
} });

export const gEnergy = () => ({ type: 'gen', make: (rand) => {
  const A = pick(rand, [1, 2, 3, 5, 10]);
  if (rand() < 0.5) {
    const T = pick(rand, [0.5, 1, 2, 3, 4]), E = A * A * T;
    return num(`A rectangular pulse of ${A} V lasting ${T} s is applied across a 1 Ω resistor (zero at all other times). Find its energy $E_g$ in joules.`, E, `$${nice(E)}$ J`,
      `$E_g = \\int g^2(t)\\,dt = ${A}^2 \\times ${T} = ${nice(E)}$ J. Finite energy, so it is an <b>energy signal</b> (its average power over all time is 0).`);
  }
  const P = (A * A) / 2;
  return num(`A sine wave $g(t) = ${A}\\cos(2\\pi f t)$ V runs forever across a 1 Ω resistor. Find its average power $P_g$ in watts.`, P, `$${nice(P)}$ W`,
    `For a sinusoid of amplitude $A$, $P = A^2/2 = ${A}^2/2 = ${nice(P)}$ W. It lasts forever, so its energy is infinite: a <b>power signal</b>.`);
} });

export const gDbm = () => ({ type: 'gen', make: (rand) => {
  const P = pick(rand, [1, 2, 5, 10, 20, 25, 50, 100, 200, 500]) * pick(rand, [1e-6, 1e-3, 1]), dBW = 10 * lg(P), dBm = dBW + 30, k = int(rand, 0, 2);
  if (k === 0) return num(`Express $P = ${pw(P)}$ in <b>dBm</b>.`, dBm, `$${nice(dBm, 4)}$ dBm`, `$P_{dBm} = 30 + 10\\log_{10}P_{W} = 30 + 10\\log_{10}(${sci(P)}) = ${nice(dBm, 4)}$ dBm.`, { rel: undefined, tol: 0.05, hint: 'dBm = 30 + 10·log10(P in watts). Two decimals are fine.' });
  if (k === 1) return num(`Express $P = ${pw(P)}$ in <b>dBW</b>.`, dBW, `$${nice(dBW, 4)}$ dBW`, `$P_{dBW} = 10\\log_{10}P_{W} = 10\\log_{10}(${sci(P)}) = ${nice(dBW, 4)}$ dBW. (dBm is always 30 more: ${nice(dBm, 4)} dBm.)`, { rel: undefined, tol: 0.05, hint: 'dBW = 10·log10(P in watts).' });
  return num(`A power is ${nice(dBm, 4)} dBm. What is it in <b>milliwatts</b>?`, P * 1e3, `$${sci(P * 1e3)}$ mW`, `$P_{mW} = 10^{\\text{dBm}/10} = 10^{${nice(dBm, 4)}/10} = ${sci(P * 1e3)}$ mW.`);
} });

export const gPowerDb = () => ({ type: 'gen', make: (rand) => {
  const k = int(rand, 0, 3);
  if (k === 0) {
    const [txt, ratio] = pick(rand, [['reduced to one-half', 0.5], ['reduced to one-quarter', 0.25], ['reduced to one-tenth', 0.1], ['increased 10 times', 10], ['increased 100 times', 100], ['doubled', 2], ['reduced to 90 %', 0.9], ['reduced to 1 %', 0.01]]), db = 10 * lg(ratio);
    return num(`A signal's power is ${txt} as it passes through a system. Find the change in dB (negative for a loss).`, db, `$${nice(db, 3)}$ dB`, `$10\\log_{10}\\dfrac{P_2}{P_1} = 10\\log_{10}(${ratio}) = ${nice(db, 3)}$ dB. ${db < 0 ? 'Negative: attenuation.' : 'Positive: gain.'}`, { rel: undefined, tol: 0.05 });
  }
  if (k === 1) {
    const P1 = pick(rand, [1, 2, 5, 10, 20, 100]), db = pick(rand, [-3, -6, -10, -20, 3, 10, 20]), P2 = P1 * 10 ** (db / 10);
    return num(`A ${P1} W signal passes through a stage with ${db > 0 ? 'a gain' : 'an attenuation'} of ${db} dB. What is the output power in watts?`, P2, `$${sci(P2)}$ W`, `$P_2 = P_1 \\times 10^{\\text{dB}/10} = ${P1}\\times10^{${db}/10} = ${sci(P2)}$ W.`);
  }
  if (k === 2) {
    const parts = Array.from({ length: int(rand, 3, 4) }, (_, i) => (i % 2 ? pick(rand, [5, 7, 10, 12]) : -pick(rand, [2, 3, 4, 6]))), tot = parts.reduce((a, b) => a + b, 0);
    return num(`A signal passes, in turn, through stages of ${parts.map((p) => `${p > 0 ? '+' : ''}${p} dB`).join(', ')}. What is the overall change in dB?`, tot, `$${tot}$ dB`, `In a cascade, decibels simply add: ${parts.join(' + ').replace(/\+ -/g, '− ')} = ${tot} dB.`, { rel: undefined, tol: 0.01 });
  }
  const loss = pick(rand, [0.2, 0.3, 0.5, 1, 2]), km = pick(rand, [2, 5, 10, 20]), P1 = pick(rand, [1, 2, 5, 10]), tot = -loss * km, P2 = P1 * 10 ** (tot / 10);
  return num(`A cable loses ${loss} dB/km. The signal enters with ${P1} mW. What is its power after ${km} km, in mW?`, P2, `$${nice(P2)}$ mW`, `Total loss $= ${km}\\times(-${loss}) = ${nice(tot)}$ dB. $P_2 = ${P1}\\times10^{${nice(tot)}/10} = ${nice(P2)}$ mW.`);
} });

export const gSnr = () => ({ type: 'gen', make: (rand) => {
  const S = pick(rand, [1, 2, 5, 10, 20, 50, 100, 200]) * 1e-3, n = pick(rand, [1, 2, 4, 5, 10]), N1 = pick(rand, [1, 2, 5]) * pick(rand, [1e-6, 1e-9]), N = n * N1, snr = S / N, db = 10 * lg(snr);
  return num(`A signal of $${pw(S)}$ passes through ${n > 1 ? `${n} devices, each adding` : 'one device that adds'} $${pw(N1)}$ of noise. Find $\\text{SNR}_{dB}$.`, db, `$${nice(db, 4)}$ dB`,
    `Total noise $= ${n}\\times${pw(N1)} = ${pw(N)}$. $\\text{SNR} = ${sci(S)}/${sci(N)} = ${sci(snr)}$, so $\\text{SNR}_{dB} = 10\\log_{10}(${sci(snr)}) = ${nice(db, 4)}$ dB.`, { rel: undefined, tol: 0.05 });
} });

// ================= Lecture 3: information and entropy =================
export const H = (ps, base = 2) => -ps.reduce((a, p) => a + (p > 0 ? p * Math.log(p) : 0), 0) / Math.log(base);
const frac = (p) => { for (const d of [2, 4, 8, 16, 32]) { const n = Math.round(p * d); if (Math.abs(n / d - p) < 1e-9) return `\\tfrac{${n}}{${d}}`; } return String(p); };

export const gSelfInfo = () => ({ type: 'gen', make: (rand) => {
  const p = pick(rand, [0.5, 0.25, 0.125, 0.1, 0.9, 0.2, 0.05, 0.01, 0.75, 0.3]);
  const [ev] = pick(rand, [['It rains in Kumasi today'], ['The shuttle arrives on time'], ['A student scores an A'], ['The ECG light goes off tonight']]);
  if (rand() < 0.8) return num(`The event “${ev}” has probability ${p}. How much information (in <b>bits</b>) do you get when you learn it happened?`, l2(1 / p), `$${nice(l2(1 / p), 4)}$ bits`,
    `$I = \\log_2\\dfrac{1}{p} = \\log_2\\dfrac{1}{${p}} = ${nice(l2(1 / p), 4)}$ bits. ${p >= 0.5 ? 'A likely event carries little information.' : 'An unlikely event is a surprise, so it carries more information.'}`, { rel: 0.01 });
  return num(`An event has probability ${p}. Find its self-information in <b>Hartleys</b> (base-10 logarithm).`, lg(1 / p), `$${nice(lg(1 / p), 4)}$ Hartleys`, `$I = \\log_{10}(1/${p}) = ${nice(lg(1 / p), 4)}$ Hartleys. (Base 2 gives bits, base $e$ gives nats.)`, { rel: 0.01 });
} });

function randDist(rand) {
  if (rand() < 0.5) return pick(rand, [[0.5, 0.25, 0.25], [0.25, 0.125, 0.5, 0.125], [0.5, 0.25, 0.125, 0.125], [0.25, 0.25, 0.25, 0.25], [0.5, 0.5], [0.5, 0.125, 0.125, 0.125, 0.125]]);
  const k = int(rand, 2, 5), parts = Array(k).fill(1); for (let i = k; i < 20; i++) parts[int(rand, 0, k - 1)]++;
  return parts.map((n) => n / 20);
}
export const gEntropy = () => ({ type: 'gen', make: (rand) => {
  const ps = randDist(rand), h = H(ps), names = 'ABCDE'.slice(0, ps.length).split('');
  return num(`A memoryless source emits ${names.join(', ')} with probabilities ${ps.map((p, i) => `$P(${names[i]}) = ${frac(p)}$`).join(', ')}. Find the entropy $H$ in bits per symbol.`, h, `$${nice(h, 4)}$ bits`,
    `$H = -\\sum p_i\\log_2 p_i = ${ps.map((p) => `${frac(p)}\\log_2\\frac{1}{${frac(p).replace(/\\tfrac\{(\d+)\}\{(\d+)\}/, '$1/$2')}}`).join(' + ')}$<br>$= ${ps.map((p) => nice(p * l2(1 / p), 3)).join(' + ')} = ${nice(h, 4)}$ bits. The maximum for ${ps.length} symbols is $\\log_2 ${ps.length} = ${nice(l2(ps.length), 4)}$ bits.`, { rel: 0.01 });
} });

export const gBinaryEntropy = () => ({ type: 'gen', make: (rand) => {
  const p = pick(rand, [0.5, 0.1, 0.9, 0.2, 0.25, 0.3, 0.4, 0.05, 0.75]), h = H([p, 1 - p]);
  return num(`A binary source sends 1 with probability $p = ${p}$ and 0 otherwise. Find $H(p)$ in bits.`, h, `$${nice(h, 4)}$ bits`,
    `$H(p) = p\\log_2\\frac1p + (1-p)\\log_2\\frac1{1-p} = ${p}\\log_2\\frac1{${p}} + ${nice(1 - p)}\\log_2\\frac1{${nice(1 - p)}} = ${nice(h, 4)}$ bits. ${p === 0.5 ? 'This is the maximum: 1 bit when $p = q = 0.5$.' : 'Less than 1 bit, because one outcome is more predictable.'}`, { rel: 0.01 });
} });

// ================= Lecture 4: codes and compression =================
export const isPrefixFree = (cw) => cw.every((a, i) => cw.every((b, j) => i === j || !b.startsWith(a)));
const CODE_SETS = [
  [['0', '10', '110', '111'], 'Prefix-free (instantaneous)'], [['00', '01', '10', '11'], 'Prefix-free (instantaneous)'], [['1', '01', '001', '000'], 'Prefix-free (instantaneous)'], [['00', '010', '011', '1'], 'Prefix-free (instantaneous)'],
  [['0', '01', '011'], 'Uniquely decodable, but not prefix-free'], [['0', '01', '011', '0111'], 'Uniquely decodable, but not prefix-free'], [['1', '10', '100'], 'Uniquely decodable, but not prefix-free'],
  [['0', '1', '01'], 'Non-singular, but not uniquely decodable'], [['0', '1', '10'], 'Non-singular, but not uniquely decodable'], [['1', '0', '11', '00'], 'Non-singular, but not uniquely decodable'],
  [['0', '1', '1'], 'Singular'], [['10', '0', '10'], 'Singular'],
];
const CODE_WHY = {
  'Prefix-free (instantaneous)': 'No codeword is the beginning of another, so each codeword ends the moment you read its last bit.',
  'Uniquely decodable, but not prefix-free': 'Every codeword starts with the same marker bit, so a new codeword is recognised when the next marker arrives. But one codeword is the start of another, so you must look ahead: not instantaneous.',
  'Non-singular, but not uniquely decodable': 'All codewords differ, but some string of bits can be split in two different ways (for example 01 could be one symbol or two).',
  Singular: 'Two different symbols share the same codeword, so even a single symbol cannot be decoded.',
};
export const gCodeType = () => ({ type: 'gen', make: (rand) => {
  const [cw, a] = pick(rand, CODE_SETS), letters = 'ABCD';
  return mcq(`Classify the code ${cw.map((c, i) => `${letters[i]} = <code>${c}</code>`).join(', ')}.`, a, Object.keys(CODE_WHY).filter((x) => x !== a), { explain: CODE_WHY[a] });
} });

export const gKraft = () => ({ type: 'gen', make: (rand) => {
  const n = int(rand, 3, 5), ls = Array.from({ length: n }, () => int(rand, 1, 4)).sort((a, b) => a - b), s = ls.reduce((a, l) => a + 2 ** -l, 0), ok = s <= 1 + 1e-12;
  return { type: 'mcq', q: `Can a binary <b>prefix-free</b> code have codeword lengths ${ls.join(', ')}?`, options: ['Yes', 'No'], answer: ok ? 0 : 1, keep: true,
    explain: `Kraft: $\\sum 2^{-l_i} = ${ls.map((l) => `2^{-${l}}`).join(' + ')} = ${nice(s, 4)}$. ${ok ? 'That is at most 1, so such a prefix-free code exists.' : 'That is more than 1, so no prefix-free code can have these lengths.'}` };
} });

export const gExpectedLength = () => ({ type: 'gen', make: (rand) => {
  const ps = randDist(rand).slice().sort((a, b) => b - a), ls = ps.map((p) => Math.ceil(l2(1 / p) - 1e-9)), L = ps.reduce((a, p, i) => a + p * ls[i], 0);
  return num(`A source has probabilities ${ps.map(frac).map((f) => `$${f}$`).join(', ')}, and the code gives them codeword lengths ${ls.join(', ')} bits. Find the expected length $L$ in bits per symbol.`, L, `$${nice(L, 4)}$ bits`,
    `$L = \\sum p_i l_i = ${ps.map((p, i) => `${frac(p)}(${ls[i]})`).join(' + ')} = ${nice(L, 4)}$ bits. Compare: the entropy is $${nice(H(ps), 4)}$ bits, and $H \\le L < H + 1$ as the source coding theorem says.`, { rel: 0.01 });
} });

const CAFE = { A: '100', B: '010', C: '101', D: '011', 'É': '00', F: '11' };
export const gTreeDecode = () => ({ type: 'gen', make: (rand) => {
  const ks = Object.keys(CAFE), word = Array.from({ length: int(rand, 3, 4) }, () => pick(rand, ks)).join(''), bitsStr = [...word].map((c) => CAFE[c]).join('');
  const others = new Set(); while (others.size < 3) { const w = Array.from({ length: word.length }, () => pick(rand, ks)).join(''); if (w !== word) others.add(w); }
  return mcq(`Using the code A = 100, B = 010, C = 101, D = 011, É = 00, F = 11, decode <code>${bitsStr}</code>.`, word, [...others],
    { explain: `It is prefix-free, so read left to right and cut as soon as a codeword matches: ${[...word].map((c) => `<code>${CAFE[c]}</code> → ${c}`).join(', ')}.` });
} });
