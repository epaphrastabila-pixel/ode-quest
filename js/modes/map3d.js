// Real-time 3D adventure map (Three.js, vendored, loaded only here). Procedural low-poly islands with rock
// undersides, terrain, landmark buildings per world, scenery kits, an animated ocean, sky, fog and lighting.
// Interaction: world view (drag to pan, right-drag/two fingers to rotate, wheel/pinch to zoom) → click an island to
// fly the camera to it → its world landmarks become the focus. Labels are HTML buttons projected every frame, so
// they stay crisp, accessible and testable. All data comes from content/maps.js + the real progress via hooks.
const U = 20; // map units per 3D unit
let THREE;

const rng = (seed) => { let s = 0; for (const c of seed) s = (s * 31 + c.charCodeAt(0)) >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
const col = (c) => new THREE.Color(c);
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, metalness: 0.05, flatShading: true, ...o });

/** Island body: a jittered ring outline, a grassy cap with gentle relief, and a tapering rocky underside. */
function islandMesh(s, r) {
  const rx = s.w / 2 / U * 0.95, rz = s.h / 2 / U * 0.95, N = 28, RINGS = 6, depth = 2.6 + (s.h / U) * 0.35;
  const outline = Array.from({ length: N }, (_, i) => { const a = (i / N) * Math.PI * 2, j = 0.86 + r() * 0.18; return [Math.cos(a) * rx * j, Math.sin(a) * rz * j]; });
  const pos = [], colr = [], idx = [];
  const top = col(s.top), rim = col(s.rim), rock = col(s.side), rockDark = col(s.side).multiplyScalar(0.62);
  const push = (x, y, z, c) => { pos.push(x, y, z); colr.push(c.r, c.g, c.b); return pos.length / 3 - 1; };
  // cap: centre + two rings (inner relief, rim)
  const centre = push(0, 0.45, 0, top);
  const inner = outline.map(([x, z]) => push(x * 0.55, 0.25 + r() * 0.35, z * 0.55, top.clone().offsetHSL(0, 0, (r() - 0.5) * 0.06)));
  const edge = outline.map(([x, z]) => push(x, 0, z, rim));
  for (let i = 0; i < N; i++) { const j = (i + 1) % N; idx.push(centre, inner[j], inner[i], inner[i], inner[j], edge[j], inner[i], edge[j], edge[i]); }
  // underside rings down to a tip
  let prev = edge;
  for (let k = 1; k <= RINGS; k++) {
    const t = k / RINGS, sc = Math.pow(1 - t, 1.25) * (0.95 + r() * 0.08), y = -t * depth;
    const c = (k % 2 ? rock : rockDark).clone().offsetHSL(0, 0, -t * 0.08);
    const ring = k === RINGS ? [push((r() - 0.5) * 0.6, -depth - 0.4, (r() - 0.5) * 0.6, rockDark)] : outline.map(([x, z]) => push(x * sc + (r() - 0.5) * 0.35, y + (r() - 0.5) * 0.25, z * sc + (r() - 0.5) * 0.35, c));
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N;
      if (ring.length === 1) idx.push(prev[i], ring[0], prev[j]);
      else idx.push(prev[i], ring[i], prev[j], prev[j], ring[i], ring[j]);
    }
    prev = ring;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(colr, 3));
  g.setIndex(idx); g.computeVertexNormals();
  const mesh = new THREE.Mesh(g, std('#ffffff', { vertexColors: true, transparent: true }));
  mesh.castShadow = true; mesh.receiveShadow = true;
  return { mesh, rx, rz, outline, depth };
}

// ---- scenery and landmarks (primitives only: tiny, offline, no model files)
function box(w, h, d, c, o) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), std(c, o)); m.castShadow = true; m.receiveShadow = true; return m; }
function cyl(rt, rb, h, c, seg = 10, o) { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), std(c, o)); m.castShadow = true; return m; }
function cone(r, h, c, seg = 8, o) { const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), std(c, o)); m.castShadow = true; return m; }
const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
const glow = (c) => ({ emissive: col(c), emissiveIntensity: 1.2 });

const LANDMARK = {
  observatory: (a) => { const g = new THREE.Group(); g.add(at(cyl(0.9, 1, 1.2, '#e8e4d8'), 0, 0.6, 0)); const d = new THREE.Mesh(new THREE.SphereGeometry(0.95, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), std(a, { metalness: 0.4, roughness: 0.4 })); d.position.y = 1.2; d.castShadow = true; g.add(d); const t = cyl(0.12, 0.16, 1.3, '#2a2f55'); t.position.set(0.3, 1.9, 0); t.rotation.z = -0.8; g.add(t); g.add(at(box(0.3, 0.3, 0.05, '#fde68a', glow('#fbbf24')), 0, 0.6, 0.98)); return g; },
  temple: (a) => { const g = new THREE.Group(); g.add(at(box(2.2, 0.25, 1.6, '#e7e2d3'), 0, 0.12, 0)); g.add(at(box(2, 0.2, 1.4, '#efeadc'), 0, 0.35, 0)); for (let i = 0; i < 4; i++) for (const z of [-0.55, 0.55]) g.add(at(cyl(0.09, 0.1, 1.1, '#f5f1e6'), -0.75 + i * 0.5, 1, z)); g.add(at(box(2.1, 0.18, 1.5, '#e7e2d3'), 0, 1.62, 0)); const roof = new THREE.Mesh(new THREE.CylinderGeometry(0, 1.15, 0.6, 4, 1), std(a)); roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, 0.7); roof.position.y = 1.98; roof.castShadow = true; g.add(roof); return g; },
  lab: (a) => { const g = new THREE.Group(); g.add(at(cyl(1.1, 1.2, 0.5, '#cfd6e6'), 0, 0.25, 0)); const d = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), std(a, { transparent: true, opacity: 0.55, metalness: 0.3, roughness: 0.1, emissive: col(a), emissiveIntensity: 0.25 })); d.position.y = 0.5; g.add(d); g.add(at(cyl(0.06, 0.06, 1.2, '#94a3b8'), 0.7, 1.1, 0)); g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), std('#67e8f9', glow('#22d3ee'))), 0.7, 1.75, 0)); return g; },
  tower: (a) => { const g = new THREE.Group(); g.add(at(cyl(0.45, 0.6, 2.6, '#d9d4c7', 8), 0, 1.3, 0)); g.add(at(cone(0.65, 0.9, a, 8), 0, 3.05, 0)); g.add(at(box(0.18, 0.3, 0.05, '#fde68a', glow('#fbbf24')), 0, 1.8, 0.52)); return g; },
  fortress: (a) => { const g = new THREE.Group(); g.add(at(box(2.2, 1, 1.4, '#cbd5e1'), 0, 0.5, 0)); for (const [x, z] of [[-1.1, -0.7], [1.1, -0.7], [-1.1, 0.7], [1.1, 0.7]]) { g.add(at(cyl(0.3, 0.34, 1.6, '#b8c2d0', 8), x, 0.8, z)); g.add(at(cone(0.38, 0.5, a, 8), x, 1.85, z)); } g.add(at(box(0.4, 0.55, 0.05, '#334155'), 0, 0.3, 0.72)); return g; },
  castle: (a) => { const g = LANDMARK.fortress(a); g.add(at(cyl(0.45, 0.5, 2.6, '#cbd5e1', 10), 0, 1.3, 0)); g.add(at(cone(0.55, 1, a, 10), 0, 3.1, 0)); g.add(at(box(0.12, 0.6, 0.02, a), 0.25, 3.9, 0)); return g; },
  factory: (a) => { const g = new THREE.Group(); g.add(at(box(2.2, 1, 1.3, '#9aa5b8'), 0, 0.5, 0)); for (let i = 0; i < 3; i++) { const r = box(0.7, 0.35, 1.3, '#7c879b'); r.position.set(-0.73 + i * 0.73, 1.15, 0); r.rotation.z = 0.35; g.add(r); } g.add(at(cyl(0.16, 0.2, 1.6, '#64748b'), 0.9, 1.6, -0.35)); for (let i = 0; i < 3; i++) g.add(at(box(0.3, 0.2, 0.04, '#67e8f9', glow('#22d3ee')), -0.6 + i * 0.6, 0.55, 0.66)); g.add(at(box(0.35, 0.35, 0.35, a), -0.9, 1.25, 0.3)); return g; },
  village: (a) => { const g = new THREE.Group(); [[-0.7, 0, 1.0], [0.5, -0.3, 1.3], [0.1, 0.6, 0.8]].forEach(([x, z, h]) => { g.add(at(box(0.8, h, 0.8, '#1e293b'), x, h / 2, z)); for (let k = 0.25; k < h - 0.1; k += 0.28) g.add(at(box(0.6, 0.06, 0.02, '#67e8f9', glow('#22d3ee')), x, k, z + 0.41)); }); g.add(at(cyl(0.04, 0.04, 1.8, '#94a3b8'), 0.9, 0.9, 0.5)); g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), std(a, glow(a))), 0.9, 1.85, 0.5)); return g; },
};
const KIT = {
  forest: (g, r, p) => { for (let i = 0; i < 7; i++) { const [x, z] = p(); const h = 0.7 + r() * 0.7, t = new THREE.Group(); t.add(at(cyl(0.06, 0.09, h * 0.5, '#6b4226', 5), 0, h * 0.25, 0)); t.add(at(cone(0.32 + r() * 0.15, h, r() < 0.5 ? '#166534' : '#15803d', 6), 0, h * 0.85, 0)); t.position.set(x, 0.3, z); t.userData.sway = r() * 6; g.add(t); } },
  houses: (g, r, p) => { for (let i = 0; i < 3; i++) { const [x, z] = p(); g.add(at(box(0.45, 0.4, 0.45, '#e2e8f0'), x, 0.5, z)); g.add(at(cone(0.38, 0.3, '#475569', 4), x, 0.85, z)); } },
  pylons: (g, r, p) => { for (let i = 0; i < 3; i++) { const [x, z] = p(); g.add(at(cyl(0.05, 0.08, 1.2, '#94a3b8', 6), x, 0.9, z)); g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), std('#22d3ee', glow('#22d3ee'))), x, 1.55, z)); } },
  crystals: (g, r, p) => { for (let i = 0; i < 4; i++) { const [x, z] = p(); const c = new THREE.Mesh(new THREE.OctahedronGeometry(0.22 + r() * 0.15), std('#a78bfa', { ...glow('#8b5cf6'), emissiveIntensity: 0.6, transparent: true, opacity: 0.9 })); c.scale.y = 2; c.position.set(x, 0.75, z); c.userData.spin = 0.3 + r(); g.add(c); } },
  rocks: (g, r, p) => { for (let i = 0; i < 4; i++) { const [x, z] = p(); const k = new THREE.Mesh(new THREE.DodecahedronGeometry(0.2 + r() * 0.2), std('#8a8580')); k.position.set(x, 0.4, z); k.castShadow = true; g.add(k); } },
  peak: (g, r, p) => { const [x, z] = p(); g.add(at(cone(1.1, 2.2, '#7c7670', 7), x, 1.3, z)); g.add(at(cone(0.45, 0.8, '#f8fafc', 7), x, 2.2, z)); },
  waterfall: (g, r, p, s) => { const a = r() * Math.PI * 2, x = Math.cos(a) * s.rx * 0.9, z = Math.sin(a) * s.rz * 0.9; const w = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 3), new THREE.MeshBasicMaterial({ color: '#bae6fd', transparent: true, opacity: 0.7, side: THREE.DoubleSide })); w.position.set(x, -1.2, z); w.lookAt(0, -1.2, 0); w.userData.fall = true; g.add(w); },
};

function sky(env) {
  const g = new THREE.SphereGeometry(400, 24, 12), m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { a: { value: col(env.sky[0]) }, b: { value: col(env.sky[1]) }, c: { value: col(env.sky[2]) } },
    vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: 'uniform vec3 a,b,c; varying vec3 p; void main(){ float h = p.y; vec3 col = h > .15 ? mix(b, a, smoothstep(.15,.8,h)) : mix(c, b, smoothstep(-.1,.15,h)); gl_FragColor = vec4(col,1.); }' });
  return new THREE.Mesh(g, m);
}
function ocean(env) {
  const g = new THREE.PlaneGeometry(500, 500, 160, 160); g.rotateX(-Math.PI / 2);
  const m = new THREE.ShaderMaterial({ transparent: false, fog: true,
    uniforms: { ...THREE.UniformsLib.fog, t: { value: 0 }, deep: { value: col(env.ocean[1]) }, shallow: { value: col(env.ocean[0]) }, sun: { value: new THREE.Vector3(0.5, 0.7, 0.3).normalize() } },
    vertexShader: `uniform float t; varying float h; varying vec3 wp; ${THREE.ShaderChunk.fog_pars_vertex}
      void main(){ vec3 p = position; h = sin(p.x*.18+t*.9)*.25 + sin(p.z*.22+t*1.1)*.2 + sin((p.x+p.z)*.07+t*.5)*.35; p.y += h; wp = p;
      vec4 mvPosition = modelViewMatrix * vec4(p,1.); gl_Position = projectionMatrix * mvPosition; ${THREE.ShaderChunk.fog_vertex} }`,
    fragmentShader: `uniform vec3 deep, shallow, sun; varying float h; varying vec3 wp; ${THREE.ShaderChunk.fog_pars_fragment}
      void main(){ vec3 n = normalize(vec3(-cos(wp.x*.18)*.05, 1., -cos(wp.z*.22)*.05)); float s = pow(max(dot(reflect(-sun, n), vec3(0.,1.,0.)), 0.), 40.);
      vec3 c = mix(deep, shallow, smoothstep(-.6,.8,h)) + s*.35 + smoothstep(.55,.8,h)*.12; gl_FragColor = vec4(c,1.); ${THREE.ShaderChunk.fog_fragment} }` });
  const o = new THREE.Mesh(g, m); o.position.y = -6; return o;
}

export function webglOK() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}

/** Mount the 3D map into `view`. hooks: info(world) → {state}, onIsland(island), onWorld(world), onFocus(island|null), labelHtml(dest). */
export async function mount3D(view, m, hooks) {
  THREE ||= await import('../vendor/three.module.min.js');
  const reduce = hooks.still || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.95 + 0.25 * (m.env.light ?? 1);
  renderer.domElement.className = 'a3d';
  view.appendChild(renderer.domElement);
  const labels = document.createElement('div'); labels.className = 'a3labels'; view.appendChild(labels);

  const scene = new THREE.Scene(); scene.fog = new THREE.Fog(col(m.env.sky[1]), 60, 190);
  scene.add(sky(m.env)); const sea = ocean(m.env); scene.add(sea);
  scene.add(new THREE.HemisphereLight(col(m.env.sky[2]).lerp(col('#ffffff'), 0.6), col(m.env.ocean[1]), 0.9));
  const sun = new THREE.DirectionalLight('#fff4e0', 2.2); sun.position.set(30, 50, 25); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -60, right: 60, top: 45, bottom: -45, near: 1, far: 160 }); scene.add(sun);
  // stars
  const sg = new THREE.BufferGeometry(), sp = []; const sr = rng('stars' + m.env.deco);
  for (let i = 0; i < m.env.stars * 4; i++) { const a = sr() * Math.PI * 2, e = 0.25 + sr() * 1.1; sp.push(Math.cos(a) * Math.cos(e) * 350, Math.sin(e) * 350, Math.sin(a) * Math.cos(e) * 350); }
  sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#ffffff', size: 1.4, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.8 })); scene.add(stars);

  // islands
  const toW = (x, y) => [(x - m.w / 2) / U, (y - m.h / 2) / U];
  const isl = m.islands.map((s, i) => {
    const r = rng(s.id + s.name), [x, z] = toW(s.x, s.y), body = islandMesh(s, r), g = new THREE.Group();
    g.add(body.mesh);
    const free = () => { for (let k = 0; k < 20; k++) { const a = r() * Math.PI * 2, d = 0.25 + r() * 0.6, px = Math.cos(a) * body.rx * d, pz = Math.sin(a) * body.rz * d; if (!m.dests.some((dd) => dd.island === s && Math.hypot(toW(dd.x, dd.y)[0] - x - px, toW(dd.x, dd.y)[1] - z - pz) < 1.6)) return [px, pz]; } return [0, 0]; };
    for (const k of s.kit || ['forest', 'rocks']) KIT[k]?.(g, r, free, body);
    const baseY = 2 + (s.z || 2) * 0.6 + i * 0.3;
    g.position.set(x, baseY, z); g.rotation.y = -(s.rot || 0) * Math.PI / 180 * 0.5;
    g.userData = { island: s, baseY, phase: r() * 6, amp: (s.float?.[0] || 6) / 30, body };
    body.mesh.userData.islandId = s.id;
    scene.add(g);
    return g;
  });
  // world landmarks on their islands
  const marks = m.dests.map((d) => {
    const g = isl.find((x) => x.userData.island === d.island), [wx, wz] = toW(d.x, d.y);
    const lm = (LANDMARK[d.island.building] || LANDMARK.tower)(d.world.color || '#6d5dfc');
    const local = new THREE.Vector3(wx, 0, wz).sub(new THREE.Vector3(g.position.x, 0, g.position.z)).applyAxisAngle(new THREE.Vector3(0, 1, 0), -g.rotation.y);
    lm.position.set(local.x, 0.35, local.z); lm.scale.setScalar(0.75); lm.userData.worldId = d.world.id;
    lm.traverse((o) => { if (o.isMesh) o.userData.worldId = d.world.id; });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.15, 32), new THREE.MeshBasicMaterial({ color: '#e9b949', transparent: true, opacity: 0, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.set(local.x, 0.42, local.z); g.add(ring); g.add(lm);
    return { d, g, lm, ring, anchor: new THREE.Vector3(local.x, 2.6, local.z) };
  });
  // progression route: arcs between consecutive worlds (gold = travelled, white = open, faint = locked)
  const route = new THREE.Group(); scene.add(route);
  const routeMats = [];
  for (let i = 1; i < marks.length; i++) {
    const a = marks[i - 1], b = marks[i]; a.g.updateMatrixWorld(); b.g.updateMatrixWorld();
    const pa = a.lm.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.3, 0)), pb = b.lm.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.3, 0));
    const mid = pa.clone().lerp(pb, 0.5); mid.y += a.g === b.g ? 0.8 : 3;
    const st = hooks.info(b.d.world).state, done = ['done', 'perfect'].includes(hooks.info(a.d.world).state) && st !== 'locked';
    const mat = new THREE.MeshBasicMaterial({ color: done ? '#e9b949' : st === 'locked' || st === 'soon' ? '#94a3b8' : '#ffffff', transparent: true, opacity: st === 'locked' || st === 'soon' ? 0.25 : 0.85 });
    routeMats.push(mat);
    route.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(pa, mid, pb), 24, 0.06, 5), mat));
  }

  // camera + controls
  const camera = new THREE.PerspectiveCamera(42, 1, 0.5, 900);
  const span = Math.max(m.w, m.h) / U;
  const home = { target: new THREE.Vector3(0, 2, 2), dist: span * 0.95, az: 0, el: 0.78 };
  const cam = { ...home, target: home.target.clone() }, goal = { ...home, target: home.target.clone() };
  let focused = null;
  const place = () => { const { target: t, dist, az, el } = cam; camera.position.set(t.x + Math.sin(az) * Math.cos(el) * dist, t.y + Math.sin(el) * dist, t.z + Math.cos(az) * Math.cos(el) * dist); camera.lookAt(t); };
  const resize = () => { const w = view.clientWidth || 1, h = view.clientHeight || 1; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
  resize(); const ro = new ResizeObserver(resize); ro.observe(view);
  const clampGoal = () => { goal.dist = Math.min(span * 1.4, Math.max(6, goal.dist)); goal.el = Math.min(1.35, Math.max(0.35, goal.el)); goal.az = Math.max(-1.1, Math.min(1.1, goal.az)); goal.target.x = Math.max(-span / 2, Math.min(span / 2, goal.target.x)); goal.target.z = Math.max(-span / 2.5, Math.min(span / 2.5, goal.target.z)); };
  const flyTo = (g) => {
    focused = g;
    if (g) { const b = g.userData.body; goal.target.set(g.position.x, g.userData.baseY + 0.5, g.position.z); goal.dist = Math.max(b.rx, b.rz) * 3.1 + 6; goal.el = 0.62; goal.az = g.rotation.y * 0.3; }
    else { goal.target.copy(home.target); goal.dist = home.dist; goal.el = home.el; goal.az = home.az; }
    if (reduce) { cam.target.copy(goal.target); Object.assign(cam, { dist: goal.dist, el: goal.el, az: goal.az }); }
    for (const x of isl) x.children[0].material.opacity = !g || x === g ? 1 : 0.45;
    hooks.onFocus?.(g ? g.userData.island : null);
  };

  // pointer: drag pans (or rotates with right button / two fingers / shift), click selects
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const pts = new Map(); let moved = 0, pinch = 0, rot = false;
  const el = renderer.domElement;
  el.addEventListener('contextmenu', (e) => e.preventDefault());
  el.addEventListener('pointerdown', (e) => { el.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; rot = e.button === 2 || e.shiftKey; if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
  el.addEventListener('pointermove', (e) => {
    if (!pts.has(e.pointerId)) { hover(e); return; }
    const [px, py] = pts.get(e.pointerId), dx = e.clientX - px, dy = e.clientY - py; pts.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.abs(dx) + Math.abs(dy);
    if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); goal.dist *= pinch / d; pinch = d; goal.az -= dx * 0.002; clampGoal(); return; }
    if (rot) { goal.az -= dx * 0.005; goal.el += dy * 0.004; }
    else { const k = goal.dist / (view.clientHeight || 600) * 1.1, ca = Math.cos(goal.az), sa = Math.sin(goal.az); goal.target.x -= (dx * ca + dy * sa) * k; goal.target.z -= (-dx * sa + dy * ca) * k; }
    clampGoal();
  });
  const up = (e) => { pts.delete(e.pointerId); if (moved < 6 && e.type === 'pointerup') pick(e); };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  el.addEventListener('wheel', (e) => { e.preventDefault(); goal.dist *= e.deltaY > 0 ? 1.12 : 1 / 1.12; clampGoal(); }, { passive: false });
  const hitAt = (e) => { const r = el.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera); return ray.intersectObjects(isl, true)[0]?.object; };
  let hot = null;
  function hover(e) {
    const o = hitAt(e), g = o && isl.find((x) => x === o.parent || x === o.parent?.parent || x === o.parent?.parent?.parent);
    if (g !== hot) { if (hot) hot.children[0].material.emissive?.setRGB(0, 0, 0); hot = g; if (hot) hot.children[0].material.emissive?.setRGB(0.08, 0.07, 0.03); el.style.cursor = hot ? 'pointer' : 'grab'; hooks.onHover?.(hot ? hot.userData.island : null, e); }
  }
  function pick(e) {
    const o = hitAt(e); if (!o) return;
    const g = isl.find((x) => { let p = o; while (p) { if (p === x) return true; p = p.parent; } return false; });
    if (o.userData.worldId && focused === g) { hooks.onWorld(m.dests.find((d) => d.world.id === o.userData.worldId).world); return; }
    if (g) { flyTo(g); hooks.onIsland(g.userData.island); }
  }

  // HTML labels (buttons) for islands and worlds
  labels.innerHTML = isl.map((g) => `<button type="button" class="a3isl" data-is="${g.userData.island.id}">${hooks.esc(g.userData.island.name)}</button>`).join('') + m.dests.map((d) => hooks.labelHtml(d)).join('');
  const islBtns = [...labels.querySelectorAll('.a3isl')], wBtns = [...labels.querySelectorAll('.adest')];
  islBtns.forEach((b) => { b.onclick = () => { const g = isl.find((x) => x.userData.island.id === b.dataset.is); flyTo(g); hooks.onIsland(g.userData.island); }; });
  wBtns.forEach((b) => { b.addEventListener('click', () => { const mk = marks.find((x) => x.d.world.id === b.dataset.w); if (focused !== mk.g) flyTo(mk.g); }, true); });
  const v = new THREE.Vector3();
  const project = () => {
    const w = view.clientWidth, h = view.clientHeight;
    isl.forEach((g, i) => { v.set(g.position.x, g.userData.baseY + 3.2, g.position.z).project(camera); const b = islBtns[i]; const vis = v.z < 1 && (!focused || focused === g); b.style.transform = `translate(${(v.x * 0.5 + 0.5) * w}px,${(-v.y * 0.5 + 0.5) * h}px) translate(-50%,-100%)`; b.hidden = !vis; });
    marks.forEach((mk, i) => { mk.g.localToWorld(v.copy(mk.anchor)); v.project(camera); const b = wBtns[i]; b.style.left = `${(v.x * 0.5 + 0.5) * w}px`; b.style.top = `${(-v.y * 0.5 + 0.5) * h}px`; b.classList.toggle('far', !focused); b.hidden = v.z > 1; });
  };

  // loop
  let raf = 0, last = performance.now(), alive = true;
  const states = marks.map((mk) => hooks.info(mk.d.world).state);
  const dispose = () => { if (!alive) return; alive = false; cancelAnimationFrame(raf); ro.disconnect(); renderer.dispose(); scene.traverse((o) => { o.geometry?.dispose?.(); o.material?.dispose?.(); }); };
  const loop = (now) => {
    if (!alive) return;
    if (!view.isConnected) { dispose(); return; } // the router replaced the screen
    const dt = Math.min(0.05, (now - last) / 1000), t = now / 1000; last = now;
    const k = reduce ? 1 : 1 - Math.pow(0.0025, dt);
    cam.target.lerp(goal.target, k); cam.dist += (goal.dist - cam.dist) * k; cam.az += (goal.az - cam.az) * k; cam.el += (goal.el - cam.el) * k;
    place();
    if (!reduce) {
      sea.material.uniforms.t.value = t * m.env.speed;
      for (const g of isl) { g.position.y = g.userData.baseY + Math.sin(t * 0.6 + g.userData.phase) * g.userData.amp; g.traverse((o) => { if (o.userData.sway !== undefined) o.rotation.z = Math.sin(t * 1.3 + o.userData.sway) * 0.05; if (o.userData.spin) o.rotation.y += dt * o.userData.spin; if (o.userData.fall) o.material.opacity = 0.55 + Math.sin(t * 6) * 0.1; }); }
      marks.forEach((mk, i) => { const s = states[i]; mk.ring.material.opacity = s === 'avail' || s === 'progress' ? 0.35 + Math.sin(t * 3) * 0.25 : s === 'perfect' ? 0.6 : 0; mk.ring.scale.setScalar(1 + Math.sin(t * 3) * 0.06); });
      stars.material.opacity = 0.65 + Math.sin(t * 0.7) * 0.15;
    }
    renderer.render(scene, camera); project();
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  // keyboard: arrows pan, +/- zoom
  const key = (e) => { const s = goal.dist * 0.05, map = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }[e.key]; if (map && (e.target === el || e.target === view)) { goal.target.x += map[0]; goal.target.z += map[1]; clampGoal(); e.preventDefault(); } };
  view.addEventListener('keydown', key);
  el.tabIndex = 0; el.setAttribute('aria-label', '3D map. Drag to move, right-drag to rotate, scroll to zoom. Use the labels to select places.');

  return {
    mode: '3d',
    zoom: (dir) => { goal.dist *= dir > 0 ? 0.8 : 1.25; clampGoal(); },
    reset: () => flyTo(null),
    focus: (id) => flyTo(isl.find((x) => x.userData.island.id === id) || null),
    focused: () => focused?.userData.island || null,
    stats: () => ({ islands: isl.length, landmarks: marks.length, routes: route.children.length, calls: renderer.info.render.calls }),
    dispose,
  };
}
