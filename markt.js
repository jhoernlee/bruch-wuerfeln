/* Weihnachtsmarkt mit Lautstärke-Barometer für die Lehrer-Ansicht.
   Ist die Klasse leise, wächst die „Stimmung“ und der Markt füllt sich Stufe für Stufe.
   Wird es zu laut, sinkt sie wieder und Attraktionen verschwinden.
   Das Mikrofon wird nur im Browser ausgewertet (nur die Lautstärke), nichts wird aufgenommen oder verschickt. */
'use strict';

const STAGES = [
  { on: 'Die Sterne und Fenster leuchten', off: 'die Fenster werden dunkel' },
  { on: 'Die Lichterketten gehen an', off: 'die Lichterketten gehen aus' },
  { on: 'Die Buden öffnen', off: 'die Buden schließen' },
  { on: 'Die ersten Besucher kommen', off: 'die Besucher gehen nach Hause' },
  { on: 'Glühwein und Maronen dampfen', off: 'einige Besucher gehen' },
  { on: 'Es schneit', off: 'der Schnee hört auf' },
  { on: 'Das Karussell dreht sich', off: 'das Karussell hält an' },
  { on: 'Der Markt ist voll, die Laternen leuchten', off: 'viele Besucher gehen' },
  { on: 'Der Chor singt Weihnachtslieder', off: 'der Chor hört auf zu singen' },
  { on: 'Der Weihnachtsmann fliegt vorbei!', off: 'der Weihnachtsmann fliegt davon' }
];
const MODES = {
  single: { g: 30, r: 45, t: 'Einzelarbeit' },
  pair: { g: 55, r: 70, t: 'Partnerarbeit' }
};
const MK = { mood: 0, stage: 0, mode: 'pair', sens: 0, speed: 10, paused: false };
try { Object.assign(MK, JSON.parse(localStorage.getItem('bw_market') || '{}')); } catch (e) {}
if (!MODES[MK.mode]) MK.mode = 'pair';
MK.mood = Math.max(0, Math.min(100, +MK.mood || 0));
MK.stage = Math.min(10, Math.floor(MK.mood / 10));
const saveMK = () => { try { localStorage.setItem('bw_market', JSON.stringify(MK)); } catch (e) {} };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------------- Szene ---------------- */
function rnd(seed) { return () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const f1 = n => n.toFixed(1);

function person(c1, c2, hat, kid) {
  return `<g transform="scale(${kid ? .78 : 1})"><rect x="-10" y="-28" width="8" height="28" rx="3" fill="#2b2f3a"/><rect x="2" y="-28" width="8" height="28" rx="3" fill="#2b2f3a"/>
<path d="M-16,-24 Q-18,-62 0,-64 Q18,-62 16,-24 Z" fill="${c1}"/><rect x="-12" y="-65" width="24" height="7" rx="3" fill="${c2}"/>
<circle cy="-76" r="12" fill="#f2c9a0"/><path d="M-12.5,-77 Q-12.5,-93 0,-93 Q12.5,-93 12.5,-77 Z" fill="${hat}"/><circle cy="-94" r="4.5" fill="#fff"/></g>`;
}
const COATS = [['#b4232a', '#fff', '#1d4ed8'], ['#1d4ed8', '#fcd34d', '#b4232a'], ['#15803d', '#fff', '#b4232a'], ['#7c3aed', '#f9a8d4', '#fff'],
  ['#a16207', '#b4232a', '#15803d'], ['#334155', '#ef4444', '#fcd34d'], ['#be185d', '#fff', '#1d4ed8'], ['#0f766e', '#fcd34d', '#b4232a']];

function goods(kind, ox, oy, ow, oh) {
  let g = '';
  if (kind === 0) { /* Glühwein */
    for (let i = 0; i < 6; i++) { const x = ox + 14 + i * 34; g += `<rect x="${x}" y="${oy + oh - 30}" width="18" height="22" rx="3" fill="#b4232a"/><path d="M${x + 18},${oy + oh - 24} q8,0 8,6 t-8,6" fill="none" stroke="#b4232a" stroke-width="3"/>`; }
    g += `<g stroke="#7c2d12" stroke-width="2">${[0, 1, 2, 3, 4, 5, 6].map(i => `<line x1="${ox + 10 + i * 30}" y1="${oy}" x2="${ox + 10 + i * 30}" y2="${oy + 14}"/>`).join('')}</g>`;
    g += `<path d="M${ox + 150},${oy + oh + 2} h56 v-30 q-28,-8 -56,0 z" fill="#3f3f46"/><ellipse cx="${ox + 178}" cy="${oy + oh - 28}" rx="28" ry="6" fill="#7f1d1d"/>`;
  } else if (kind === 1) { /* Lebkuchenherzen */
    g += `<line x1="${ox}" y1="${oy + 10}" x2="${ox + ow}" y2="${oy + 10}" stroke="#7c2d12" stroke-width="2"/>`;
    for (let i = 0; i < 5; i++) {
      const x = ox + 22 + i * 40, y = oy + 30 + (i % 2) * 14;
      g += `<line x1="${x}" y1="${oy + 10}" x2="${x}" y2="${y - 12}" stroke="#7c2d12" stroke-width="1.5"/><path d="M${x},${y + 18} C${x - 28},${y} ${x - 14},${y - 16} ${x},${y - 6} C${x + 14},${y - 16} ${x + 28},${y} ${x},${y + 18} Z" fill="#92400e" stroke="#fff" stroke-width="2.5"/>`;
    }
    for (let i = 0; i < 7; i++) g += `<circle cx="${ox + 16 + i * 30}" cy="${oy + oh - 12}" r="10" fill="#b45309" stroke="#fde68a" stroke-width="2"/>`;
  } else if (kind === 2) { /* Maronen */
    g += `<rect x="${ox + 20}" y="${oy + 26}" width="80" height="44" rx="4" fill="#fef3c7" stroke="#a16207" stroke-width="2"/><text x="${ox + 60}" y="${oy + 55}" font-size="16" font-weight="700" text-anchor="middle" fill="#7c2d12">heiße</text>`;
    for (let i = 0; i < 4; i++) g += `<path d="M${ox + 120 + i * 24},${oy + oh - 6} l-10,-30 h20 z" fill="#fde68a" stroke="#a16207" stroke-width="1.5"/>`;
    g += `<ellipse cx="${ox + 178}" cy="${oy + oh + 2}" rx="40" ry="9" fill="#27272a"/>`;
    for (let i = 0; i < 9; i++) g += `<circle cx="${ox + 150 + (i % 5) * 13}" cy="${oy + oh - 4 - Math.floor(i / 5) * 7}" r="6" fill="#78350f"/>`;
  } else { /* Kerzen & Sterne */
    for (let i = 0; i < 5; i++) { const x = ox + 24 + i * 42; g += `<line x1="${x}" y1="${oy}" x2="${x}" y2="${oy + 22}" stroke="#a16207" stroke-width="1.5"/><polygon points="${starPts(x, oy + 34, 13, 5.5)}" fill="#facc15" stroke="#a16207" stroke-width="1.5"/>`; }
    for (let i = 0; i < 6; i++) { const x = ox + 18 + i * 36, hh = 22 + (i % 3) * 8; g += `<rect x="${x}" y="${oy + oh - hh}" width="12" height="${hh}" rx="2" fill="${['#fff', '#fca5a5', '#fde68a'][i % 3]}"/><ellipse cx="${x + 6}" cy="${oy + oh - hh - 7}" rx="4" ry="7" fill="#fb923c"/>`; }
  }
  return g;
}

function stall(x, name, col, kind) {
  const w = 270, y0 = 430, y1 = 606, ox = x + 24, ow = w - 48, oy = y0 + 22, oh = 104;
  let g = `<rect x="${x + 10}" y="${y0}" width="${w - 20}" height="${y1 - y0}" fill="#6b3f1f" stroke="#4a2a12" stroke-width="3"/>`;
  for (let yy = oy + oh + 26; yy < y1; yy += 16) g += `<line x1="${x + 12}" x2="${x + w - 12}" y1="${yy}" y2="${yy}" stroke="#583316" stroke-width="2"/>`;
  g += `<rect x="${ox}" y="${oy}" width="${ow}" height="${oh}" fill="#24150b"/>`;
  g += `<g data-s="3"><rect x="${ox}" y="${oy}" width="${ow}" height="${oh}" fill="#ffd28a"/>${goods(kind, ox, oy, ow, oh)}</g>`;
  g += `<g data-off="3"><rect x="${ox}" y="${oy}" width="${ow}" height="${oh}" fill="#7a4a24" stroke="#4a2a12" stroke-width="3"/>`;
  for (let xx = ox + 22; xx < ox + ow; xx += 22) g += `<line x1="${xx}" y1="${oy}" x2="${xx}" y2="${oy + oh}" stroke="#5c3418" stroke-width="2"/>`;
  g += `<rect x="${ox}" y="${oy + oh / 2 - 6}" width="${ow}" height="12" fill="#5c3418"/></g>`;
  g += `<rect x="${x + 4}" y="${oy + oh}" width="${w - 8}" height="16" rx="3" fill="#a0632f" stroke="#6b3f1f" stroke-width="2"/>`;
  g += `<g data-s="3">`;
  const n = 9, sw = (ow + 28) / n;
  for (let i = 0; i < n; i++) g += `<rect x="${f1(ox - 14 + i * sw)}" y="${oy - 8}" width="${f1(sw + .5)}" height="22" fill="${i % 2 ? '#fff' : col}"/><circle cx="${f1(ox - 14 + (i + .5) * sw)}" cy="${oy + 14}" r="${f1(sw / 2)}" fill="${i % 2 ? '#fff' : col}"/>`;
  g += `</g>`;
  g += `<path d="M${x - 12},${y0 + 6} L${x + w / 2},${y0 - 64} L${x + w + 12},${y0 + 6} Z" fill="${col}" stroke="#2b1a10" stroke-width="2"/>`;
  g += `<path d="M${x - 12},${y0 + 6} L${x + w / 2},${y0 - 64} L${x + w + 12},${y0 + 6}" fill="none" stroke="#f4f8fc" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"/>`;
  g += `<text x="${x + w / 2}" y="${y0 - 6}" text-anchor="middle" font-size="${name.length > 10 ? 20 : 25}" font-weight="800" fill="#fff">${name}</text>`;
  return `<g>${g}</g>`;
}

function horse(x, y, col, dl) {
  return `<g class="horse" style="animation-delay:${dl}s"><g transform="translate(${x},${y})"><ellipse rx="22" ry="10" fill="#fff" stroke="#9ca3af" stroke-width="1.5"/>
<path d="M-16,-4 L-26,-24 L-36,-20 L-34,-14 L-24,-14 L-14,2 Z" fill="#fff" stroke="#9ca3af" stroke-width="1.5"/>
<path d="M-24,-24 q8,-6 14,4" fill="none" stroke="${col}" stroke-width="4"/>
<g stroke="#9ca3af" stroke-width="4" stroke-linecap="round"><line x1="-14" y1="6" x2="-22" y2="20"/><line x1="-6" y1="8" x2="-4" y2="22"/><line x1="10" y1="8" x2="16" y2="20"/><line x1="16" y1="6" x2="24" y2="16"/></g>
<rect x="-6" y="-12" width="14" height="8" rx="2" fill="${col}"/><path d="M20,-2 q14,4 10,18" fill="none" stroke="#fcd34d" stroke-width="4"/></g></g>`;
}

function carousel() {
  let g = '';
  g += `<ellipse cx="800" cy="602" rx="160" ry="20" fill="#7c2d12"/><rect x="640" y="588" width="320" height="14" fill="#9a3412"/>`;
  g += `<rect x="786" y="452" width="28" height="140" fill="#f5d76e" stroke="#a16207" stroke-width="2"/>`;
  const P = [664, 718, 882, 936], H = [516, 540, 532, 512], C = ['#b4232a', '#1d4ed8', '#15803d', '#7c3aed'];
  P.forEach((px, i) => { g += `<line x1="${px}" y1="462" x2="${px}" y2="590" stroke="#d4a017" stroke-width="5"/>`; });
  P.forEach((px, i) => { g += horse(px + 12, H[i], C[i], (i * .35).toFixed(2)); });
  g += `<line x1="800" y1="372" x2="800" y2="300" stroke="#d4a017" stroke-width="6"/><path d="M800,300 l34,10 l-34,10 z" fill="#b4232a"/>`;
  g += `<path d="M632,456 L800,372 L968,456 Z" fill="#b4232a" stroke="#7f1d1d" stroke-width="2"/>`;
  for (let i = 0; i < 6; i++) g += `<path d="M800,372 L${632 + i * 56},456 L${660 + i * 56},456 Z" fill="#fff" opacity=".9"/>`;
  g += `<rect x="628" y="454" width="344" height="24" fill="#f5d76e" stroke="#a16207" stroke-width="2"/>`;
  for (let i = 0; i < 12; i++) g += `<circle cx="${642 + i * 28.6}" cy="478" r="12" fill="${i % 2 ? '#b4232a' : '#f5d76e'}"/>`;
  for (let i = 0; i < 12; i++) g += `<circle class="gb" style="--c:${['#fff6b0', '#ffd84d'][i % 2]}" cx="${642 + i * 28.6}" cy="466" r="5"/>`;
  g += `<g data-s="7"><line class="runl" x1="632" y1="456" x2="968" y2="456" stroke="#fff6b0" stroke-width="6" stroke-linecap="round"/></g>`;
  return `<g class="car">${g}</g>`;
}

function garland(x0, y0, cx, cy, x1, y1, k) {
  let g = `<path d="M${x0},${y0} Q${cx},${cy} ${x1},${y1}" fill="none" stroke="#1f2937" stroke-width="2.5"/>`;
  const C = ['#ff4d4d', '#ffd84d', '#4dc3ff', '#7dff6b', '#ff7de9'];
  for (let i = 1; i < 22; i++) {
    const t = i / 22, u = 1 - t, x = u * u * x0 + 2 * u * t * cx + t * t * x1, y = u * u * y0 + 2 * u * t * cy + t * t * y1;
    g += `<circle class="gb" style="--c:${C[(i + k) % 5]};animation-delay:${((i * .41 + k) % 1.6).toFixed(2)}s" cx="${f1(x)}" cy="${f1(y + 6)}" r="6"/>`;
  }
  return g;
}

function sleigh() {
  const deer = x => `<g transform="translate(${x},0)"><ellipse rx="24" ry="9" fill="#9a6b3f"/><path d="M-18,-4 L-28,-18 L-34,-16 L-24,-2 Z" fill="#9a6b3f"/><circle cx="-31" cy="-18" r="7" fill="#9a6b3f"/>
<g stroke="#7c4a1e" stroke-width="2.5" fill="none" stroke-linecap="round"><path d="M-30,-24 l-4,-12 m2,6 l-7,-3 M-26,-24 l2,-12 m-1,6 l6,-4"/></g>
<g stroke="#7c4a1e" stroke-width="3.5" stroke-linecap="round"><line x1="-14" y1="6" x2="-28" y2="14"/><line x1="-6" y1="7" x2="-18" y2="18"/><line x1="12" y1="6" x2="28" y2="12"/><line x1="18" y1="4" x2="34" y2="6"/></g></g>`;
  return `<g class="sleigh">${deer(0)}<circle cx="-38" cy="-17" r="3.5" fill="#ef4444"/>${deer(74)}
<path d="M-6,-6 L150,-2" stroke="#fcd34d" stroke-width="1.5"/>
<path d="M140,-16 h70 q6,0 6,10 v14 h-64 q-12,0 -12,-14 z" fill="#b4232a"/><path d="M132,12 h96 q10,0 10,-10" fill="none" stroke="#fcd34d" stroke-width="3"/>
<circle cx="190" cy="-24" r="12" fill="#b4232a"/><circle cx="190" cy="-40" r="8" fill="#f2c9a0"/><path d="M182,-36 q8,14 16,0" fill="#fff"/><path d="M181,-44 q9,-16 18,0 z" fill="#b4232a"/><circle cx="201" cy="-50" r="3" fill="#fff"/>
<rect x="196" y="-30" width="16" height="16" rx="2" fill="#15803d"/></g>`;
}

function sceneSVG() {
  const R = rnd(11);
  let h = `<svg class="scene" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" font-family="-apple-system,'Helvetica Neue',sans-serif"><defs>
<linearGradient id="mSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#060b20"/><stop offset=".55" stop-color="#18245a"/><stop offset="1" stop-color="#34447f"/></linearGradient>
<radialGradient id="mGlow"><stop offset="0" stop-color="#ffd27a" stop-opacity=".8"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>
</defs><rect width="1600" height="900" fill="url(#mSky)"/>`;
  for (let i = 0; i < 90; i++) h += `<circle class="star" style="animation-delay:${f1(R() * 3)}s" cx="${f1(R() * 1600)}" cy="${f1(R() * 330)}" r="${f1(.8 + R() * 1.8)}" fill="#fff"/>`;
  h += `<circle cx="1420" cy="115" r="95" fill="url(#mGlow)" opacity=".35"/><circle cx="1420" cy="115" r="50" fill="#fbf3d0"/><circle cx="1404" cy="104" r="9" fill="#ece0ae"/><circle cx="1437" cy="131" r="6" fill="#ece0ae"/>`;
  h += `<g data-s="10" transform="translate(0,150)">${sleigh()}</g>`;
  /* Häuser */
  let x = -20;
  const HC = ['#1a2346', '#212c57', '#18203f', '#262f5e'];
  while (x < 1620) {
    const w = 110 + R() * 80, top = 300 + R() * 80, peak = top - 40 - R() * 30, col = HC[Math.floor(R() * 4)];
    h += `<path d="M${f1(x)},580 V${f1(top)} L${f1(x + w / 2)},${f1(peak)} L${f1(x + w)},${f1(top)} V580 Z" fill="${col}"/>`;
    h += `<path d="M${f1(x - 2)},${f1(top + 2)} L${f1(x + w / 2)},${f1(peak)} L${f1(x + w + 2)},${f1(top + 2)}" fill="none" stroke="#dfe7f2" stroke-width="7" stroke-linejoin="round" opacity=".85"/>`;
    for (let wy = top + 20; wy < 520; wy += 44) for (let wx = x + 18; wx < x + w - 30; wx += 38) h += `<rect class="${R() < .7 ? 'win' : 'wind'}" x="${f1(wx)}" y="${f1(wy)}" width="16" height="22" rx="2"/>`;
    x += w + 4;
  }
  h += `<path d="M500,580 V250 L530,165 L560,250 V580 Z" fill="#141b38"/><path d="M500,252 L530,165 L560,252" fill="none" stroke="#dfe7f2" stroke-width="6" stroke-linejoin="round"/>
<rect class="win" x="520" y="280" width="20" height="34" rx="10"/><path d="M530,165 V140 M521,150 H539" stroke="#d4a017" stroke-width="4"/>`;
  h += `<path d="M0,592 Q400,566 800,586 T1600,580 V900 H0 Z" fill="#e8eef6"/><ellipse cx="800" cy="760" rx="760" ry="150" fill="#f3f7fb"/>`;
  /* Lichterketten */
  h += `<rect x="24" y="300" width="10" height="300" fill="#1f2937"/><rect x="1566" y="300" width="10" height="300" fill="#1f2937"/>`;
  h += garland(29, 304, 415, 410, 800, 304, 0) + garland(800, 304, 1185, 410, 1571, 304, 2);
  /* Buden + Karussell */
  [[50, 'Glühwein', '#b4232a'], [345, 'Lebkuchen', '#15803d'], [985, 'Maronen', '#a16207'], [1280, 'Kerzen & Sterne', '#1d4ed8']]
    .forEach(([sx, n, c], k) => { h += stall(sx, n, c, k); });
  h += carousel();
  h += `<g data-s="3">${[185, 480, 1120, 1415].map(cx => `<ellipse cx="${cx}" cy="640" rx="150" ry="34" fill="url(#mGlow)" opacity=".7"/>`).join('')}</g>`;
  /* Dampf */
  const steam = (sx, sy) => [0, 1, 2].map(i => `<path class="steam" style="animation-delay:${i}s" d="M${sx + i * 12 - 12},${sy} q-10,-14 0,-26 t0,-26" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>`).join('');
  h += `<g data-s="5">${steam(252, 520)}${steam(1182, 540)}</g>`;
  /* Laternen */
  h += `<g data-s="8">${[330, 640, 960, 1270].map(lx => `<rect x="${lx - 4}" y="560" width="8" height="90" fill="#1f2937"/><circle cx="${lx}" cy="552" r="40" fill="url(#mGlow)"/><rect x="${lx - 12}" y="538" width="24" height="28" rx="4" fill="#ffe08a" stroke="#1f2937" stroke-width="3"/><path d="M${lx - 15},540 L${lx},526 L${lx + 15},540 Z" fill="#1f2937"/>`).join('')}</g>`;
  /* Besucher: [Stufe, x, y, stehend?, Richtung, Dauer] */
  const PEOPLE = [[4, 150, 642, 1], [4, 0, 668, 0, 1, 38], [4, 1050, 640, 1], [4, 0, 690, 0, -1, 44],
    [5, 470, 642, 1], [5, 1390, 640, 1], [5, 0, 676, 0, 1, 31], [5, 0, 700, 0, -1, 35],
    [8, 250, 650, 1], [8, 560, 646, 1], [8, 1180, 648, 1], [8, 1470, 652, 1], [8, 0, 662, 0, 1, 27], [8, 0, 684, 0, -1, 30], [8, 0, 706, 0, 1, 41], [8, 0, 672, 0, -1, 49]];
  PEOPLE.forEach(([s, px, py, stand, dir, dur], i) => {
    const c = COATS[i % COATS.length], kid = i % 3 === 2, p = person(c[0], c[1], c[2], kid);
    if (stand) h += `<g data-s="${s}" transform="translate(${px},${py})"><g class="sway" style="animation-delay:${f1(i * .3)}s">${p}</g></g>`;
    else h += `<g data-s="${s}" transform="translate(0,${py})"><g class="walker" style="animation-name:${dir > 0 ? 'walkR' : 'walkL'};animation-duration:${dur}s;animation-delay:-${f1(R() * dur)}s"><g class="bob">${p}</g></g></g>`;
  });
  /* Chor */
  h += `<g data-s="9">${[600, 636, 672].map((cx, i) => `<g transform="translate(${cx},${656 + (i % 2) * 6})">${person(['#7f1d1d', '#14532d', '#7f1d1d'][i], '#fff', '#b4232a', i === 1)}<rect x="-9" y="-52" width="18" height="12" fill="#fff" stroke="#9ca3af"/></g>`).join('')}
${[0, 1, 2, 3].map(i => `<text class="note" style="animation-delay:${f1(i * .8)}s;--dx:${i % 2 ? 26 : -20}px" x="${612 + i * 20}" y="560" font-size="30" fill="#fde68a">${i % 2 ? '♫' : '♪'}</text>`).join('')}</g>`;
  h += `<rect id="mDark" width="1600" height="900" fill="#030716" opacity=".45" pointer-events="none"/>`;
  h += `<g id="mTrees"></g>`;
  h += `<g data-s="6" pointer-events="none">`;
  for (let i = 0; i < 80; i++) h += `<circle class="flake" style="--dx:${f1(R() * 80 - 40)}px;animation-duration:${f1(7 + R() * 8)}s;animation-delay:-${f1(R() * 15)}s" cx="${f1(R() * 1600)}" cy="0" r="${f1(2 + R() * 3)}" fill="#fff"/>`;
  return h + `</g></svg>`;
}

/* Bäume der Kinder auf dem Platz verteilen (Reihen, hinten kleiner) */
function treeSlots(n) {
  if (!n) return [];
  const rows = n <= 7 ? 1 : n <= 16 ? 2 : 3;
  const RW = { 1: [[898, 235]], 2: [[800, 165], [898, 195]], 3: [[752, 125], [826, 145], [898, 170]] }[rows];
  const out = [];
  for (let r = 0; r < rows; r++) {
    const cnt = Math.floor(n / rows) + (r < n % rows ? 1 : 0), sp = 1540 / cnt;
    let [base, hgt] = RW[r];
    let w = hgt * 400 / 440;
    if (w > sp * .98) { w = sp * .98; hgt = w * 440 / 400; }
    for (let i = 0; i < cnt; i++) {
      const cx = 30 + sp * (i + .5) + (rows > 1 && r % 2 === 0 ? sp / 4 : 0) - (rows > 1 && r % 2 === 1 ? sp / 4 : 0);
      out.push({ x: cx - w / 2, y: base - hgt, w, h: hgt, cx, base });
    }
  }
  return out;
}
function mkTrees(list) {
  const g = document.getElementById('mTrees');
  if (!g) return;
  const slots = treeSlots(list.length);
  g.innerHTML = list.map(([id, k], i) => {
    const s = slots[i], svg = drawTree('m' + id, k.items).replace('<svg ', `<svg x="${f1(s.x)}" y="${f1(s.y)}" width="${f1(s.w)}" height="${f1(s.h)}" `);
    const nm = k.n.length > 18 ? k.n.slice(0, 17) + '…' : k.n, fs = clamp(s.h * .1, 15, 24), tw = nm.length * fs * .56 + 20, ty = s.base - s.h * .07;
    return `<g data-kid="${id}" style="cursor:pointer">${svg}<g class="lbl"><rect x="${f1(s.cx - tw / 2)}" y="${f1(ty - fs * .85)}" width="${f1(tw)}" height="${f1(fs * 1.35)}" rx="${f1(fs * .6)}" fill="#fff" stroke="#b4232a" stroke-width="2" opacity=".95"/><text x="${f1(s.cx)}" y="${f1(ty + fs * .12)}" text-anchor="middle" font-size="${f1(fs)}" font-weight="700" fill="#1b1f2a">${esc(nm)}</text></g></g>`;
  }).join('');
}

/* Sichtbarkeit der Stufen: CSS-Regeln für data-s / data-off erzeugen */
(function () {
  let css = '';
  for (let s = 1; s <= 10; s++) css += `.mk.s${s} [data-s="${s}"]{opacity:1}.mk.s${s} [data-off="${s}"]{opacity:0}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
})();

/* ---------------- Mikrofon ---------------- */
const MIC = { on: false, ctx: null, an: null, buf: null, stream: null, fast: 0, slow: 0, fake: null, zone: 'off' };
async function micStart() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    alert('Das Mikrofon geht nur, wenn die Lehrer-Ansicht über https geöffnet ist (z. B. über github.io), nicht als Datei.');
    return;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') await ctx.resume();
    const an = ctx.createAnalyser(); an.fftSize = 2048;
    ctx.createMediaStreamSource(stream).connect(an);
    Object.assign(MIC, { on: true, ctx, an, stream, buf: new Float32Array(an.fftSize) });
    MIC.fast = MIC.slow = MODES[MK.mode].g - 10;
  } catch (e) {
    alert('Kein Zugriff auf das Mikrofon.\n\nBitte im Browser das Mikrofon für diese Seite erlauben (Safari: „aA“ bzw. Seiteneinstellungen → Mikrofon → Erlauben) und erneut tippen.');
  }
  mkUI();
}
function micStop() {
  if (MIC.stream) MIC.stream.getTracks().forEach(t => t.stop());
  if (MIC.ctx) MIC.ctx.close();
  Object.assign(MIC, { on: false, ctx: null, an: null, stream: null, zone: 'off' });
  mkUI();
}

let lastT = performance.now(), saveT = 0, toastT = null;
function tick() {
  const now = performance.now(), dt = Math.min(1, (now - lastT) / 1000); lastT = now;
  if (!MIC.on && MIC.fake == null) { if (MIC.zone !== 'off') { MIC.zone = 'off'; mkUI(); } return; }
  let v;
  if (MIC.fake != null) v = MIC.fake;
  else {
    MIC.an.getFloatTimeDomainData(MIC.buf);
    let s = 0; for (let i = 0; i < MIC.buf.length; i++) s += MIC.buf[i] * MIC.buf[i];
    v = (20 * Math.log10(Math.sqrt(s / MIC.buf.length) + 1e-9) + 75) / 65 * 100;
  }
  v = clamp(v + MK.sens, 0, 100);
  MIC.fast += (v - MIC.fast) * (1 - Math.exp(-dt / .25));
  MIC.slow += (v - MIC.slow) * (1 - Math.exp(-dt / 1.5)); /* kurzes Würfelklappern zählt kaum */
  const m = MODES[MK.mode];
  MIC.zone = MIC.slow < m.g ? 'ok' : MIC.slow < m.r ? 'mid' : 'loud';
  if (!MK.paused) {
    if (MIC.zone === 'ok') MK.mood += 100 / (MK.speed * 60) * dt;
    else if (MIC.zone === 'loud') MK.mood -= 2 * dt;
    MK.mood = clamp(MK.mood, 0, 100);
    setStage();
  }
  if (now - saveT > 5000) { saveT = now; saveMK(); }
  mkUI();
}
function setStage() {
  let s = MK.stage;
  while (s < 10 && MK.mood >= (s + 1) * 10) s++;
  while (s > 0 && MK.mood < s * 10 - 4) s--;
  if (s === MK.stage) return;
  const old = MK.stage; MK.stage = s; applyStage();
  if (s > old) toast('✨ ' + STAGES[s - 1].on, false);
  else toast('😟 Zu laut – ' + STAGES[old - 1].off + ' …', true);
}
function applyStage() {
  const r = document.getElementById('mk');
  if (r) for (let i = 1; i <= 10; i++) r.classList.toggle('s' + i, MK.stage >= i);
}
function toast(t, bad) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = t; el.className = 'toast show' + (bad ? ' bad' : '');
  clearTimeout(toastT); toastT = setTimeout(() => { el.className = 'toast' + (bad ? ' bad' : ''); }, 3500);
}

function mkUI() {
  const $$ = id => document.getElementById(id);
  if (!$$('mk')) return;
  const m = MODES[MK.mode], on = MIC.on || MIC.fake != null;
  $$('moodBar').style.width = MK.mood.toFixed(1) + '%';
  $$('moodNext').textContent = MK.stage >= 10 ? 'Der Markt ist komplett! 🎉' : 'Als Nächstes: ' + STAGES[MK.stage].on;
  $$('mDark').setAttribute('opacity', (.45 * (1 - Math.min(1, MK.mood / 50))).toFixed(3));
  $$('zg').style.height = m.g + '%';
  $$('zy').style.bottom = m.g + '%'; $$('zy').style.height = (m.r - m.g) + '%';
  $$('zr').style.bottom = m.r + '%'; $$('zr').style.height = (100 - m.r) + '%';
  $$('baroCover').style.height = (on ? 100 - MIC.fast : 100).toFixed(1) + '%';
  const Z = { off: ['🎤', 'Mikrofon aus – der Markt bleibt, wie er ist.'], ok: ['😊', 'Schön leise – der Markt wächst ✨'], mid: ['😐', 'Etwas zu laut – der Markt wartet.'], loud: ['😣', 'Zu laut! Der Markt leert sich …'] };
  const z = MK.paused && on ? ['⏸', 'Pause – der Markt bleibt, wie er ist.'] : Z[on ? MIC.zone : 'off'];
  $$('face').textContent = z[0]; $$('zTxt').textContent = z[1];
  $$('mkwrap').classList.toggle('loud', on && !MK.paused && MIC.zone === 'loud');
  $$('btnMic').textContent = MIC.on ? '🎤 Mikrofon aus' : '🎤 Mikrofon starten';
  $$('btnMic').classList.toggle('go', !MIC.on);
  $$('btnPause').textContent = MK.paused ? '▶ Weiter' : '⏸ Pause (z. B. wenn du sprichst)';
  document.querySelectorAll('[data-mode]').forEach(b => b.classList.toggle('on', b.dataset.mode === MK.mode));
  $$('sens').value = MK.sens; $$('speed').value = MK.speed;
}

function mkInit() {
  document.getElementById('scene').innerHTML = sceneSVG();
  applyStage(); mkUI();
  setInterval(tick, 100);
  document.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.id === 'btnMic') return MIC.on ? micStop() : micStart();
    if (b.dataset.mode) { MK.mode = b.dataset.mode; saveMK(); return mkUI(); }
    if (b.id === 'btnPause') { MK.paused = !MK.paused; saveMK(); return mkUI(); }
    if (b.id === 'btnCal') {
      if (!MIC.on) { alert('Zuerst das Mikrofon starten.'); return; }
      MK.sens = Math.round(clamp(MK.sens + (MODES[MK.mode].g - 8 - MIC.slow), -40, 40));
      MIC.slow = MIC.fast = MODES[MK.mode].g - 8; saveMK(); return mkUI();
    }
    if (b.id === 'btnMkReset') { if (confirm('Den Weihnachtsmarkt wieder leer machen?')) { MK.mood = 0; MK.stage = 0; applyStage(); saveMK(); mkUI(); } return; }
    if (b.id === 'btnFull') {
      const el = document.getElementById('market');
      if (document.fullscreenElement || document.webkitFullscreenElement) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      else (el.requestFullscreen || el.webkitRequestFullscreen || (() => alert('Vollbild geht in diesem Browser nicht.'))).call(el);
    }
  });
  document.getElementById('sens').addEventListener('input', e => { MK.sens = +e.target.value; saveMK(); });
  document.getElementById('speed').addEventListener('change', e => { MK.speed = +e.target.value; saveMK(); });
  window.addEventListener('pagehide', saveMK);
}
