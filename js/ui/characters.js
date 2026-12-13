// Guide characters: stylised geometric SVG busts (fictional; not likenesses of real people) and dialogue
// that is generated only from real course content: world blurb, level titles, lesson headings.
const head = (skin) => `<path d="M38 96c0-16 10-26 22-26s22 10 22 26z" fill="var(--cb)"/><rect x="54" y="58" width="12" height="14" rx="5" fill="${skin}"/><ellipse cx="60" cy="44" rx="17" ry="20" fill="${skin}"/>`;
const C = {
  Byte: { role: 'Engineer android · Computer Village', color: '#22d3ee',
    svg: `<path d="M34 96c0-18 11-28 26-28s26 10 26 28z" fill="#334155"/><rect x="52" y="60" width="16" height="12" rx="3" fill="#475569"/><rect x="38" y="22" width="44" height="40" rx="14" fill="#e2e8f0"/><rect x="38" y="22" width="44" height="40" rx="14" fill="none" stroke="#94a3b8" stroke-width="2"/><rect x="44" y="34" width="32" height="14" rx="7" fill="#0f172a"/><circle cx="53" cy="41" r="3.5" fill="#22d3ee"/><circle cx="67" cy="41" r="3.5" fill="#22d3ee"/><path d="M60 22v-9" stroke="#94a3b8" stroke-width="2.5"/><circle cx="60" cy="11" r="3.5" fill="#22d3ee"/><rect x="50" y="78" width="20" height="6" rx="3" fill="#22d3ee" opacity=".7"/>` },
  Ada: { role: 'Lab lead · Coding Laboratory', color: '#818cf8',
    svg: `${head('#c68a62')}<path d="M43 44c-2-18 9-26 17-26s20 6 17 26c-3-8-8-12-17-12s-14 4-17 12z" fill="#1f1235"/><rect x="45" y="26" width="30" height="7" rx="3.5" fill="#334155"/><circle cx="52" cy="29.5" r="4" fill="#a5b4fc"/><circle cx="68" cy="29.5" r="4" fill="#a5b4fc"/><path d="M50 70l10 14 10-14" fill="#fff"/><circle cx="53" cy="46" r="1.8" fill="#1f1235"/><circle cx="67" cy="46" r="1.8" fill="#1f1235"/><path d="M55 54q5 3 10 0" stroke="#7a3e2a" stroke-width="1.8" fill="none"/>` },
  Forge: { role: 'Factory foreman · Robot Factory', color: '#a78bfa',
    svg: `${head('#8d5a3b')}<path d="M40 38a20 18 0 0 1 40 0z" fill="#f59e0b"/><rect x="38" y="36" width="44" height="5" rx="2.5" fill="#d97706"/><circle cx="53" cy="47" r="1.8" fill="#111"/><circle cx="67" cy="47" r="1.8" fill="#111"/><path d="M50 56q10 6 20 0" stroke="#3f2a1c" stroke-width="3" fill="none"/><rect x="44" y="80" width="32" height="5" fill="#f59e0b"/>` },
  Debug: { role: 'Forest ranger · Debugging Forest', color: '#34d399',
    svg: `${head('#d9a47c')}<path d="M34 36h52l-6-6H40z" fill="#3f6212"/><path d="M42 30c2-10 9-14 18-14s16 4 18 14z" fill="#4d7c0f"/><circle cx="53" cy="46" r="1.8" fill="#1c1917"/><circle cx="67" cy="46" r="1.8" fill="#1c1917"/><path d="M55 55q5 3 10 0" stroke="#7c4a2d" stroke-width="1.8" fill="none"/><circle cx="84" cy="84" r="7" fill="#fde68a"/><rect x="81" y="72" width="6" height="6" fill="#78716c"/>` },
  Regent: { role: 'Castle archivist · Programming Castle', color: '#f472b6',
    svg: `<path d="M32 96c2-20 13-30 28-30s26 10 28 30z" fill="#831843"/>${head('#b97a56').replace(/<path[^>]*var\(--cb\)[^>]*\/>/, '')}<path d="M40 44c0-18 9-28 20-28s20 10 20 28l-6-10H46z" fill="#4a044e"/><path d="M46 24l4-7 5 5 5-7 5 7 5-5 4 7z" fill="#e9b949"/><circle cx="53" cy="47" r="1.8" fill="#1f1235"/><circle cx="67" cy="47" r="1.8" fill="#1f1235"/><path d="M55 56h10" stroke="#5a2c1e" stroke-width="1.8"/>` },
  Delta: { role: 'Scholar of change · MATH 251', color: '#e9b949',
    svg: `${head('#a86b4b')}<path d="M42 42c0-16 8-24 18-24s18 8 18 24c-4-6-10-9-18-9s-14 3-18 9z" fill="#e5e7eb"/><circle cx="53" cy="47" r="4.5" fill="none" stroke="#334155" stroke-width="1.6"/><circle cx="67" cy="47" r="4.5" fill="none" stroke="#334155" stroke-width="1.6"/><path d="M57.5 47h5" stroke="#334155" stroke-width="1.6"/><path d="M60 72l-6 10h12z" fill="#e9b949"/><path d="M56 57q4 2 8 0" stroke="#6b3b28" stroke-width="1.8" fill="none"/>` },
  Lemma: { role: 'Logician · COE 253', color: '#2dd4bf',
    svg: `${head('#e0b48f')}<path d="M42 40c0-14 8-22 18-22s18 6 18 18c-8-6-20-6-26-2-4 2-8 4-10 6z" fill="#3b2412"/><rect x="47" y="43" width="10" height="7" rx="2" fill="none" stroke="#0f766e" stroke-width="1.8"/><rect x="63" y="43" width="10" height="7" rx="2" fill="none" stroke="#0f766e" stroke-width="1.8"/><path d="M57 46h6" stroke="#0f766e" stroke-width="1.8"/><path d="M46 72h28l-4 8H50z" fill="#f8fafc"/><path d="M56 57q4 2 8 0" stroke="#7c4a2d" stroke-width="1.8" fill="none"/>` },
  Spark: { role: 'Lab technician · EE271', color: '#f59e0b',
    svg: `${head('#7b4a2e')}<path d="M42 40c0-14 8-22 18-22s18 8 18 22c-2-5-9-8-18-8s-16 3-18 8z" fill="#111827"/><rect x="42" y="40" width="36" height="9" rx="4.5" fill="#fbbf24" opacity=".85"/><path d="M57 58q3 2 6 0" stroke="#3b1d10" stroke-width="1.8" fill="none"/><path d="M56 76l6-6-2 6h5l-7 8 2-6z" fill="#fbbf24"/>` },
  Echo: { role: 'Radio operator · COE 261', color: '#38bdf8',
    svg: `${head('#9a6240')}<path d="M42 42c0-15 8-23 18-23s18 8 18 23c-3-6-9-10-18-10s-15 4-18 10z" fill="#1c1917"/><path d="M40 46a20 22 0 0 1 40 0" stroke="#0f172a" stroke-width="3.5" fill="none"/><rect x="36" y="42" width="8" height="12" rx="3" fill="#0ea5e9"/><rect x="76" y="42" width="8" height="12" rx="3" fill="#0ea5e9"/><path d="M40 54q-2 10 12 12" stroke="#0f172a" stroke-width="2" fill="none"/><circle cx="53" cy="66" r="2.5" fill="#0f172a"/><circle cx="54" cy="47" r="1.8" fill="#111"/><circle cx="66" cy="47" r="1.8" fill="#111"/><path d="M57 56q3 2 6 0" stroke="#3b1d10" stroke-width="1.8" fill="none"/>` },
  Cedi: { role: 'Bookkeeper · ACF 255', color: '#16a34a',
    svg: `${head('#6f4328')}<path d="M41 38c0-13 8-20 19-20s19 7 19 20c-5-5-11-7-19-7s-14 2-19 7z" fill="#f59e0b"/><path d="M41 37c6-5 12-7 19-7s13 2 19 7" stroke="#166534" stroke-width="3" fill="none"/><circle cx="60" cy="22" r="3" fill="#166534"/><rect x="47" y="43" width="10" height="7" rx="3" fill="none" stroke="#111827" stroke-width="1.6"/><rect x="63" y="43" width="10" height="7" rx="3" fill="none" stroke="#111827" stroke-width="1.6"/><path d="M57 46h6" stroke="#111827" stroke-width="1.6"/><path d="M56 57q4 3 8 0" stroke="#3b1d10" stroke-width="1.8" fill="none"/><rect x="50" y="70" width="20" height="14" rx="2" fill="#f8fafc"/><path d="M60 70v14M53 74h4M63 74h4M53 78h4" stroke="#16a34a" stroke-width="1.4"/>` },
};
export const GUIDE_BY_COURSE = { math251: 'Delta', coe253: 'Lemma', coe281: 'Byte', ee271: 'Spark', coe261: 'Echo', acf255: 'Cedi' };
export const character = (name) => (C[name] ? { name, ...C[name] } : null);
/** Portrait SVG for a character, with its accent colour. */
export function portrait(name, cls = '') {
  const c = C[name] || C.Byte;
  return `<svg class="cport ${cls}" viewBox="0 0 120 100" style="--cb:${c.color}" role="img" aria-label="${name}, ${c.role}"><circle cx="60" cy="52" r="46" fill="${c.color}" opacity=".16"/>${c.svg}</svg>`;
}
const strip = (h) => String(h || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
/** Lines of dialogue built from the world's real content. */
export function dialogue(world, next, doneCount) {
  const heads = (lv) => (lv?.steps || []).filter((s) => s.type === 'learn').map((s) => strip((/<h3>(.*?)<\/h3>/.exec(s.html || '') || [])[1])).filter(Boolean);
  const lines = [];
  if (!doneCount) lines.push(`Welcome to ${world.name}. ${strip(world.blurb)}`);
  else if (next) lines.push(`Good progress: ${doneCount} of ${world.levels.length} quests completed here.`);
  else lines.push(`You've completed every quest in ${world.name}. Replay any of them for three stars, or practise with a drill.`);
  if (next) {
    const h = heads(next);
    lines.push(`Next up: “${strip(next.title)}”.${next.desc ? ` ${strip(next.desc)}` : ''}`);
    if (h.length) lines.push(`You'll cover: ${h.slice(0, 3).join(' · ')}.`);
    if (next.type === 'boss') lines.push('This is the boss battle. Every question counts, so review the lessons first if you are unsure.');
  }
  return lines;
}
