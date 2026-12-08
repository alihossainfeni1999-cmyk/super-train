// Renders the locked character sheet to PNG: node render-sheet.js <out.png>
const { chromium } = require('playwright');
const { C, puppet, head } = require('./puppets');

const W = 1920, H = 1180;
const order = ['rafiqChild', 'rafiqAdult', 'ammaYoung', 'ammaOld', 'chachaYoung', 'chachaOld', 'minu', 'tuba'];
const ground = 700, step = W / (order.length + 0.4);

let figs = '';
order.forEach((k, i) => {
  const x = step * (i + 0.7);
  figs += `<ellipse cx="${x}" cy="${ground + 4}" rx="70" ry="10" fill="#000" opacity=".12"/>`;
  figs += `<g transform="translate(${x} ${ground})">${puppet(k)}</g>`;
  figs += `<text x="${x}" y="${ground + 56}" class="nm">${C[k].name}</text><text x="${x}" y="${ground + 90}" class="sb">${C[k].sub}</text>`;
});

const kit = [
  ['স্বাভাবিক', {}], ['কথা কওয়া', { mouth: 'talk' }], ['দুঃখ', { mouth: 'sad', brow: 'sad', look: 0 }],
  ['কান্না', { lid: 'squeeze', mouth: 'tremble', brow: 'sad', tears: true }], ['রাগ', { mouth: 'shout', brow: 'angry' }],
  ['চমকানো', { mouth: 'shout', brow: 'surprised', look: 0 }], ['ঘুম বা দোয়া', { lid: 'closed', mouth: 'flat' }],
];
let faces = '';
const rowY = 1035;
kit.forEach(([label, o], i) => {
  const x1 = 150 + i * 255;
  faces += `<g transform="translate(${x1 - 50} ${rowY - 40}) scale(.5)">${head({ ...C.rafiqAdult.head, ...o, id: 'kr' + i })}</g>`;
  faces += `<g transform="translate(${x1 + 55} ${rowY - 40}) scale(.5)">${head({ ...C.ammaYoung.head, ...o, id: 'ka' + i })}</g>`;
  faces += `<text x="${x1 + 2}" y="${rowY + 40}" class="sb">${label}</text>`;
});

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>
 <radialGradient id="vg" cx="50%" cy="45%" r="75%"><stop offset="0" stop-color="#f3e3c2"/><stop offset=".6" stop-color="#e2c99c"/><stop offset="1" stop-color="#6e5136"/></radialGradient>
</defs>
<style>
 text{font-family:'Noto Sans Bengali',sans-serif;text-anchor:middle;fill:#2b1d12}
 .nm{font-size:34px;font-weight:700}.sb{font-size:24px;fill:#5a4330}
 .tt{font-size:46px;font-weight:700}.sec{font-size:28px;font-weight:700;fill:#fff}
</style>
<rect width="${W}" height="${H}" fill="url(#vg)"/>
<rect y="${ground}" width="${W}" height="${H - ground}" fill="#c8ab7c" opacity=".55"/>
<path d="M0 ${ground} H${W}" stroke="#7a5a3a" stroke-width="3"/>
<rect x="${W / 2 - 330}" y="28" width="660" height="78" rx="39" fill="#fff" stroke="#3b2a1e" stroke-width="3"/>
<text x="${W / 2}" y="82" class="tt">মুঠি চাল — চরিত্র তালিকা</text>
${figs}
<rect x="${W / 2 - 230}" y="${ground + 130}" width="460" height="52" rx="26" fill="#3b2a1e"/>
<text x="${W / 2}" y="${ground + 166}" class="sec">মুখের ভাব — রফিক ও আম্মা</text>
${faces}
</svg>`;

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await p.setContent(`<html><body style="margin:0">${svg}</body></html>`);
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: process.argv[2] || 'sheet.png' });
  await b.close();
})();
