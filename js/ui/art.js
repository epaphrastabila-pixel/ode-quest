// Course landscape artwork: layered vector scenes (sky, ranges, architecture, light), one identity per course.
// Pure strings; used by the dashboard hero, course cards and world banners.
const THEMES = {
  math251: { sky: ['#0f1a3d', '#2a2f7a', '#e9b949'], hill: ['#1d2a6b', '#15204f', '#0f1a3d'], glow: '#e9b949', arch: 'observatory' },
  coe253: { sky: ['#06222a', '#0f5a63', '#5eead4'], hill: ['#0c4a52', '#083640', '#06222a'], glow: '#5eead4', arch: 'fortress' },
  coe281: { sky: ['#0b1028', '#2e1f6b', '#8b7bff'], hill: ['#251b5e', '#1a1446', '#0b1028'], glow: '#67e8f9', arch: 'city' },
  ee271: { sky: ['#1a0f08', '#5a2a12', '#f59e0b'], hill: ['#4a2410', '#33190b', '#1a0f08'], glow: '#fbbf24', arch: 'foundry' },
  coe261: { sky: ['#071a2e', '#0c4a6e', '#38bdf8'], hill: ['#0b3a57', '#082c44', '#061c2e'], glow: '#7dd3fc', arch: 'mast' },
  acf255: { sky: ['#052e1c', '#166534', '#fcd34d'], hill: ['#14532d', '#0c3d22', '#052e1c'], glow: '#fde68a', arch: 'market' },
};
const ARCH = {
  // a counting house with columns beside striped market stalls
  market: (g) => `<g fill="#03170e"><path d="M620 130l75-40 75 40z"/><rect x="624" y="130" width="142" height="10"/>${[634, 664, 694, 724, 748].map((x) => `<rect x="${x}" y="140" width="10" height="68"/>`).join('')}<rect x="616" y="208" width="158" height="12"/>
    <path d="M530 180h70l-8-22h-54z"/><rect x="536" y="180" width="4" height="40"/><rect x="590" y="180" width="4" height="40"/><rect x="536" y="200" width="58" height="20"/><path d="M786 186h60l-7-20h-46z"/><rect x="791" y="186" width="4" height="34"/><rect x="837" y="186" width="4" height="34"/><rect x="791" y="204" width="50" height="16"/></g>
    <circle cx="695" cy="114" r="8" fill="${g}"/><circle cx="552" cy="196" r="4" fill="${g}" opacity=".8"/><circle cx="572" cy="196" r="4" fill="${g}" opacity=".8"/><circle cx="816" cy="200" r="4" fill="${g}" opacity=".8"/>`,
  // a lattice radio mast sending rings of signal across to a dish
  mast: (g) => `<g stroke="#04121f" stroke-width="4" fill="none"><path d="M650 220L680 60L710 220M658 180h44M664 140h32M671 100h18M658 180L696 140M702 180L664 140M664 140L689 100M696 140L671 100"/></g>
    <circle cx="680" cy="56" r="5" fill="${g}"/>${[22, 40, 58].map((rr, i) => `<path d="M${680 + rr} ${56 - rr * 0.7}a${rr} ${rr} 0 0 1 0 ${rr * 1.4}M${680 - rr} ${56 - rr * 0.7}a${rr} ${rr} 0 0 0 0 ${rr * 1.4}" stroke="${g}" stroke-width="2" fill="none" opacity="${(0.8 - i * 0.22).toFixed(2)}"/>`).join('')}
    <g fill="#04121f"><path d="M790 220v-40h10v40z"/><path d="M770 178a28 28 0 0 1 50-20z"/><rect x="560" y="186" width="50" height="34"/></g><rect x="572" y="196" width="10" height="8" fill="${g}" opacity=".8"/>`,
  observatory: (g) => `<g fill="#0a1230"><rect x="640" y="150" width="90" height="70"/><path d="M630 150a55 48 0 0 1 110 0z"/><rect x="700" y="96" width="12" height="44" transform="rotate(32 706 118)"/>
    <rect x="560" y="182" width="50" height="38"/><path d="M552 182h66l-33-26z"/><rect x="760" y="170" width="34" height="50"/><path d="M754 170h46l-23-20z"/></g>
    <circle cx="660" cy="186" r="5" fill="${g}"/><rect x="574" y="196" width="8" height="10" fill="${g}" opacity=".8"/><circle cx="706" cy="60" r="2" fill="#fff"/><circle cx="742" cy="40" r="1.5" fill="#fff"/>`,
  fortress: (g) => `<g fill="#04161c"><rect x="600" y="120" width="34" height="100"/><rect x="596" y="112" width="42" height="12"/><rect x="740" y="130" width="34" height="90"/><rect x="736" y="122" width="42" height="12"/>
    <rect x="634" y="160" width="106" height="60"/><path d="M670 220v-30a17 17 0 0 1 34 0v30z" fill="#0b2d35"/><path d="M560 220l40-30v30zM774 190l50 30h-50z"/></g>
    <path d="M520 220C560 205 590 230 640 222" stroke="${g}" stroke-width="2" fill="none" opacity=".5"/><rect x="612" y="140" width="8" height="12" fill="${g}"/><rect x="752" y="150" width="8" height="12" fill="${g}"/>`,
  city: (g) => [[560, 120, 30], [596, 80, 36], [638, 140, 28], [672, 60, 40], [718, 110, 30], [754, 150, 26], [786, 100, 34]].map(([x, y, w]) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${220 - y}" fill="#0a0d24"/>${Array.from({ length: Math.floor((210 - y) / 14) }, (_, k) => `<rect x="${x + 5}" y="${y + 8 + k * 14}" width="${w - 10}" height="3" fill="${g}" opacity="${(0.25 + ((x + k) % 5) / 8).toFixed(2)}"/>`).join('')}`).join('')
    + `<path d="M520 214h120l14-10h80l12 10h140" stroke="${g}" stroke-width="1.5" fill="none" opacity=".6"/>`,
  foundry: (g) => `<g fill="#140a04"><rect x="590" y="140" width="170" height="80"/><path d="M590 140l28-26v26l28-26v26l28-26v26l28-26v26"/><rect x="770" y="80" width="18" height="140"/><rect x="800" y="110" width="14" height="110"/></g>
    <rect x="610" y="170" width="18" height="14" fill="${g}"/><rect x="640" y="170" width="18" height="14" fill="${g}" opacity=".7"/><rect x="670" y="170" width="18" height="14" fill="${g}"/><circle cx="779" cy="70" r="9" fill="#fff" opacity=".12"/><circle cx="790" cy="54" r="13" fill="#fff" opacity=".08"/>`,
};
/** Wide landscape (viewBox 0 0 900 240). */
export function landscape(courseId, cls = '') {
  const t = THEMES[courseId] || THEMES.math251, id = `ls-${courseId}`;
  return `<svg class="ls ${cls}" viewBox="0 0 900 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>
    <linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.sky[0]}"/><stop offset=".7" stop-color="${t.sky[1]}"/><stop offset="1" stop-color="${t.sky[2]}" stop-opacity=".55"/></linearGradient>
    <radialGradient id="${id}g" cx=".75" cy=".7" r=".5"><stop offset="0" stop-color="${t.glow}" stop-opacity=".45"/><stop offset="1" stop-color="${t.glow}" stop-opacity="0"/></radialGradient></defs>
    <rect width="900" height="240" fill="url(#${id})"/><rect width="900" height="240" fill="url(#${id}g)"/>
    ${[[60, 30], [140, 70], [230, 24], [330, 52], [420, 18], [500, 64], [860, 40], [810, 90]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.3" fill="#fff" opacity=".7"/>`).join('')}
    <path d="M0 170L90 120L170 150L260 96L350 140L430 110L520 150L620 100L720 140L820 104L900 130V240H0z" fill="${t.hill[0]}" opacity=".9"/>
    <path d="M0 196L120 160L210 186L320 150L420 182L540 156L660 186L780 160L900 182V240H0z" fill="${t.hill[1]}"/>
    ${ARCH[t.arch](t.glow)}
    <path d="M0 220L160 206L300 222L460 208L620 224L780 210L900 220V240H0z" fill="${t.hill[2]}"/></svg>`;
}
export const courseGlow = (id) => (THEMES[id] || THEMES.math251).glow;
