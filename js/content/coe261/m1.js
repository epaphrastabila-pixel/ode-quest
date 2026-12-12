// COE 261 · WORLD 1 — Message Harbour. Lecture 1 "Introduction to Communication Systems", slides 5–15:
// what communication is, Shannon's problem, example systems, the block model, noise and the estimate,
// transducers, and the smartphone call traced block by block. Every idea is taught before it is tested.
import { gBlock } from './gens.js';
const r = String.raw;

export default {
  id: 'm1', num: 1, name: 'Message Harbour', icon: '📨', color: '#0ea5e9',
  blurb: 'What communication really is, the block diagram every system shares, why noise means you only ever receive an estimate, and the transducers that turn sound and light into signals.',
  source: 'COE 261 Lecture 1: Introduction to Communication Systems (slides 5–15)',
  levels: [
    {
      id: 'm1-1', type: 'quest', title: 'What Is Communication?', desc: 'The definition, Shannon\'s problem and systems you use every day.',
      steps: [
        { type: 'learn', html: r`<h3>“Hello.” What happens in between?</h3>
          <p class="hook">📞 You are in Kumasi and you say “Hello” into your phone. A fraction of a second later your friend in Tamale, about 380 km away, hears your voice. Your voice did not fly there. Something carried a <b>copy</b> of it. This course is about that “something”.</p>
          <p><b>Communication</b> is a process by which information is exchanged between individuals through a common system of symbols, signs or behaviour.</p>
          <p>Put simply: <b>communication is transferring information from one point to another.</b></p>
          <ul><li><b>Information</b> is whatever the receiver did not already know: words, a song, a photo, your location, a bank balance.</li>
          <li><b>A common system of symbols</b> means both sides agree on what the symbols mean. If you speak Twi and your friend only understands French, sound travels but no information does. Machines are the same: both ends must agree on the code.</li></ul>` },
        { type: 'learn', html: r`<h3>Shannon's fundamental problem</h3>
          <p>In 1948 the engineer <b>Claude Shannon</b>, the father of information theory, wrote:</p>
          <p class="hook">“The fundamental problem of communication is that of reproducing at one point either <b>exactly or approximately</b> a message selected at another point.”</p>
          <p>Read it slowly:</p>
          <ul><li><b>“Reproducing”</b>: the receiver never gets the original thing. It rebuilds a copy from what arrives.</li>
          <li><b>“Exactly or approximately”</b>: a text message must arrive <i>exactly</i> (one wrong letter can change “meet at 6” into “meet at 8”). A voice call only needs to be <i>close enough</i> that you recognise the voice and the words.</li>
          <li><b>“A message selected”</b>: the sender chooses one message out of all the messages it could have sent. The receiver's job is to work out which one.</li></ul>
          <p>So a communication system's job is to give <b>reliable</b> (it arrives correctly), <b>economical</b> (it does not cost too much) and <b>efficient</b> (it does not waste power or bandwidth) transfer of information from one point to another.</p>` },
        { type: 'mcq', q: 'Shannon said the message is reproduced “exactly <b>or approximately</b>”. Which example only needs to be reproduced <b>approximately</b>?',
          options: ['Your voice on a phone call', 'A mobile money PIN', 'A bank account number in an SMS', 'A password sent to a website'], answer: 0,
          why: [null, 'One wrong digit in a PIN and the payment fails, so it must arrive exactly.', 'A single wrong digit sends money to the wrong account, so it must be exact.', 'A password with one wrong character is simply wrong. It must be exact.'],
          explain: 'A voice only needs to sound close enough to be understood. Numbers, PINs and passwords must arrive exactly.' },
        { type: 'learn', html: r`<h3>Communication systems around you</h3>
          <table class="ct"><tr><th>System</th><th>What it carries</th><th>Example in Ghana</th></tr>
          <tr><td><b>Telephone network</b> (PSTN: Public Switched Telephone Network)</td><td>Fixed-line voice, now moving onto IP (Internet) networks</td><td>A Vodafone/Telecel landline in an office</td></tr>
          <tr><td><b>Mobile cellular</b> (GSM, 3G, 4G, 5G)</td><td>Voice, SMS and data to phones on the move</td><td>Calling or browsing on MTN, Telecel or AT</td></tr>
          <tr><td><b>Broadcasting</b></td><td>Radio and television sent to everyone in range</td><td>Joy FM, Peace FM, GTV, TV3</td></tr>
          <tr><td><b>Satellite navigation</b> (GPS, Galileo)</td><td>Timing signals from satellites, used to work out your position</td><td>Google Maps or a Bolt driver's app finding your street</td></tr>
          <tr><td><b>Internet</b></td><td>Data over fibre, copper and radio</td><td>YouTube, email, the KNUST student portal</td></tr>
          <tr><td><b>Short-range wireless</b> (Wi-Fi, Bluetooth)</td><td>Data over a few metres to a few tens of metres</td><td>Campus Wi-Fi, Bluetooth earbuds, sharing files between phones</td></tr></table>
          <div class="tip">Every one of these, however different it looks, is built from the same few blocks. The next quest shows you those blocks.</div>` },
        { type: 'sort', q: 'Which kind of communication system is each one?', buckets: ['Broadcasting', 'Mobile cellular', 'Short-range wireless'],
          items: [['Listening to Peace FM on a radio set', 0], ['Calling your mum on MTN while on a trotro', 1], ['Music from your phone to Bluetooth earbuds', 2], ['Watching TV3 through a roof antenna', 0], ['Browsing on 4G data in town', 1], ['Your laptop on the hostel Wi-Fi', 2]],
          explain: 'Broadcasting sends to everyone in range. Cellular serves phones on the move through the operator\'s network. Short-range wireless only reaches a few metres.' },
        { type: 'mcq', q: 'A network sends every message correctly, but each SMS costs GH₵ 50 to deliver. Which goal of a communication system is it failing?',
          options: ['Economical', 'Reliable', 'Efficient use of power', 'Reproducing the message'], answer: 0,
          why: [null, 'Every message arrives correctly, so it is reliable.', 'Nothing in the question says it wastes power or bandwidth.', 'The messages are reproduced correctly.'],
          explain: 'Reliable = arrives correctly; economical = affordable; efficient = does not waste power or bandwidth. Here only the cost is the problem.' },
      ],
    },
    {
      id: 'm1-2', type: 'quest', title: 'The Block Diagram', desc: 'Source, transmitter, channel, receiver, destination, and noise.',
      steps: [
        { type: 'learn', html: r`<h3>Five blocks that every system shares</h3>
          <p class="hook">✉️ Think of sending a parcel. <b>You</b> decide what to send. The <b>post office</b> packs it in a box that survives the journey. The <b>road</b> carries it, bumps and all. The <b>receiving post office</b> unpacks it. Your <b>friend</b> opens it. A communication system works the same way.</p>
          <p style="text-align:center"><b>Source → Transmitter → Channel → Receiver → Destination</b></p>
          <table class="ct"><tr><th>Block</th><th>What it does</th><th>Phone-call example</th></tr>
          <tr><td><b>Source</b></td><td>Produces the message to be sent</td><td>You, speaking</td></tr>
          <tr><td><b>Transmitter</b></td><td>Changes the message into a signal that can travel well through the channel</td><td>The electronics in your phone that turn your voice into a radio signal</td></tr>
          <tr><td><b>Channel</b></td><td>The physical path between transmitter and receiver: a wire, an optical fibre or radio waves through the air</td><td>The radio link to the mast and the network beyond it</td></tr>
          <tr><td><b>Receiver</b></td><td>Recovers the message from the signal that arrives</td><td>Your friend's phone electronics</td></tr>
          <tr><td><b>Destination</b></td><td>The person or machine the message is for</td><td>Your friend</td></tr></table>` },
        { type: 'learn', html: r`<h3>Names on the arrows</h3>
          <p>The thing flowing between the blocks has a different name at each stage. Learn them, because exam questions use them:</p>
          <ul><li><b>Message</b>: what the source produces (your spoken words).</li>
          <li><b>Transmitted signal</b>: what leaves the transmitter (the radio wave from your phone).</li>
          <li><b>Received signal</b>: what reaches the receiver: the transmitted signal <i>after</i> the channel has weakened it and added noise.</li>
          <li><b>Estimate of the message</b>: what the receiver hands to the destination. Its best guess of what was sent.</li></ul>
          <div class="tip">Why “estimate”? Because the received signal is not the transmitted signal. The channel changed it on the way.</div>` },
        { type: 'order', q: 'Put the blocks of a communication system in the order the message passes through them.', items: ['Source', 'Transmitter', 'Channel', 'Receiver', 'Destination'], explain: 'Source → transmitter → channel → receiver → destination.' },
        { type: 'learn', html: r`<h3>What the channel does to a signal</h3>
          <p>The channel is the one part the designer <b>cannot</b> control: you cannot remove the buildings, the rain or the distance. It harms the signal in three ways:</p>
          <table class="ct"><tr><th>Effect</th><th>Meaning</th><th>Everyday example</th></tr>
          <tr><td><b>Attenuation</b></td><td>The signal gets <b>weaker</b> as it travels</td><td>A shout across a football field is quieter at the far end. Your phone shows fewer bars far from a mast.</td></tr>
          <tr><td><b>Distortion</b></td><td>The signal's <b>shape</b> changes, even with no noise</td><td>A voice over a bad line sounds muffled or “tinny” because some frequencies are lost.</td></tr>
          <tr><td><b>Noise and interference</b></td><td>Unwanted signals are <b>added</b> to yours</td><td>Crackling on AM radio during a thunderstorm; another station bleeding into yours; the hiss from heat in every electronic part (thermal noise).</td></tr></table>
          <p class="hook">🔊 Imagine talking to a friend across Kejetia market. Your voice fades with distance (attenuation), it bounces off stalls (distortion), and everybody else is shouting too (noise). Your friend fills in the gaps and <b>guesses</b> what you said. That guess is an estimate.</p>
          <p>The receiver can filter and amplify to <b>reduce</b> the effect of noise, but it can never remove it completely, because it cannot tell exactly which part of what arrived was noise.</p>` },
        { type: 'mcq', q: 'In the block diagram, where is noise added to the signal?', options: ['In the channel', 'In the source', 'In the destination', 'Noise is only created by the receiver'], answer: 0,
          why: [null, 'The source produces the original message, before any noise.', 'The destination only receives the estimate.', 'Receiver electronics add a little noise too, but the block diagram puts noise and distortion on the channel, which is the main cause.'],
          explain: 'The channel weakens and distorts the signal and adds noise and interference.' },
        { type: 'mcq', q: 'Slide question: why is the receiver\'s output called an <b>estimate</b> of the message?',
          options: ['The channel always adds noise and distortion, so the receiver can only make its best guess of what was sent', 'The receiver deliberately changes the message', 'The transmitter sends only part of the message', 'The destination does not want the exact message'], answer: 0,
          why: [null, 'The receiver tries to recover the message faithfully; it does not change it on purpose.', 'The transmitter sends the whole message.', 'The destination wants the message as exactly as possible.'],
          explain: 'Noise cannot be removed completely, so what comes out is the receiver\'s best guess: an estimate, never a perfect copy.' },
        { type: 'sort', q: 'Which channel effect is each one?', buckets: ['Attenuation', 'Distortion', 'Noise / interference'],
          items: [['Your phone loses bars as you walk away from the mast', 0], ['A neighbouring FM station is faintly heard under yours', 2], ['A voice sounds muffled because high frequencies were lost', 1], ['Lightning crackle on an AM radio', 2], ['A signal sent 50 km along a copper wire arrives much weaker', 0], ['Hiss from heat in the receiver\'s components', 2]],
          explain: 'Weaker = attenuation. Changed shape = distortion. Something extra added = noise or interference.' },
      ],
    },
    {
      id: 'm1-3', type: 'quest', title: 'Transducers', desc: 'Turning sound, light and touch into electrical signals and back.',
      steps: [
        { type: 'learn', html: r`<h3>Why we need transducers</h3>
          <p>Your voice is a <b>pressure wave in the air</b>. A photo is <b>light</b>. Electronics only work with <b>electrical signals</b> (voltages and currents). So something must change one form of energy into another.</p>
          <p>A <b>transducer</b> is a device that converts energy from one form to another. In a communication system:</p>
          <ul><li>The <b>input transducer</b> converts the input message (physical) into an <b>electrical signal</b>.</li>
          <li>The <b>output transducer</b> converts the electrical signal back into a physical output message that a person can sense.</li></ul>
          <p class="hook">🎤 How a microphone works: sound makes a thin sheet (the diaphragm) vibrate. The vibration moves a coil near a magnet, or changes a capacitor, and that produces a voltage that rises and falls exactly like the sound pressure. A loudspeaker does the reverse: a changing current moves a coil, which pushes a cone, which pushes the air.</p>` },
        { type: 'learn', html: r`<h3>The full model with transducers</h3>
          <p style="text-align:center"><b>Input message → Input transducer → Transmitter → Channel → Receiver → Output transducer → Output message</b></p>
          <table class="ct"><tr><th>Input transducers: physical → electrical</th><th>Output transducers: electrical → physical</th></tr>
          <tr><td>Microphone: sound → voltage</td><td>Loudspeaker or earpiece: voltage → sound</td></tr>
          <tr><td>Camera sensor: light → electrical</td><td>Display (LCD, OLED): electrical → light</td></tr>
          <tr><td>Keyboard or touchscreen: touch → electrical</td><td>Laser diode or LED: electrical → light (used to send data down optical fibre)</td></tr>
          <tr><td>Photodiode: light → current (also used at the end of an optical fibre)</td><td>Vibration motor: electrical → motion</td></tr></table>
          <div class="tip">Transducers change the <b>form of energy</b>. They do not prepare the signal for the channel: that is the transmitter's job. Keep the two separate in your answers.</div>` },
        { type: 'sort', q: 'Input transducer (physical → electrical) or output transducer (electrical → physical)?', buckets: ['Input transducer', 'Output transducer'],
          items: [['Microphone', 0], ['Loudspeaker', 1], ['Camera sensor', 0], ['OLED screen', 1], ['Touchscreen', 0], ['Vibration motor', 1], ['Photodiode', 0], ['Earpiece', 1]],
          explain: 'Ask which way the energy goes. Into electrical form = input. Out of electrical form into something we can sense = output.' },
        { type: 'mcq', q: 'In an optical-fibre link, the electrical bits are turned into flashes of light that travel down the glass. Which device does that?', options: ['A laser diode or LED', 'A photodiode', 'A microphone', 'A vibration motor'], answer: 0,
          why: [null, 'A photodiode does the opposite: light → current, at the receiving end of the fibre.', 'A microphone converts sound, not electrical signals, into anything.', 'A vibration motor produces motion, not light.'],
          explain: 'Laser diodes and LEDs convert electrical signals into light (output transducers). A photodiode at the far end converts the light back into current.' },
        { type: 'mcq', q: 'Slide question: which list names <b>three transducers inside your own phone</b>?', options: ['Microphone, earpiece, camera', 'Battery, SIM card, processor', 'Antenna, memory, charger port', 'App, operating system, Wi-Fi password'], answer: 0,
          why: [null, 'None of these converts sound, light or touch into electrical signals or back.', 'An antenna radiates electrical signals as radio waves, but memory and a charger port are not transducers.', 'These are software and settings, not devices.'],
          explain: 'Microphone (sound → electrical), earpiece and loudspeaker (electrical → sound), camera (light → electrical), screen (electrical → light), touchscreen (touch → electrical), vibration motor (electrical → motion).' },
        { type: 'mcq', q: 'You type a WhatsApp message. Which part acts as the <b>input transducer</b>?', options: ['The touchscreen keyboard', 'The phone\'s radio transmitter', 'The mobile network', 'Your friend\'s screen'], answer: 0,
          why: [null, 'The radio transmitter prepares the signal for the channel. That is the transmitter block, not a transducer.', 'The network is part of the channel.', 'Your friend\'s screen is the output transducer.'],
          explain: 'Your finger\'s touch becomes an electrical signal at the touchscreen. Everything after it is transmitter, channel and receiver.' },
      ],
    },
    {
      id: 'm1-4', type: 'mission', title: 'Mission: Trace a Phone Call', desc: 'Slide 14: follow one “Hello” from Kumasi to Accra, block by block.',
      problem: r`Ama in Kumasi calls Kofi in Accra on her smartphone and says “Hello”. Follow her voice through every block of the system until Kofi hears it.`,
      steps: [
        { type: 'learn', html: r`<h3>The call, block by block (slide 14)</h3>
          <table class="ct"><tr><th>Block</th><th>In Ama's call</th></tr>
          <tr><td>Input message</td><td>Ama's voice: a pressure wave in the air</td></tr>
          <tr><td>Input transducer</td><td>Her phone's microphone: sound → voltage</td></tr>
          <tr><td>Transmitter</td><td>Inside her phone: A/D converter (voltage → numbers), speech codec (compresses the voice), encryption (keeps it private), channel coding (adds protection against errors), QAM/OFDM modulation (puts the bits on a radio wave), RF amplifier (makes it strong enough to reach the mast)</td></tr>
          <tr><td>Channel</td><td>Radio link → base station (mast) → core network → base station in Accra → radio link to Kofi's phone</td></tr>
          <tr><td>Noise and distortion</td><td><b>Path loss</b> (the signal weakens with distance), <b>multipath fading</b> (copies of the signal bounce off buildings and arrive at slightly different times, sometimes cancelling each other), <b>interference</b> from other users, <b>thermal noise</b> in the electronics</td></tr>
          <tr><td>Receiver</td><td>Kofi's phone <b>reverses</b> the transmitter: demodulate, decode, decrypt, decompress, D/A</td></tr>
          <tr><td>Output transducer</td><td>The earpiece: voltage → sound</td></tr>
          <tr><td>Output message</td><td>Sound at Kofi's ear: a close estimate of Ama's voice</td></tr></table>
          <div class="tip">You will meet codecs, channel coding and modulation properly in World 2. For now, notice the pattern: the receiver undoes the transmitter's steps in reverse order.</div>`, trail: 'Voice → microphone → phone transmitter → network → phone receiver → earpiece → Kofi' },
        { type: 'mcq', q: 'Which block is Ama\'s phone microphone?', options: ['Input transducer', 'Transmitter', 'Channel', 'Output transducer'], answer: 0, explain: 'It converts sound (physical) into a voltage (electrical).', trail: 'Microphone = input transducer' },
        { type: 'mcq', q: 'The base stations and the core network between the two phones belong to which block?', options: ['Channel', 'Transmitter', 'Receiver', 'Source'], answer: 0, explain: 'Everything between Ama\'s transmitter and Kofi\'s receiver is the path the signal travels: the channel.', trail: 'Masts + network = channel' },
        { type: 'mcq', q: 'Signal copies bounce off buildings and reach Kofi\'s phone at slightly different times, sometimes cancelling each other. What is this called?', options: ['Multipath fading', 'Path loss', 'Thermal noise', 'Encryption'], answer: 0,
          why: [null, 'Path loss is the steady weakening with distance, not the effect of several bouncing copies.', 'Thermal noise comes from heat in electronic parts.', 'Encryption is something the transmitter does on purpose to keep the call private.'],
          explain: 'Multi = many, path = routes. Many copies over many routes combine, sometimes helping and sometimes cancelling.', trail: 'Noise: path loss, multipath fading, interference, thermal noise' },
        { type: 'order', q: 'Kofi\'s phone reverses Ama\'s transmitter. Put the receiver\'s steps in order.', items: ['Demodulate', 'Decode the channel code', 'Decrypt', 'Decompress (speech decoder)', 'D/A: numbers → voltage'], explain: 'The transmitter did: A/D → compress → encrypt → channel code → modulate. The receiver undoes them in reverse.', trail: 'Receiver: demodulate → decode → decrypt → decompress → D/A' },
        { type: 'mcq', q: 'What reaches Kofi\'s ear?', options: ['A close estimate of Ama\'s voice', 'Ama\'s exact original sound wave', 'Radio waves', 'Only the words, without her voice'], answer: 0, explain: 'The receiver rebuilds the voice from a noisy signal, so Kofi hears a close estimate, good enough to recognise Ama.', trail: 'Output: an estimate of the message' },
        { type: 'learn', html: r`<h3>Where this is used</h3>`, career: [
          { role: 'Telecom engineer (MTN, Telecel, AT)', text: 'Plans where masts go and tunes them so path loss and interference stay low across a whole city.' },
          { role: 'RF engineer', text: 'Designs the amplifiers and antennas in phones and base stations: the transmitter and receiver blocks.' },
          { role: 'Broadcast engineer', text: 'Keeps a radio or TV station on air, from the studio microphone to the transmitter on the mast.' }] },
      ],
    },
    {
      id: 'm1-boss', type: 'boss', title: 'BOSS: The Static Kraken', desc: '3 hearts. 60 s per question.', hearts: 3, time: 60,
      steps: [
        { type: 'mcq', q: 'Communication, put simply, is…', options: ['transferring information from one point to another', 'converting sound into electricity', 'sending radio waves', 'storing data on a server'], answer: 0, explain: 'Transducers convert energy and radio is one kind of channel, but communication itself is the transfer of information.' },
        { type: 'order', q: 'Order the full system model.', items: ['Input message', 'Input transducer', 'Transmitter', 'Channel', 'Receiver', 'Output transducer', 'Output message'], explain: 'Transducers sit at the two ends, outside the transmitter and receiver.' },
        { type: 'mcq', q: 'Which block is <b>not</b> under the designer\'s control?', options: ['The channel', 'The transmitter', 'The receiver', 'The input transducer'], answer: 0, explain: 'You can design the electronics, but not the distance, the buildings, the weather or other users.' },
        { type: 'mcq', q: 'A loudspeaker is…', options: ['an output transducer: electrical → sound', 'an input transducer: sound → electrical', 'part of the channel', 'a receiver'], answer: 0, explain: 'It turns the electrical signal back into sound we can hear.' },
        { type: 'mcq', q: 'A signal gets weaker as it travels along a long cable. This is…', options: ['attenuation', 'distortion', 'interference', 'modulation'], answer: 0, explain: 'Weaker = attenuation. Distortion changes the shape; interference adds unwanted signals.' },
        { type: 'mcq', q: 'Which message must be reproduced <b>exactly</b>, not approximately?', options: ['A mobile money transaction code', 'A radio song', 'A live football commentary', 'A video call'], answer: 0, explain: 'A code with one wrong digit fails. Sound and video only need to be close enough to understand.' },
        gBlock(),
      ],
    },
  ],
  drills: [gBlock()],
  flashcards: [
    { id: 'fm1-1', front: 'Communication (simply)', back: 'Transferring information from one point to another, using symbols both sides understand.' },
    { id: 'fm1-2', front: 'Shannon\'s fundamental problem (1948)', back: 'Reproducing at one point, exactly or approximately, a message selected at another point.' },
    { id: 'fm1-3', front: 'The five blocks', back: 'Source → transmitter → channel → receiver → destination. Noise and distortion act on the channel.' },
    { id: 'fm1-4', front: 'Why the output is an “estimate”', back: 'The channel always adds noise and distortion, which the receiver can reduce but never remove, so it outputs its best guess.' },
    { id: 'fm1-5', front: 'Transducer', back: 'Converts energy from one form to another. Input: physical → electrical (microphone). Output: electrical → physical (loudspeaker).' },
    { id: 'fm1-6', front: 'Attenuation vs distortion vs noise', back: 'Attenuation: weaker. Distortion: shape changed. Noise/interference: unwanted signals added.' },
    { id: 'fm1-7', front: 'Multipath fading', back: 'Copies of the signal arrive by different routes (reflections) at slightly different times and can cancel each other.' },
    { id: 'fm1-8', front: 'Reliable, economical, efficient', back: 'Arrives correctly · affordable · does not waste power or bandwidth: the three goals of a communication system.' },
  ],
};
