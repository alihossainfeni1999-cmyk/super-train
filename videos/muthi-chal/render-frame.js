// 9:16 look-test frame: উঠানে জব্বার চাচা ধান মাপে, আম্মা মাথা নিচু। node render-frame.js out.png
const { chromium } = require('playwright');
const { puppet, INK } = require('./puppets');

const W = 1080, H = 1920, G = 1720; // ground line

const palm = (x, s) => `<g transform="translate(${x} ${G - 520}) scale(${s})">
 <path d="M0 0 Q-14 260 6 520" stroke="#7b5634" stroke-width="22" fill="none" stroke-linecap="round"/>
 ${[-150, -100, -40, 30, 90, 140].map(a => `<path d="M0 0 Q${Math.cos(a * Math.PI / 180) * 120} ${Math.sin(a * Math.PI / 180) * 60 - 70} ${Math.cos(a * Math.PI / 180) * 210} ${Math.sin(a * Math.PI / 180) * 90 + 40}" stroke="#4f8a4a" stroke-width="20" fill="none" stroke-linecap="round"/>`).join('')}</g>`;

const cloud = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity=".9"><ellipse cx="0" cy="0" rx="70" ry="28"/><ellipse cx="40" cy="-18" rx="45" ry="30"/><ellipse cx="-35" cy="-10" rx="38" ry="24"/></g>`;

const house = `<g transform="translate(70 ${G - 560})">
 <pattern id="bam" width="28" height="28" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="28" height="28" fill="#d8b77c"/><path d="M0 0H28M0 0V28" stroke="#a9874f" stroke-width="4"/></pattern>
 <rect x="0" y="130" width="640" height="430" fill="url(#bam)" stroke="${INK}" stroke-width="4"/>
 <path d="M-40 140 L40 0 H600 L680 140Z" fill="#4e8f5e" stroke="${INK}" stroke-width="4"/>
 ${Array.from({ length: 22 }, (_, i) => `<path d="M${50 + i * 26} 6 L${-30 + i * 33} 136" stroke="#3a6e48" stroke-width="3"/>`).join('')}
 <rect x="240" y="270" width="160" height="290" fill="#3f6ea8" stroke="${INK}" stroke-width="4"/><path d="M320 270V560" stroke="${INK}" stroke-width="4"/>
 <circle cx="308" cy="420" r="6" fill="#e3c35a"/><circle cx="332" cy="420" r="6" fill="#e3c35a"/>
 <rect x="470" y="250" width="120" height="110" fill="#2c2622" stroke="${INK}" stroke-width="4"/>
 ${[0, 1, 2, 3].map(i => `<path d="M${494 + i * 24} 250V360" stroke="#8a8f93" stroke-width="6"/>`).join('')}
</g>`;

const tubewell = `<g transform="translate(985 ${G})"><rect x="-10" y="-180" width="20" height="180" fill="#5b6b72" stroke="${INK}" stroke-width="3"/><path d="M-10 -170 L-90 -150" stroke="#5b6b72" stroke-width="12" stroke-linecap="round"/><path d="M10 -150 h30 v14" stroke="#5b6b72" stroke-width="12" fill="none"/><rect x="-40" y="-14" width="80" height="14" fill="#8b8d8c"/></g>`;

const sack = `<g transform="translate(470 ${G})"><path d="M-60 0 Q-74 -110 -40 -150 L40 -150 Q74 -110 60 0Z" fill="#c9a96a" stroke="${INK}" stroke-width="4"/><path d="M-40 -150 Q0 -175 40 -150" stroke="${INK}" stroke-width="4" fill="none"/><path d="M-30 -60 h60 M-34 -90 h68" stroke="#a5854d" stroke-width="3"/><ellipse cx="0" cy="-148" rx="34" ry="8" fill="#e9c860"/></g>`;

const bubble = (x, y, w, h, tx, ty, lines) => `<g><path d="M${x + w * 0.62} ${y + h - 4} L${tx} ${ty} L${x + w * 0.78} ${y + h - 4}" fill="#fff" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
 <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="40" fill="#fff" stroke="${INK}" stroke-width="5"/>
 <rect x="${x + w * 0.62 + 4}" y="${y + h - 10}" width="${w * 0.16 - 8}" height="10" fill="#fff"/>
 ${lines.map((l, i) => `<text x="${x + w / 2}" y="${y + 78 + i * 70}" class="bb">${l}</text>`).join('')}</g>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>
 <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fc1d6"/><stop offset="1" stop-color="#dde8e6"/></linearGradient>
 <radialGradient id="vig" cx="50%" cy="55%" r="75%"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#2a1a0e" stop-opacity=".55"/></radialGradient>
</defs>
<style>text{font-family:'Noto Sans Bengali',sans-serif;text-anchor:middle;fill:#1e140c}.bb{font-size:50px;font-weight:700}.lb{font-size:44px;font-weight:700}</style>
<rect width="${W}" height="${G - 260}" fill="url(#sky)"/>
${cloud(200, 330, 1.2)}${cloud(820, 260, 0.9)}${cloud(560, 470, 0.7)}
<path d="M300 300 q12 -10 24 0 q12 -10 24 0 M700 380 q10 -8 20 0 q10 -8 20 0" stroke="#4a4a4a" stroke-width="4" fill="none"/>
<rect y="${G - 300}" width="${W}" height="80" fill="#7fa865"/>
${palm(900, 1.05)}${palm(1010, 0.8)}${palm(60, 0.9)}
${house}
<rect y="${G - 230}" width="${W}" height="${H - G + 230}" fill="#c8ab7c"/>
<path d="M0 ${G - 230} H${W}" stroke="#a88d5f" stroke-width="4"/>
${tubewell}${sack}
<ellipse cx="300" cy="${G + 6}" rx="120" ry="16" fill="#000" opacity=".12"/>
<ellipse cx="720" cy="${G + 6}" rx="120" ry="16" fill="#000" opacity=".12"/>
<g transform="translate(300 ${G}) scale(1.55)">${puppet('ammaYoung', { head: { lid: 'half', mouth: 'tremble', brow: 'sad', look: 0.6 } })}</g>
<g transform="translate(720 ${G}) scale(-1.55 1.55)">${puppet('chachaYoung', { head: { mouth: 'shout', look: 0.8 } })}</g>
<rect x="${W / 2 - 230}" y="80" width="460" height="86" rx="43" fill="#fff" stroke="${INK}" stroke-width="4"/>
<text x="${W / 2}" y="140" class="lb">১৯৯৮, আষাঢ় মাস</text>
${bubble(110, 600, 860, 230, 660, 945, ['অপয়া মাইয়া মানুষ, ভাইরে খাইছে,', 'এখন জমিও খাইবো।'])}
<text x="455" y="${G - 300}" transform="rotate(-8 455 ${G - 300})" style="font-size:58px;font-weight:800;fill:#fff3c4;stroke:${INK};stroke-width:3;paint-order:stroke">৩ মণ</text>
<rect width="${W}" height="${H}" fill="url(#vig)"/>
</svg>`;

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await p.setContent(`<html><body style="margin:0">${svg}</body></html>`);
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: process.argv[2] || 'frame.png' });
  await b.close();
})();
