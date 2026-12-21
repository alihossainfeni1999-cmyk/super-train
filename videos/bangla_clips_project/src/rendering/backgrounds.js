// Original illustrated environments, drawn as SVG and baked once to PNG plates (assets/backgrounds).
// World window of every plate: x -320..2240, y -180..1260.
const I = '#33241a';
const PAL = {
  gold: { sky: ['#a9cbd8', '#c3d8da', '#dfe3d2', '#eee6cb'], far: '#8fb35c', far2: '#6f9a45', tree: '#5e8a45', treeD: '#46703a', trunk: '#7b5736', ground: '#d8bd88', groundD: '#d8bd88', grass: '#8fae55', wall: '#d9ab66', wallD: '#b98849', roof: '#a4553a', roofD: '#7f3d2a', wood: '#7a4f2c', water: '#a9cfc4' },
  night: { sky: ['#070d1f', '#0e1a35', '#182947', '#24395a'], far: '#14253a', far2: '#102031', tree: '#13281f', treeD: '#0c1c18', trunk: '#1b1a1e', ground: '#2b3240', groundD: '#1e2431', grass: '#1a3029', wall: '#4d4a4b', wallD: '#38363c', roof: '#35303a', roofD: '#262330', wood: '#2c2425', water: '#22395a' },
};
const R2 = n => { const x = Math.sin(n * 91.7 + 13.3) * 43758.5453; return x - Math.floor(x); };
const palm = (x, y, h, c, s = 1, lean = 30) => {
  let o = `<path d="M${x - 9 * s} ${y} Q${x + lean * .3} ${y - h * .5} ${x + lean - 5 * s} ${y - h} L${x + lean + 6 * s} ${y - h} Q${x + lean * .3 + 16 * s} ${y - h * .5} ${x + 13 * s} ${y}Z" fill="${c.trunk}" stroke="${I}" stroke-width="2.5"/>`;
  for (let i = 1; i < 9; i++) o += `<path d="M${x + lean * (i / 9) ** 1.5 - 8 * s} ${y - h * i / 9} q${9 * s} 6 ${18 * s} 0" stroke="${I}" stroke-width="1.6" fill="none" opacity=".5"/>`;
  const tx = x + lean, ty = y - h;
  for (let i = 0; i < 9; i++) { const a = -Math.PI * (1.18 - i * .17), l = (150 + R2(i + x) * 40) * s, ex = tx + Math.cos(a) * l, ey = ty + Math.sin(a) * l * .6 + 70 * s * Math.abs(Math.cos(a)), mx = tx + Math.cos(a) * l * .55, my = ty + Math.sin(a) * l * .9 - 22 * s; o += `<path d="M${tx} ${ty} Q${mx} ${my - 14 * s} ${ex} ${ey} Q${mx} ${my + 26 * s} ${tx} ${ty}Z" fill="${i % 2 ? c.tree : c.treeD}" stroke="${I}" stroke-width="2.2" stroke-linejoin="round"/>`; }
  return o + `<circle cx="${tx - 9 * s}" cy="${ty + 10 * s}" r="${10 * s}" fill="${c.wallD}" stroke="${I}" stroke-width="2"/><circle cx="${tx + 10 * s}" cy="${ty + 12 * s}" r="${10 * s}" fill="${c.wallD}" stroke="${I}" stroke-width="2"/>`;
};
const banana = (x, y, s, c) => { let o = ''; for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * .36, l = (190 - Math.abs(i - 3) * 14) * s; const ex = x + Math.cos(a) * l * 1.15, ey = y + Math.sin(a) * l + Math.abs(i - 3) * 26 * s; const mx = x + Math.cos(a) * l * .4, my = y + Math.sin(a) * l * .95; o += `<path d="M${x} ${y} Q${mx - 26 * s} ${my} ${ex} ${ey} Q${mx + 26 * s} ${my + 20 * s} ${x} ${y}Z" fill="${i % 2 ? c.tree : c.grass}" stroke="${I}" stroke-width="2.4"/><path d="M${x} ${y} Q${mx} ${my + 6 * s} ${ex} ${ey}" stroke="${c.treeD}" stroke-width="2" fill="none"/>`; } return o; };
const bush = (x, y, w, h, f, st = I, seed = 1) => { const n = Math.max(4, Math.round(w / 60)); let d = `M${x} ${y}`; for (let i = 0; i < n; i++) { const x0 = x + w * i / n, x1 = x + w * (i + 1) / n, hh = h * (.65 + .5 * R2(seed + i)) * Math.sin(Math.PI * (i + .5) / n) ** .5; d += ` C${x0 - 6} ${y - hh * 1.25} ${x1 + 6} ${y - hh * 1.25} ${x1} ${y - (i < n - 1 ? hh * .55 : 0)}`; } return `<path d="${d} Z" fill="${f}" ${st ? `stroke="${st}" stroke-width="2.6"` : ''}/>`; };
const mango = (x, y, s, c) => {
  const B = [[-170, -300, 105], [-70, -380, 125], [70, -385, 120], [175, -300, 105], [-105, -255, 95], [20, -270, 120], [120, -245, 90], [0, -460, 90]];
  const cs = (dr, dx, dy, f, n = 8) => B.slice(0, n).map(([a, b, r]) => `<circle cx="${x + (a + dx) * s}" cy="${y + (b + dy) * s}" r="${Math.max(1, (r + dr) * s)}" fill="${f}"/>`).join('');
  let o = `<path d="M${x - 30 * s} ${y} Q${x - 12 * s} ${y - 120 * s} ${x - 60 * s} ${y - 250 * s} L${x + 50 * s} ${y - 250 * s} Q${x + 18 * s} ${y - 110 * s} ${x + 36 * s} ${y}Z" fill="${c.trunk}" stroke="${I}" stroke-width="3.4"/>` + cs(3.2 / s, 0, 0, I) + cs(0, 0, 0, c.treeD) + cs(-20, -8, -12, c.tree);
  for (let i = 0; i < 46; i++) { const b = B[i % 8], a = R2(i) * 6.3, r = b[2] * .75 * R2(i + 50), px = x + (b[0] + Math.cos(a) * r) * s, py = y + (b[1] + Math.sin(a) * r) * s; o += `<path d="M${px} ${py} q${10 * s} ${-13 * s} ${22 * s} 0" stroke="${i % 3 ? c.grass : c.treeD}" stroke-width="${4 * s}" fill="none" stroke-linecap="round"/>`; }
  return o; };
const tufts = (y0, y1, n, c, seed = 0) => Array.from({ length: n }, (_, i) => { const x = -320 + R2(i + seed) * 2560, y = y0 + R2(i * 3 + seed + 7) * (y1 - y0), s = .6 + (y - y0) / (y1 - y0 || 1); return `<path d="M${x} ${y} q-4 ${-16 * s} -10 ${-20 * s} M${x} ${y} q0 ${-20 * s} 2 ${-28 * s} M${x} ${y} q5 ${-14 * s} 13 ${-19 * s}" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round"/>`; }).join('');

function sky(k) {
  const p = PAL[k]; let o = `<defs><linearGradient id="s" x2="0" y2="1">${p.sky.map((c, i) => `<stop offset="${[0, .35, .58, .72][i]}" stop-color="${c}"/>`).join('')}</linearGradient><radialGradient id="sun"><stop offset="0" stop-color="#fff6d8"/><stop offset=".18" stop-color="#ffe7a8" stop-opacity=".9"/><stop offset="1" stop-color="#ffce7a" stop-opacity="0"/></radialGradient></defs><rect x="-320" y="-180" width="2560" height="1440" fill="url(#s)"/>`;
  if (k === 'gold') { o += `<circle cx="1480" cy="420" r="520" fill="url(#sun)"/>`; for (let i = 0; i < 7; i++) { const x = -200 + i * 360 + R2(i) * 120, y = 60 + R2(i + 4) * 260, s = .8 + R2(i + 2); o += `<g transform="translate(${x} ${y}) scale(${s})" fill="#fff7e2" opacity=".75"><ellipse rx="110" ry="20"/><ellipse cx="34" cy="-16" rx="60" ry="24"/><ellipse cx="-36" cy="-10" rx="46" ry="19"/></g>`; } }
  else for (let i = 0; i < 9; i++) { const x = -300 + i * 300, y = -60 + R2(i + 4) * 330; o += `<g transform="translate(${x} ${y}) scale(${1.6 + R2(i)})" fill="#1c2c48" opacity=".6"><ellipse rx="150" ry="32"/><ellipse cx="44" cy="-22" rx="86" ry="34"/><ellipse cx="-56" cy="-14" rx="66" ry="28"/></g>`; }
  return o;
}
// flat palm: plain trunk and a few arched leaves
const palmF = (x, y, h, c, s = 1, lean = 0) => { const tx = x + lean, ty = y - h; let o = `<path d="M${x} ${y} Q${x + lean * .2} ${y - h * .55} ${tx} ${ty}" stroke="${I}" stroke-width="${22 * s}" fill="none"/><path d="M${x} ${y + 2} Q${x + lean * .2} ${y - h * .55} ${tx} ${ty}" stroke="${c.trunk}" stroke-width="${22 * s - 6}" fill="none"/>`;
  for (const [a, b] of [[-150, 60], [-125, -18], [-70, -62], [70, -62], [125, -18], [150, 60]]) o += `<path d="M${tx} ${ty} Q${tx + a * .55 * s} ${ty + (b - 62) * s} ${tx + a * s} ${ty + b * s} Q${tx + a * .5 * s} ${ty + (b - 16) * s} ${tx} ${ty + 12 * s}Z" fill="${c.tree}" stroke="${I}" stroke-width="3" stroke-linejoin="round"/>`; return o; };
const treeF = (x, y, s, c) => `<path d="M${x - 34 * s} ${y} L${x - 22 * s} ${y - 270 * s} H${x + 26 * s} L${x + 36 * s} ${y}Z" fill="${c.trunk}" stroke="${I}" stroke-width="4"/>` + [[-150, -300, 120], [150, -300, 120], [0, -285, 130], [-85, -420, 125], [90, -420, 125], [0, -500, 105]].map(([a, b, r]) => `<circle cx="${x + a * s}" cy="${y + b * s}" r="${r * s}" fill="${c.tree}" stroke="${c.treeD}" stroke-width="4"/>`).join('');
function far(k) {
  const p = PAL[k]; let o = '';
  for (let i = 0; i < 11; i++) o += palmF(-300 + i * 250 + R2(i) * 60, 700, 150 + R2(i + 3) * 90, { ...p, trunk: k === 'gold' ? '#7b5a3c' : p.trunk }, .55, (R2(i + 9) - .5) * 40);
  return o + `<rect x="-330" y="690" width="2580" height="580" fill="${p.far}" stroke="${I}" stroke-width="4"/><rect x="-330" y="738" width="2580" height="530" fill="${p.far2}"/>`;
}
// village house + yard, frontal and flat. Door opening at x 1015..1175, y 512..800 is transparent-dark; door leaves are live.
function yard(k) {
  const p = PAL[k], n = k === 'night', st = `stroke="${I}" stroke-width="4" stroke-linejoin="round"`, wall = n ? '#57545a' : '#e3bd78', band = n ? '#47454d' : '#c99a58', roof = n ? '#3f3644' : '#a9503a', roofL = n ? '#2c2632' : '#7f3a2a';
  let o = treeF(255, 800, 1.35, p) + palmF(1735, 800, 520, p, 1.35, 50) + palmF(1960, 805, 400, p, 1.15, -30);
  o += `<rect x="-330" y="792" width="2580" height="480" fill="${p.ground}" ${st}/>`;
  o += `<rect x="662" y="392" width="866" height="414" fill="${wall}" ${st}/><rect x="664" y="650" width="862" height="154" fill="${band}"/>`;
  for (const x of [672, 1500]) o += `<rect x="${x}" y="392" width="20" height="414" fill="${p.wood}" ${st}/>`;
  o += `<rect x="998" y="494" width="194" height="312" fill="${p.wood}" ${st}/><rect x="1016" y="512" width="158" height="292" fill="${n ? '#0b0a0d' : '#3a2516'}"/>`;
  for (const x of [752, 1282]) o += `<rect x="${x}" y="500" width="156" height="136" fill="${n ? '#111016' : '#3f2a1c'}" stroke="${p.wood}" stroke-width="14"/><rect x="${x - 8}" y="492" width="172" height="152" fill="none" ${st}/>` + [1, 2, 3, 4].map(i => `<path d="M${x + i * 31} 504 v128" stroke="${p.wood}" stroke-width="7"/>`).join('') + `<path d="M${x + 4} 568 h148" stroke="${p.wood}" stroke-width="7"/>`;
  o += `<path d="M590 404 L690 214 H1500 L1600 404Z" fill="${roof}" ${st}/>`; for (let i = 1; i < 26; i++) o += `<path d="M${690 + i * 31.2} 218 L${590 + i * 38.9} 400" stroke="${roofL}" stroke-width="4"/>`; o += `<rect x="578" y="398" width="1034" height="18" fill="${roofL}" ${st}/>`;
  o += `<rect x="622" y="800" width="946" height="44" fill="${n ? '#3d4250' : '#c0935c'}" ${st}/><rect x="972" y="822" width="246" height="42" fill="${n ? '#363b49' : '#ad8049'}" ${st}/>`;
  // clothes line, water jar, fence
  o += `<path d="M318 640 V880 M600 640 V880" stroke="${I}" stroke-width="13"/><path d="M318 642 V878 M600 642 V878" stroke="${p.wood}" stroke-width="7"/><path d="M318 660 Q460 690 600 660" stroke="${I}" stroke-width="3" fill="none"/>` + (n ? '' : `<path d="M346 667 l66 7 v96 h-66z" fill="#d9a53a" ${st}/><path d="M430 676 h68 v104 h-68z" fill="#4a78b5" ${st}/><path d="M516 675 l60 -7 v92 h-60z" fill="#d2566f" ${st}/>`);
  o += `<path d="M1622 862 q-34 -10 -30 -50 q4 -28 26 -34 l-4 -16 h48 l-4 16 q24 6 26 34 q4 40 -30 50z" fill="${n ? '#5a3f38' : '#b5633d'}" ${st}/>`;
  for (let i = 0; i < 9; i++) o += `<rect x="${1790 + i * 52}" y="744" width="30" height="110" rx="12" fill="${n ? '#3a3130' : '#b58a58'}" ${st}/>`; o += `<path d="M1780 786 H2240" stroke="${I}" stroke-width="13"/><path d="M1780 786 H2240" stroke="${n ? '#3a3130' : '#b58a58'}" stroke-width="7"/>`;
  if (n) for (let i = 0; i < 7; i++) o += `<ellipse cx="${-60 + i * 340 + R2(i) * 90}" cy="${920 + R2(i + 5) * 240}" rx="${90 + R2(i + 2) * 80}" ry="${11 + R2(i) * 7}" fill="#50668a" opacity=".45"/>`;
  return o;
}
const fgLeaves = k => { const p = PAL[k], q = { ...p, tree: k === 'gold' ? '#3f6a33' : '#0a1613', grass: k === 'gold' ? '#57803c' : '#0e1d18', treeD: k === 'gold' ? '#2f5227' : '#08110f' }; return `<g filter="url(#bl)">${banana(-60, 1230, 2.6, q)}${banana(2010, 1260, 2.8, q)}</g><defs><filter id="bl" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9"/></filter></defs>`; };
function road() { // village road running into fields
  const p = PAL.gold; let o = `<defs><linearGradient id="gr" x2="0" y2="1"><stop offset="0" stop-color="#a7b863"/><stop offset="1" stop-color="#6f9247"/></linearGradient><linearGradient id="rd" x2="0" y2="1"><stop offset="0" stop-color="#f1d59d"/><stop offset="1" stop-color="#c99a60"/></linearGradient></defs><rect x="-320" y="752" width="2560" height="508" fill="url(#gr)"/>`;
  for (let i = 0; i < 9; i++) o += `<path d="M-320 ${772 + i * i * 6} H2240" stroke="#87a24d" stroke-width="${2 + i}" opacity=".55"/>`;
  o += `<path d="M985 752 Q960 800 1010 860 Q1080 960 560 1260 H1560 Q1330 960 1100 860 Q1020 800 1025 752Z" fill="url(#rd)" stroke="#a97c4a" stroke-width="4"/>`;
  o += `<rect x="1330" y="752" width="910" height="60" fill="${p.water}" opacity=".8"/><path d="M1400 772h180M1650 790h260" stroke="#fff" stroke-width="3" opacity=".6"/>`;
  o += palm(820, 800, 300, p, .75, -26) + palm(660, 860, 420, p, 1.05, 40) + palm(1230, 800, 310, p, .8, 36) + palm(1480, 880, 470, p, 1.2, -44) + mango(210, 930, 1.5, p) + banana(1760, 960, 1.6, p);
  return o + tufts(800, 1240, 80, '#5b7f38', 9);
}
function room() { // mother's bedroom, neutral warm light; graded live. Window opening is transparent.
  let o = `<defs><linearGradient id="fl" x2="0" y2="1"><stop offset="0" stop-color="#9c7448"/><stop offset="1" stop-color="#c39a66"/></linearGradient><linearGradient id="wd" x2="0" y2="1"><stop offset="0" stop-color="#9a6236"/><stop offset="1" stop-color="#744521"/></linearGradient></defs>`;
  o += `<path fill-rule="evenodd" d="M-320 -180 H2240 V772 H-320Z M262 190 V512 H596 V190Z" fill="#cf9d66"/><path d="M-320 600 H248 V772 H-320Z M610 600 H2240 V772 H610Z M248 600 H610 V772 H248Z" fill="#b98350"/>`;
  for (const x of [-120, 118, 690, 1226, 1688]) o += `<rect x="${x}" y="-180" width="34" height="952" fill="#8a5530" stroke="${I}" stroke-width="4"/>`;
  o += `<rect x="-320" y="-10" width="2560" height="42" fill="#8a5530" stroke="${I}" stroke-width="4"/>`;
  for (let i = 0; i < 40; i++) o += `<path d="M${-320 + i * 64} -180 V-10" stroke="#6d3f20" stroke-width="7"/>`;
  o += `<rect x="-320" y="762" width="2560" height="498" fill="#b08a5c"/><path d="M-320 764 H2240" stroke="${I}" stroke-width="5"/><path d="M-320 772 H2240" stroke="#7d5730" stroke-width="12"/>`;
  // window frame + shutters
  o += `<rect x="248" y="176" width="362" height="350" fill="none" stroke="${I}" stroke-width="32"/><rect x="248" y="176" width="362" height="350" fill="none" stroke="#8a5530" stroke-width="25"/>`;
  for (let i = 1; i < 6; i++) o += `<rect x="${256 + i * 56}" y="190" width="8" height="322" fill="#5d4433" stroke="${I}" stroke-width="2"/>`;
  o += `<path d="M232 168 L150 196 V520 L232 536Z M626 168 L690 196 V520 L626 536Z" fill="#3f7f86" stroke="${I}" stroke-width="4"/><path d="M222 200 L162 218 V346 L222 350Z M222 374 L162 370 V498 L222 508Z M636 200 L682 218 V346 L636 350Z M636 374 L682 370 V498 L636 508Z" fill="none" stroke="#2c5f66" stroke-width="4"/><rect x="226" y="522" width="406" height="22" fill="#9a6236" stroke="${I}" stroke-width="4"/>`;
  // chair by the window
  o += `<g stroke="${I}" stroke-width="4" fill="#8a5530" stroke-linejoin="round"><path d="M386 604 h22 v216 h-22z M590 604 h22 v216 h-22z"/><path d="M380 596 Q500 566 620 596 V634 Q500 606 380 634Z M392 664 H606 V690 H392Z"/><path d="M378 790 H622 L640 834 H360Z" fill="#b3763f"/><path d="M364 834 H636 V850 H364Z"/><path d="M370 850 h22 V956 h-22z M608 850 h22 V956 h-22z M400 850 h16 V916 h-16z M584 850 h16 V916 h-16z"/></g><ellipse cx="500" cy="958" rx="170" ry="12" fill="#2a1408" opacity=".28"/>`;
  // table
  o += `<ellipse cx="930" cy="900" rx="240" ry="14" fill="#2a1408" opacity=".28"/><g stroke="${I}" stroke-width="4" fill="#8a5530"><path d="M762 712 h24 V896 h-24z M1074 712 h24 V896 h-24z"/><rect x="752" y="690" width="356" height="52"/><rect x="880" y="700" width="100" height="32" fill="#87552c"/><circle cx="930" cy="716" r="6" fill="#d7b25a"/><path d="M744 660 H1116 L1132 692 H728Z" fill="#b97d45"/></g><path d="M790 664 H1070 L1084 688 H776Z" fill="#f3ead8" stroke="${I}" stroke-width="2.5"/><path d="M776 688 l12 14 12 -14 12 14 12 -14 12 14 12 -14 12 14 12 -14 12 14 12 -14 12 14 12 -14 12 14 12 -14 12 14 12 -14 12 14 12 -14 12 14 12 -14 12 14 12 -14 12 14 12 -14" fill="#f3ead8" stroke="#b9a78a" stroke-width="2"/>`;
  // calendar
  o += `<rect x="1090" y="200" width="104" height="146" fill="#f6efdf" stroke="${I}" stroke-width="3.4"/><rect x="1090" y="200" width="104" height="52" fill="#a7c6a0" stroke="${I}" stroke-width="3"/><path d="M1102 246 l20 -26 16 18 14 -20 30 28z" fill="#5f8a55"/>` + Array.from({ length: 20 }, (_, i) => `<rect x="${1100 + i % 5 * 18}" y="${262 + Math.floor(i / 5) * 20}" width="11" height="10" fill="${i % 5 === 4 ? '#c9594b' : '#8b8171'}"/>`).join('');
  // shelf
  o += `<rect x="1330" y="330" width="300" height="18" fill="#9a6236" stroke="${I}" stroke-width="3.5"/><path d="M1350 348 l0 34 M1610 348 l0 34" stroke="${I}" stroke-width="8"/><g stroke="${I}" stroke-width="3.2"><path d="M1352 330 q-16 -40 10 -56 h38 q26 16 10 56z" fill="#b9bfc2"/><path d="M1430 330 v-64 h40 v64z" fill="#b5633d"/><path d="M1494 330 q-14 -30 4 -44 h30 q18 14 4 44z" fill="#d3d7d8"/><path d="M1556 330 v-48 h44 v48z" fill="#5d8f79"/><rect x="1552" y="272" width="52" height="12" fill="#d9b64a"/></g>`;
  // bed
  o += `<ellipse cx="1440" cy="946" rx="340" ry="16" fill="#2a1408" opacity=".28"/><g stroke="${I}" stroke-width="4" fill="#8a5530"><path d="M1642 560 Q1716 540 1752 560 V936 H1722 V884 H1664 V900 H1642Z"/><rect x="1130" y="826" width="560" height="46"/><path d="M1120 740 h30 V946 h-30z"/><path d="M1690 872 h28 V946 h-28z"/></g><path d="M1146 826 Q1150 776 1180 772 H1650 Q1690 776 1690 826Z" fill="#efe6d2" stroke="${I}" stroke-width="4"/><path d="M1146 826 H1690 V846 H1146Z" fill="#c8573f" stroke="${I}" stroke-width="3"/>` + Array.from({ length: 17 }, (_, i) => `<path d="M${1160 + i * 32} 828 l12 8 -12 8 -12 -8z" fill="#f2c869"/>`).join('') + `<path d="M1548 780 Q1540 734 1580 732 H1650 Q1680 734 1676 780Z" fill="#fbf7ee" stroke="${I}" stroke-width="3.6"/><path d="M1560 770 q30 -14 60 -6" stroke="#cbbfa8" stroke-width="3" fill="none"/>`;
  return o;
}
const winview = k => { const p = PAL[k]; return sky(k) + `<g transform="translate(-250 -330) scale(1)">${far(k)}</g>` + palmF(330, 620, 330, p, .9, 30); };
function site(part) {
  let o = '';
  if (part === 'sky') return `<defs><linearGradient id="s" x2="0" y2="1"><stop offset="0" stop-color="#5e7d95"/><stop offset=".5" stop-color="#9db4c2"/><stop offset=".72" stop-color="#d3dbdc"/></linearGradient></defs><rect x="-320" y="-180" width="2560" height="1440" fill="url(#s)"/>` + Array.from({ length: 6 }, (_, i) => `<ellipse cx="${-200 + i * 460}" cy="${60 + R2(i) * 240}" rx="300" ry="34" fill="#c5d2d9" opacity=".5"/>`).join('');
  if (part === 'far') { for (let j = 0; j < 2; j++) for (let i = 0; i < 24; i++) { const w = 70 + R2(i + j * 40) * 80, h = (j ? 160 : 260) + R2(i * 2 + j * 9) * (j ? 200 : 330), x = -340 + i * 112 + j * 40, c = j ? '#7d95a5' : '#9fb3c0'; o += `<rect x="${x}" y="${800 - h}" width="${w}" height="${h + 40}" fill="${c}"/>`; for (let a = 0; a < Math.floor(h / 34); a++) for (let b = 0; b < Math.floor(w / 24); b++) if (R2(a * 7 + b * 3 + i) > .35) o += `<rect x="${x + 8 + b * 22}" y="${812 - h + a * 32}" width="11" height="17" fill="${R2(a + b * 9 + i) > .8 ? '#f3dfa0' : j ? '#6b8495' : '#8fa5b4'}"/>`; } return o; }
  // mid: concrete frame, scaffold, crane, ground
  const col = '#8f969a', cd = '#6d757a';
  o += `<g stroke="${I}" stroke-width="4"><path d="M1500 800 V-180 M1556 800 V-180" stroke="#d99a2b" stroke-width="12"/>` + Array.from({ length: 17 }, (_, i) => `<path d="M1500 ${800 - i * 58} L1556 ${742 - i * 58} M1500 ${742 - i * 58} L1556 ${800 - i * 58}" stroke="#d99a2b" stroke-width="5"/>`).join('') + `</g>`;
  o += `<g stroke="${I}" stroke-width="4">`;
  for (let f = 0; f < 4; f++) { const y = 800 - f * 250; for (const x of [-260, 0, 260, 520]) o += `<rect x="${x}" y="${y - 250}" width="44" height="250" fill="${col}"/><rect x="${x + 28}" y="${y - 250}" width="16" height="250" fill="${cd}" stroke="none"/>`; o += `<rect x="-320" y="${y - 268}" width="940" height="36" fill="${cd}"/>`; }
  o += `</g><g stroke="#4d5a62" stroke-width="7">` + [660, 780, 900].map(x => `<path d="M${x} 820 V-180"/>`).join('') + [650, 480, 310, 140, -30].map(y => `<path d="M640 ${y} H930"/><rect x="636" y="${y}" width="300" height="13" fill="#b9874f" stroke="${I}" stroke-width="3"/>`).join('') + `<path d="M660 820 L780 650 M780 650 L900 480 M660 480 L780 310" stroke-width="4"/></g>`;
  o += `<path d="M-320 796 Q700 776 2240 800 V1260 H-320Z" fill="#a69c8c"/><path d="M-320 796 Q700 776 2240 800" stroke="${I}" stroke-width="4" fill="none"/><path d="M-320 900 Q900 860 2240 920 V1260 H-320Z" fill="#8f8677" opacity=".7"/>`;
  o += `<g stroke="${I}" stroke-width="3.6"><path d="M1660 850 L1790 690 L1960 850Z" fill="#c7b48f"/>` + Array.from({ length: 12 }, (_, i) => { const r = Math.floor(i / 4); return `<rect x="${1130 + (i % 4) * 74 + r * 18}" y="${812 - r * 34}" width="72" height="32" rx="8" fill="${i % 2 ? '#c9c4b6' : '#bab4a5'}"/>`; }).join('') + `</g>`;
  for (let i = 0; i < 30; i++) o += `<ellipse cx="${-300 + R2(i) * 2500}" cy="${840 + R2(i + 6) * 380}" rx="${5 + R2(i + 2) * 15}" ry="4" fill="#6c6558"/>`;
  return o;
}
function dorm() { // small shared room abroad
  let o = `<defs><linearGradient id="w" x2="0" y2="1"><stop offset="0" stop-color="#7d8f9e"/><stop offset="1" stop-color="#9fb0bb"/></linearGradient></defs><path fill-rule="evenodd" d="M-320 -180 H2240 V790 H-320Z M1180 170 V460 H1500 V170Z" fill="url(#w)"/><rect x="-320" y="782" width="2560" height="480" fill="#6d7780"/><path d="M-320 784 H2240" stroke="${I}" stroke-width="5"/>`;
  for (let i = 0; i < 20; i++) o += `<path d="M${-320 + i * 134} 784 L${-900 + i * 200} 1260" stroke="#5e6870" stroke-width="3"/>`;
  o += `<rect x="1180" y="170" width="320" height="290" fill="none" stroke="${I}" stroke-width="22"/><rect x="1180" y="170" width="320" height="290" fill="none" stroke="#d2dade" stroke-width="15"/><path d="M1340 170 V460" stroke="#d2dade" stroke-width="10"/>`;
  o += `<g stroke="${I}" stroke-width="4"><path d="M330 120 h26 V950 h-26z M1050 120 h26 V950 h-26z" fill="#4e6373"/><rect x="330" y="300" width="746" height="30" fill="#5c7486"/><path d="M344 300 Q350 262 380 260 H1030 Q1062 262 1062 300Z" fill="#8a9aa6"/><path d="M880 262 q0 -40 40 -40 h90 q34 0 34 40z" fill="#c4ced4"/><rect x="330" y="838" width="746" height="34" fill="#5c7486"/><path d="M344 838 Q350 788 380 786 H1030 Q1062 788 1062 838Z" fill="#8fa3b3"/><path d="M880 788 q0 -44 40 -44 h90 q34 0 34 44z" fill="#e2e8eb"/></g>`;
  o += `<g stroke="${I}" stroke-width="3.6"><rect x="1600" y="560" width="230" height="380" fill="#74848f"/><path d="M1715 560 V940 M1700 740 v30 M1730 740 v30"/><rect x="1240" y="700" width="240" height="22" fill="#8b7257"/><path d="M1256 722 V930 M1464 722 V930" stroke-width="9"/><path d="M1290 700 q-6 -44 0 -52 h40 q6 8 0 52z" fill="#b9c4ca"/><rect x="1380" y="656" width="62" height="44" fill="#cf7a4b"/></g>`;
  o += `<path d="M120 170 V620 M90 230 h70 M90 230 q-20 90 -6 190 h84 q14 -100 -8 -190" stroke="${I}" stroke-width="3.6" fill="#ef7d2d"/>`;
  return o;
}
const cityNight = () => { let o = `<rect x="-320" y="-180" width="2560" height="1440" fill="#0f1a30"/>`; for (let i = 0; i < 26; i++) { const w = 60 + R2(i) * 60, h = 200 + R2(i + 9) * 360, x = -320 + i * 100; o += `<rect x="${x}" y="${700 - h}" width="${w}" height="${h + 500}" fill="#1b2a45"/>`; for (let a = 0; a < 18; a++) for (let b = 0; b < 4; b++) if (R2(a * 5 + b + i * 3) > .5) o += `<rect x="${x + 7 + b * 19}" y="${712 - h + a * 27}" width="9" height="13" fill="${R2(a + b + i) > .5 ? '#ffd98a' : '#8fc1e8'}"/>`; } return o; };
const blur = (s, d) => `<defs><filter id="BL" filterUnits="userSpaceOnUse" x="-320" y="-180" width="2560" height="1440"><feGaussianBlur stdDeviation="${d}"/></filter></defs><g filter="url(#BL)">${s}</g>`;
const PLATES = {
  sky_gold: () => sky('gold'), sky_night: () => sky('night'), far_gold: () => far('gold'), far_night: () => far('night'),
  yard_gold: () => yard('gold'), yard_night: () => yard('night'), fg_gold: () => fgLeaves('gold'), fg_night: () => fgLeaves('night'), road: () => road(),
  room: () => room(), win_gold: () => winview('gold'), win_night: () => winview('night'),
  site_sky: () => site('sky'), site_far: () => site('far'), site_mid: () => site('mid'), dorm: () => dorm(), city_night: () => cityNight(),
  room_b: () => blur(room(), 7), yard_gold_b: () => blur(sky('gold') + far('gold') + yard('gold'), 9), yard_night_b: () => blur(sky('night') + far('night') + yard('night'), 9),
  site_b: () => blur(site('sky') + site('far') + site('mid'), 9), dorm_b: () => blur(cityNight() + dorm(), 8), road_b: () => blur(sky('gold') + far('gold') + road(), 8),
};
if (typeof module !== 'undefined' && require.main === module) (async () => {
  const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
  const R = path.resolve(__dirname, '../..'), only = process.argv.slice(2), S = 1.3;
  const b = await chromium.launch(), names = Object.keys(PLATES).filter(n => !only.length || only.includes(n));
  const job = async () => { const p = await b.newPage({ viewport: { width: 2560, height: 1440 }, deviceScaleFactor: S }); let n; while (n = names.shift()) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="2560" height="1440" viewBox="-320 -180 2560 1440">${PLATES[n]()}</svg>`;
    await p.setContent(`<style>body{margin:0;background:transparent}svg{display:block}</style>${svg}`);
    await p.screenshot({ path: path.join(R, 'assets/backgrounds', n + '.png'), omitBackground: true }); } };
  await Promise.all([job(), job(), job(), job()]); await b.close(); console.log('plates baked');
})();
