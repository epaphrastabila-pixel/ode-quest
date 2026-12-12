// COE 261 · WORLD 5 — Signal Lab. Lecture 2 "Introduction to Signals, Systems and Transmission", slides 3–16:
// signals and systems, signal energy and power, dBW and dBm, and the five ways to classify signals.
// The slide-16 assignment (classifications of systems) is taught in full here so students can answer it.
import { gSignalKind, gEnergy, gDbm } from './gens.js';
const r = String.raw;

export default {
  id: 'm5', num: 5, name: 'Signal Lab', icon: '📈', color: '#8b5cf6',
  blurb: 'What a signal and a system really are, how strong a signal is (energy, power, dBW and dBm), and the five ways engineers classify signals.',
  source: 'COE 261 Lecture 2: Introduction to Signals, Systems and Transmission (slides 3–16)',
  levels: [
    {
      id: 'm5-1', type: 'quest', title: 'Signals and Systems', desc: 'Ordered information, and the things that process it.',
      steps: [
        { type: 'learn', html: r`<h3>What is a signal?</h3>
          <p>We usually think of signals as radio waves, TV broadcasts or audio. More generally:</p>
          <p class="hook">📊 <b>A signal is an ordered collection of information or data.</b></p>
          <p>“Ordered” is the key word: the values come in a sequence, usually one after another in <b>time</b>. In this course we are mainly interested in signals as a <b>function of time</b>, written $g(t)$ or $x(t)$.</p>
          <table class="ct"><tr><th>Signal</th><th>What is ordered</th></tr>
          <tr><td>The voltage in a circuit</td><td>Voltage at every instant</td></tr>
          <tr><td>The cedi–dollar exchange rate</td><td>Rate each day</td></tr>
          <tr><td>Traffic density on the Kumasi–Accra road</td><td>Cars per minute, hour after hour</td></tr>
          <tr><td>A diabetic patient's blood glucose</td><td>Readings through the day</td></tr>
          <tr><td>Weekly class attendance, monthly sales</td><td>One number per week or month</td></tr></table>
          <p>Notice that a signal does not have to be electrical. Anything that carries information as an ordered list of values is a signal.</p>` },
        { type: 'learn', html: r`<h3>What is a system?</h3>
          <p><b>A system is an entity that processes a set of signals (inputs) to give another set of signals (outputs).</b></p>
          <p style="text-align:center"><b>input signal $x(t)$ → [ SYSTEM ] → output signal $y(t)$</b></p>
          <p>A system can be built in two ways:</p>
          <ul><li><b>Hardware realization</b>: physical parts, electrical, mechanical, hydraulic and so on. Example: an amplifier made of transistors.</li>
          <li><b>Software realization</b>: a computer program that computes the output from the input. Example: the code in your phone that removes background noise from your voice.</li></ul>
          <p>Examples from the slide: a <b>radio receiver</b> (radio signal in → sound out), a <b>microphone</b> (sound in → voltage out), and even <b>national and global economies</b> (interest rates and prices in → growth and inflation out).</p>
          <div class="tip">Link to Lecture 1: every block in the communication model (transmitter, channel, receiver) is a system that turns one signal into another.</div>` },
        { type: 'mcq', q: 'Which of these is a <b>signal</b>?', options: ['Daily readings of a hospital patient\'s temperature', 'A radio receiver', 'A computer program that filters audio', 'A microphone'], answer: 0,
          why: [null, 'A radio receiver processes signals: it is a system.', 'A program that turns input data into output data is a system (software realization).', 'A microphone turns sound into voltage: a system.'], explain: 'A signal is the ordered information itself. A system is what processes it.' },
        { type: 'sort', q: 'Signal or system?', buckets: ['Signal', 'System'], items: [['The voltage across a speaker', 0], ['An FM radio set', 1], ['Monthly sales figures of a shop', 0], ['A noise-cancelling app', 1], ['The Ghanaian economy', 1], ['Exchange rates over a year', 0]], explain: 'Data ordered in time = signal. Something that takes signals in and gives signals out = system.' },
        { type: 'learn', html: r`<h3>Classifying systems (the slide 16 assignment)</h3>
          <p>The lecture asks: <i>what are the classifications of systems?</i> Here are the standard ones, each with a simple test.</p>
          <table class="ct"><tr><th>Classification</th><th>Test</th><th>Example</th></tr>
          <tr><td><b>Linear</b> vs <b>non-linear</b></td><td>Linear if doubling the input doubles the output and the response to two inputs added is the sum of the separate responses (superposition)</td><td>$y = 3x$ is linear; $y = x^2$ is not</td></tr>
          <tr><td><b>Time-invariant</b> vs <b>time-varying</b></td><td>Time-invariant if delaying the input just delays the output by the same amount: the system behaves the same today and tomorrow</td><td>A fixed resistor network is time-invariant; a circuit whose gain is turned up over time is time-varying</td></tr>
          <tr><td><b>Causal</b> vs <b>non-causal</b></td><td>Causal if the output now depends only on present and past inputs, never future ones</td><td>$y(t) = x(t-1)$ is causal; $y(t) = x(t+1)$ needs the future, so it is non-causal (only possible on recorded data)</td></tr>
          <tr><td><b>Memoryless (instantaneous)</b> vs <b>with memory (dynamic)</b></td><td>Memoryless if the output depends only on the input at the same instant</td><td>A resistor ($v = iR$) is memoryless; a capacitor's voltage depends on all past current, so it has memory</td></tr>
          <tr><td><b>Continuous-time</b> vs <b>discrete-time</b></td><td>Whether the signals it handles are continuous-time or discrete-time</td><td>An analog filter vs a program that processes samples</td></tr>
          <tr><td><b>Analog</b> vs <b>digital</b></td><td>Whether its signals are analog or digital</td><td>An AM radio vs a computer</td></tr>
          <tr><td><b>Stable</b> vs <b>unstable</b></td><td>Stable if every bounded (limited) input gives a bounded output (BIBO)</td><td>A normal amplifier is stable; a microphone too close to its own speaker howls louder and louder: unstable feedback</td></tr>
          <tr><td><b>Invertible</b> vs <b>non-invertible</b></td><td>Invertible if you can always recover the input from the output</td><td>$y = 2x$ is invertible; $y = x^2$ is not (both 3 and −3 give 9)</td></tr></table>` },
        { type: 'mcq', q: 'A system gives $y(t) = x(t)^2$. It is…', options: ['non-linear', 'linear', 'non-causal', 'time-varying'], answer: 0,
          why: [null, 'Double the input and the output becomes four times bigger, not twice: not linear.', 'It only uses the present input, so it is causal.', 'Nothing in it changes with time.'], explain: 'Test: input 2x gives (2x)² = 4x², not 2x². Superposition fails, so it is non-linear.' },
        { type: 'sort', q: 'Which property does each system have?', buckets: ['Causal', 'Non-causal'], items: [['y(t) = x(t − 2)', 0], ['y(t) = x(t + 1)', 1], ['y(t) = 5x(t)', 0], ['A filter that averages the next 3 seconds of input', 1], ['A thermostat reacting to the current temperature', 0]], explain: 'Causal systems only use the present and the past. Anything that needs future input is non-causal.' },
      ],
    },
    {
      id: 'm5-2', type: 'quest', title: 'Signal Strength: Energy, Power, dBm', desc: 'Joules, watts, and why engineers use decibels.',
      steps: [
        { type: 'learn', html: r`<h3>Signal energy</h3>
          <p>How “strong” is a signal? Imagine the signal $g(t)$ is a voltage applied across a <b>1 Ω resistor</b>. The power in the resistor at each instant is $v^2/R = g^2(t)$. Adding that up over all time gives the <b>signal energy</b>:</p>
          <p>$$E_g = \int_{-\infty}^{\infty} g^2(t)\,dt \qquad\Big(\text{or } \int |g(t)|^2dt \text{ if } g \text{ can be complex}\Big)$$</p>
          <div class="recipe"><b>Worked example</b><ol><li>A pulse is 2 V for 3 seconds and 0 at all other times.</li><li>$g^2 = 4$ during the pulse, 0 elsewhere.</li><li>$E_g = 4 \times 3 = 12$ J.</li></ol></div>
          <p>Units: energy in <b>joules (J)</b>.</p>` },
        { type: 'learn', html: r`<h3>Signal power</h3>
          <p>A signal that goes on forever (like a sine wave) has infinite energy, so energy stops being a useful comparison. Instead we take the <b>time average</b> of the energy: the <b>signal power</b>.</p>
          <p>$$P_g = \lim_{T\to\infty}\frac{1}{T}\int_{-T/2}^{T/2} |g(t)|^2\,dt$$</p>
          <p>Read it as: “add up $g^2$ over a window of length $T$, divide by $T$, and let the window grow forever.” Units: <b>watts (W)</b>.</p>
          <div class="recipe"><b>Useful result (beyond the slide)</b><ol><li>For a sinusoid $g(t) = A\cos(2\pi f t)$, the average of $\cos^2$ is $\tfrac12$.</li><li>So $P_g = A^2/2$. A 4 V sine wave has power $16/2 = 8$ W (into 1 Ω).</li></ol></div>` },
        { type: 'input', q: r`A pulse of 3 V lasting 2 s is applied across 1 Ω (zero elsewhere). Find its energy in joules.`, num: 18, tol: 0.01, prefix: r`$E_g =$`, show: '18 J', explain: r`$E_g = 3^2\times2 = 18$ J.`, hint: r`Square the voltage and multiply by the duration.` },
        { type: 'learn', html: r`<h3>Logarithmic power: dBW and dBm</h3>
          <p>Real signal powers range from kilowatts (a radio transmitter) to a millionth of a millionth of a watt (what your phone receives). Writing all those zeros is clumsy, so we use a <b>logarithmic scale</b>:</p>
          <p>$$P_{dBW} = 10\log_{10} P \qquad P_{dBm} = 30 + 10\log_{10} P \qquad (P \text{ in watts})$$</p>
          <ul><li><b>dBW</b> means “decibels relative to <b>1 W</b>”. 1 W = 0 dBW.</li><li><b>dBm</b> means “decibels relative to <b>1 mW</b>”. 1 mW = 0 dBm. Since 1 W = 1000 mW, dBm is always <b>30 more</b> than dBW.</li></ul>
          <div class="recipe"><b>Worked example (slide 6)</b><ol><li>$P = 10^{-6}$ W.</li><li>dBW: $10\log_{10}(10^{-6}) = 10\times(-6) = -60$ dBW.</li><li>dBm: $30 + (-60) = -30$ dBm.</li></ol></div>
          <div class="recipe"><b>Worked example (practice sheet)</b><ol><li>$P = 25$ mW $= 25\times10^{-3}$ W.</li><li>$10\log_{10}(0.025) = -16.02$ dBW.</li><li>$30 - 16.02 = 13.98$ dBm.</li></ol></div>
          <div class="tip">dBW and dBm are <b>absolute</b> powers. Plain dB is a <b>ratio</b> (a change). You will use that difference in the next world.</div>` },
        { type: 'input', q: r`Convert 1 W to dBm.`, num: 30, tol: 0.01, prefix: 'P =', show: '30 dBm', explain: r`$30 + 10\log_{10}1 = 30 + 0 = 30$ dBm.` },
        { type: 'mcq', q: r`A phone receives $10^{-9}$ W. In dBm that is…`, options: ['−60 dBm', '−90 dBm', '−30 dBm', '+60 dBm'], answer: 0, why: [null, '−90 is the value in dBW. Add 30 for dBm.', 'Check: 10·log10(10⁻⁹) = −90 dBW, then +30.', 'Tiny powers give negative decibels.'], explain: r`$10\log_{10}10^{-9} = -90$ dBW, and $-90 + 30 = -60$ dBm.` },
        gDbm(),
      ],
    },
    {
      id: 'm5-3', type: 'quest', title: 'Five Ways to Classify a Signal', desc: 'Time and amplitude, periodic, energy/power, deterministic/random.',
      steps: [
        { type: 'learn', html: r`<h3>Continuous-time vs discrete-time (the time axis)</h3>
          <ul><li><b>Continuous-time</b>: the signal has a value at <b>every</b> instant $t$. Example: an audio tape recording; the voltage from a microphone.</li>
          <li><b>Discrete-time</b>: the signal is specified only at separate instants $t = nT$ ($n$ = 0, 1, 2…; $T$ = spacing). Example: population counts each census; hourly temperature readings.</li></ul>
          <h3>Analog vs digital (the amplitude axis)</h3>
          <ul><li><b>Analog</b>: the amplitude can be <b>any value in a continuous range</b> (like 23.4718… °C).</li>
          <li><b>Digital</b>: the amplitude can take only a <b>finite number of values</b> (like 0/1, or the six faces of a dice).</li></ul>
          <div class="tip">⚠️ The slide warns: do not confuse these! Continuous/discrete is about <b>when</b> the signal has values (time). Analog/digital is about <b>which</b> values it can have (amplitude). Every signal gets one answer from each pair.</div>` },
        { type: 'learn', html: r`<h3>The four combinations (slides 10–11)</h3>
          <table class="ct"><tr><th></th><th>Analog (any amplitude)</th><th>Digital (finite amplitudes)</th></tr>
          <tr><th>Continuous-time</th><td>Speech</td><td>A motion sensor output (ON/OFF at every instant); <b>traffic lights</b> (always red, amber or green); a <b>telegraph</b> line (key up or down at every instant)</td></tr>
          <tr><th>Discrete-time</th><td>Hourly temperature readings (each reading can be any value)</td><td>Stock market closing prices; <b>roll of a dice</b> (one result per roll, 6 possible values); <b>text messages</b> (one character after another, from a finite alphabet)</td></tr></table>
          <p class="hook">🚦 Why are traffic lights continuous-time? At <i>every</i> moment the light is showing something. Why digital? It can only ever be one of three states.</p>` },
        { type: 'sort', q: 'Time axis: continuous-time or discrete-time?', buckets: ['Continuous-time', 'Discrete-time'], items: [['Voltage from a microphone', 0], ['Hourly temperature readings', 1], ['A traffic light', 0], ['Results of rolling a dice', 1], ['A telegraph line', 0], ['Weekly attendance figures', 1]], explain: 'Does it have a value at every instant (continuous) or only at separate moments (discrete)?' },
        { type: 'mcq', q: 'Hourly temperature readings are…', options: ['discrete-time, analog', 'continuous-time, analog', 'discrete-time, digital', 'continuous-time, digital'], answer: 0,
          why: [null, 'Readings exist only once an hour, not at every instant.', 'Each reading can be any temperature in a range, so the amplitude is analog.', 'Only once an hour, so not continuous-time.'], explain: 'Once an hour → discrete-time. Each reading can be any value → analog.' },
        gSignalKind(),
        { type: 'learn', html: r`<h3>Periodic vs aperiodic</h3>
          <p>A signal is <b>periodic</b> if there is a positive constant $T_0$ such that</p>
          <p>$$g(t) = g(t + T_0) \text{ for all } t.$$</p>
          <p>It repeats exactly every $T_0$ seconds forever. The smallest such $T_0$ is the <b>period</b>. Examples: a sine wave, a sawtooth (the slide shows one with period 2), the mains voltage (period 1/50 s = 20 ms in Ghana).</p>
          <p>A signal is <b>aperiodic</b> if no such finite $T_0$ exists. Example: a decaying exponential $2e^{-t/2}$, which only falls and never repeats; a single pulse; your speech.</p>` },
        { type: 'learn', html: r`<h3>Energy signals vs power signals</h3>
          <ul><li><b>Energy signal</b>: finite energy, $0 < E_g < \infty$. Its average power is then <b>zero</b> (finite energy spread over infinite time). Example: a single pulse.</li>
          <li><b>Power signal</b>: finite, non-zero power. Its energy is then <b>infinite</b>. Example: periodic signals such as a sine wave that runs forever.</li></ul>
          <p>So a signal <b>cannot be both</b>. Some signals are <b>neither</b>: a <b>ramp</b> $g(t) = t$ keeps growing, so both its energy and its power are infinite.</p>
          <div class="tip">Every signal generated in real life is an energy signal, because nothing runs for infinite time. A power signal is a mathematical model of something that runs “long enough”.</div>
          <h3>Deterministic vs random</h3>
          <ul><li><b>Deterministic</b>: completely described; its value at any instant is known with certainty. Example: $\sin(2\pi t)$.</li>
          <li><b>Random</b>: known only through probabilities and statistics (mean, distribution). Example: the number of KNUST shuttle arrivals at a stop in a given minute; noise.</li></ul>` },
        { type: 'sort', q: 'Classify each signal.', buckets: ['Periodic', 'Aperiodic'], items: [['The 50 Hz mains voltage', 0], ['A decaying exponential', 1], ['A sawtooth that repeats every 2 s', 0], ['A single 1-second pulse', 1], ['A recording of a lecture', 1]], explain: 'Periodic means it repeats exactly, forever, every T₀ seconds.' },
        { type: 'mcq', q: 'A sine wave that runs forever is…', options: ['a power signal', 'an energy signal', 'both an energy and a power signal', 'neither'], answer: 0, why: [null, 'It never ends, so its energy is infinite.', 'Impossible: finite energy means zero power, and finite power means infinite energy.', 'Its power is finite (A²/2), so it is a power signal.'], explain: 'Periodic signals have finite power and infinite energy.' },
        { type: 'mcq', q: 'The number of shuttle arrivals at the Brunei bus stop each minute is best described as…', options: ['random', 'deterministic', 'periodic', 'continuous-time analog'], answer: 0, why: [null, 'You cannot know the exact number in advance.', 'Arrivals do not repeat exactly.', 'It is a count per minute: discrete-time and digital.'], explain: 'We can only describe it with probabilities (average arrivals, distribution), so it is random.' },
        gEnergy(),
      ],
    },
    {
      id: 'm5-boss', type: 'boss', title: 'BOSS: The Waveform Warden', desc: '3 hearts. 75 s per question.', hearts: 3, time: 75,
      steps: [
        { type: 'mcq', q: 'A signal is…', options: ['an ordered collection of information or data', 'any electrical device', 'only a radio wave', 'something that processes inputs'], answer: 0, explain: 'Processing inputs is what a system does.' },
        { type: 'mcq', q: 'Traffic lights are…', options: ['continuous-time, digital', 'discrete-time, digital', 'continuous-time, analog', 'discrete-time, analog'], answer: 0, explain: 'A state at every instant (continuous-time), one of three values (digital).' },
        { type: 'mcq', q: 'A signal with finite energy has…', options: ['zero average power', 'infinite power', 'finite non-zero power', 'infinite energy'], answer: 0 },
        { type: 'mcq', q: 'The ramp $g(t) = t$ is…', options: ['neither an energy nor a power signal', 'an energy signal', 'a power signal', 'periodic'], answer: 0 },
        { type: 'mcq', q: '0 dBm equals…', options: ['1 mW', '1 W', '0 W', '30 W'], answer: 0 },
        { type: 'mcq', q: 'A system whose output depends on future inputs is…', options: ['non-causal', 'memoryless', 'linear', 'stable'], answer: 0 },
        gDbm(), gSignalKind(), gEnergy(),
      ],
    },
  ],
  drills: [gSignalKind(), gEnergy(), gDbm()],
  flashcards: [
    { id: 'fm5-1', front: 'Signal vs system', back: 'Signal: an ordered collection of information (usually vs time). System: processes input signals into output signals (hardware or software).' },
    { id: 'fm5-2', front: 'Signal energy', back: 'E = ∫ g²(t) dt (voltage across 1 Ω), in joules.' },
    { id: 'fm5-3', front: 'Signal power', back: 'P = lim (1/T) ∫ |g|² dt over [−T/2, T/2], in watts. Sinusoid of amplitude A: A²/2.' },
    { id: 'fm5-4', front: 'dBW and dBm', back: 'dBW = 10·log10(P); dBm = 30 + 10·log10(P), P in watts. 1 mW = 0 dBm; 1 W = 0 dBW = 30 dBm.' },
    { id: 'fm5-5', front: 'Continuous/discrete vs analog/digital', back: 'Continuous/discrete-time = the TIME axis. Analog/digital = the AMPLITUDE axis. Do not confuse them.' },
    { id: 'fm5-6', front: 'Periodic signal', back: 'g(t) = g(t + T₀) for all t, for some positive T₀. Otherwise aperiodic.' },
    { id: 'fm5-7', front: 'Energy vs power signal', back: 'Energy signal: finite energy (zero power). Power signal: finite power (infinite energy). Never both; a ramp is neither.' },
    { id: 'fm5-8', front: 'Deterministic vs random', back: 'Deterministic: value known exactly at every instant (sine). Random: known only statistically (noise, shuttle arrivals).' },
    { id: 'fm5-9', front: 'Classifications of systems', back: 'Linear/non-linear, time-invariant/varying, causal/non-causal, memoryless/with memory, continuous/discrete-time, analog/digital, stable/unstable, invertible.' },
  ],
};
