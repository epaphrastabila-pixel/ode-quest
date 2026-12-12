// COE 261 · WORLD 3 — Broadcast Heights. Lecture 1 slides 16–18: communication modes (point-to-point, broadcast,
// multicast), transmission methods (simplex, half-duplex, full-duplex) and time constraints (real-time,
// non-real-time, streaming). Propagation delay (distance ÷ speed) is taught as an extra worked example.
import { gDuplex, gMode, gDelay } from './gens.js';
const r = String.raw;

export default {
  id: 'm3', num: 3, name: 'Broadcast Heights', icon: '📡', color: '#f59e0b',
  blurb: 'Who talks to whom (point-to-point, broadcast, multicast), which way the signal flows (simplex, half- and full-duplex), and how fast it has to arrive.',
  source: 'COE 261 Lecture 1: Introduction to Communication Systems (slides 16–18)',
  levels: [
    {
      id: 'm3-1', type: 'quest', title: 'Who Talks to Whom?', desc: 'Point-to-point, broadcast and multicast.',
      steps: [
        { type: 'learn', html: r`<h3>Three communication modes</h3>
          <p>A <b>communication mode</b> describes how many receivers one sender reaches.</p>
          <table class="ct"><tr><th>Mode</th><th>Pattern</th><th>What it means</th><th>Examples</th></tr>
          <tr><td><b>Point-to-point</b></td><td>1 → 1</td><td>One sender, one receiver. Usually two-way: the receiver can answer.</td><td>A phone call, an email to one person</td></tr>
          <tr><td><b>Broadcast</b></td><td>1 → all</td><td>One sender, <b>every</b> receiver in range. Usually one-way.</td><td>FM radio, TV, GPS satellites</td></tr>
          <tr><td><b>Multicast</b></td><td>1 → group</td><td>One sender, a <b>selected group</b> of receivers only. In the slide's model, receivers cannot respond.</td><td>IPTV: TV channels sent over the Internet only to subscribers</td></tr></table>
          <p class="hook">📢 Picture a lecture hall. Whispering to the person next to you is <b>point-to-point</b>. The lecturer speaking into the PA system so the whole hall hears is <b>broadcast</b>. The lecturer reading results only to the students in Group B, who just listen, is <b>multicast</b>.</p>
          <div class="tip">The difference between broadcast and multicast is <b>who is allowed to receive</b>: everybody in range, or only a chosen group. Broadcast does not even know who is listening; multicast sends to a known list.</div>` },
        { type: 'sort', q: 'Which mode is each one?', buckets: ['Point-to-point', 'Broadcast', 'Multicast'],
          items: [['Calling your friend on Telecel', 0], ['Peace FM reaching every radio in its area', 1], ['IPTV sending a channel only to paying subscribers', 2], ['An email to your course rep', 0], ['GPS satellites sending timing signals to everyone', 1], ['A live stream sent only to registered members, who just watch', 2]],
          explain: '1 → 1 is point-to-point. 1 → everyone in range is broadcast. 1 → a selected group is multicast.' },
        { type: 'mcq', q: 'GPS satellites transmit, and millions of phones listen without ever sending anything back. The mode is…', options: ['Broadcast', 'Point-to-point', 'Multicast', 'Full-duplex'], answer: 0, why: [null, 'There are millions of receivers, not one.', 'Multicast picks a selected group. GPS is received by anyone in range.', 'Full-duplex is a transmission method (direction), not a mode, and GPS is one-way.'], explain: 'One sender, every receiver in range, one-way: broadcast.' },
        { type: 'learn', html: r`<h3>Why the mode matters to an engineer</h3>
          <ul><li><b>Point-to-point</b>: the receiver can answer, so if data arrives damaged it can say “send that again”. Email and web pages rely on this.</li>
          <li><b>Broadcast</b>: the sender cannot hear back from millions of radios, so nothing can be re-sent. The signal must be strong and robust enough for everyone first time. It is also cheap per listener: one transmitter serves a whole region.</li>
          <li><b>Multicast</b>: sending one stream to a chosen group saves capacity compared with sending a separate copy to each person. If 1,000 subscribers watch an IPTV channel, the network carries one stream to the branch points instead of 1,000 copies.</li></ul>
          <div class="recipe"><b>Worked example</b><ol><li>A 4 Mb/s TV stream goes to 500 viewers on one network.</li><li>Point-to-point to each: $500 \times 4 = 2000$ Mb/s leaving the server.</li><li>Multicast: one 4 Mb/s stream leaves the server and is copied only where the paths split.</li></ol></div>` },
        { type: 'mcq', q: 'An FM station cannot re-send a sentence that a listener missed. Why?', options: ['It is broadcast: one-way, so the station never hears back from listeners', 'FM is digital', 'The station uses multicast', 'The listener\'s radio is a transmitter'], answer: 0, why: [null, 'FM broadcasting is analogue, and that is not the reason anyway.', 'FM radio is broadcast: anyone in range can receive it.', 'A radio set only receives.'], explain: 'Broadcast is usually one-way, so there is no path for “please repeat that”.' },
        gMode(),
      ],
    },
    {
      id: 'm3-2', type: 'quest', title: 'Which Way Does It Flow?', desc: 'Simplex, half-duplex and full-duplex.',
      steps: [
        { type: 'learn', html: r`<h3>Transmission methods: direction of flow</h3>
          <p>Modes asked <i>how many</i> receivers. Transmission methods ask <b>which direction</b> information can flow, and <b>when</b>.</p>
          <table class="ct"><tr><th>Method</th><th>Direction</th><th>Road picture</th><th>Examples</th></tr>
          <tr><td><b>Simplex</b></td><td>One direction only</td><td>A one-way street</td><td>TV broadcast, GPS</td></tr>
          <tr><td><b>Half-duplex</b></td><td>Both directions, <b>one at a time</b></td><td>A narrow single-lane bridge: cars from each side take turns</td><td>Walkie-talkie</td></tr>
          <tr><td><b>Full-duplex</b></td><td>Both directions <b>at once</b></td><td>A two-lane road: traffic flows both ways together</td><td>Phone call, video call</td></tr></table>
          <p class="hook">📻 On a walkie-talkie you press the button to talk, and while you hold it you cannot hear the other person. That is why people say “over”: it tells the other side it is their turn. On a phone call you can both laugh at the same time: full-duplex.</p>` },
        { type: 'learn', html: r`<h3>How full-duplex is achieved</h3>
          <p>This is extra to the slide but helps it make sense. If both sides transmit at the same time, their signals must be kept apart. Two common ways:</p>
          <ul><li><b>FDD</b> (Frequency Division Duplexing): one frequency for each direction. Like two separate lanes.</li>
          <li><b>TDD</b> (Time Division Duplexing): the two directions take very short turns, thousands of times a second. It is really half-duplex underneath, but so fast that people experience it as full-duplex.</li></ul>
          <p>Mobile networks use both. Notice the link to World 2: FDD uses frequency to separate directions, just as FDMA uses frequency to separate users.</p>` },
        { type: 'sort', q: 'Simplex, half-duplex or full-duplex?', buckets: ['Simplex', 'Half-duplex', 'Full-duplex'],
          items: [['Watching a TV broadcast', 0], ['Police two-way radio where each side says “over”', 1], ['A WhatsApp video call', 2], ['A GPS receiver in a car', 0], ['A walkie-talkie', 1], ['A normal phone call', 2]],
          explain: 'One way only = simplex. Both ways, taking turns = half-duplex. Both ways at the same time = full-duplex.' },
        { type: 'mcq', q: 'Why do walkie-talkie users say “over”?', options: ['The link is half-duplex, so they must signal whose turn it is to transmit', 'The link is full-duplex and both talk at once', 'The link is simplex and only one side can ever speak', 'To switch to another channel'], answer: 0, why: [null, 'If it were full-duplex there would be no need to take turns.', 'In simplex the other side could never reply at all.', '“Over” is about turns, not channels.'], explain: 'Half-duplex: both directions are possible, but only one at a time.' },
        gDuplex(),
      ],
    },
    {
      id: 'm3-3', type: 'quest', title: 'Racing the Clock', desc: 'Real-time, non-real-time, streaming, and the 150 ms rule.',
      steps: [
        { type: 'learn', html: r`<h3>Time constraints</h3>
          <table class="ct"><tr><th>Real-time</th><th>Non-real-time</th></tr>
          <tr><td>The delay must stay below what users notice. For voice, ITU-T recommendation G.114 says the <b>one-way delay should be under about 150 ms</b>.</td><td>Data can be received any time after it was sent. <b>Correctness matters more than delay.</b></td></tr>
          <tr><td>Phone and video calls, live radio and TV, two-way radio</td><td>Email, WhatsApp voice notes</td></tr></table>
          <p><b>In between: streaming</b> (YouTube, Netflix, online radio). Once playback starts, data must keep flowing continuously at a constant rate, so it appears real-time while you watch. The player builds a small <b>buffer</b> first (that is the loading spinner), so a short delay at the start is acceptable but the stream must not stall afterwards.</p>
          <p class="hook">⏱️ Why 150 ms? Above that, people on a call start talking over each other, because each thinks the other has finished. A WhatsApp voice note, by contrast, can arrive 10 seconds late and nobody minds, but it must arrive <i>complete</i>.</p>
          <p><b>ITU-T</b> is the part of the International Telecommunication Union (a United Nations agency) that writes telecom standards.</p>` },
        { type: 'sort', q: 'Real-time, non-real-time, or streaming?', buckets: ['Real-time', 'Non-real-time', 'Streaming (in between)'],
          items: [['A phone call', 0], ['An email', 1], ['Watching a YouTube video', 2], ['A WhatsApp voice note', 1], ['A live two-way radio conversation', 0], ['Listening to an online radio stream', 2]],
          explain: 'Interactive = real-time. Store-and-read-later = non-real-time. Continuous playback after a short start-up = streaming.' },
        { type: 'learn', html: r`<h3>Where delay comes from: propagation</h3>
          <p>Even at the speed of light, a signal takes time to travel. The <b>propagation delay</b> is</p>
          <p>$$t = \frac{\text{distance}}{\text{speed}}$$</p>
          <p>Radio waves travel at about $3\times10^8$ m/s. Light in optical fibre is slower, about $2\times10^8$ m/s, because glass slows it down.</p>
          <div class="recipe"><b>Worked example: a satellite phone call</b><ol><li>A geostationary satellite is 35,786 km above the equator. The signal goes up and comes back down: $2\times35{,}786 = 71{,}572$ km $= 7.1572\times10^7$ m.</li>
          <li>$t = 7.1572\times10^7 / 3\times10^8 = 0.2386$ s $\approx 239$ ms.</li>
          <li>That is more than 150 ms <i>one way</i>, before any processing. Satellite calls feel awkward, and people interrupt each other.</li></ol></div>
          <div class="recipe"><b>Worked example: fibre from Kumasi to Accra</b><ol><li>About 250 km $= 2.5\times10^5$ m of fibre.</li><li>$t = 2.5\times10^5 / 2\times10^8 = 1.25\times10^{-3}$ s $= 1.25$ ms. Far below 150 ms.</li></ol></div>` },
        { type: 'input', q: r`A fibre cable is 4,000 km long. Light in the fibre travels at $2\times10^8$ m/s. Find the one-way propagation delay in <b>milliseconds</b>.`, num: 20, rel: 0.01, prefix: 't =', show: '20 ms', explain: r`$t = 4\times10^6 / 2\times10^8 = 0.02$ s $= 20$ ms.`, hint: 'Convert km to m first (× 1000), divide by the speed, then × 1000 for ms.' },
        { type: 'mcq', q: 'A one-way delay of 240 ms on a voice call would…', options: ['be noticeable: it is above the 150 ms G.114 guideline', 'be unnoticeable', 'only matter for email', 'make the call simplex'], answer: 0, why: [null, 'Anything above about 150 ms one way is noticeable in conversation.', 'Email is non-real-time; delay does not matter there.', 'Delay does not change the direction of flow.'], explain: 'Real-time voice needs one-way delay below about 150 ms.' },
        gDelay(),
      ],
    },
    {
      id: 'm3-boss', type: 'boss', title: 'BOSS: The Echo Wyvern', desc: '3 hearts. 60 s per question.', hearts: 3, time: 60,
      steps: [
        { type: 'mcq', q: 'Multicast means…', options: ['one sender to a selected group', 'one sender to one receiver', 'one sender to everyone in range', 'two senders at once'], answer: 0 },
        { type: 'mcq', q: 'A walkie-talkie is…', options: ['half-duplex', 'simplex', 'full-duplex', 'broadcast'], answer: 0, explain: 'Both directions, one at a time.' },
        { type: 'mcq', q: 'Which is <b>non-real-time</b>?', options: ['Email', 'A phone call', 'Live TV', 'A two-way radio conversation'], answer: 0 },
        { type: 'mcq', q: 'ITU-T G.114 recommends a one-way voice delay under about…', options: ['150 ms', '15 ms', '1.5 s', '15 s'], answer: 0 },
        { type: 'mcq', q: 'Streaming video is described as “in between” because…', options: ['once it starts it must flow at a constant rate, but a short start-up delay is fine', 'it is always two-way', 'it never has any delay', 'it can arrive in any order at any time'], answer: 0 },
        gDuplex(), gMode(), gDelay(),
      ],
    },
  ],
  drills: [gMode(), gDuplex(), gDelay()],
  flashcards: [
    { id: 'fm3-1', front: 'Point-to-point / broadcast / multicast', back: '1 → 1 (phone call) · 1 → all in range (FM, TV, GPS) · 1 → selected group (IPTV).' },
    { id: 'fm3-2', front: 'Simplex', back: 'One direction only: TV broadcast, GPS.' },
    { id: 'fm3-3', front: 'Half-duplex', back: 'Both directions, one at a time: walkie-talkie (“over”).' },
    { id: 'fm3-4', front: 'Full-duplex', back: 'Both directions at once: phone and video calls. Achieved with FDD (two frequencies) or TDD (very fast turns).' },
    { id: 'fm3-5', front: 'Real-time limit for voice', back: 'ITU-T G.114: one-way delay under about 150 ms.' },
    { id: 'fm3-6', front: 'Non-real-time', back: 'Received any time after sending; correctness matters more than delay: email, voice notes.' },
    { id: 'fm3-7', front: 'Streaming', back: 'In between: a short buffer at the start, then continuous, constant-rate flow (YouTube, online radio).' },
    { id: 'fm3-8', front: 'Propagation delay', back: 't = distance / speed. Radio ≈ 3×10⁸ m/s, fibre ≈ 2×10⁸ m/s. Geostationary hop ≈ 239 ms.' },
  ],
};
