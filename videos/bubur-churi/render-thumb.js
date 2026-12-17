// Thumbnails for বুবুর চুড়ি: node render-thumb.js -> thumbnail-16x9.png, thumbnail-9x16.png
// Scene: wedding stage lights; older Bubu in tears, brother holds her hand with new gold bangles; a big glowing bangle pair.
const { chromium } = require('playwright');
const { puppet, INK } = require('./puppets');

const bangle = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${[0, -34].map((dy, i) => `<ellipse cx="${i * 14}" cy="${dy}" rx="62" ry="22" fill="none" stroke="#8a6410" stroke-width="22"/><ellipse cx="${i * 14}" cy="${dy}" rx="62" ry="22" fill="none" stroke="#f3c94a" stroke-width="13"/>`).join('')}<path d="M-30 -54 l10 -10 M44 2 l12 -7" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M70 -70 l0 -30 M55 -85 l30 0" stroke="#fff6c8" stroke-width="6" stroke-linecap="round"/></g>`;
const stage = (W, H, F) => {
  let s = `<defs><radialGradient id="glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe08a" stop-opacity=".8"/><stop offset=".5" stop-color="#ffb347" stop-opacity=".25"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>
  <radialGradient id="vig" cx="50%" cy="55%" r="75%"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#1a0508" stop-opacity=".85"/></radialGradient></defs>
  <rect width="${W}" height="${H}" fill="#7d2430"/>`;
  const n = Math.round(W / 92);
  for (let i = 0; i < n; i++) { const x = 40 + i * (W - 80) / (n - 1), len = 6 + (i % 3) * 2; s += `<path d="M${x} 0 V${len * 64}" stroke="#d9b24a" stroke-width="3"/>`; for (let j = 0; j < len; j++) s += `<circle cx="${x}" cy="${36 + j * 64}" r="10" fill="${(i + j) % 3 ? '#ffe28a' : '#b98d3a'}"/>`; }
  return s + `<rect y="${F}" width="${W}" height="${H - F}" fill="#b98a5a"/><path d="M0 ${F}H${W}" stroke="#8a6440" stroke-width="5"/>`;
};
const bubu = sc => `<g transform="scale(${sc})">${puppet('bubuOld', { head: { lid: 'squeeze', mouth: 'tremble', brow: 'sad', tears: true }, body: { armR: 'reach', bangles: 'R' } })}</g>`;
const bhai = sc => `<g transform="scale(${-sc} ${sc})">${puppet('shohelAdult', { head: { look: .8, brow: 'sad', mouth: 'smile' }, body: { armR: 'reach' } })}</g>`;
const words = (x, y, size, txt, fill, sw) => `<text x="${x}" y="${y}" style="font-size:${size}px;font-weight:800;fill:${fill};stroke:#1a0508;stroke-width:${sw};paint-order:stroke;stroke-linejoin:round">${txt}</text>`;
const ribbon = (x, y, w, h, txt, size) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" fill="#c8323a" stroke="#fff" stroke-width="5"/><text x="${x + w / 2}" y="${y + h * .7}" style="font-size:${size}px;font-weight:800;fill:#fff">${txt}</text>`;

function t169() {
  const W = 1280, H = 720, F = 690;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${stage(W, H, F)}
  <circle cx="300" cy="520" r="330" fill="url(#glow)"/>
  <g transform="translate(170 ${F})">${bubu(1.45)}</g><g transform="translate(470 ${F})">${bhai(1.45)}</g>
  <circle cx="990" cy="560" r="220" fill="url(#glow)"/>${bangle(980, 600, 1.7)}
  <rect width="${W}" height="${H}" fill="url(#vig)"/>
  <g style="font-family:'Noto Sans Bengali';text-anchor:middle">
   ${words(960, 150, 84, 'বুবু কেন', '#ffffff', 14)}
   ${words(960, 270, 104, 'চুড়ি পরতো না?', '#ffd23f', 16)}
   ${ribbon(790, 330, 340, 76, 'বুবুর মিছা কথা 💔', 40)}
  </g></svg>`;
}
function t916() {
  const W = 1080, H = 1920, F = 1800;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${stage(W, H, F)}
  <circle cx="540" cy="1450" r="640" fill="url(#glow)"/>
  <g transform="translate(330 ${F})">${bubu(2.3)}</g><g transform="translate(790 ${F})">${bhai(2.3)}</g>
  ${bangle(530, 690, 1.15)}
  <rect width="${W}" height="${H}" fill="url(#vig)"/>
  <g style="font-family:'Noto Sans Bengali';text-anchor:middle">
   ${words(540, 250, 120, 'বুবু কেন', '#ffffff', 18)}
   ${words(540, 410, 136, 'চুড়ি পরতো না?', '#ffd23f', 22)}
   ${ribbon(270, 470, 540, 104, 'বুবুর মিছা কথা 💔', 56)}
  </g></svg>`;
}
(async () => {
  const b = await chromium.launch();
  for (const [svg, w, h, out] of [[t169(), 1280, 720, 'thumbnail-16x9.png'], [t916(), 1080, 1920, 'thumbnail-9x16.png']]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    await p.setContent(`<html><body style="margin:0">${svg}</body></html>`);
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: out });
    await p.close();
  }
  await b.close();
})();
