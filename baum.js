/* Weihnachtsbaum: gemeinsam genutzt von index.html (Schüler) und lehrer.html (Lehrkraft) */
'use strict';
const ORN = [
  { id: 'r', ball: '#d62828', n: 'rote Kugel' }, { id: 'g', ball: '#e9b308', n: 'goldene Kugel' },
  { id: 'b', ball: '#2563eb', n: 'blaue Kugel' }, { id: 'v', ball: '#9333ea', n: 'lila Kugel' },
  { id: 's', ball: '#b8bcc6', n: 'silberne Kugel' }, { id: 'bell', e: '🔔', n: 'Glocke' },
  { id: 'star', e: '⭐', n: 'Stern' }, { id: 'bow', e: '🎀', n: 'Schleife' },
  { id: 'snow', e: '❄️', n: 'Schneeflocke' }, { id: 'cookie', e: '🍪', n: 'Keks' },
  { id: 'candy', e: '🍬', n: 'Bonbon' }, { id: 'apple', e: '🍎', n: 'Apfel' },
  { id: 'angel', e: '👼', n: 'Engel' }, { id: 'candle', e: '🕯️', n: 'Kerze' },
  { id: 'sock', e: '🧦', n: 'Socke' }, { id: 'gift', e: '🎁', n: 'Geschenk' }
];
/* Geschenke: gibt es, wenn der Baum fertig geschmückt ist (ab KRIPPE_AT Schmuckstücken) */
const GIFTS = [
  { id: 'p1', gift: ['#d62828', '#ffd21f'], n: 'rotes Geschenk', w: 40, h: 30 }, { id: 'p2', gift: ['#2563eb', '#f8fafc'], n: 'blaues Geschenk', w: 32, h: 38 },
  { id: 'p3', gift: ['#15803d', '#ef4444'], n: 'grünes Geschenk', w: 48, h: 24 }, { id: 'p4', gift: ['#e9b308', '#b4232a'], n: 'goldenes Geschenk', w: 30, h: 28 },
  { id: 'p5', gift: ['#9333ea', '#fde68a'], n: 'lila Geschenk', w: 38, h: 34 }, { id: 'p6', gift: ['#f472b6', '#ffffff'], n: 'rosa Geschenk', w: 28, h: 22 }
];
const ORNBY = Object.fromEntries(ORN.concat(GIFTS).map(o => [o.id, o]));
const LIGHTS_AT = 4, STAR_AT = 8, KRIPPE_AT = 12;
const isGift = it => !!(ORNBY[it.o] && ORNBY[it.o].gift);
const ornCount = items => items.filter(it => !isGift(it)).length;
function giftSVG(o, x, y, cls = '') {
  const [c, r] = o.gift, w = o.w, h = o.h, x0 = x - w / 2, y0 = y - h;
  return `<g class="${cls}"><rect x="${x0}" y="${y0 + 6}" width="${w}" height="${h - 6}" rx="2" fill="${c}" stroke="rgba(0,0,0,.28)" stroke-width="1.5"/>
<rect x="${x0 - 2}" y="${y0}" width="${w + 4}" height="9" rx="2" fill="${c}" stroke="rgba(0,0,0,.28)" stroke-width="1.5"/>
<rect x="${x - 3}" y="${y0}" width="6" height="${h}" fill="${r}"/><rect x="${x0}" y="${y0 + 3}" width="${w}" height="0" />
<path d="M${x},${y0} c-11,-13 -18,-1 0,0 c11,-13 18,-1 0,0" fill="none" stroke="${r}" stroke-width="3.5" stroke-linecap="round"/></g>`;
}
function krippeSVG() {
  return `<g class="krippe" transform="translate(284,330) scale(.84)">
<path d="M0,94 V32 H104 V94 Z" fill="#8b5a2b"/><rect x="8" y="38" width="88" height="56" fill="#4a2e14"/>
<circle cx="52" cy="76" r="20" fill="#ffd21f" opacity=".25"/>
<path d="M-8,36 L52,0 L112,36 Z" fill="#b7791f" stroke="#6b3f1f" stroke-width="3" stroke-linejoin="round"/>
<path d="M-8,36 L52,0 L112,36" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>
<polygon points="${starPts(52, -16, 11, 4.5)}" fill="#ffd21f" stroke="#c99400" stroke-width="1.5"/>
<path d="M13,94 Q15,64 24,60 Q33,64 35,94 Z" fill="#3b82f6"/><circle cx="24" cy="55" r="7" fill="#f2c9a0"/><path d="M15,58 Q24,40 33,58 L31,66 Q24,60 17,66 Z" fill="#1e40af"/>
<path d="M71,94 Q73,62 82,58 Q91,62 93,94 Z" fill="#92400e"/><circle cx="82" cy="53" r="7" fill="#f2c9a0"/><path d="M76,56 q6,9 12,0" fill="#6b4423"/><line x1="96" y1="44" x2="96" y2="94" stroke="#5c3a1a" stroke-width="3" stroke-linecap="round"/>
<path d="M37,80 L67,80 L61,94 L43,94 Z" fill="#a0632f"/><path d="M37,80 q15,-7 30,0" fill="#facc15"/><ellipse cx="53" cy="76" rx="10" ry="5" fill="#fff"/><circle cx="45" cy="75" r="4.5" fill="#f2c9a0"/>
<g transform="translate(-18,86)"><ellipse rx="13" ry="8.5" fill="#fff" stroke="#cbd5e1" stroke-width="1.5"/><circle cx="-12" cy="-3" r="5" fill="#374151"/><g stroke="#374151" stroke-width="2.5"><line x1="-6" y1="6" x2="-6" y2="13"/><line x1="6" y1="6" x2="6" y2="13"/></g></g></g>`;
}
function onGround(x, y) { return y >= 368 && y <= 434 && ((x - 200) / 185) ** 2 + ((y - 405) / 32) ** 2 <= 1 && !(x > 172 && x < 228 && y < 404); }
const TIERS = [[200, 190, 360, 150, '#1d7a3b'], [200, 112, 262, 122, '#23893f'], [200, 42, 172, 92, '#2b9a49']];
const GARL = [[150, 130, 200, 168, 260, 150], [118, 216, 205, 264, 300, 236], [100, 306, 210, 356, 318, 326]];
const BULB = ['#ff4d4d', '#ffd84d', '#4dc3ff', '#7dff6b', '#ff7de9'];
function tierPath(ax, ay, b, h) {
  let d = `M${ax},${ay} L${ax + h},${b}`;
  const n = 5, step = 2 * h / n;
  for (let i = 1; i <= n; i++) { const x0 = ax + h - (i - 1) * step, x1 = x0 - step; d += ` Q${(x0 + x1) / 2},${b + 13} ${x1},${b}`; }
  return d + ' Z';
}
function starPts(cx, cy, R, r) {
  const p = [];
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r : R; p.push((cx + rr * Math.cos(a)).toFixed(1) + ',' + (cy + rr * Math.sin(a)).toFixed(1)); }
  return p.join(' ');
}
function ornSVG(o, x, y, pre, cls = '') {
  if (o.gift) return giftSVG(o, x, y, cls);
  if (o.ball) return `<g class="${cls}"><line x1="${x}" y1="${y - 22}" x2="${x}" y2="${y - 14}" stroke="#8a6d1f" stroke-width="1.5"/><rect x="${x - 4}" y="${y - 17}" width="8" height="5" rx="1.5" fill="#c9a227"/><circle cx="${x}" cy="${y}" r="13" fill="url(#${pre}${o.id})"/><circle cx="${x - 4.5}" cy="${y - 4.5}" r="3.5" fill="#fff" opacity=".7"/></g>`;
  return `<text class="${cls}" x="${x}" y="${y}" font-size="30" text-anchor="middle" dominant-baseline="central">${o.e}</text>`;
}
function ballIcon(o) {
  return `<svg width="40" height="44" viewBox="0 0 40 44"><defs><radialGradient id="ic${o.id}" cx=".35" cy=".35" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".25" stop-color="${o.ball}"/><stop offset="1" stop-color="${o.ball}" stop-opacity=".75"/></radialGradient></defs><rect x="16" y="3" width="8" height="6" rx="1.5" fill="#c9a227"/><circle cx="20" cy="25" r="16" fill="url(#ic${o.id})"/></svg>`;
}
function drawTree(pre, items, o = {}) {
  const big = !!o.big, n = items.length, oc = ornCount(items), lights = oc >= LIGHTS_AT, star = oc >= STAR_AT;
  let h = `<svg ${o.id ? `id="${o.id}"` : ''} viewBox="0 0 400 440" role="img" aria-label="Weihnachtsbaum mit ${n} Schmuckstücken"><defs>`;
  ORN.filter(o => o.ball).forEach(o => { h += `<radialGradient id="${pre}${o.id}" cx=".35" cy=".35" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".25" stop-color="${o.ball}"/><stop offset="1" stop-color="${o.ball}" stop-opacity=".75"/></radialGradient>`; });
  h += `</defs><ellipse cx="200" cy="408" rx="175" ry="24" fill="#fff" stroke="#dbe4ee" stroke-width="2"/>
  <rect x="181" y="356" width="38" height="46" rx="4" fill="#7c4a1e"/>`;
  TIERS.forEach(([ax, ay, b, w, c]) => { h += `<path d="${tierPath(ax, ay, b, w)}" fill="${c}" stroke="#145c2b" stroke-width="3" stroke-linejoin="round"/>`; });
  if (lights) {
    GARL.forEach(([x0, y0, cx, cy, x1, y1], gi) => {
      h += `<path d="M${x0},${y0} Q${cx},${cy} ${x1},${y1}" fill="none" stroke="#e8c45a" stroke-width="2" opacity=".85"/>`;
      for (let i = 0; i <= 8; i++) {
        const t = i / 8, u = 1 - t, x = u * u * x0 + 2 * u * t * cx + t * t * x1, y = u * u * y0 + 2 * u * t * cy + t * t * y1;
        h += `<circle class="bulb" style="animation-delay:${((i * 0.37 + gi * 0.5) % 1.6).toFixed(2)}s" cx="${x.toFixed(1)}" cy="${(y + 3).toFixed(1)}" r="4.5" fill="${BULB[(i + gi) % BULB.length]}"/>`;
      }
    });
  }
  items.forEach((it, i) => { const orn = ORNBY[it.o]; if (orn && !orn.gift) h += ornSVG(orn, it.x, it.y, pre, o.newLast && i === n - 1 ? 'newitem' : ''); });
  if (star) h += `<polygon class="topstar" points="${starPts(200, 36, 28, 12)}" fill="#ffd21f" stroke="#c99400" stroke-width="2"/>`;
  else if (big) h += `<polygon points="${starPts(200, 36, 28, 12)}" fill="none" stroke="#b9c4cf" stroke-width="2" stroke-dasharray="5 4"/>`;
  if (oc >= KRIPPE_AT) h += krippeSVG();
  items.map((it, i) => [it, i]).filter(([it]) => isGift(it)).sort((a, b) => a[0].y - b[0].y)
    .forEach(([it, i]) => { h += giftSVG(ORNBY[it.o], it.x, it.y, o.newLast && i === n - 1 ? 'newitem' : ''); });
  return h + '</svg>';
}
function onTree(x, y) {
  const inTier = TIERS.some(([ax, ay, b, w]) => y >= ay + 14 && y <= b && Math.abs(x - ax) <= w * (y - ay) / (b - ay) - 6);
  const ground = y >= 392 && y <= 428 && ((x - 200) / 165) ** 2 + ((y - 408) / 22) ** 2 <= 1 && !(x > 176 && x < 224 && y < 404);
  return inTier || ground;
}
