// YouTube thumbnail for মুঠি চাল: node render-thumb.js  -> thumbnail-16x9.png, thumbnail-9x16.png
// Scene: night kitchen, lamp glow. Amma's own plate empty, she pushes the full plate to Rafiq: "খাইয়া লইছি".
const { chromium } = require('playwright');
const { puppet, INK } = require('./puppets');

const plate = (x, y, s, full) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="80" ry="22" fill="#d8dde0" stroke="${INK}" stroke-width="4"/><ellipse cx="0" cy="-3" rx="60" ry="14" fill="#eef1f2"/>${full ? '<ellipse cx="0" cy="-16" rx="62" ry="34" fill="#fbf8ef" stroke="#cfc6b1" stroke-width="3"/><path d="M-30 -22 q6 -6 12 0 M4 -30 q6 -6 12 0 M18 -14 q6 -6 12 0" stroke="#e2dccb" stroke-width="3" fill="none"/>' : ''}</g>`;
const kolosh = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-70 -10 Q-110 -110 -46 -170 L-40 -196 H40 L46 -170 Q110 -110 70 -10 Q40 6 0 6 Q-40 6 -70 -10Z" fill="#b9653a" stroke="${INK}" stroke-width="4"/><ellipse cx="0" cy="-196" rx="46" ry="12" fill="#f4efe2" stroke="${INK}" stroke-width="3"/><path d="M-80 -90 Q0 -70 80 -90" stroke="#8d4a28" stroke-width="4" fill="none"/></g>`;
const lamp = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-22 0 h44 v-14 h-44z" fill="#6b5232"/><ellipse cx="0" cy="-48" rx="24" ry="34" fill="#ffe6a3" stroke="${INK}" stroke-width="3"/><path d="M-26 -84 h52 M0 -84 v-20" stroke="#6b5232" stroke-width="6"/><path d="M-7 -38 q7 -26 14 0z" fill="#f28c28"/></g>`;
const wall = (W, H, floorY) => `<defs>
  <pattern id="bam" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="40" height="40" fill="#6e5a3e"/><path d="M0 0H40M0 0V40" stroke="#4e3f2a" stroke-width="6"/></pattern>
  <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ffd27a" stop-opacity=".75"/><stop offset=".45" stop-color="#ffb347" stop-opacity=".28"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>
  <radialGradient id="vig" cx="50%" cy="58%" r="75%"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#120a04" stop-opacity=".85"/></radialGradient>
 </defs>
 <rect width="${W}" height="${H}" fill="url(#bam)"/><rect y="${floorY}" width="${W}" height="${H - floorY}" fill="#5a4128"/><path d="M0 ${floorY}H${W}" stroke="#3a2a18" stroke-width="5"/>
 <rect width="${W}" height="${H}" fill="#0b1430" opacity=".35"/>`;
const rain = (x, y, w, h) => Array.from({ length: 18 }, (_, i) => `<path d="M${x + (i * 53) % w} ${y + (i * 97) % h} l-8 28" stroke="#9fb3d6" stroke-width="3" opacity=".7"/>`).join('');
const words = (x, y, size, txt, fill, sw) => `<text x="${x}" y="${y}" style="font-size:${size}px;font-weight:700;fill:${fill};stroke:#1a0f06;stroke-width:${sw};paint-order:stroke;stroke-linejoin:round">${txt}</text>`;

const amma = sc => `<g transform="scale(${sc})">${puppet('ammaYoung', { head: { lid: 'half', brow: 'sad', mouth: 'smile', tears: true, look: 0.7 }, body: { sit: true, armR: 'reach' } })}</g>`;
const rafiq = sc => `<g transform="scale(${-sc} ${sc})">${puppet('rafiqChild', { head: { mouth: 'smile', look: 0.4, blush: true }, body: { sit: true, armR: 'hold' } })}</g>`;

function thumb169() {
  const W = 1280, H = 720, F = 690;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${wall(W, H, F)}
  <rect x="1010" y="250" width="170" height="190" fill="#1c2a4a" stroke="${INK}" stroke-width="5"/>${[0, 1, 2].map(i => `<path d="M${1045 + i * 50} 250V440" stroke="#6d7479" stroke-width="7"/>`).join('')}${rain(1015, 255, 160, 170)}
  <circle cx="470" cy="560" r="420" fill="url(#glow)"/>
  ${kolosh(90, F + 4, .95)}
  <g transform="translate(300 ${F})">${amma(1.55)}</g>
  <g transform="translate(790 ${F})">${rafiq(1.5)}</g>
  ${plate(330, F + 2, 1.05, false)}${plate(640, F - 4, 1.25, true)}
  ${lamp(480, F, 1.1)}
  <rect width="${W}" height="${H}" fill="url(#vig)"/>
  <g style="font-family:'Noto Sans Bengali';text-anchor:middle">
   ${words(860, 92, 48, 'মায়ের সবচাইতে বড় মিছা কথা', '#ffffff', 10)}
   ${words(860, 214, 116, '"খাইয়া লইছি"', '#ffd23f', 16)}
  </g></svg>`;
}

function thumb916() {
  const W = 1080, H = 1920, F = 1800;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${wall(W, H, F)}
  <rect x="660" y="130" width="260" height="290" fill="#1c2a4a" stroke="${INK}" stroke-width="6"/>${[0, 1, 2, 3].map(i => `<path d="M${700 + i * 60} 130V420" stroke="#6d7479" stroke-width="8"/>`).join('')}${rain(665, 135, 250, 280)}
  <circle cx="470" cy="1550" r="760" fill="url(#glow)"/>
  ${kolosh(80, F - 330, 0)}
  <g transform="translate(300 ${F})">${amma(2.55)}</g>
  <g transform="translate(830 ${F})">${rafiq(2.35)}</g>
  ${plate(320, F + 4, 1.6, false)}${plate(640, F - 6, 1.9, true)}
  ${lamp(470, F - 6, 1.6)}
  <rect width="${W}" height="${H}" fill="url(#vig)"/>
  <g style="font-family:'Noto Sans Bengali';text-anchor:middle">
   ${words(540, 560, 74, 'মায়ের সবচাইতে বড় মিছা কথা', '#ffffff', 14)}
   ${words(540, 730, 150, '"খাইয়া লইছি"', '#ffd23f', 22)}
  </g></svg>`;
}

(async () => {
  const b = await chromium.launch();
  for (const [svg, w, h, out] of [[thumb169(), 1280, 720, 'thumbnail-16x9.png'], [thumb916(), 1080, 1920, 'thumbnail-9x16.png']]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    await p.setContent(`<html><body style="margin:0">${svg}</body></html>`);
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: out });
    await p.close();
  }
  await b.close();
})();
