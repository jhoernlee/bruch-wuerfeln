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
const ORNBY = Object.fromEntries(ORN.map(o => [o.id, o]));
const LIGHTS_AT = 4, STAR_AT = 8;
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
  if (o.ball) return `<g class="${cls}"><line x1="${x}" y1="${y - 22}" x2="${x}" y2="${y - 14}" stroke="#8a6d1f" stroke-width="1.5"/><rect x="${x - 4}" y="${y - 17}" width="8" height="5" rx="1.5" fill="#c9a227"/><circle cx="${x}" cy="${y}" r="13" fill="url(#${pre}${o.id})"/><circle cx="${x - 4.5}" cy="${y - 4.5}" r="3.5" fill="#fff" opacity=".7"/></g>`;
  return `<text class="${cls}" x="${x}" y="${y}" font-size="30" text-anchor="middle" dominant-baseline="central">${o.e}</text>`;
}
function ballIcon(o) {
  return `<svg width="40" height="44" viewBox="0 0 40 44"><defs><radialGradient id="ic${o.id}" cx=".35" cy=".35" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".25" stop-color="${o.ball}"/><stop offset="1" stop-color="${o.ball}" stop-opacity=".75"/></radialGradient></defs><rect x="16" y="3" width="8" height="6" rx="1.5" fill="#c9a227"/><circle cx="20" cy="25" r="16" fill="url(#ic${o.id})"/></svg>`;
}
function drawTree(pre, items, o = {}) {
  const big = !!o.big, n = items.length, lights = n >= LIGHTS_AT, star = n >= STAR_AT;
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
  items.forEach((it, i) => { const orn = ORNBY[it.o]; if (orn) h += ornSVG(orn, it.x, it.y, pre, o.newLast && i === n - 1 ? 'newitem' : ''); });
  if (star) h += `<polygon class="topstar" points="${starPts(200, 36, 28, 12)}" fill="#ffd21f" stroke="#c99400" stroke-width="2"/>`;
  else if (big) h += `<polygon points="${starPts(200, 36, 28, 12)}" fill="none" stroke="#b9c4cf" stroke-width="2" stroke-dasharray="5 4"/>`;
  return h + '</svg>';
}
function onTree(x, y) {
  const inTier = TIERS.some(([ax, ay, b, w]) => y >= ay + 14 && y <= b && Math.abs(x - ax) <= w * (y - ay) / (b - ay) - 6);
  const ground = y >= 392 && y <= 428 && ((x - 200) / 165) ** 2 + ((y - 408) / 22) ** 2 <= 1 && !(x > 176 && x < 224 && y < 404);
  return inTier || ground;
}
