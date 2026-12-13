// Adventure-map configuration: one floating-island archipelago per course. Edit this file to move, resize,
// rotate, re-theme or add islands; worlds are looked up from the course data (never duplicated here).
//
// Coordinates are in "map units" on a stage of map.w × map.h; the renderer scales the stage to any screen,
// so the composition never breaks. Island x/y is its CENTRE. Destination positions are fractions (0–1) of
// the island's top surface. A world that is in the course but on no island is added to the last island
// automatically, so adding a world never breaks the map.
//
// island fields: id, name, intro, x, y, w, h, rot (deg), z, art (2.5D scenery: see ART in modes/map.js),
//   kit (3D scenery: forest houses pylons crystals rocks peak waterfall), building (3D landmark per world:
//   observatory temple lab tower fortress castle factory village), guide (character name),
//   top/side/rim colours, float: [amplitude px, seconds], worlds: [ids], dest: { worldId: [fx, fy] }
// map fields: w, h, zoom: { min, max } (multipliers of "fit"), start: [x, y] (focus point), env: {...}

export const MAPS = {
  math251: {
    w: 1600, h: 1000, zoom: { min: 0.8, max: 2.6 }, start: [800, 500],
    env: { sky: ['#1e1b4b', '#4338ca', '#a78bfa'], ocean: ['#3b82f6', '#1e3a8a'], stars: 70, clouds: 5, speed: 1, light: 0.9, deco: 'math' },
    islands: [
      { id: 'shores', name: 'Foundation Shores', intro: 'The basics of differential equations: order, conditions and the forms equations take.', kit: ['forest', 'crystals', 'rocks'], building: 'observatory', guide: 'Delta', x: 300, y: 330, w: 420, h: 250, rot: -3, z: 2, art: ['trees', 'observatory', 'crystals', 'symbols'], top: '#4ade80', side: '#8b5e3c', rim: '#86efac', float: [6, 7], worlds: ['w1', 'w2', 'w3'], dest: { w1: [0.22, 0.55], w2: [0.52, 0.35], w3: [0.8, 0.6] } },
      { id: 'highlands', name: 'Method Highlands', intro: 'The solving methods: separation, integrating factors and exact equations.', kit: ['peak', 'forest', 'waterfall'], building: 'temple', guide: 'Delta', x: 820, y: 250, w: 460, h: 260, rot: 2, z: 3, art: ['mountains', 'trees', 'crystals', 'symbols'], top: '#a3e635', side: '#7c5a3a', rim: '#d9f99d', float: [8, 9], worlds: ['w4', 'w5', 'w6'], dest: { w4: [0.2, 0.62], w5: [0.5, 0.42], w6: [0.8, 0.6] } },
      { id: 'labs', name: 'Application Isles', intro: 'Differential equations at work: cooling, circuits, growth and mixing.', kit: ['crystals', 'forest', 'rocks'], building: 'lab', guide: 'Delta', x: 1300, y: 520, w: 380, h: 240, rot: -2, z: 2, art: ['observatory', 'trees', 'symbols'], top: '#34d399', side: '#6b4f36', rim: '#a7f3d0', float: [5, 8], worlds: ['w7', 'w8'], dest: { w7: [0.3, 0.5], w8: [0.72, 0.55] } },
      { id: 'summit', name: 'Systems Summit', intro: 'Higher-order and advanced methods at the top of the course.', kit: ['peak', 'crystals', 'forest'], building: 'observatory', guide: 'Delta', x: 700, y: 720, w: 500, h: 250, rot: 3, z: 4, art: ['mountains', 'crystals', 'trees', 'observatory'], top: '#86efac', side: '#5b4633', rim: '#bbf7d0', float: [7, 10], worlds: ['w9', 'w10', 'w11'], dest: { w9: [0.2, 0.55], w10: [0.5, 0.4], w11: [0.8, 0.58] } },
    ],
  },
  coe253: {
    w: 1600, h: 1000, zoom: { min: 0.8, max: 2.6 }, start: [800, 500],
    env: { sky: ['#0f172a', '#0e7490', '#5eead4'], ocean: ['#14b8a6', '#134e4a'], stars: 55, clouds: 4, speed: 1, light: 0.85, deco: 'logic' },
    islands: [
      { id: 'logic', name: 'Logic Plateau', intro: 'Propositions, equivalences and quantifiers: the foundations of reasoning.', kit: ['forest', 'rocks', 'crystals'], building: 'fortress', guide: 'Lemma', x: 330, y: 300, w: 440, h: 250, rot: 2, z: 2, art: ['towers', 'trees', 'gates'], top: '#2dd4bf', side: '#475569', rim: '#99f6e4', float: [6, 8], worlds: ['d1', 'd2', 'd3'], dest: { d1: [0.2, 0.58], d2: [0.5, 0.38], d3: [0.8, 0.6] } },
      { id: 'proof', name: 'Proof Peaks', intro: 'Direct proof, contradiction and contraposition.', kit: ['peak', 'rocks'], building: 'temple', guide: 'Lemma', x: 950, y: 240, w: 360, h: 240, rot: -3, z: 3, art: ['mountains', 'towers', 'crystals'], top: '#a7f3d0', side: '#57534e', rim: '#d1fae5', float: [7, 9], worlds: ['d4'], dest: { d4: [0.5, 0.5] } },
      { id: 'sets', name: 'Set Archipelago', intro: 'Sets, relations and functions: the structures everything else is built from.', kit: ['crystals', 'forest', 'waterfall'], building: 'tower', guide: 'Lemma', x: 1260, y: 600, w: 460, h: 250, rot: 2, z: 2, art: ['gates', 'trees', 'crystals', 'towers'], top: '#5eead4', side: '#44403c', rim: '#ccfbf1', float: [5, 7], worlds: ['d5', 'd6', 'd7'], dest: { d5: [0.2, 0.55], d6: [0.5, 0.38], d7: [0.8, 0.58] } },
      { id: 'growth', name: 'Growth Spire', intro: 'Sequences, induction and how fast algorithms grow.', kit: ['peak', 'forest'], building: 'fortress', guide: 'Lemma', x: 560, y: 730, w: 420, h: 240, rot: -2, z: 4, art: ['towers', 'mountains', 'trees'], top: '#6ee7b7', side: '#3f3f46', rim: '#a7f3d0', float: [8, 10], worlds: ['d8', 'd9'], dest: { d8: [0.3, 0.55], d9: [0.72, 0.45] } },
    ],
  },
  coe281: {
    w: 1600, h: 1000, zoom: { min: 0.8, max: 2.6 }, start: [800, 500],
    env: { sky: ['#020617', '#312e81', '#f472b6'], ocean: ['#6366f1', '#1e1b4b'], stars: 80, clouds: 3, speed: 1, light: 1, deco: 'tech' },
    islands: [
      { id: 'village', name: 'Computer Village', intro: 'Where every programmer starts: what code is, your first C program, and how data is stored.', x: 290, y: 300, w: 440, h: 250, rot: -2, z: 2, art: ['trees', 'city', 'circuits'], kit: ['forest', 'houses', 'pylons'], building: 'village', guide: 'Byte', top: '#22d3ee', side: '#334155', rim: '#a5f3fc', float: [6, 8], worlds: ['c1', 'c2', 'c3'], dest: { c1: [0.2, 0.58], c2: [0.5, 0.38], c3: [0.8, 0.6] } },
      { id: 'lab', name: 'Coding Laboratory', intro: 'Operators and input/output: the bench where expressions are tested and programs learn to talk.', x: 800, y: 210, w: 380, h: 230, rot: 2, z: 3, art: ['city', 'circuits', 'crystals'], kit: ['crystals', 'pylons', 'rocks'], building: 'lab', guide: 'Ada', top: '#818cf8', side: '#1e293b', rim: '#c7d2fe', float: [7, 9], worlds: ['c4', 'c5'], dest: { c4: [0.3, 0.55], c5: [0.72, 0.45] } },
      { id: 'factory', name: 'Robot Factory', intro: 'Decisions and loops: the assembly lines that make programs choose and repeat.', x: 1290, y: 360, w: 400, h: 240, rot: -3, z: 2, art: ['city', 'circuits', 'trees'], kit: ['pylons', 'rocks', 'forest'], building: 'factory', guide: 'Forge', top: '#a78bfa', side: '#27272a', rim: '#ddd6fe', float: [5, 7], worlds: ['c6', 'c7'], dest: { c6: [0.3, 0.55], c7: [0.72, 0.45] } },
      { id: 'forest', name: 'Debugging Forest', intro: 'Functions and arrays, where bugs hide in scope and off-by-one errors. Track them down.', x: 1080, y: 760, w: 430, h: 250, rot: 2, z: 4, art: ['trees', 'mountains', 'crystals'], kit: ['forest', 'forest', 'rocks', 'waterfall'], building: 'tower', guide: 'Debug', top: '#34d399', side: '#3f3f46', rim: '#a7f3d0', float: [8, 10], worlds: ['c8', 'c9'], dest: { c8: [0.3, 0.55], c9: [0.72, 0.45] } },
      { id: 'castle', name: 'Programming Castle', intro: 'Pointers and strings: the inner keep, where memory itself is the treasure.', x: 470, y: 740, w: 440, h: 250, rot: -2, z: 4, art: ['mountains', 'crystals', 'city'], kit: ['peak', 'crystals', 'rocks'], building: 'castle', guide: 'Regent', top: '#f472b6', side: '#1f2937', rim: '#fbcfe8', float: [8, 10], worlds: ['c10', 'c11'], dest: { c10: [0.3, 0.55], c11: [0.72, 0.45] } },
    ],
  },
  ee271: {
    w: 1600, h: 1000, zoom: { min: 0.8, max: 2.6 }, start: [800, 500],
    env: { sky: ['#1a0f08', '#7c2d12', '#fbbf24'], ocean: ['#f59e0b', '#451a03'], stars: 50, clouds: 4, speed: 1, light: 1, deco: 'tech' },
    islands: [
      { id: 'foundry', name: 'Silicon Foundry', intro: 'Where devices begin: band gaps, carriers, doping and the PN junction.', x: 300, y: 300, w: 430, h: 250, rot: -2, z: 2, art: ['city', 'crystals', 'mountains'], kit: ['crystals', 'rocks', 'pylons'], building: 'factory', guide: 'Spark', top: '#fbbf24', side: '#57534e', rim: '#fde68a', float: [6, 8], worlds: ['e1', 'e2'], dest: { e1: [0.28, 0.55], e2: [0.72, 0.45] } },
      { id: 'delta', name: 'Diode Delta', intro: 'One-way valves for current: rectifiers, filters, regulators and your first breadboard build.', x: 800, y: 220, w: 360, h: 220, rot: 2, z: 3, art: ['trees', 'circuits'], kit: ['forest', 'waterfall', 'rocks'], building: 'lab', guide: 'Spark', top: '#f87171', side: '#44403c', rim: '#fecaca', float: [7, 9], worlds: ['e3'], dest: { e3: [0.5, 0.5] } },
      { id: 'towers', name: 'Transistor Towers', intro: 'BJTs, amplifiers, JFETs and MOSFETs: the devices that switch and amplify.', x: 1260, y: 420, w: 460, h: 270, rot: -3, z: 2, art: ['city', 'circuits', 'towers'], kit: ['pylons', 'houses', 'crystals'], building: 'tower', guide: 'Spark', top: '#a78bfa', side: '#292524', rim: '#ddd6fe', float: [5, 7], worlds: ['e4', 'e5', 'e6', 'e7'], dest: { e4: [0.18, 0.55], e5: [0.42, 0.38], e6: [0.62, 0.6], e7: [0.84, 0.42] } },
      { id: 'observatory', name: 'Op-Amp Observatory', intro: 'Feedback turns a huge-gain amplifier into precise gains, integrators and more.', x: 1000, y: 780, w: 360, h: 220, rot: 2, z: 4, art: ['observatory', 'mountains'], kit: ['peak', 'rocks'], building: 'observatory', guide: 'Spark', top: '#818cf8', side: '#3f3f46', rim: '#c7d2fe', float: [8, 10], worlds: ['e8'], dest: { e8: [0.5, 0.5] } },
      { id: 'photon', name: 'Photon Fields', intro: 'Light and power: Schottky diodes, solar cells, photodetectors, thermistors and thyristors.', x: 470, y: 760, w: 430, h: 250, rot: -2, z: 4, art: ['trees', 'crystals', 'gates'], kit: ['forest', 'crystals', 'waterfall'], building: 'castle', guide: 'Spark', top: '#facc15', side: '#44403c', rim: '#fef08a', float: [8, 10], worlds: ['e9', 'e10'], dest: { e9: [0.3, 0.55], e10: [0.72, 0.45] } },
    ],
  },
  coe261: {
    w: 1600, h: 1000, zoom: { min: 0.8, max: 2.6 }, start: [800, 500],
    env: { sky: ['#071a2e', '#0c4a6e', '#38bdf8'], ocean: ['#0ea5e9', '#082f49'], stars: 60, clouds: 4, speed: 1, light: 1, deco: 'comms' },
    islands: [
      { id: 'harbour', name: 'Signal Harbour', intro: 'Where every message sets out: the block diagram, noise, transducers, and the workshop inside the transmitter and receiver.', x: 300, y: 290, w: 420, h: 240, rot: -2, z: 2, art: ['city', 'towers', 'trees'], kit: ['houses', 'pylons', 'rocks'], building: 'lab', guide: 'Echo', top: '#38bdf8', side: '#334155', rim: '#bae6fd', float: [6, 8], worlds: ['m1', 'm2'], dest: { m1: [0.28, 0.55], m2: [0.72, 0.42] } },
      { id: 'heights', name: 'Broadcast Heights', intro: 'High masts and long links, and the delta below where analogue meets digital: modes, duplexing, delay, sampling and regeneration.', x: 820, y: 230, w: 400, h: 230, rot: 2, z: 3, art: ['mountains', 'towers'], kit: ['peak', 'pylons', 'rocks'], building: 'tower', guide: 'Echo', top: '#fbbf24', side: '#44403c', rim: '#fde68a', float: [7, 9], worlds: ['m3', 'm4'], dest: { m3: [0.28, 0.55], m4: [0.72, 0.42] } },
      { id: 'rapids', name: 'Signal Rapids', intro: 'Lecture 2: what signals and systems are, how strong they are in dBm, and the attenuation, distortion and noise that batter them on the way.', x: 1300, y: 420, w: 420, h: 240, rot: -2, z: 2, art: ['trees', 'mountains', 'crystals'], kit: ['waterfall', 'forest', 'rocks'], building: 'factory', guide: 'Echo', top: '#a78bfa', side: '#3f3f46', rim: '#ddd6fe', float: [6, 8], worlds: ['m5', 'm6'], dest: { m5: [0.28, 0.55], m6: [0.72, 0.42] } },
      { id: 'isles', name: 'Information Isles', intro: 'Lectures 3 and 4: measuring information with entropy, then compressing it with prefix-free codes right down to Shannon\'s limit.', x: 800, y: 760, w: 460, h: 250, rot: 2, z: 4, art: ['observatory', 'crystals', 'trees'], kit: ['crystals', 'peak', 'forest'], building: 'observatory', guide: 'Echo', top: '#34d399', side: '#3f3f46', rim: '#a7f3d0', float: [8, 10], worlds: ['m7', 'm8'], dest: { m7: [0.28, 0.55], m8: [0.72, 0.42] } },
    ],
  },
  acf255: {
    w: 1600, h: 1000, zoom: { min: 0.8, max: 2.6 }, start: [800, 500],
    env: { sky: ['#052e1c', '#166534', '#fcd34d'], ocean: ['#10b981', '#064e3b'], stars: 50, clouds: 5, speed: 1, light: 1, deco: 'money' },
    islands: [
      { id: 'market', name: 'Market Isle', intro: 'Lesson 1: what accounting is for, the kinds of business that need it, who reads the reports and what each statement shows.', x: 300, y: 290, w: 420, h: 240, rot: -2, z: 2, art: ['city', 'trees'], kit: ['houses', 'forest', 'rocks'], building: 'village', guide: 'Cedi', top: '#4ade80', side: '#8b5e3c', rim: '#bbf7d0', float: [6, 8], worlds: ['a1', 'a2'], dest: { a1: [0.28, 0.55], a2: [0.72, 0.42] } },
      { id: 'council', name: 'Council Heights', intro: 'The rules of the game: standards, the Conceptual Framework, accounting concepts and the five elements.', x: 820, y: 230, w: 400, h: 230, rot: 2, z: 3, art: ['mountains', 'towers', 'trees'], kit: ['peak', 'forest', 'rocks'], building: 'temple', guide: 'Cedi', top: '#fbbf24', side: '#57534e', rim: '#fde68a', float: [7, 9], worlds: ['a3', 'a4'], dest: { a3: [0.28, 0.55], a4: [0.72, 0.42] } },
      { id: 'exchange', name: 'Exchange Crossing', intro: 'Lesson 3: the accounting equation, debit and credit, source documents and the books of original entry.', x: 1300, y: 430, w: 420, h: 240, rot: -2, z: 2, art: ['city', 'towers', 'trees'], kit: ['houses', 'waterfall', 'rocks'], building: 'factory', guide: 'Cedi', top: '#fb923c', side: '#57534e', rim: '#fed7aa', float: [6, 8], worlds: ['a5', 'a6'], dest: { a5: [0.28, 0.55], a6: [0.72, 0.42] } },
      { id: 'vault', name: 'Ledger Vault', intro: 'Lessons 4 and 5: T-accounts, posting, balancing off, and the trial balance that proves it all.', x: 800, y: 760, w: 460, h: 250, rot: 2, z: 4, art: ['towers', 'mountains', 'crystals'], kit: ['peak', 'crystals', 'forest'], building: 'castle', guide: 'Cedi', top: '#a78bfa', side: '#3f3f46', rim: '#ddd6fe', float: [8, 10], worlds: ['a7', 'a8'], dest: { a7: [0.28, 0.55], a8: [0.72, 0.42] } },
    ],
  },

};

/** Generic map for a course with no entry above: worlds spread over 4 auto-placed islands. */
function autoMap(course) {
  const n = course.worlds.length, per = Math.ceil(n / 4) || 1, spots = [[320, 320], [860, 250], [1290, 580], [650, 730]];
  return { w: 1600, h: 1000, zoom: { min: 0.8, max: 2.6 }, start: [800, 500], env: { sky: ['#1e1b4b', '#4338ca', '#a78bfa'], ocean: ['#3b82f6', '#1e3a8a'], stars: 60, clouds: 4, speed: 1, light: 0.9, deco: 'math' },
    islands: spots.map(([x, y], i) => ({ id: `i${i}`, name: `Region ${i + 1}`, x, y, w: 430, h: 250, rot: i % 2 ? 2 : -2, z: 2 + i, art: ['trees', 'mountains', 'crystals'], top: '#4ade80', side: '#78553a', rim: '#bbf7d0', float: [6, 8], worlds: course.worlds.slice(i * per, i * per + per).map((w) => w.id), dest: {} })).filter((s) => s.worlds.length) };
}

/** Resolve a course's map: attach real world objects to islands and compute every destination's stage x/y. Pure (tested). */
export function resolveMap(course) {
  const cfg = MAPS[course.id] || autoMap(course);
  const byId = new Map(course.worlds.map((w) => [w.id, w]));
  const placed = new Set();
  const islands = cfg.islands.map((s) => ({ ...s, worlds: s.worlds.filter((id) => byId.has(id) && !placed.has(id) && placed.add(id)) }));
  const missing = course.worlds.filter((w) => !placed.has(w.id)).map((w) => w.id);
  if (missing.length && islands.length) islands[islands.length - 1].worlds.push(...missing);
  const dests = [];
  for (const s of islands) s.worlds.forEach((id, i) => {
    const n = s.worlds.length, auto = [n === 1 ? 0.5 : 0.15 + (0.7 * i) / (n - 1), i % 2 ? 0.4 : 0.6];
    const [fx, fy] = s.dest?.[id] || auto;
    dests.push({ world: byId.get(id), island: s, x: s.x + (fx - 0.5) * s.w * 0.9, y: s.y - s.h * 0.08 + (fy - 0.5) * s.h * 0.62 });
  });
  dests.sort((a, b) => a.world.num - b.world.num);
  return { ...cfg, islands, dests };
}
