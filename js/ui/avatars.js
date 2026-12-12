// Explorer avatars: five SVG portraits in the same style as the companion. Saved on the account (user metadata) or,
// for a guest, on this device. Unknown ids fall back to the Explorer.

const face = (skin, eyes = '#1e1b4b') => `<ellipse cx="50" cy="50" rx="15" ry="17" fill="${skin}"/><g class="av-eyes"><ellipse cx="44" cy="50" rx="1.9" ry="2.3" fill="${eyes}"/><ellipse cx="56" cy="50" rx="1.9" ry="2.3" fill="${eyes}"/></g><path d="M45.5 58q4.5 3 9 0" stroke="#7c3f22" stroke-width="1.5" fill="none" stroke-linecap="round"/>`;
const body = (fill, trim) => `<path d="M18 100c2-20 14-32 32-32s30 12 32 32z" fill="${fill}"/><path d="M50 68v32" stroke="${trim}" stroke-width="1.6" opacity=".8"/>`;

export const AVATARS = {
  explorer: { name: 'Explorer', bg: ['#0e7490', '#164e63'], svg: `${body('#9a6b3f', '#e9b949')}<path d="M34 70q16 10 32 0l-2 8q-14 8-28 0z" fill="#b91c1c"/>${face('#c8916a')}
    <path d="M32 44c0-14 8-22 18-22s18 8 18 22c-4-8-10-11-18-11s-14 3-18 11z" fill="#4a2f1b"/><path d="M28 40h44l-4-6H32z" fill="#6b4f36"/><path d="M34 34c2-8 8-12 16-12s14 4 16 12z" fill="#7c5a3a"/>
    <circle cx="64" cy="84" r="6" fill="#e9b949"/><path d="M64 80v8M60 84h8" stroke="#7c4a2d" stroke-width="1.4"/>` },
  scholar: { name: 'Scholar', bg: ['#4338ca', '#1e1b4b'], svg: `${body('#312e81', '#e9b949')}<path d="M40 70l10 10 10-10" fill="none" stroke="#e5e7eb" stroke-width="3"/>${face('#a86b4b')}
    <path d="M34 46c0-14 7-22 16-22s16 8 16 22c-3-7-9-10-16-10s-13 3-16 10z" fill="#111827"/><circle cx="44" cy="50" r="4.6" fill="none" stroke="#e9b949" stroke-width="1.4"/><circle cx="56" cy="50" r="4.6" fill="none" stroke="#e9b949" stroke-width="1.4"/><path d="M48.6 50h2.8" stroke="#e9b949" stroke-width="1.4"/>
    <rect x="58" y="80" width="16" height="12" rx="1.5" fill="#fef3c7"/><path d="M66 80v12" stroke="#b08a4a" stroke-width="1"/>` },
  mage: { name: 'Mathematical Mage', bg: ['#6d28d9', '#2e1065'], svg: `${body('#4c1d95', '#c4b5fd')}${face('#e0b48f')}
    <path d="M36 62c2 10 7 16 14 16s12-6 14-16c-3 5-8 7-14 7s-11-2-14-7z" fill="#e5e7eb"/>
    <path d="M30 38L50 4l20 34z" fill="#5b21b6"/><path d="M26 40q24-8 48 0l-2 4q-22-7-44 0z" fill="#7c3aed"/><text x="50" y="31" text-anchor="middle" font-size="12" font-family="Georgia,serif" fill="#fde68a" class="av-glow">∫</text>
    <circle cx="73" cy="72" r="4" fill="#a5f3fc" class="av-glow"/><path d="M73 76v20" stroke="#cbd5e1" stroke-width="2"/>` },
  knight: { name: 'Knight of Logic', bg: ['#475569', '#0f172a'], svg: `${body('#64748b', '#e2e8f0')}<path d="M40 74h20v18H40z" fill="#1e3a8a"/><text x="50" y="88" text-anchor="middle" font-size="12" font-weight="800" fill="#fde68a">∧</text>
    <path d="M32 50c0-16 8-26 18-26s18 10 18 26v8H32z" fill="#94a3b8"/><path d="M50 24c10 0 18 10 18 26H50z" fill="#000" opacity=".12"/><rect x="36" y="46" width="28" height="7" rx="2" fill="#1e293b"/>
    <g class="av-eyes"><circle cx="44" cy="49.5" r="1.5" fill="#a5f3fc"/><circle cx="56" cy="49.5" r="1.5" fill="#a5f3fc"/></g><path d="M50 24c-2-8 4-14 12-16-4 6-6 10-6 16z" fill="#dc2626"/>` },
  coder: { name: 'Code Apprentice', bg: ['#0f766e', '#042f2e'], svg: `${body('#1f2937', '#34d399')}${face('#7b4a2e')}
    <path d="M32 50c0-16 8-26 18-26s18 10 18 26c0 0-2-14-18-14s-18 14-18 14z" fill="#111827"/><path d="M31 50a19 19 0 0 1 38 0" fill="none" stroke="#34d399" stroke-width="3"/><rect x="28" y="46" width="6" height="11" rx="3" fill="#34d399"/><rect x="66" y="46" width="6" height="11" rx="3" fill="#34d399"/>
    <text x="50" y="90" text-anchor="middle" font-size="11" font-family="ui-monospace,monospace" font-weight="700" fill="#34d399">{ }</text>` },
};
export const avatarIds = Object.keys(AVATARS);
export const avatarName = (id) => (AVATARS[id] || AVATARS.explorer).name;

/** An avatar portrait in a round frame. */
export function avatar(id, cls = '') {
  const a = AVATARS[id] || AVATARS.explorer;
  return `<span class="avt ${cls}" role="img" aria-label="${a.name} avatar"><svg viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="avbg-${id}" cx=".35" cy=".3"><stop offset="0" stop-color="${a.bg[0]}"/><stop offset="1" stop-color="${a.bg[1]}"/></radialGradient><clipPath id="avc-${id}"><circle cx="50" cy="50" r="50"/></clipPath></defs>
    <circle cx="50" cy="50" r="50" fill="url(#avbg-${id})"/><g clip-path="url(#avc-${id})">${a.svg}</g></svg></span>`;
}

/** The avatar picker: radio buttons, so it works with the keyboard and screen readers. */
export const avatarPicker = (name, selected = 'explorer') => `<fieldset class="avpick"><legend>Choose your Explorer</legend><div>${avatarIds.map((id) => `<label title="${AVATARS[id].name}"><input type="radio" name="${name}" value="${id}"${id === selected ? ' checked' : ''}>${avatar(id)}<span>${AVATARS[id].name}</span></label>`).join('')}</div></fieldset>`;
