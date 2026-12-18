'use strict';
/* Procedural SVG art: faction scenes, icon glyphs, rival portraits. No images. */
function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const ICON_PATHS = {
  flame:'M50 6 C58 26 78 34 78 58 A28 28 0 1 1 22 58 C22 40 34 34 38 22 C42 32 46 36 50 38 C46 26 46 16 50 6 Z',
  wave:'M6 62 C20 44 34 44 48 62 C62 80 76 80 94 62 L94 86 C76 100 60 100 46 86 C32 72 18 72 6 86 Z M6 34 C20 16 34 16 48 34 C62 52 76 52 94 34 L94 48 C76 62 60 62 46 48 C32 34 18 34 6 48 Z',
  leaf:'M84 14 C50 16 20 34 16 78 C14 88 20 90 28 86 C66 76 86 50 84 14 Z M24 80 C38 56 58 38 80 24 L84 28 C62 44 42 62 30 84 Z',
  eye:'M4 50 C22 24 40 14 50 14 C60 14 78 24 96 50 C78 76 60 86 50 86 C40 86 22 76 4 50 Z M50 34 A16 16 0 1 0 50 66 A16 16 0 1 0 50 34 Z',
  coin:'M50 8 A42 42 0 1 0 50 92 A42 42 0 1 0 50 8 Z M50 20 A30 30 0 1 1 50 80 A30 30 0 1 1 50 20 Z M50 34 L58 50 L50 66 L42 50 Z',
  sword:'M78 6 L94 6 L94 22 L44 72 L30 58 Z M26 62 L38 74 L24 88 L12 76 Z M14 62 L24 52 L34 62 L24 72 Z',
  shield:'M50 6 L86 18 L86 48 C86 72 70 86 50 96 C30 86 14 72 14 48 L14 18 Z M50 18 L74 26 L74 48 C74 64 64 74 50 82 C36 74 26 64 26 48 L26 26 Z',
  spark:'M54 4 L22 56 L44 56 L38 96 L80 40 L56 40 Z',
  moon:'M70 8 A42 42 0 1 0 92 66 A34 34 0 1 1 70 8 Z',
  sun:'M50 26 A24 24 0 1 0 50 74 A24 24 0 1 0 50 26 Z M46 2 L54 2 L52 20 L48 20 Z M46 80 L54 80 L52 98 L48 98 Z M2 46 L20 48 L20 52 L2 54 Z M80 48 L98 46 L98 54 L80 52 Z M16 16 L28 28 L24 32 L12 20 Z M72 68 L84 80 L80 84 L68 72 Z M84 16 L88 20 L76 32 L72 28 Z M28 68 L32 72 L20 84 L16 80 Z',
  star:'M50 4 L61 38 L97 38 L68 59 L79 94 L50 72 L21 94 L32 59 L3 38 L39 38 Z',
  skull:'M50 8 C74 8 88 26 88 48 C88 62 80 70 72 76 L72 92 L60 92 L60 80 L52 80 L52 92 L40 92 L40 80 L32 80 L32 92 L26 92 L26 74 C18 68 12 60 12 48 C12 26 26 8 50 8 Z M36 44 A9 11 0 1 0 36 66 A9 11 0 1 0 36 44 Z M64 44 A9 11 0 1 0 64 66 A9 11 0 1 0 64 44 Z',
  crown:'M10 78 L16 30 L38 52 L50 22 L62 52 L84 30 L90 78 Z M14 84 L86 84 L86 94 L14 94 Z',
  gem:'M28 14 L72 14 L92 40 L50 92 L8 40 Z M28 14 L38 40 L50 92 L62 40 L72 14 M8 40 L92 40',
  feather:'M82 8 C48 12 22 40 16 84 L10 94 L20 88 C62 82 88 50 82 8 Z M24 76 C40 52 58 34 76 22 L80 26 C60 40 42 58 30 80 Z',
  drop:'M50 6 C58 28 80 44 80 66 A30 30 0 1 1 20 66 C20 44 42 28 50 6 Z',
  snow:'M46 4 L54 4 L54 96 L46 96 Z M8 26 L16 18 L84 74 L76 82 Z M84 26 L76 18 L16 82 L8 74 Z',
  hammer:'M28 14 L72 14 L72 40 L54 40 L54 92 L40 92 L40 40 L28 40 Z',
  dragon:'M20 88 C14 58 30 30 58 22 L50 8 L70 16 L82 4 L84 24 C94 34 92 50 80 56 L64 52 C74 66 70 84 54 92 L58 76 L42 88 L44 72 C34 80 26 86 20 88 Z',
  bell:'M50 10 A8 8 0 1 1 50 26 A8 8 0 1 1 50 10 Z M50 24 C68 24 76 40 76 58 L84 76 L16 76 L24 58 C24 40 32 24 50 24 Z M40 82 A10 10 0 0 0 60 82 Z',
  drum:'M16 30 A34 12 0 1 0 84 30 A34 12 0 1 0 16 30 Z M16 30 L16 72 A34 12 0 0 0 84 72 L84 30 L72 58 L58 34 L44 58 L30 34 Z',
  fang:'M30 8 C44 30 46 58 36 92 C56 70 64 40 58 8 Z M66 14 C76 32 76 52 70 74 C82 56 84 34 80 14 Z',
  tree:'M50 4 L74 40 L60 40 L82 70 L58 70 L58 94 L42 94 L42 70 L18 70 L40 40 L26 40 Z',
  flower:'M50 44 A13 13 0 1 0 50 70 A13 13 0 1 0 50 44 Z M50 6 C60 18 60 32 50 42 C40 32 40 18 50 6 Z M88 30 C78 42 64 44 54 38 C60 26 74 24 88 30 Z M80 78 C66 74 58 64 58 52 C70 54 78 64 80 78 Z M20 78 C22 64 30 54 42 52 C42 64 34 74 20 78 Z M12 30 C26 24 40 26 46 38 C36 44 22 42 12 30 Z',
  spiral:'M50 50 m-6 0 a6 6 0 1 1 12 0 a14 14 0 1 1 -28 0 a24 24 0 1 1 48 0 a36 36 0 1 1 -72 0 l10 -4 a27 27 0 1 0 54 0 a18 18 0 1 0 -36 0 a9 9 0 1 0 18 0 Z',
  book:'M22 12 L78 12 L78 88 L22 88 Z M30 22 L70 22 L70 78 L30 78 Z M38 34 L62 34 L62 40 L38 40 Z M38 48 L62 48 L62 54 L38 54 Z',
  hourglass:'M26 6 L74 6 L74 16 L56 44 L74 72 L74 94 L26 94 L26 72 L44 44 L26 16 Z',
  hand:'M36 92 L36 44 A7 7 0 0 1 50 44 L50 30 A7 7 0 0 1 64 30 L64 44 L72 36 A7 7 0 0 1 82 46 C80 72 68 92 52 92 Z',
  wind:'M8 36 L62 36 A14 14 0 1 0 48 20 L54 28 L40 34 L8 44 Z M8 60 L76 60 A14 14 0 1 1 62 76 L68 68 L54 62 L8 68 Z',
};
function iconSvg(icon, color, size) {
  const d = ICON_PATHS[icon] || ICON_PATHS.star;
  return `<svg viewBox="0 0 100 100" width="${size || 44}" height="${size || 44}" aria-hidden="true"><path d="${d}" fill="${color}" fill-rule="evenodd"/></svg>`;
}
/* Layered faction scene behind a big glowing glyph; seeded per card name. */
function cardArt(card) {
  const f = FACTIONS[card.faction];
  const r = rng(hashStr(card.name));
  const gid = `g${hashStr(card.id) % 100000}`;
  let scenery = '';
  const stars = Array.from({ length: 14 }, () =>
    `<circle cx="${(r() * 200).toFixed(0)}" cy="${(r() * 62).toFixed(0)}" r="${(0.8 + r() * 1.6).toFixed(1)}" fill="#fff" opacity="${(0.35 + r() * 0.6).toFixed(2)}"/>`).join('');
  if (card.faction === 'ember') {
    scenery = `<path d="M0 92 L46 44 L78 78 L118 30 L160 74 L200 46 L200 110 L0 110Z" fill="#3a1404" opacity=".85"/>
      <path d="M118 30 L132 52 L104 52Z" fill="#ff7a3c"/><path d="M112 52 q6 26 -2 44 M124 52 q-4 22 4 40" stroke="#ffb03c" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  } else if (card.faction === 'tide') {
    scenery = [0, 1, 2].map((i) => `<path d="M0 ${76 + i * 12} Q25 ${62 + i * 12} 50 ${76 + i * 12} T100 ${76 + i * 12} T150 ${76 + i * 12} T200 ${76 + i * 12} L200 110 L0 110Z" fill="${['#0d5a7a', '#0a4560', '#07334a'][i]}" opacity=".9"/>`).join('')
      + '<circle cx="164" cy="26" r="15" fill="#eaf7ff"/><circle cx="157" cy="21" r="13" fill="#123c5c"/>';
  } else if (card.faction === 'thorn') {
    scenery = `<path d="M0 110 L0 70 Q60 46 110 68 T200 62 L200 110Z" fill="#1d3d10"/>
      ${[18, 52, 150, 182].map((x) => `<path d="M${x} 96 q-4 -34 6 -52 M${x} 70 q-14 -8 -18 -22 M${x} 62 q14 -10 16 -24" stroke="#3f7a24" stroke-width="5" fill="none" stroke-linecap="round"/>`).join('')}`;
  } else if (card.faction === 'void') {
    scenery = `<circle cx="100" cy="52" r="40" fill="none" stroke="#b06ee8" stroke-width="3" opacity=".8"/>
      <circle cx="100" cy="52" r="27" fill="#12041f"/><circle cx="100" cy="52" r="27" fill="none" stroke="#e0b3ff" stroke-width="2"/>
      <path d="M0 104 L60 76 L120 96 L200 72 L200 110 L0 110Z" fill="#1c0733"/>`;
  } else if (card.faction === 'gilded') {
    scenery = `<path d="M14 110 L14 58 L44 58 L44 110 M156 110 L156 58 L186 58 L186 110" fill="#4a3408"/>
      <path d="M8 58 L100 22 L192 58Z" fill="#6e4d08"/>${[58, 86, 114, 142].map((x) => `<rect x="${x}" y="62" width="10" height="48" fill="#8a6414"/>`).join('')}`;
  } else {
    scenery = `<path d="M0 92 L52 40 L96 80 L140 34 L200 84 L200 110 L0 110Z" fill="#3d3428"/>
      <path d="M140 34 L154 52 L126 52Z" fill="#e8e2d8"/><circle cx="40" cy="26" r="13" fill="#f6d488"/>`;
  }
  const rays = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2 + r() * 0.3;
    return `<line x1="${100 + Math.cos(a) * 30}" y1="${54 + Math.sin(a) * 30}" x2="${100 + Math.cos(a) * 46}" y2="${54 + Math.sin(a) * 46}" stroke="${f.color}" stroke-width="3" stroke-linecap="round" opacity=".65"/>`;
  }).join('');
  return `<svg viewBox="0 0 200 110" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${f.dark}"/><stop offset=".62" stop-color="${f.color}"/><stop offset="1" stop-color="${f.dark}"/>
    </linearGradient></defs>
    <rect width="200" height="110" fill="url(#${gid})"/>${stars}${scenery}${rays}
    <g transform="translate(72,26) scale(0.56)"><path d="${ICON_PATHS[card.icon] || ICON_PATHS.star}" fill="#fff8e6" fill-rule="evenodd" stroke="${f.dark}" stroke-width="3"/></g>
  </svg>`;
}
function cardBackSvg(faction) {
  const f = FACTIONS[faction] || FACTIONS.neutral;
  const icon = { ember: 'flame', tide: 'wave', thorn: 'leaf', void: 'eye', gilded: 'coin', neutral: 'star' }[faction] || 'star';
  return iconSvg(icon, f.color, 44);
}
/* Rival portrait: hooded / horned / crowned bust over a faction backdrop. */
function portraitSvg(rival) {
  const f = FACTIONS[rival.faction];
  const gid = `p${hashStr(rival.name) % 100000}`;
  const horns = rival.horns ? `<path d="M34 44 C18 36 12 18 18 4 C28 18 36 26 44 30Z M86 44 C102 36 108 18 102 4 C92 18 84 26 76 30Z" fill="#e8dcc0" stroke="#6d5326" stroke-width="2"/>` : '';
  const crown = rival.crown ? `<path d="M34 34 L40 12 L52 26 L60 8 L68 26 L80 12 L86 34Z" fill="#e8b34b" stroke="#8a6414" stroke-width="2"/><circle cx="60" cy="24" r="4" fill="#e85d9e"/>` : '';
  const hood = rival.hood ? `<path d="M60 10 C88 10 98 34 96 62 L82 62 C84 40 76 26 60 26 C44 26 36 40 38 62 L24 62 C22 34 32 10 60 10Z" fill="${f.dark}"/>` : '';
  return `<svg viewBox="0 0 120 120" aria-hidden="true">
    <defs><radialGradient id="${gid}" cx=".5" cy=".34" r=".85">
      <stop offset="0" stop-color="${f.color}"/><stop offset=".55" stop-color="${f.dark}"/><stop offset="1" stop-color="#0d0805"/>
    </radialGradient></defs>
    <rect width="120" height="120" fill="url(#${gid})"/>
    ${Array.from({ length: 10 }, (_, i) => `<circle cx="${8 + i * 12}" cy="${10 + (i % 3) * 9}" r="1.6" fill="#fff" opacity=".7"/>`).join('')}
    <path d="M14 120 C18 92 36 80 60 80 C84 80 102 92 106 120Z" fill="#1c1208"/>
    <path d="M34 120 C40 98 48 90 60 90 C72 90 80 98 86 120Z" fill="${f.dark}"/>
    ${horns}
    <ellipse cx="60" cy="54" rx="25" ry="30" fill="#2a1a10"/>
    <ellipse cx="60" cy="52" rx="21" ry="26" fill="#4a2f1a"/>
    ${hood}${crown}
    <circle cx="50" cy="52" r="3.6" fill="#ffd98a"/><circle cx="70" cy="52" r="3.6" fill="#ffd98a"/>
    <circle cx="50" cy="52" r="7" fill="#ffd98a" opacity=".22"/><circle cx="70" cy="52" r="7" fill="#ffd98a" opacity=".22"/>
    <path d="M42 44 L56 48 M78 44 L64 48" stroke="#160d06" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M50 72 Q60 66 70 72" stroke="#160d06" stroke-width="3.2" fill="none" stroke-linecap="round"/>
    <circle cx="60" cy="96" r="7" fill="${f.color}" stroke="#ffe9bd" stroke-width="2"/>
  </svg>`;
}
const NODE_ICONS = { battle: 'sword', elite: 'skull', rest: 'flame', shop: 'coin', event: 'eye', treasure: 'gem', boss: 'crown' };
