// Arm/hand check: node src/rendering/hands_test.js -> qa/hands.png
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const R = path.resolve(__dirname, '../..'); const rd = f => fs.readFileSync(path.join(R, f), 'utf8');
const font = f => `url(data:font/woff2;base64,${fs.readFileSync(path.join(R, 'assets/fonts', f)).toString('base64')})`;
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1920, height: 1300 } });
await p.setContent(`<style>body{margin:0}</style><div id=v></div><script>${['animation/core', 'characters/rig', 'animation/props'].map(f => rd(`src/${f}.js`)).join('')}</script>`);
await p.evaluate(() => { let s = '<rect width="1920" height="1300" fill="#eddcb8"/>'; const A = (k, x, y, o) => s += actor(k, { t: 1, x, y, s: 1.12, ...o, face: { smile: .5, ...o.face } });
for (let i = 0; i < 8; i++) A('rashed', 120 + i * 238, 600, { walk: i * Math.PI / 4, face: { yaw: .75 } });
A('rashed', 130, 1230, {}); A('rashed', 390, 1230, { armL: [-52, 92], armR: [52, 92], hold: g('translate(0 58) scale(.82)', SAREE()) }); A('rashed', 660, 1230, { armR: [86, -46], handR: g('rotate(8) translate(0 -14) scale(.17)', PHONE('')) }); A('rashed', 900, 1230, { armR: [112, 44], gripR: 'open', armL: [-20, 60] });
A('mother', 1160, 1230, { sit: 'chair', armL: [-16, 108], armR: [18, 112] }); A('mother', 1400, 1230, { armR: [44, -28], face: { lid: .6 } }); A('rahima', 1640, 1230, { walk: .8, face: { yaw: .7 } }); A('rahima', 1830, 1230, { armL: [-86, 50], gripL: 'open' });
document.getElementById('v').innerHTML = `<svg width="1920" height="1300">${s}</svg>`; }); await p.screenshot({ path: path.join(R, 'qa/hands.png') }); await b.close(); })();
