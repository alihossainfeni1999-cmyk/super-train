// Character reference sheet (assets/characters/*): node src/rendering/sheet.js
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const R = path.resolve(__dirname, '../..'); const rd = f => fs.readFileSync(path.join(R, f), 'utf8');
const font = f => `url(data:font/woff2;base64,${fs.readFileSync(path.join(R, 'assets/fonts', f)).toString('base64')})`;
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.setContent(`<style>@font-face{font-family:HS;font-weight:700;src:${font('hind-siliguri-bengali-700-normal.woff2')}}body{margin:0}text{font-family:HS;font-weight:700;text-anchor:middle;fill:#33241a}</style><div id=v></div><script>${rd('src/animation/core.js')}${rd('src/characters/rig.js')}</script>`);
  const mk = await p.evaluate(() => {
    const T = 1.2, N = { rashed: ['রাশেদ', '২৫ বছর'], mother: ['মা', '৬০ বছর'], rahima: ['রহিমা খালা', '৫৫ বছর'], child: ['রাশেদ (শৈশব)', 'শৈশবের পোশাক'], young: ['মা (তরুণী)', 'শৈশবের স্মৃতিতে'] };
    const A = (k, x, o = {}) => actor(k, { t: T, x, y: 610, s: 1, ...o, face: { smile: .5, ...o.face } });
    const EX = [['স্বাভাবিক', {}], ['কথা', { open: .7 }], ['হাসি', { smile: 1, browUp: .5, lid: .25 }], ['চিন্তা', { smile: -.4, brow: -.8 }], ['কান্না', { smile: -.9, brow: -1.1, lid: .35, tears: .9, wet: 1 }], ['ধাক্কা', { smile: -.3, browUp: 1.3, pupil: .6, open: .4 }], ['চোখ বন্ধ', { lid: 1, smile: .2 }]];
    let s = `<rect width="1920" height="1080" fill="#eddcb8"/><rect y="610" width="1920" height="8" fill="#a98458"/><text x="960" y="62" font-size="42">Bangla Clips — চরিত্র রেফারেন্স (locked)</text>`;
    s += A('rashed', 130) + A('rashed', 330, { walk: 1.1, face: { yaw: .8 } }) + A('rashed', 510, { back: true }) + A('rashed', 690, { sit: 'chair', armL: [-20, 128], armR: [20, 128] });
    s += A('mother', 900) + A('mother', 1080, { sit: 'chair', armL: [-20, 120], armR: [22, 120], face: { yaw: -.6 } }) + A('mother', 1230, { back: true });
    s += A('rahima', 1380) + A('rahima', 1525, { walk: 1, armR: [60, 80], face: { yaw: -.7, open: .5 } }) + A('young', 1690) + A('child', 1830);
    [['rashed', 420], ['mother', 1080], ['rahima', 1452], ['young', 1672], ['child', 1828]].forEach(([k, x]) => s += `<text x="${x}" y="664" font-size="${x > 1600 ? 25 : 34}">${N[k][0]}</text><text x="${x}" y="696" font-size="${x > 1600 ? 19 : 22}" opacity=".65">${N[k][1]}</text>`);
    ['rashed', 'mother', 'rahima'].forEach((k, r) => EX.forEach((e, i) => { const x = 160 + r * 640 + (i % 4) * 150 - 40, y = 850 + (i > 3 ? 1 : 0) * 175; s += g(`translate(${x + (i > 3 ? 70 : 0)} ${y}) scale(.66)`, head(CAST[k].head, { t: T, smile: .5, ...e[1] })) + `<text x="${x + (i > 3 ? 70 : 0)}" y="${y + 28}" font-size="20">${e[0]}</text>`; }));
    const wrap = (w, h, b, st = '') => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${b}</svg>`;
    const out = { sheet: wrap(1920, 1080, s) };
    for (const k in CAST) out[k] = wrap(500, 620, actor(k, { t: T, x: 250, y: 590, s: 1.05, face: { smile: .5 } }));
    return out;
  });
  for (const k of ['rashed', 'mother', 'rahima', 'child', 'young']) fs.writeFileSync(path.join(R, `assets/characters/${k}.svg`), mk[k]);
  await p.evaluate(s => { document.getElementById('v').innerHTML = s; return document.fonts.ready; }, mk.sheet);
  await p.waitForTimeout(200);
  await p.screenshot({ path: path.join(R, 'assets/characters/character_sheet.png') }); await b.close();
})();
