// Basics Village on Foundation Shores (MATH 251, World 1): an illustrated coastal settlement behind the level path.
// Each level is a real place in the village (Town Hall first, the Lighthouse for the boss). Buildings are fixed-aspect
// SVG sprites lit from the upper left; the coastline is a stretchable layer. Purely decorative: the level buttons work
// the same if any of this fails to draw. Animations are CSS only and stop under reduced motion.

// ---- shared bits ----
const shadow = (w = 46) => `<ellipse cx="60" cy="104" rx="${w}" ry="5" fill="rgba(30,40,20,.28)"/>`;
const win = (x, y, w = 8, h = 10) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5" fill="#fde68a"/><rect x="${x}" y="${y}" width="${w}" height="${h / 2}" fill="#fbbf24" opacity=".45"/><path d="M${x + w / 2} ${y}v${h}M${x} ${y + h / 2}h${w}" stroke="#7c5a3a" stroke-width=".9"/>`;
const flag = (x, y, c = '#dc2626') => `<path d="M${x} ${y}v-24" stroke="#4b3a2a" stroke-width="1.6"/><path class="vflag" d="M${x} ${y - 24}c5-2 9 2 14 0v8c-5 2-9-2-14 0z" fill="${c}"/>`;
const grad = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;

const B = {
  townhall: () => `${shadow(50)}<defs>${grad('vthw', '#f3ead8', '#cdbf9f')}${grad('vthr', '#8b3a2e', '#5e231b')}</defs>
    <rect x="16" y="56" width="88" height="44" fill="url(#vthw)"/><path d="M10 58L60 26l50 32z" fill="url(#vthr)"/><path d="M60 26l50 32H60z" fill="#000" opacity=".12"/>
    <circle cx="60" cy="46" r="7" fill="#f8fafc" stroke="#5e231b" stroke-width="1.5"/><path d="M60 41v5l3 2" stroke="#1e293b" stroke-width="1.2" fill="none"/>
    ${[24, 40, 74, 90].map((x) => `<rect x="${x - 3}" y="60" width="6" height="38" fill="#fffaf0"/><rect x="${x + 1}" y="60" width="2" height="38" fill="#d6cbb2"/>`).join('')}
    ${win(30, 66)}${win(82, 66)}<path d="M52 98V76a8 8 0 0 1 16 0v22z" fill="#5b3a22"/><circle cx="64" cy="88" r="1" fill="#fde68a"/>
    <rect x="12" y="98" width="96" height="4" fill="#b9ab8c"/><rect x="18" y="102" width="84" height="3" fill="#a3967a"/>${flag(60, 26)}`,
  school: () => `${shadow(42)}<defs>${grad('vscw', '#c2603f', '#8f3f28')}</defs>
    <rect x="22" y="58" width="76" height="42" fill="url(#vscw)"/><path d="M16 60L60 34l44 26z" fill="#3f4a5a"/><path d="M60 34l44 26H60z" fill="#000" opacity=".15"/>
    <rect x="52" y="20" width="16" height="18" fill="#e8dcc4"/><path d="M48 22L60 10l12 12z" fill="#3f4a5a"/><circle cx="60" cy="29" r="3.5" fill="#d4a017"/>
    ${win(30, 68)}${win(44, 68)}${win(68, 68)}${win(82, 68)}<rect x="54" y="80" width="12" height="20" fill="#4a2f1b"/><path d="M22 58h76" stroke="#e8dcc4" stroke-width="2"/>`,
  library: () => `${shadow(46)}<defs>${grad('vlbw', '#e2e8f0', '#a8b3c2')}</defs>
    <rect x="18" y="52" width="84" height="48" fill="url(#vlbw)"/><path d="M28 52a32 26 0 0 1 64 0z" fill="#4d7c8a"/><path d="M60 26a32 26 0 0 1 32 26H60z" fill="#000" opacity=".14"/>
    <rect x="56" y="18" width="8" height="10" fill="#4d7c8a"/><circle cx="60" cy="16" r="3" fill="#d4a017"/>
    ${[28, 46, 70, 86].map((x) => `<path d="M${x - 5} 92V70a5 5 0 0 1 10 0v22z" fill="#fde68a"/><path d="M${x} 66v26" stroke="#7c8796" stroke-width="1"/>`).join('')}
    <path d="M54 100V78a6 6 0 0 1 12 0v22z" fill="#3b2a1a"/><rect x="14" y="98" width="92" height="5" fill="#94a3b8"/>`,
  signpost: () => `${shadow(30)}<path d="M58 102V30h5v72z" fill="#7c5a3a"/><path d="M61 30h3v72h-3z" fill="#5b3f28"/>
    <path d="M62 36h34l8 7-8 7H62z" fill="#d6b77a" stroke="#7c5a3a" stroke-width="1.5"/><path d="M58 56H24l-8 7 8 7h34z" fill="#c9a668" stroke="#7c5a3a" stroke-width="1.5"/>
    <path d="M68 43h24M22 63h30" stroke="#7c5a3a" stroke-width="1.5" stroke-dasharray="3 2"/>
    <circle cx="60" cy="26" r="5" fill="#fde68a" class="vlamp"/><path d="M55 22h10l-2-4h-6z" fill="#3f3f46"/>
    <ellipse cx="30" cy="96" rx="12" ry="5" fill="#9ca3af"/><rect x="20" y="86" width="20" height="10" fill="#9ca3af"/><rect x="22" y="84" width="16" height="4" fill="#6b7280"/>`,
  harbour: () => `${shadow(42)}<defs>${grad('vhbw', '#f8fafc', '#cbd5e1')}</defs>
    <rect x="24" y="54" width="70" height="46" fill="url(#vhbw)"/><path d="M18 56L59 30l41 26z" fill="#1d4e89"/><path d="M59 30l41 26H59z" fill="#000" opacity=".15"/>
    ${win(32, 64, 10, 12)}${win(76, 64, 10, 12)}<rect x="52" y="76" width="14" height="24" fill="#1d4e89"/>
    <circle cx="59" cy="46" r="5" fill="none" stroke="#f8fafc" stroke-width="2"/><path d="M59 41v10M54 46h10" stroke="#f8fafc" stroke-width="1.4"/>
    <path d="M102 100V40" stroke="#4b3a2a" stroke-width="1.6"/><path class="vflag" d="M102 40c5-2 9 2 14 0v7c-5 2-9-2-14 0z" fill="#facc15"/><path class="vflag" d="M102 49c5-2 9 2 14 0v7c-5 2-9-2-14 0z" fill="#1d4e89"/>`,
  workshop: () => `${shadow(44)}<defs>${grad('vwsw', '#b98a5c', '#7a5534')}</defs>
    <rect x="20" y="58" width="80" height="42" fill="url(#vwsw)"/><path d="M20 58h80M20 79h80M40 58v42M80 58v42M20 58l20 21M80 79l20-21" stroke="#4a3020" stroke-width="2"/>
    <path d="M14 60L60 32l46 28z" fill="#6b4f36"/><path d="M60 32l46 28H60z" fill="#000" opacity=".15"/>
    <rect x="80" y="30" width="10" height="20" fill="#78716c"/><g class="vsmoke"><circle cx="85" cy="24" r="5" fill="#e5e7eb" opacity=".7"/><circle cx="89" cy="14" r="7" fill="#e5e7eb" opacity=".5"/><circle cx="84" cy="3" r="8" fill="#e5e7eb" opacity=".3"/></g>
    <rect x="46" y="72" width="28" height="28" fill="#3b2a1a"/><path d="M46 72h28v4H46z" fill="#2a1d12"/>${win(26, 64)}${win(86, 64)}
    <path d="M100 100l6-14h10l-4 14M102 92h12" stroke="#7c5a3a" stroke-width="2" fill="none"/>`,
  boatyard: () => `${shadow(48)}<path d="M14 100V56l46-20 46 20v44z" fill="#8b6a4a"/><path d="M60 36l46 20v44H60z" fill="#000" opacity=".14"/>
    <path d="M14 56l46-20 46 20" stroke="#5b3f28" stroke-width="4" fill="none"/><rect x="34" y="62" width="52" height="38" fill="#2b2016"/>
    <path d="M36 92q24 10 48 0l-4-12H40z" fill="#e2e8f0"/><path d="M40 80h40" stroke="#1d4e89" stroke-width="2"/><path d="M60 80V56" stroke="#7c5a3a" stroke-width="2"/>
    <path d="M36 100h48" stroke="#5b3f28" stroke-width="3"/>`,
  lighthouse: () => `${shadow(40)}<defs>${grad('vlhw', '#ffffff', '#d4d4d8')}</defs>
    <path d="M18 104c4-14 20-18 42-18s38 4 42 18z" fill="#78716c"/><path d="M60 86c22 0 38 4 42 18H60z" fill="#000" opacity=".15"/>
    <path d="M48 90l4-58h16l4 58z" fill="url(#vlhw)"/><path d="M49.5 70l2-16h17l2 16zM48.6 84l.8-8h21.2l.8 8z" fill="#dc2626"/>
    <rect x="46" y="26" width="28" height="7" rx="2" fill="#3f3f46"/><rect x="50" y="12" width="20" height="14" fill="#fef3c7" class="vlamp"/><path d="M50 12h20M55 12v14M65 12v14" stroke="#3f3f46" stroke-width="1.5"/>
    <path d="M46 12l14-10 14 10z" fill="#3f3f46"/><path d="M56 90v-12a4 4 0 0 1 8 0v12z" fill="#3b2a1a"/>
    <g class="vbeam"><path d="M60 19L-40 2v34z" fill="url(#vbeamg)"/><path d="M60 19l100-17v34z" fill="url(#vbeamg2)"/></g>
    <defs><linearGradient id="vbeamg" x1="1" x2="0"><stop offset="0" stop-color="#fef9c3" stop-opacity=".8"/><stop offset="1" stop-color="#fef9c3" stop-opacity="0"/></linearGradient><linearGradient id="vbeamg2" x1="0" x2="1"><stop offset="0" stop-color="#fef9c3" stop-opacity=".8"/><stop offset="1" stop-color="#fef9c3" stop-opacity="0"/></linearGradient></defs>`,
};
export const building = (kind) => `<svg class="vb ${kind}" viewBox="0 0 120 110" aria-hidden="true">${B[kind]()}</svg>`;

// ---- scenery sprites ----
const S = {
  pine: `<svg viewBox="0 0 40 60"><ellipse cx="20" cy="57" rx="12" ry="3" fill="rgba(30,40,20,.25)"/><rect x="18" y="44" width="4" height="13" fill="#6b4226"/><g class="vsway"><path d="M20 4L6 30h28z" fill="#3f7d4e"/><path d="M20 16L4 46h32z" fill="#356b42"/><path d="M20 4l14 26H20zM20 16l16 30H20z" fill="#000" opacity=".12"/></g></svg>`,
  palm: `<svg viewBox="0 0 50 60"><ellipse cx="22" cy="57" rx="10" ry="3" fill="rgba(30,40,20,.25)"/><path d="M22 57c0-16 2-28 6-38" stroke="#8b6a4a" stroke-width="4" fill="none"/><g class="vsway" style="transform-origin:28px 18px"><path d="M28 18c-8-8-18-6-24 0 8-2 16 0 24 0zM28 18c6-10 16-10 22-6-8 0-16 2-22 6zM28 18c-2-10 4-16 10-18-4 6-6 12-10 18zM28 18c-10 2-14 10-14 18 4-8 8-14 14-18zM28 18c8 2 14 10 14 18-4-8-8-14-14-18z" fill="#4d8f4f"/></g></svg>`,
  rock: `<svg viewBox="0 0 40 24"><path d="M2 22c2-10 8-16 16-16s18 6 20 16z" fill="#8a8f98"/><path d="M18 6c8 0 18 6 20 16H20z" fill="#000" opacity=".18"/></svg>`,
  hut: `<svg viewBox="0 0 60 50"><ellipse cx="30" cy="47" rx="22" ry="3" fill="rgba(30,40,20,.25)"/><rect x="10" y="24" width="40" height="22" fill="#c9a66b"/><path d="M6 26L30 8l24 18z" fill="#8b5e34"/><path d="M30 8l24 18H30z" fill="#000" opacity=".15"/><rect x="26" y="32" width="8" height="14" fill="#5b3a22"/><rect x="14" y="30" width="7" height="7" fill="#fde68a"/></svg>`,
  pier: `<svg viewBox="0 0 120 40"><rect x="0" y="12" width="120" height="10" fill="#9a7650"/><path d="M0 12h120" stroke="#c8a477" stroke-width="2"/>${[8, 30, 52, 74, 96, 116].map((x) => `<rect x="${x}" y="20" width="4" height="18" fill="#6b4f36"/>`).join('')}<path d="M0 22h120" stroke="#6b4f36" stroke-width="2"/></svg>`,
  boat: `<svg viewBox="0 0 60 50"><g class="vbob"><path d="M8 36h44l-6 9H14z" fill="#7c2d12"/><path d="M8 36h44" stroke="#fde68a" stroke-width="1.5"/><path d="M30 36V6" stroke="#4b3a2a" stroke-width="2"/><path d="M31 8l18 24H31z" fill="#f8fafc"/><path d="M29 12L14 32h15z" fill="#e2e8f0"/></g></svg>`,
  isle: `<svg viewBox="0 0 120 40"><path d="M0 34c20-4 30-22 52-24s38 12 68 24z" fill="#5b7f8c" opacity=".55"/><path d="M60 12l6-8 6 8" fill="#5b7f8c" opacity=".5"/></svg>`,
  birds: `<svg viewBox="0 0 60 24"><path d="M2 10q5-6 10 0q5-6 10 0M30 4q4-5 8 0q4-5 8 0M40 18q3-4 6 0q3-4 6 0" stroke="#334155" stroke-width="1.4" fill="none" opacity=".6"/></svg>`,
  cloud: `<svg viewBox="0 0 120 40"><ellipse cx="40" cy="26" rx="34" ry="12" fill="#fff"/><ellipse cx="66" cy="18" rx="26" ry="14" fill="#fff"/><ellipse cx="88" cy="26" rx="26" ry="10" fill="#fff"/></svg>`,
  flowers: `<svg viewBox="0 0 40 16"><g class="vsway">${[4, 12, 20, 28, 36].map((x, i) => `<path d="M${x} 16v-8" stroke="#3f7d4e" stroke-width="1.4"/><circle cx="${x}" cy="7" r="2.4" fill="${['#f472b6', '#facc15', '#f8fafc', '#fb7185', '#c084fc'][i]}"/>`).join('')}</g></svg>`,
};
const sprite = (k, x, y, w, cls = '') => `<span class="vsp ${k} ${cls}" style="left:${x}%;top:${y}px;width:${w}px">${S[k]}</span>`;

// ---- the World 1 scene ----
export const SCENES = {
  w1: {
    village: 'Basics Village', island: 'Foundation Shores', ambient: 'shores',
    places: [['townhall', 'Town Hall'], ['school', 'Schoolhouse'], ['library', 'Library'], ['signpost', 'Crossroads Signpost'], ['harbour', 'Harbour Office'], ['workshop', "Carpenter's Workshop"], ['boatyard', 'Boatyard'], ['lighthouse', 'Lighthouse']],
  },
};
export const sceneFor = (worldId) => SCENES[worldId] || null;

/** The coastline, sea, sand and scenery behind a path of height H (rows of 150px). */
export function sceneLayer(H) {
  const k = H / 1200, y = (v) => Math.round(v * k);
  const sea = `M100 0L90 0C87 ${y(250)} 95 ${y(520)} 88 ${y(760)}C84 ${y(880)} 74 ${y(960)} 68 ${y(1040)}C64 ${y(1090)} 66 ${y(1150)} 62 ${H}L100 ${H}Z`;
  const sand = `M100 0L85 0C82 ${y(250)} 90 ${y(520)} 83 ${y(760)}C79 ${y(880)} 69 ${y(960)} 62 ${y(1040)}C57 ${y(1090)} 59 ${y(1150)} 55 ${H}L100 ${H}Z`;
  const waves = Array.from({ length: Math.ceil(H / 90) }, (_, i) => `<path class="vwave" style="animation-delay:-${(i * 1.7).toFixed(1)}s" d="M86 ${i * 90 + 40}q3 -4 6 0t6 0t6 0"/>`).join('');
  return `<div class="vscene" aria-hidden="true">
    <svg class="vland" viewBox="0 0 100 ${H}" preserveAspectRatio="none"><defs>
      <linearGradient id="vgrass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9cc77e"/><stop offset="1" stop-color="#6f9d58"/></linearGradient>
      <linearGradient id="vsea" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5bb8d8"/><stop offset="1" stop-color="#1f6f9f"/></linearGradient></defs>
      <rect width="100" height="${H}" fill="url(#vgrass)"/>
      <path d="M0 0h40c-6 ${y(60)}-24 ${y(90)}-40 ${y(70)}z" fill="#7fae66" opacity=".8"/>
      <path d="${sand}" fill="#ead9a8"/><path d="${sea}" fill="url(#vsea)"/>
      <path d="M${90} 0C87 ${y(250)} 95 ${y(520)} 88 ${y(760)}C84 ${y(880)} 74 ${y(960)} 68 ${y(1040)}C64 ${y(1090)} 66 ${y(1150)} 62 ${H}" fill="none" stroke="#f8fafc" stroke-width="3" opacity=".7" vector-effect="non-scaling-stroke" class="vfoam"/>
      ${waves}</svg>
    <span class="vlight"></span>
    ${sprite('isle', 96, y(150), 110)}${sprite('isle', 97, y(620), 80)}
    ${sprite('pier', 93, y(410), 150)}${sprite('boat', 96, y(480), 56)}${sprite('boat', 82, y(1180), 50)}
    ${sprite('rock', 87, y(640), 34)}${sprite('rock', 70, y(1080), 40)}${sprite('rock', 60, y(1190), 30)}
    ${sprite('pine', 6, y(30), 40)}${sprite('pine', 10, y(70), 30)}${sprite('palm', 70, y(150), 46)}${sprite('pine', 36, y(390), 34)}
    ${sprite('hut', 8, y(330), 56)}${sprite('palm', 64, y(660), 44)}${sprite('pine', 6, y(780), 36)}${sprite('hut', 36, y(930), 50)}${sprite('pine', 8, y(1110), 38)}
    ${sprite('flowers', 30, y(160), 40)}${sprite('flowers', 62, y(470), 40)}${sprite('flowers', 12, y(560), 40)}${sprite('flowers', 40, y(1040), 40)}
    <span class="vsky">${sprite('birds', 30, y(40), 60, 'vfly')}${sprite('birds', 60, y(520), 46, 'vfly v2')}${sprite('cloud', 20, y(110), 150, 'vcloud')}${sprite('cloud', 60, y(700), 120, 'vcloud c2')}</span>
  </div>`;
}

/** A small framed view of a building for the quest card. */
export const buildingArt = (kind) => `<span class="vart"><svg class="vart-bg" viewBox="0 0 230 150" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="vab" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7dd3fc"/><stop offset=".55" stop-color="#e0f2fe"/><stop offset=".56" stop-color="#9cc77e"/><stop offset="1" stop-color="#6f9d58"/></linearGradient></defs><rect width="230" height="150" fill="url(#vab)"/><path d="M150 82h80v68h-60z" fill="#5bb8d8"/><path d="M150 82l20 68" stroke="#ead9a8" stroke-width="10"/></svg>${building(kind)}</span>`;
