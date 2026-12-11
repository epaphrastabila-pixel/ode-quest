// The dashboard companion: a small hooded scholar-wizard drawn in SVG, whose prop follows the student's local time
// (morning coffee, afternoon book, evening lantern, late-night glowing scroll). Blinks, breathes, steam rises,
// the lantern flickers. Pure CSS animation; nothing runs when reduced motion is preferred.

/** Local-time period: morning 5–11, afternoon 12–16, evening 17–21, late night 22–4. */
export const period = (h = new Date().getHours()) => (h >= 5 && h < 12 ? 'morning' : h >= 12 && h < 17 ? 'afternoon' : h >= 17 && h < 22 ? 'evening' : 'late');

/** "Good morning, Ama!" … "Still exploring, Ama?" — name is the saved display name, else Explorer. */
export function greeting(name, h = new Date().getHours()) {
  const n = String(name ?? '').trim() || 'Explorer';
  return { morning: `Good morning, ${n}!`, afternoon: `Good afternoon, ${n}!`, evening: `Good evening, ${n}!`, late: `Still exploring, ${n}?` }[period(h)];
}

const PROPS = {
  morning: `<g class="cp-prop"><path d="M74 78h16v14a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6z" fill="#f8fafc"/><path d="M90 82a5 5 0 0 1 0 10" fill="none" stroke="#f8fafc" stroke-width="2.5"/><rect x="74" y="78" width="16" height="4" fill="#7c4a2d"/>
    <path class="cp-steam" d="M79 74c-3-4 3-6 0-10" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/><path class="cp-steam s2" d="M85 74c-3-4 3-6 0-10" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/></g>`,
  afternoon: `<g class="cp-prop"><path d="M58 84l20-6 20 6v16l-20-5-20 5z" fill="#fef3c7"/><path d="M78 78v17" stroke="#d6b77a" stroke-width="1.5"/><path class="cp-page" d="M78 78l18 5v14l-18-4z" fill="#fde68a"/>
    <path d="M62 88l12-3M62 92l12-3M82 85l11 3M82 89l11 3" stroke="#b08a4a" stroke-width="1.2"/></g>`,
  evening: `<g class="cp-prop"><circle class="cp-glow" cx="84" cy="88" r="18" fill="url(#cpglow)"/><path d="M84 66v6" stroke="#cbd5e1" stroke-width="2"/><path d="M78 72h12l-2 4h-8z" fill="#475569"/>
    <rect x="77" y="76" width="14" height="18" rx="3" fill="#fbbf24" opacity=".9"/><path class="cp-flame" d="M84 80c3 4 3 7 0 10-3-3-3-6 0-10z" fill="#fff7ed"/><rect x="77" y="76" width="14" height="18" rx="3" fill="none" stroke="#475569" stroke-width="2"/><path d="M76 94h16" stroke="#475569" stroke-width="3"/></g>`,
  late: `<g class="cp-prop"><circle class="cp-glow" cx="82" cy="88" r="20" fill="url(#cpglow2)"/><path d="M66 82h32v14H66z" fill="#e0f2fe"/><circle cx="66" cy="89" r="4" fill="#bae6fd"/><circle cx="98" cy="89" r="4" fill="#bae6fd"/>
    <path d="M71 86h22M71 90h16M71 94h19" stroke="#38bdf8" stroke-width="1.4" opacity=".8"/>
    <path class="cp-tw" d="M100 22l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z" fill="#fde68a"/><path d="M18 30a8 8 0 1 0 8 -10a6 6 0 1 1 -8 10z" fill="#fde68a" opacity=".9"/></g>`,
};
const LABEL = { morning: 'with a cup of coffee', afternoon: 'reading a book', evening: 'holding a lantern', late: 'studying a glowing scroll under the moon' };

/** The companion SVG for the current local time. */
export function companion(p = period()) {
  return `<span class="cpn ${p}" role="img" aria-label="Your study companion, a scholar-wizard ${LABEL[p]}"><svg viewBox="0 0 120 112" aria-hidden="true">
    <defs><radialGradient id="cpglow"><stop offset="0" stop-color="#fde68a" stop-opacity=".75"/><stop offset="1" stop-color="#fde68a" stop-opacity="0"/></radialGradient>
      <radialGradient id="cpglow2"><stop offset="0" stop-color="#7dd3fc" stop-opacity=".7"/><stop offset="1" stop-color="#7dd3fc" stop-opacity="0"/></radialGradient>
      <linearGradient id="cprobe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4338ca"/><stop offset="1" stop-color="#1e1b4b"/></linearGradient></defs>
    <g class="cp-body">
      <path d="M22 112c2-26 16-42 38-42s36 16 38 42z" fill="url(#cprobe)"/><path d="M60 70v42" stroke="#e9b949" stroke-width="2" opacity=".8"/>
      <path d="M30 60c0-24 12-44 30-50 18 6 30 26 30 50-6 10-18 14-30 14s-24-4-30-14z" fill="#312e81"/>
      <path d="M60 10c-2-6 2-10 8-10-4 3-5 6-4 9z" fill="#312e81"/>
      <ellipse cx="60" cy="52" rx="17" ry="19" fill="#c8916a"/>
      <path d="M43 50c4-12 30-12 34 0-2-6-8-10-17-10s-15 4-17 10z" fill="#1e1b4b" opacity=".55"/>
      <g class="cp-eyes"><ellipse cx="53" cy="52" rx="2.2" ry="2.6" fill="#1e1b4b"/><ellipse cx="67" cy="52" rx="2.2" ry="2.6" fill="#1e1b4b"/></g>
      <path d="M55 61q5 4 10 0" fill="none" stroke="#7c3f22" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M44 62c2 10 9 16 16 16s14-6 16-16c-4 6-9 8-16 8s-12-2-16-8z" fill="#e5e7eb"/>
      <path d="M30 60c0 0 6 14 30 14s30-14 30-14" fill="none" stroke="#e9b949" stroke-width="2.5"/>
      <circle cx="60" cy="76" r="3" fill="#e9b949"/>
    </g>${PROPS[p]}</svg></span>`;
}
