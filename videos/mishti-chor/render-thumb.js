// 9:16 thumbnail: node render-thumb.js -> thumbnail-9x16.png
const { chromium } = require('playwright'); const { head, C, INK } = require('./puppets');
const h = (k, x, y, s, o) => `<g transform="translate(${x} ${y}) scale(${s})">${head({ ...C[k].head, ...o, id: k })}</g>`;
const rays = Array.from({ length: 14 }, (_, i) => { const a = i * Math.PI / 7; return `<path d="M540 1100 L${540 + Math.cos(a) * 2200} ${1100 + Math.sin(a) * 2200} L${540 + Math.cos(a + .22) * 2200} ${1100 + Math.sin(a + .22) * 2200}Z" fill="#fff" opacity=".16"/>`; }).join('');
const T = (y, z, t, f) => `<text x="540" y="${y}" style="font:800 ${z}px 'Noto Sans Bengali';text-anchor:middle;fill:${f};stroke:#14306e;stroke-width:34;paint-order:stroke;stroke-linejoin:round">${t}</text>`;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920"><rect width="1080" height="1920" fill="#5b98ff"/>${rays}
${h('abba', 235, 960, 1.8, { mouth: 'tongue', brow: 'sad' })}${h('amma', 820, 960, 1.8, { mouth: 'tongue', brow: 'sad' })}${h('chacha', 540, 1740, 3.7, { mouth: 'tongueTeeth', moustache: '#2f74e6', brow: 'sad' })}
${T(330, 190, 'চোর কে?', '#ffe14a')}${T(520, 112, 'জিহ্বা দেখান!', '#fff')}</svg>`;
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); await p.setContent(`<body style="margin:0">${svg}`); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: 'thumbnail-9x16.png' }); await b.close(); })();
