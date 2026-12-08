// মুঠি চাল — scene engine. Browser-side: needs puppets.js globals (puppet, head, INK) and window.T (cue timings).
(function () {
const W = 1080, H = 1920, G = 1720;
const T = window.T;
const DUR = T[T.length - 1].e + 4.2;
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = x => { x = cl(x); return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; };
const back = x => { x = cl(x); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const S = i => T[i - 1].s, E = i => T[i - 1].e, M = (i, k = .5) => lerp(S(i), E(i), k);
const pr = (t, a, b) => cl((t - a) / (b - a));
const hash = s => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 997; return h / 97; };
const on = (t, a, b) => t >= a && t <= b;

// ---------- characters ----------
function P(key, x, y, sc, t, o = {}) {
  const h = hash(key + (o.seed || ''));
  const head = { ...(o.head || {}) };
  const blink = ((t + h) % 3.9) < 0.13;
  if (blink && !['closed', 'squeeze'].includes(head.lid)) head.lid = 'closed';
  const talking = o.talk && o.talk.some(([a, b]) => t >= a && t <= b);
  if (talking) head.mouth = (Math.floor(t * 7 + h) % 2) ? 'talk' : (head.mouth && head.mouth !== 'smile' ? head.mouth : 'flat');
  const bob = Math.sin(t * 2.2 + h) * 2.5 * (talking ? 1.8 : 1) * (o.still ? 0 : 1);
  const rot = o.rot ? ` rotate(${o.rot})` : '';
  const f = o.filter ? ` filter="url(#${o.filter})"` : '';
  const op = o.opacity != null ? ` opacity="${o.opacity}"` : '';
  return `<g transform="translate(${x} ${y + bob})${rot} scale(${(o.flip ? -1 : 1) * sc} ${sc})"${f}${op}>${puppet(key, { head, body: o.body || {} })}</g>`;
}
function BigHead(key, x, y, sc, t, o = {}) {
  const base = window.C[key].head;
  const h = { ...base, ...(o.head || {}), id: 'bh' + key + Math.round(sc * 10) };
  if (((t + hash(key)) % 4.1) < 0.13 && !['closed', 'squeeze'].includes(h.lid)) h.lid = 'closed';
  const bob = Math.sin(t * 1.6) * 4;
  return `<g transform="translate(${x} ${y + bob}) scale(${sc})">${head(h)}</g>`;
}
const shadow = (x, w = 120) => `<ellipse cx="${x}" cy="${G + 6}" rx="${w}" ry="16" fill="#000" opacity=".13"/>`;

// ---------- text & UI ----------
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
function bubble(t, a, b, lines, x, y, w, tx, ty, o = {}) {
  if (t < a || t > b) return '';
  const k = back(pr(t, a, a + .2));
  const lh = 64, h = lines.length * lh + 54, cx = x + w / 2, cy = y + h / 2;
  let tail = '';
  if (o.thought) {
    tail = `<circle cx="${lerp(cx, tx, .55)}" cy="${lerp(y + h, ty, .45)}" r="18" fill="#fff" stroke="${INK}" stroke-width="5"/><circle cx="${lerp(cx, tx, .85)}" cy="${lerp(y + h, ty, .8)}" r="11" fill="#fff" stroke="${INK}" stroke-width="5"/>`;
  } else if (tx != null) {
    const bx = cl(tx, x + 70, x + w - 110);
    tail = `<path d="M${bx - 30} ${y + h - 6} L${tx} ${ty} L${bx + 40} ${y + h - 6}" fill="#fff" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
  }
  const cover = (!o.thought && tx != null) ? `<rect x="${cl(tx, x + 70, x + w - 110) - 26}" y="${y + h - 12}" width="62" height="10" fill="#fff"/>` : '';
  const rx = o.thought ? 70 : 40;
  const txt = lines.map((l, i) => `<text x="${cx}" y="${y + 74 + i * lh}" class="bb">${esc(l)}</text>`).join('');
  return `<g transform="translate(${cx} ${cy}) scale(${k}) translate(${-cx} ${-cy})">${tail}<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="#fff" stroke="${INK}" stroke-width="5"/>${cover}${o.inner || ''}${txt}</g>`;
}
function label(t, a, b, text) {
  if (t < a || t > b) return '';
  const k = ease(pr(t, a, a + .35)) * (1 - ease(pr(t, b - .3, b)));
  const w = Math.max(360, text.length * 30 + 120);
  return `<g transform="translate(0 ${lerp(-140, 0, k)})"><rect x="${W / 2 - w / 2}" y="70" width="${w}" height="92" rx="46" fill="#fff" stroke="${INK}" stroke-width="4"/><text x="${W / 2}" y="132" class="lb">${esc(text)}</text></g>`;
}
function kin(t, a, text, x, y, o = {}) {
  const b = o.until ?? 1e9;
  if (t < a || t > b) return '';
  const k = back(pr(t, a, a + .25));
  const out = 1 - ease(pr(t, b - .25, b));
  const size = o.size || 72, fill = o.fill || '#fff3c4';
  let strike = '';
  if (o.strike != null && t > o.strike) {
    const sk = ease(pr(t, o.strike, o.strike + .3)), half = text.length * size * .27;
    strike = `<path d="M${-half} 0 L${lerp(-half, half, sk)} ${-6}" stroke="#d1352b" stroke-width="12" stroke-linecap="round"/>`;
  }
  return `<g transform="translate(${x} ${y}) rotate(${o.rot || 0}) scale(${k * out})" opacity="${out}"><text x="0" y="${size * .35}" style="font-size:${size}px;font-weight:800;fill:${fill};stroke:${o.stroke || INK};stroke-width:${o.sw ?? 4};paint-order:stroke">${esc(text)}</text>${strike}</g>`;
}
const sfx = (t, a, b, text, x, y, rot = -8) => kin(t, a, text, x, y, { until: b, rot: rot + Math.sin(t * 20) * 2, size: 68, fill: '#ffe9a8' });
function card(t, a, x, y, w, h, inner, text, o = {}) {
  if (t < a || t > (o.until ?? 1e9)) return '';
  const k = back(pr(t, a, a + .3));
  return `<g transform="translate(${x + w / 2} ${y + h / 2}) scale(${k}) translate(${-w / 2} ${-h / 2})"><rect width="${w}" height="${h}" rx="28" fill="#f8f1e2" stroke="${o.hl ? '#d1352b' : INK}" stroke-width="${o.hl ? 8 : 4}"/>${inner}${text ? `<text x="${w / 2}" y="${h - 34}" style="font-size:${o.fs || 44}px;font-weight:700">${esc(text)}</text>` : ''}</g>`;
}

// ---------- environment ----------
const cloud = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity=".92"><ellipse rx="70" ry="28"/><ellipse cx="40" cy="-18" rx="45" ry="30"/><ellipse cx="-35" cy="-10" rx="38" ry="24"/></g>`;
const palm = (x, s, gy = G - 230) => `<g transform="translate(${x} ${gy - 520 * s}) scale(${s})"><path d="M0 0 Q-14 260 6 520" stroke="#7b5634" stroke-width="22" fill="none" stroke-linecap="round"/>${[-160, -120, -70, -20, 25, 70].map(a => { const r = a * Math.PI / 180; return `<path d="M0 0 Q${Math.cos(r) * 110} ${Math.sin(r) * 80 - 60} ${Math.cos(r) * 200} ${Math.sin(r) * 120 + 30}" stroke="#4f8a4a" stroke-width="20" fill="none" stroke-linecap="round"/>`; }).join('')}</g>`;
const birds = t => [0, 1].map(i => { const x = ((t * 40 + i * 420) % 1300) - 100, y = 300 + i * 90 + Math.sin(t * 2 + i) * 10, f = Math.sin(t * 10 + i) * 8; return `<path d="M${x} ${y} q12 ${-6 - f} 24 0 q12 ${-6 - f} 24 0" stroke="#3a3a3a" stroke-width="4" fill="none"/>`; }).join('');
function sky(t, mode) {
  const g = { day: ['#9fc1d6', '#dde8e6'], dusk: ['#e9a063', '#f6d7a8'], night: ['#1b2440', '#3b4766'], morning: ['#b9d3df', '#f3ead2'] }[mode];
  let s = `<defs><linearGradient id="sk${mode}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${g[0]}"/><stop offset="1" stop-color="${g[1]}"/></linearGradient></defs><rect width="${W}" height="${G - 230}" fill="url(#sk${mode})"/>`;
  if (mode !== 'night') s += cloud(180 + t * 6 % 300, 330, 1.2) + cloud(820 - t * 4 % 200, 250, .9) + cloud(560 + t * 3 % 150, 480, .7) + birds(t);
  else s += `<circle cx="830" cy="300" r="46" fill="#f3ecd0" opacity=".85"/>`;
  return s;
}
function ground(mode) {
  const c = mode === 'night' ? '#5b5040' : '#c8ab7c';
  return `<rect y="${G - 300}" width="${W}" height="80" fill="${mode === 'night' ? '#2f4a33' : '#7fa865'}"/><rect y="${G - 230}" width="${W}" height="${H - G + 230}" fill="${c}"/><path d="M0 ${G - 230} H${W}" stroke="#a88d5f" stroke-width="4"/>`;
}
function house(x, mode) {
  return `<g transform="translate(${x} ${G - 790})"><defs><pattern id="bam" width="28" height="28" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="28" height="28" fill="#d8b77c"/><path d="M0 0H28M0 0V28" stroke="#a9874f" stroke-width="4"/></pattern></defs>
  <rect x="0" y="130" width="640" height="430" fill="url(#bam)" stroke="${INK}" stroke-width="4"/><path d="M-40 140 L40 0 H600 L680 140Z" fill="#4e8f5e" stroke="${INK}" stroke-width="4"/>
  ${Array.from({ length: 22 }, (_, i) => `<path d="M${50 + i * 26} 6 L${-30 + i * 33} 136" stroke="#3a6e48" stroke-width="3"/>`).join('')}
  <rect x="240" y="270" width="160" height="290" fill="#3f6ea8" stroke="${INK}" stroke-width="4"/><path d="M320 270V560" stroke="${INK}" stroke-width="4"/>
  <rect x="470" y="250" width="120" height="110" fill="${mode === 'night' ? '#e8b65a' : '#2c2622'}" stroke="${INK}" stroke-width="4"/>${[0, 1, 2, 3].map(i => `<path d="M${494 + i * 24} 250V360" stroke="#8a8f93" stroke-width="6"/>`).join('')}</g>`;
}
const tubewell = x => `<g transform="translate(${x} ${G})"><rect x="-10" y="-180" width="20" height="180" fill="#5b6b72" stroke="${INK}" stroke-width="3"/><path d="M-10 -170 L-90 -150" stroke="#5b6b72" stroke-width="12" stroke-linecap="round"/><path d="M10 -150 h30 v14" stroke="#5b6b72" stroke-width="12" fill="none"/><rect x="-40" y="-14" width="80" height="14" fill="#8b8d8c"/></g>`;
function rain(t, n = 70, dark = true) {
  let s = '';
  for (let i = 0; i < n; i++) { const x = (i * 157) % W, y = ((t * 1400 + i * 263) % (H + 200)) - 100; s += `<path d="M${x} ${y} l-10 36" stroke="${dark ? '#9fb3d6' : '#cfe0f5'}" stroke-width="3" opacity=".55"/>`; }
  return s;
}
const nightTint = (o = .5) => `<rect width="${W}" height="${H}" fill="#0b1430" opacity="${o}"/>`;
function lampGlow(x, y, t, r = 520) {
  const f = 1 + Math.sin(t * 9) * .03 + Math.sin(t * 23) * .02;
  return `<defs><radialGradient id="lg"><stop offset="0" stop-color="#ffd27a" stop-opacity=".55"/><stop offset=".5" stop-color="#ffb347" stop-opacity=".2"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient></defs><circle cx="${x}" cy="${y}" r="${r * f}" fill="url(#lg)"/>`;
}
const vignette = `<defs><radialGradient id="vg" cx="50%" cy="52%" r="72%"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#2a1a0e" stop-opacity=".6"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#vg)"/>`;

function setYard(t, mode = 'day') {
  return sky(t, mode === 'morning' ? 'morning' : mode) + palm(900, 1.05) + palm(1010, .8) + palm(60, .9) + ground(mode) + house(60, mode) + tubewell(985);
}
function interiorWall(mode) {
  return `<defs><pattern id="bamI" width="34" height="34" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="34" height="34" fill="#cfae74"/><path d="M0 0H34M0 0V34" stroke="#a3824c" stroke-width="5"/></pattern></defs>
  <rect width="${W}" height="${G - 120}" fill="url(#bamI)"/><rect y="0" width="${W}" height="120" fill="#7a5a36"/>${[0, 1, 2, 3, 4].map(i => `<path d="M${i * 270} 0 V120" stroke="#5c4024" stroke-width="10"/>`).join('')}
  <rect x="640" y="430" width="230" height="260" fill="${mode === 'night' ? '#1c2a4a' : '#bfe0ef'}" stroke="${INK}" stroke-width="5"/>${[0, 1, 2, 3].map(i => `<path d="M${675 + i * 50} 430V690" stroke="#6d7479" stroke-width="7"/>`).join('')}
  <rect y="${G - 120}" width="${W}" height="${H - G + 120}" fill="#a88456"/><path d="M0 ${G - 120} H${W}" stroke="#7d6040" stroke-width="5"/>`;
}
const chula = (x, fire = true, t = 0) => `<g transform="translate(${x} ${G})"><path d="M-110 0 Q-120 -110 -70 -120 H70 Q120 -110 110 0Z" fill="#b5653c" stroke="${INK}" stroke-width="4"/><path d="M-40 -10 Q0 -70 40 -10Z" fill="#2a1a12"/>${fire ? `<path d="M-24 -12 Q-10 ${-58 - Math.sin(t * 12) * 8} 0 -24 Q12 ${-62 - Math.cos(t * 10) * 8} 24 -12Z" fill="#f29b38"/>` : ''}</g>`;
const hari = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-80 -20 Q-90 -110 0 -112 Q90 -110 80 -20 Q60 8 0 8 Q-60 8 -80 -20Z" fill="#3a3330" stroke="${INK}" stroke-width="4"/><ellipse cx="0" cy="-108" rx="62" ry="12" fill="#5a524d" stroke="${INK}" stroke-width="3"/></g>`;
function kolosh(x, y, s = 1, rice = 0, rot = 0) {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M-70 -10 Q-110 -110 -46 -170 L-40 -196 H40 L46 -170 Q110 -110 70 -10 Q40 6 0 6 Q-40 6 -70 -10Z" fill="#b9653a" stroke="${INK}" stroke-width="4"/><ellipse cx="0" cy="-196" rx="46" ry="12" fill="${rice ? '#f4efe2' : '#5c2f1a'}" stroke="${INK}" stroke-width="3"/><path d="M-80 -90 Q0 -70 80 -90" stroke="#8d4a28" stroke-width="5" fill="none"/></g>`;
}
const lamp = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-22 0 h44 v-14 h-44z" fill="#6b5232"/><ellipse cx="0" cy="-48" rx="24" ry="34" fill="#ffe6a3" stroke="${INK}" stroke-width="3" opacity=".95"/><path d="M-26 -84 h52 M0 -84 v-20" stroke="#6b5232" stroke-width="6"/><path d="M-6 -40 q6 -20 12 0z" fill="#f28c28"/></g>`;
const piri = x => `<rect x="${x - 70}" y="${G - 22}" width="140" height="22" rx="6" fill="#8a5a33" stroke="${INK}" stroke-width="3"/>`;
const mat = (x, w = 360) => `<rect x="${x - w / 2}" y="${G - 14}" width="${w}" height="16" rx="4" fill="#d9b35b" stroke="${INK}" stroke-width="3"/>${Array.from({ length: Math.floor(w / 30) }, (_, i) => `<path d="M${x - w / 2 + 15 + i * 30} ${G - 12}v12" stroke="#b08c3d" stroke-width="3"/>`).join('')}`;
function plate(x, y, s = 1, c = 'rice') {
  let in_ = '';
  if (c === 'rice' || c === 'riceBig') in_ = `<ellipse cx="0" cy="-10" rx="${c === 'riceBig' ? 58 : 46}" ry="${c === 'riceBig' ? 30 : 22}" fill="#fbf8ef" stroke="#cfc6b1" stroke-width="3"/>`;
  if (c === 'egg') in_ = `<ellipse cx="0" cy="-6" rx="30" ry="14" fill="#fff" stroke="#ddd" stroke-width="2"/><circle cx="2" cy="-8" r="9" fill="#f5b72e"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="80" ry="22" fill="#d8dde0" stroke="${INK}" stroke-width="4"/><ellipse cx="0" cy="-3" rx="60" ry="14" fill="#eef1f2"/>${in_}</g>`;
}
const sack = (x, y = G, o = 1) => `<g transform="translate(${x} ${y})" opacity="${o}"><path d="M-60 0 Q-74 -110 -40 -150 L40 -150 Q74 -110 60 0Z" fill="#c9a96a" stroke="${INK}" stroke-width="4"/><path d="M-40 -150 Q0 -175 40 -150" stroke="${INK}" stroke-width="4" fill="none"/><path d="M-30 -60 h60 M-34 -90 h68" stroke="#a5854d" stroke-width="3"/><ellipse cx="0" cy="-148" rx="34" ry="8" fill="#e9c860"/></g>`;
const money = (x, y, s = 1, txt = '৳') => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-70" y="-36" width="140" height="72" rx="8" fill="#7fbf7a" stroke="${INK}" stroke-width="4"/><circle cx="0" cy="0" r="22" fill="#cfe8c4" stroke="#3f7a3b" stroke-width="3"/><text x="0" y="12" style="font-size:34px;font-weight:800;fill:#2c5a2a">${txt}</text></g>`;
function grains(x0, y0, x1, y1, k, n = 14) {
  if (k <= 0 || k >= 1) return '';
  let s = '';
  for (let i = 0; i < n; i++) { const kk = cl(k * 1.4 - i * .03); const x = lerp(x0, x1, kk) + Math.sin(i * 7) * 14 * kk, y = lerp(y0, y1, kk) - Math.sin(kk * Math.PI) * 80 + Math.cos(i * 3) * 8; s += `<ellipse cx="${x}" cy="${y}" rx="5" ry="3" fill="#fbf8ef" stroke="#a99d84" stroke-width="1"/>`; }
  return s;
}
const fistRice = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="30" fill="#EAC9A3" stroke="${INK}" stroke-width="4"/><path d="M-18 -10 h36 M-18 2 h36" stroke="${INK}" stroke-width="3"/>${[0, 1, 2, 3, 4].map(i => `<ellipse cx="${-16 + i * 8}" cy="${-30 - (i % 2) * 6}" rx="5" ry="3" fill="#fbf8ef" stroke="#a99d84"/>`).join('')}</g>`;
const riceCooker = (x, s = 1) => `<g transform="translate(${x} ${G - 300}) scale(${s})"><path d="M-70 0 Q-76 -90 0 -96 Q76 -90 70 0Z" fill="#f3f3f1" stroke="${INK}" stroke-width="4"/><rect x="-74" y="-6" width="148" height="20" rx="8" fill="#d8d8d4" stroke="${INK}" stroke-width="3"/><rect x="-18" y="-50" width="36" height="20" rx="4" fill="#e05a3a"/></g>`;
const dustbin = (x, y = G) => `<g transform="translate(${x} ${y})"><path d="M-56 -150 L56 -150 L44 0 L-44 0Z" fill="#5f7f8f" stroke="${INK}" stroke-width="4"/><rect x="-64" y="-166" width="128" height="18" rx="6" fill="#4b6574" stroke="${INK}" stroke-width="3"/><path d="M-24 -120 V-30 M0 -120 V-30 M24 -120 V-30" stroke="#4b6574" stroke-width="5"/></g>`;
const potli = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-46 0 Q-60 -60 -14 -66 L-22 -86 Q0 -96 22 -86 L14 -66 Q60 -60 46 0Z" fill="#d1584a" stroke="${INK}" stroke-width="4"/><circle cx="-14" cy="-30" r="5" fill="#f4e3a1"/><circle cx="16" cy="-24" r="5" fill="#f4e3a1"/><circle cx="0" cy="-46" r="5" fill="#f4e3a1"/></g>`;
const kouta = (x, y) => `<g transform="translate(${x} ${y})"><rect x="-46" y="-90" width="92" height="90" rx="8" fill="#c7cdd2" stroke="${INK}" stroke-width="4"/><rect x="-50" y="-100" width="100" height="16" rx="5" fill="#9aa3aa" stroke="${INK}" stroke-width="3"/><text x="0" y="-36" style="font-size:30px;font-weight:800;fill:#3b2a1e">দাদি</text></g>`;
const table = (x, w = 760, h = 300) => `<g transform="translate(${x} ${G})"><rect x="${-w / 2}" y="${-h}" width="${w}" height="26" rx="6" fill="#8c5d36" stroke="${INK}" stroke-width="4"/><rect x="${-w / 2 + 30}" y="${-h + 26}" width="20" height="${h - 26}" fill="#6e4628"/><rect x="${w / 2 - 50}" y="${-h + 26}" width="20" height="${h - 26}" fill="#6e4628"/></g>`;

function setKitchen(t, mode = 'day', o = {}) {
  let s = interiorWall(mode) + chula(o.chulaX ?? 560, mode === 'day', t) + hari(o.chulaX ?? 560, G - 118, .9) + kolosh(o.koloshX ?? 880, G, 1, o.rice || 0);
  if (mode === 'night') s += nightTint(.55) + rain(t, 30) + lampGlow(o.lampX ?? 760, G - 260, t, 560) + lamp(o.lampX ?? 760, G - 120);
  return s;
}
function setSchool(t) {
  return sky(t, 'day') + ground('day') + `<g transform="translate(40 ${G - 760})"><rect width="1000" height="530" fill="#efe4c8" stroke="${INK}" stroke-width="4"/><rect y="0" width="1000" height="40" fill="#c94a3a"/>${[0, 1, 2, 3, 4].map(i => `<rect x="${60 + i * 190}" y="240" width="110" height="140" fill="#5a6d82" stroke="${INK}" stroke-width="4"/>`).join('')}<rect x="250" y="70" width="500" height="110" rx="10" fill="#2f6b45" stroke="${INK}" stroke-width="4"/><text x="500" y="146" style="font-size:52px;font-weight:800;fill:#fff">উচ্চ বিদ্যালয়</text></g>` + palm(1000, .75);
}
function setPond(t) {
  const sunY = lerp(820, 1000, pr(t, S(22), E(22)));
  return sky(t, 'dusk') + `<circle cx="540" cy="${sunY}" r="90" fill="#f7c56a" opacity=".9"/>` + `<rect y="${G - 520}" width="${W}" height="90" fill="#5d8a4f"/><rect y="${G - 430}" width="${W}" height="220" fill="#6f9fb0"/>${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${(i * 210 + t * 30) % 1200 - 60} ${G - 380 + (i % 3) * 60} q30 -10 60 0" stroke="#d6eaf0" stroke-width="4" fill="none"/>`).join('')}<rect y="${G - 210}" width="${W}" height="${H}" fill="#b89a68"/>` + palm(80, .8, G - 430) + palm(990, .9, G - 430);
}
function setDhaka(t, o = {}) {
  return `<rect width="${W}" height="${G}" fill="#e9e4da"/><rect x="560" y="300" width="420" height="560" fill="#a9c7d8" stroke="${INK}" stroke-width="6"/>${[0, 1, 2].map(i => `<rect x="${590 + i * 130}" y="${520 - i * 60}" width="100" height="${340 + i * 60}" fill="#8b98a8" stroke="#6d7a89" stroke-width="3"/>`).join('')}<path d="M770 300V860 M560 580H980" stroke="${INK}" stroke-width="6"/>
  <rect y="${G - 260}" width="${W}" height="${H - G + 260}" fill="#cbbfa8"/><path d="M0 ${G - 260}H${W}" stroke="#a99c84" stroke-width="5"/>${o.counter ? `<rect x="40" y="${G - 300}" width="460" height="300" fill="#b9b0a0" stroke="${INK}" stroke-width="4"/><rect x="30" y="${G - 312}" width="480" height="24" fill="#8f8676" stroke="${INK}" stroke-width="3"/>` : ''}`;
}
function setHut(t) {
  let s = `<rect width="${W}" height="${H}" fill="#6e5236"/><defs><pattern id="th" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#7d6038"/><path d="M0 40 L20 0 L40 40" stroke="#5e4526" stroke-width="4" fill="none"/></pattern></defs><rect width="${W}" height="${G - 120}" fill="url(#th)"/>`;
  s += `<path d="M380 0 L330 ${G} M700 0 L760 ${G}" stroke="#fff4c8" stroke-width="40" opacity=".12"/>`;
  for (let i = 0; i < 6; i++) { const y = ((t * 600 + i * 190) % (G - 60)); s += `<path d="M${400 + (i % 2) * 320} ${y} q-5 14 0 18 q5 -4 0 -18z" fill="#bcd6ee"/>`; }
  s += `<rect y="${G - 120}" width="${W}" height="${H}" fill="#5a4630"/>` + nightTint(.25);
  return s;
}
function setPath(t) {
  return sky(t, 'day') + ground('day') + `<path d="M0 ${G - 60} H${W}" stroke="#b39468" stroke-width="80"/>` + palm((200 - t * 30) % 1300 + 200, 1) + palm((800 - t * 30) % 1300 + 300, .85);
}
const voidBg = (t, warm = true) => `<defs><radialGradient id="vd" cx="50%" cy="48%" r="70%"><stop offset="0" stop-color="${warm ? '#6a4a2c' : '#2b3550'}"/><stop offset="1" stop-color="#120b06"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#vd)"/>`;
const cam = (inner, s, cx, cy) => `<g transform="translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})">${inner}</g>`;
const flt = `<defs><filter id="sil"><feColorMatrix type="matrix" values="0 0 0 0 .04 0 0 0 0 .05 0 0 0 0 .09 0 0 0 1 0"/></filter><filter id="sep"><feColorMatrix type="matrix" values=".5 .45 .2 0 .05 .4 .4 .18 0 .03 .3 .3 .15 0 0 0 0 0 1 0"/></filter></defs>`;

// ---------- scenes ----------
const sc = [];
const add = (a, draw, o = {}) => sc.push({ a, draw, ...o });

// 1–3 Hook: night kitchen, Amma pushes plate to Rafiq
add(1, t => {
  const drop = back(pr(t, 0, .45)), slide = ease(pr(t, .5, 1.3));
  const pY = lerp(G - 700, G - 8, drop);
  let s = setKitchen(t, 'night', { lampX: 560, chulaX: 1400, koloshX: 990 });
  s += piri(290) + P('ammaYoung', 290, G - 20, 1.95, t, { body: { sit: true, armR: on(t, .4, 1.6) ? 'reach' : 'down' }, head: { mouth: 'smile', look: .6 }, talk: [[0, E(1)]] });
  s += P('rafiqChild', 790, G, 2.1, t, { flip: true, body: { sit: true, armR: (on(t, 3, 11) && Math.floor(t * 1.5) % 2) ? 'up' : 'down' }, head: { look: .4 } });
  s += plate(lerp(480, 660, slide), pY, 1.2, 'riceBig');
  s += bubble(t, 0.05, E(1) + .2, ['আমি খাইয়া লইছি বাপ,', 'তুই খা।'], 90, 640, 900, 330, G - 650);
  s += label(t, S(2), E(2) + .2, '১৯৯৮, আষাঢ় মাস');
  s += sfx(t, S(2) + .5, E(2), 'ঝমঝম', 760, 520, 6);
  const z = ease(pr(t, S(3), S(3) + 1.4));
  s = cam(s, lerp(1, 1.6, z), 290, G - 520);
  s += kin(t, S(3) + .2, 'সবচাইতে বড় মিছা কথা', W / 2, 380, { size: 70 });
  s += kin(t, M(3, .7), '২৬ বছর', W / 2, 520, { size: 110, fill: '#ffd36b' });
  return s;
});
// 4 Dhaka, rice to dustbin
add(4, t => {
  const k = pr(t, S(4) + .6, E(4));
  let s = setDhaka(t, { counter: true }) + riceCooker(160) + riceCooker(380);
  s += dustbin(650);
  s += `<g transform="translate(440 ${G - 312}) rotate(${lerp(0, 60, ease(pr(t, S(4) + .3, S(4) + .9)))})">${hari(0, 0, .8)}</g>` + grains(500, G - 380, 650, G - 160, k, 20) + grains(510, G - 380, 640, G - 160, cl(k - .2), 16);
  s += label(t, S(4), E(4) + .3, 'আইজ, ঢাকা');
  s += kin(t, M(4, .4), 'রোজ আধা হাঁড়ি', W / 2, 560, { size: 80 });
  return s;
});
// 5 Abba died; ages
add(5, t => {
  let s = voidBg(t);
  const ph = `<rect x="30" y="30" width="300" height="300" fill="#ddd2bd"/><g transform="translate(180 300) scale(1.25)">${head({ hair: 'short', moustache: '#1d1612', stubble: '#b99a7b', mouth: 'flat', lid: 'half', id: 'abba' })}</g><path d="M30 30 L110 30 L30 110Z" fill="#111"/>`;
  s += card(t, S(5), 360, 330, 360, 470, ph, 'আব্বা');
  s += card(t, M(5, .55), 120, 950, 380, 470, `<g transform="translate(190 330) scale(1.3)">${head({ ...window.C.rafiqChild.head, id: 'cr' })}</g>`, 'রফিক — ১০');
  s += card(t, M(5, .8), 580, 950, 380, 470, `<g transform="translate(190 330) scale(1.3)">${head({ ...window.C.minu.head, id: 'cm' })}</g>`, 'মিনু — ৪');
  return s;
}, { dip: true });
// 6 Land to Chacha
add(6, t => {
  let s = voidBg(t);
  const plot = `<rect x="30" y="30" width="460" height="300" fill="#7fb25a" stroke="${INK}" stroke-width="4"/>${Array.from({ length: 9 }, (_, i) => `<path d="M${60 + i * 48} 40 V320" stroke="#5f8f42" stroke-width="6"/>`).join('')}`;
  s += card(t, S(6), 280, 380, 520, 470, plot, 'আড়াই বিঘা জমি');
  const k = ease(pr(t, M(6, .45), M(6, .7)));
  s += `<path d="M540 880 V${lerp(880, 1100, k)}" stroke="#ffd36b" stroke-width="16" stroke-linecap="round"/><path d="M500 ${lerp(860, 1080, k)} l40 40 l40 -40" stroke="#ffd36b" stroke-width="16" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="${k}"/>`;
  s += card(t, M(6, .7), 330, 1150, 420, 500, `<g transform="translate(210 360) scale(1.35)">${head({ ...window.C.chachaYoung.head, id: 'cc' })}</g>`, 'জব্বার চাচা', { hl: true });
  return s;
});
// 7–8 Yard: chacha insults, Amma drags sack
add(7, t => {
  const k8 = ease(pr(t, S(8), E(8)));
  let s = setYard(t, 'day');
  s += shadow(lerp(300, 200, k8)) + shadow(720);
  s += sack(lerp(480, 330, k8));
  s += P('ammaYoung', lerp(300, 200, k8), G, 1.75, t, { head: { lid: 'half', mouth: 'tremble', brow: 'sad', look: .6 }, body: { armR: t > S(8) ? 'reach' : 'down' } });
  s += P('chachaYoung', 720, G, 1.75, t, { flip: true, head: { look: .8 }, talk: [[M(7, .42), E(7)]] });
  s += kin(t, S(7) + .3, '৩ মণ ধান', 480, G - 470, { size: 64, rot: -8, until: M(7, .45) });
  s += bubble(t, M(7, .42), E(7) + .25, ['অপয়া মাইয়া মানুষ, ভাইরে খাইছে,', 'এখন জমিও খাইবো।'], 90, 600, 900, 690, G - 760);
  return s;
});
// 9 Rainy night: mystery sack at the door, silhouette leaves
add(9, t => {
  const k = pr(t, S(9), E(9));
  let s = flt + setYard(t, 'night') + nightTint(.45) + rain(t, 90);
  s += sack(380, G, ease(pr(t, S(9) + 1.2, S(9) + 2)));
  s += P('chachaYoung', lerp(520, 1250, ease(pr(t, S(9) + 1.8, E(9) - .4))), G, 1.7, t, { flip: false, filter: 'sil', body: { armR: 'down' } });
  s += kin(t, M(9, .78), '?', 380, G - 300, { size: 170, fill: '#ffd36b' });
  return s;
}, { dip: true });
// 10–11 Amma's habit: a fistful into the kolosh
add(10, t => {
  let s = setKitchen(t, 'day', { chulaX: 420, koloshX: 880 });
  const k = pr(t, M(11, .35), E(11));
  const reaching = on(t, M(11, .3), E(11) + .2);
  s += P('ammaYoung', 640, G, 1.75, t, { head: { mouth: 'flat', look: reaching ? .8 : -.6 }, body: { armR: reaching ? 'reach' : 'down', armL: on(t, S(11), M(11, .4)) ? 'reach' : 'down' } });
  s += k > 0 && k < 1 ? fistRice(lerp(500, 820, ease(k)), lerp(G - 360, G - 300, k) - Math.sin(k * Math.PI) * 120, .9) : '';
  s += grains(820, G - 290, 880, G - 196, pr(t, E(11) - .6, E(11) + .2), 12);
  s += kin(t, S(10) + .3, 'আম্মার অভ্যাস', W / 2, 330, { size: 76, until: E(10) + .2 });
  s += kin(t, M(11, .55), 'এক মুঠ', 880, G - 560, { size: 80, fill: '#ffd36b' });
  return s;
});
// 12 Every meal — three cards
add(12, t => {
  let s = voidBg(t);
  ['সকাল', 'দুপুর', 'রাইত'].forEach((d, i) => { s += card(t, S(12) + i * .55, 50 + i * 335, 620, 310, 420, kolosh(155, 300, .9, 1), d, { hl: t > S(12) + i * .55 && t < S(12) + (i + 1) * .55 }); });
  s += kin(t, M(12, .75), 'কোনোদিন ভুল হয় নাই', W / 2, 1220, { size: 66 });
  return s;
});
// 13–14 Minu reaches, Amma pulls her hand away; Rafiq thinks "কিপটা"
add(13, t => {
  let s = setKitchen(t, 'day', { chulaX: 360, koloshX: 900 });
  const pulled = t > M(13, .55);
  s += P('minu', pulled ? 700 : 740, G, 1.8, t, { body: { armR: pulled ? 'down' : 'reach' }, head: pulled ? { mouth: 'sad', brow: 'sad', look: -.6 } : { look: .8 } });
  s += P('ammaYoung', lerp(380, 560, ease(pr(t, M(13, .2), M(13, .5)))), G, 1.75, t, { head: { mouth: 'flat', look: .7 }, body: { armR: on(t, M(13, .4), M(13, .75)) ? 'reach' : 'down' } });
  if (t > S(14) - .1) s += P('rafiqChild', 170, G, 1.7, t, { head: { brow: 'angry', mouth: 'flat', look: .8 } });
  s += bubble(t, S(14), E(14) + .3, ['আম্মা কিপটা!'], 60, 820, 520, 190, G - 620, { thought: true });
  return s;
});
// 15 Amma brings an egg
add(15, t => {
  const k = ease(pr(t, S(15), M(15, .6)));
  let s = setYard(t, 'day');
  const ax = lerp(-150, 400, k);
  s += P('ammaYoung', ax, G, 1.75, t, { head: { mouth: 'smile' }, body: { armR: 'hold' } });
  s += `<ellipse cx="${ax + 22}" cy="${G - 280}" rx="20" ry="26" fill="#f3efe3" stroke="${INK}" stroke-width="3"/>`;
  s += P('rafiqChild', 760, G - Math.abs(Math.sin(t * 6)) * 20, 1.7, t, { flip: true, head: { mouth: 'smile' } });
  s += P('minu', 940, G - Math.abs(Math.sin(t * 6 + 1)) * 20, 1.7, t, { flip: true, head: { mouth: 'smile' } });
  s += kin(t, M(15, .7), 'হাঁসের ডিম, ৩ টাকা', W / 2, 520, { size: 68 });
  return s;
});
// 16 Egg split into three
add(16, t => {
  let s = voidBg(t);
  const k = ease(pr(t, S(16) + .4, S(16) + 1.2)), m = ease(pr(t, M(16, .55), E(16)));
  s += plate(540, 900, 2.2, 'egg').replace(/<ellipse cx="0" cy="-6"[^>]*\/><circle[^>]*\/>/, '');
  const pieces = [[-1, 1.15, 230, 'রফিক'], [1, 1.15, 850, 'মিনু'], [0, .6, 540, 'আম্মা']];
  pieces.forEach(([d, sz, tx, nm], i) => {
    const x = lerp(540 + d * 40 * k, tx, i < 2 ? m : 0), y = lerp(880, i < 2 ? 1300 : 880, i < 2 ? m : 0);
    s += `<g transform="translate(${x} ${y}) scale(${sz * 1.6})"><path d="M-26 -10 Q0 -26 26 -10 L18 12 Q0 18 -18 12Z" fill="#fff" stroke="#ccc" stroke-width="2"/><circle cx="0" cy="0" r="8" fill="#f5b72e"/></g>`;
    if (i < 2 && m > .9) s += `<text x="${tx}" y="1430" style="font-size:46px;font-weight:800;fill:#fff3c4">${nm}</text>`;
  });
  s += kin(t, S(16) + .3, 'তিন ভাগ', W / 2, 480, { size: 84 });
  if (m > .9) s += `<text x="540" y="1010" style="font-size:40px;font-weight:700;fill:#fff3c4">আম্মার ভাগ</text>`;
  return s;
});
// 17–19 Floor meal: Minu looks; Amma gives her piece
add(17, t => {
  const g = ease(pr(t, M(18, .2), M(18, .45)));
  let s = setKitchen(t, 'day', { chulaX: 900, koloshX: 2000 }) + mat(540, 1000);
  s += P('rafiqChild', 190, G, 1.7, t, { body: { sit: true }, head: { mouth: 'smile', look: .7 } });
  s += P('ammaYoung', 540, G, 1.7, t, { body: { sit: true, armR: on(t, M(18, .15), M(18, .5)) ? 'reach' : 'down' }, head: { mouth: t > S(18) ? 'smile' : 'flat', look: .6 }, talk: [[M(18, .45), E(18)]] });
  s += P('minu', 880, G, 1.7, t, { flip: true, body: { sit: true }, head: { look: .9, mouth: t > M(18, .45) ? 'smile' : 'flat' } });
  s += plate(190, G - 2, .8, 'rice') + plate(540, G - 2, .8, t < M(18, .2) ? 'egg' : 'rice') + plate(860, G - 2, .8, t > M(18, .45) ? 'egg' : 'rice');
  if (g > 0 && g < 1) s += `<g transform="translate(${lerp(540, 860, g)} ${G - 20 - Math.sin(g * Math.PI) * 90})"><circle r="12" fill="#f5b72e" stroke="#fff" stroke-width="6"/></g>`;
  s += bubble(t, M(18, .45), E(18) + .3, ['আমার ডিম ভালো লাগে না মা।'], 110, 960, 860, 560, G - 590);
  const z = ease(pr(t, S(19), E(19)));
  s = cam(s, lerp(1, 1.6, z), 540, G - 120);
  s += kin(t, M(19, .5), 'আর কোনোদিন ডিম দেখি নাই', W / 2, 400, { size: 60 });
  return s;
});
// 20–21 School: no fee, no exam
add(20, t => {
  let s = label(t, S(20), E(20) + .4, 'বিষ্যুদবার');
  s = setSchool(t) + P('rafiqChild', 110, G - 60, .9, t, { seed: 'a', body: { top: '#4f7fbf' } }) + P('rafiqChild', 980, G - 60, .9, t, { seed: 'b', flip: true, body: { top: '#6aa86a' } }) + s;
  s += P('rafiqChild', 320, G, 1.8, t, { head: t > M(21, .5) ? { mouth: 'tremble', brow: 'sad', lid: 'half', look: .3 } : { look: .8 } });
  s += P('headmaster', 750, G, 1.75, t, { flip: true, talk: [[M(21, .5), E(21)]] });
  s += kin(t, S(21) + .4, 'পরীক্ষার ফি ৪৫ টাকা', W / 2, 330, { size: 70, until: M(21, .5) });
  s += bubble(t, M(21, .5), E(21) + .3, ['ফি ছাড়া পরীক্ষা নাই,', 'বাড়ি যা।'], 180, 560, 820, 700, G - 790);
  return s;
});
// 22 Pond until dusk
add(22, t => {
  let s = setPond(t) + P('rafiqChild', 540, G - 40, 1.7, t, { body: { sit: true }, head: { lid: 'half', mouth: 'sad', brow: 'sad', look: 0 } });
  s += label(t, S(22) + .4, E(22) + .2, 'সন্ধ্যা পর্যন্ত, পুকুরপাড়ে');
  return s;
});
// 23–25 Night: wakes to rain; Amma scrapes the pot
add(23, t => {
  let s = setKitchen(t, 'night', { chulaX: 760, koloshX: 2000, lampX: 520 }) + mat(270, 480);
  s += `<g transform="translate(${50} ${G - 40})">${P('rafiqChild', 0, 0, 1.3, t, { rot: 90, still: true, head: { lid: t < S(23) + 1 ? 'closed' : 'open', look: .9 } })}</g>`;
  s += sfx(t, S(23) + .4, E(23) + .3, 'ঝমঝম ঝমঝম', W / 2, 330, -6);
  if (t > S(24)) {
    const scr = on(t, S(25), M(25, .6)) && Math.floor(t * 4) % 2;
    s += piri(580) + P('ammaYoung', 580, G - 20, 1.7, t, { body: { sit: true, armR: scr ? 'up' : 'reach' }, head: { lid: 'half', mouth: 'flat', look: .9 } });
    s += hari(760, G - 118, .9);
  }
  s += sfx(t, S(25) + .3, M(25, .55), 'খচখচ', 760, G - 520, 8);
  s += kin(t, M(25, .6), 'এক ঘটি পানি', W / 2, 400, { size: 64, until: M(25, .82) });
  s += kin(t, M(25, .82), 'এক চিমটি লবণ', W / 2, 400, { size: 64 });
  return s;
});
// 26 Two plates for me
add(26, t => {
  let s = voidBg(t, false);
  s += card(t, S(26), 120, 560, 840, 520, plate(260, 220, 1.6, 'riceBig') + plate(580, 220, 1.6, 'riceBig'), 'আমার পাতে — দুই থালা');
  s += card(t, M(26, .65), 330, 1200, 420, 380, hari(210, 250, 1.1), 'আম্মার পাতে?', { hl: true });
  return s;
}, { dip: true });
// 27 Giant Amma face
add(27, t => {
  let s = voidBg(t) + lampGlow(540, 900, t, 800);
  s += BigHead('ammaYoung', 540, 1250, 3.2, t, { head: { lid: 'half', mouth: 'smile', look: 0 } });
  s += kin(t, M(27, .45), '"খাইয়া লইছি"', W / 2, 420, { size: 92, fill: '#fff' });
  return s;
});
// 28–29 Morning: kolosh tipped, sold for 48 taka
add(28, t => {
  const k = ease(pr(t, S(28) + .4, S(28) + 1.4));
  let s = setYard(t, 'morning');
  s += `<ellipse cx="${640}" cy="${G - 6}" rx="${lerp(10, 170, k)}" ry="${lerp(4, 34, k)}" fill="#fbf8ef" stroke="#cfc6b1" stroke-width="3"/>`;
  s += kolosh(480, G, 1, 0, lerp(0, 80, k));
  s += P('ammaYoung', 260, G, 1.7, t, { head: { mouth: 'flat', look: .8 }, body: { armR: k < 1 ? 'reach' : 'down' } });
  s += P('rafiqChild', 860, G, 1.7, t, { flip: true, head: { brow: 'surprised', mouth: 'talk', look: .9 } });
  if (t > S(29) - .1) {
    s += `<rect width="${W}" height="${H}" fill="#000" opacity=".45"/>`;
    s += card(t, S(29), 140, 520, 800, 520, `<text x="400" y="200" style="font-size:72px;font-weight:800">দুই মাসের মুঠি চাল</text><text x="400" y="360" style="font-size:120px;font-weight:800;fill:#2c7a2a">${'৳ ' + ['০', '১২', '২৫', '৩৬', '৪৮'][Math.min(4, Math.floor(pr(t, S(29) + .3, E(29) - .2) * 4.99))]}</text>`, '');
  }
  return s;
});
// 30–31 Amma gives 45 taka; Rafiq's silent promise
add(30, t => {
  const k = ease(pr(t, S(30) + .2, M(30, .45)));
  let s = setYard(t, 'morning');
  s += P('ammaYoung', 330, G, 1.75, t, { head: { mouth: 'smile', look: .7 }, body: { armR: 'reach' }, talk: [[M(30, .5), E(30)]] });
  s += P('rafiqChild', 760, G, 1.8, t, { flip: true, body: { armR: 'reach' }, head: t > S(31) ? { lid: 'half', mouth: 'flat', brow: 'sad', look: .2 } : { look: .8 } });
  s += money(lerp(450, 620, k), G - 330, .8, '৪৫');
  s += bubble(t, M(30, .5), E(30) + .25, ['পরীক্ষা দিয়া আয় বাপ।'], 120, 700, 840, 400, G - 520);
  const inner = plate(250, 250, 1.4, 'riceBig') + `<g transform="translate(560 290) scale(.85)">${head({ ...window.C.ammaYoung.head, mouth: 'smile', id: 'th1' })}</g>`;
  s += bubble(t, S(31), E(31) + .4, ['একদিন আম্মারে পেট ভইরা খাওয়ামু'], 90, 420, 900, 760, G - 640, { thought: true, inner: `<g transform="translate(90 420)">${inner.replace(/translate\(250 250\)/, 'translate(230 230)')}</g>` }).replace(/height="(\d+)" rx="70"/, 'height="420" rx="70"').replace(/y="494" class="bb"/, 'y="800" class="bb"');
  return s;
});
// 32 Time jump
add(32, t => {
  let s = voidBg(t);
  const yr = Math.round(lerp(1998, 2009, ease(pr(t, S(32), E(32)))));
  const bn = String(yr).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
  s += card(t, S(32), 290, 640, 500, 460, `<rect width="500" height="110" rx="28" fill="#c94a3a"/><text x="250" y="320" style="font-size:150px;font-weight:800">${bn}</text>`, '');
  s += kin(t, S(32) + .2, '১১ বছর পরে', W / 2, 1300, { size: 90 });
  return s;
}, { dip: true });
// 33 Job in Dhaka
add(33, t => {
  let s = setDhaka(t) + P('rafiqAdult', 330, G, 1.75, t, { head: { mouth: 'smile' } });
  s += card(t, S(33) + .3, 560, 1040, 460, 300, money(230, 120, 1.4, '৳'), 'বেতন ২২,০০০');
  s += label(t, S(33), E(33) + .2, 'ঢাকা');
  return s;
});
// 34–36 Chacha comes, old, to sell land
add(34, t => {
  const k = ease(pr(t, S(34), M(34, .6)));
  let s = setYard(t, 'day');
  s += P('chachaOld', lerp(-200, 230, k), G, 1.7, t, { head: { look: .8 }, talk: [[S(35), E(36)]] });
  s += P('rafiqAdult', 610, G, 1.7, t, { flip: true, head: { mouth: 'flat', look: .8 } });
  s += P('ammaYoung', 910, G, 1.6, t, { flip: true, head: { mouth: 'flat' } });
  s += kin(t, M(34, .65), 'হাতে লাঠি, গলা নিচু', W / 2, 380, { size: 60, until: E(34) });
  if (t > S(35) - .05 && t < E(36) + .2) {
    s += card(t, S(35), 110, 420, 400, 380, `<path d="M200 90 l-120 70 l20 20 l80 -30 l0 80 l-40 30 l10 14 l50 -20 l50 20 l10 -14 l-40 -30 l0 -80 l80 30 l20 -20z" fill="#5a7fb5"/>`, 'মালয়েশিয়া', { until: E(35) + .1 });
    s += card(t, M(35, .5), 570, 420, 400, 380, `<rect x="140" y="80" width="120" height="120" fill="#fff"/><path d="M200 95 V185 M155 140 H245" stroke="#d1352b" stroke-width="30"/>`, 'অপারেশন', { until: E(35) + .1 });
    s += card(t, S(36), 190, 420, 700, 420, `<rect x="40" y="40" width="300" height="220" fill="#7fb25a" stroke="${INK}" stroke-width="4"/><text x="520" y="190" style="font-size:72px;font-weight:800;fill:#2c7a2a">৳৮০,০০০</text>`, 'আড়াই বিঘা — মাত্র ৮০ হাজার', { until: E(36) + .2, fs: 40 });
  }
  return s;
});
// 37–38 Old fire
add(37, t => {
  const f = 1 + Math.sin(t * 7) * .05;
  let s = voidBg(t) + `<defs><radialGradient id="fire"><stop offset="0" stop-color="#ff7b2e" stop-opacity=".9"/><stop offset="1" stop-color="#ff3d1e" stop-opacity="0"/></radialGradient></defs><circle cx="540" cy="1100" r="${700 * f}" fill="url(#fire)"/>`;
  s += BigHead('rafiqAdult', 540, 1350, 3, t, { head: { brow: 'angry', mouth: t > S(38) ? 'shout' : 'flat', look: 0 } });
  s += kin(t, S(38) + .1, '৪০ হাজার কমু!', W / 2, 420, { size: 100, fill: '#ffd36b' });
  return s;
});
// 39–40 Amma holds his hand; full price
add(39, t => {
  const k = ease(pr(t, S(39), S(39) + .8)), m = ease(pr(t, S(40), M(40, .8)));
  let s = setYard(t, 'day');
  s += P('chachaOld', 200, G, 1.7, t, { head: { look: .8, mouth: t > S(40) ? 'smile' : 'sad' } });
  s += P('rafiqAdult', 540, G, 1.7, t, { flip: true, body: { armR: t > S(40) ? 'reach' : 'down' }, head: { look: -.6, mouth: 'flat', brow: t < M(39, .8) ? 'angry' : 'sad' } });
  s += P('ammaYoung', lerp(1020, 860, k), G, 1.7, t, { flip: true, body: { armL: t < S(40) ? 'reach' : 'down' }, head: { mouth: 'flat', look: .5 }, talk: [[M(39, .35), E(39)]] });
  s += bubble(t, M(39, .35), E(39) + .25, ['খিদার কষ্ট আমি চিনি বাপ,', 'ওইটা কাউরে দিস না।'], 90, 620, 900, 820, G - 720);
  if (t > S(40)) s += money(lerp(440, 300, m), G - 330, .8, '৳');
  s += kin(t, M(40, .5), 'পুরা দাম', W / 2, 520, { size: 96, fill: '#c9f2b0' });
  return s;
});
// 41–43 Now: Dhaka, Tuba pushes the plate, rice to the bin
add(41, t => {
  const p = ease(pr(t, S(42), M(42, .5)));
  let s = setDhaka(t, { counter: true }) + riceCooker(150) + riceCooker(370);
  s += kin(t, S(41) + .6, '২টা', 260, G - 520, { size: 90, fill: '#ffd36b', until: E(41) + .2 });
  s += P('tuba', 830, G, 1.7, t, { flip: true, head: { mouth: 'flat', brow: 'angry', look: .5 }, body: { armR: on(t, S(42), M(42, .6)) ? 'reach' : 'down' }, talk: [[M(42, .5), E(42)]] });
  s += table(620, 360, 260);
  s += plate(lerp(720, 560, p), G - 270, .9, t < S(43) ? 'riceBig' : 'rice');
  s += bubble(t, M(42, .5), E(42) + .25, ['আমার খিদা নাই।'], 360, 800, 640, 860, G - 590);
  if (t > S(43) - .1) s += dustbin(160) + grains(540, G - 300, 160, G - 160, pr(t, S(43), E(43)), 18);
  s += label(t, S(41), E(41) + .2, 'এখন, ঢাকা');
  return s;
});
// 44–45 Split: Amma calls, "later"
add(44, t => {
  let left = setYard(t, 'day') + P('ammaOld', 540, G, 1.7, t, { body: { armR: 'phone' }, head: { mouth: t > M(44, .9) ? 'sad' : 'smile', look: .4 } });
  let right = setDhaka(t) + P('rafiqAdult', 540, G, 1.7, t, { flip: true, body: { armR: 'phone' }, talk: [[M(44, .35), E(44)]] });
  let s = `<clipPath id="cl"><rect width="540" height="${H}"/></clipPath><clipPath id="cr"><rect x="540" width="540" height="${H}"/></clipPath>`;
  s += `<g clip-path="url(#cl)"><g transform="translate(-270 0)">${left}</g></g><g clip-path="url(#cr)"><g transform="translate(270 0)">${right}</g></g><path d="M540 0V${H}" stroke="${INK}" stroke-width="8"/>`;
  s += sfx(t, S(44), M(44, .35), 'ক্রিং ক্রিং', 270, 520, -8);
  s += bubble(t, M(44, .35), E(44) + .2, ['পরে কথা কই আম্মা,', 'মিটিংয়ে আছি।'], 300, 640, 700, 830, G - 760);
  s += kin(t, S(45) + .1, '১৫ বছর', W / 2, 420, { size: 110, fill: '#ffd36b' });
  s += kin(t, M(45, .45), 'আম্মা, তুমি কী খাইছো?', W / 2, 600, { size: 62, fill: '#eee', strike: M(45, .85) });
  return s;
});
// 46–48 Eid: the kolosh still has fresh rice
add(46, t => {
  const z = ease(pr(t, S(47), S(47) + 1.2));
  let s = setKitchen(t, 'day', { chulaX: 1300, koloshX: 860, rice: 1 });
  s += lampGlow(860, G - 200, t, lerp(0, 380, z));
  s += P('rafiqAdult', lerp(-150, 280, ease(pr(t, S(46), M(46, .5)))), G, 1.75, t, { head: t > M(46, .6) ? { brow: 'surprised', mouth: 'shout', look: .9 } : { look: .8 } });
  if (t > S(48) - .3) {
    const k = pr(t, M(48, .3), E(48));
    s += P('ammaOld', 640, G, 1.7, t, { head: { look: .8, mouth: 'smile' }, body: { armR: on(t, S(48), E(48)) ? 'reach' : 'down' } });
    s += grains(790, G - 300, 860, G - 196, k, 12);
  }
  s = cam(s, lerp(1, 1.25, z), 860, G - 200);
  s += label(t, S(46), E(46) + .2, 'গত ঈদে');
  s += kin(t, M(47, .6), 'টাটকা চাল', 760, 700, { size: 76, until: E(47) + .3 });
  s += kin(t, M(48, .5), 'এখনো, প্রত্যেক বেলা', W / 2, 420, { size: 64 });
  return s;
});
// 49–50 Who is it for?
add(49, t => {
  let s = setKitchen(t, 'day', { chulaX: 1300, koloshX: 900, rice: 1 });
  s += P('rafiqAdult', 300, G, 1.75, t, { head: { look: .8 }, talk: [[M(49, .2), E(49)]] });
  s += P('ammaOld', 720, G, 1.7, t, { flip: true, head: { mouth: 'smile', look: .7 }, talk: [[M(50, .2), E(50)]] });
  s += bubble(t, M(49, .2), E(49) + .2, ['এখন তো অভাব নাই আম্মা,', 'এইটা কার লাইগা?'], 90, 640, 860, 330, G - 760);
  s += bubble(t, M(50, .2), E(50) + .25, ['তোর চাচার ঘরে রান্ধার কেউ নাই।', 'প্রত্যেক শুক্রবার', 'এক পোটলা দিয়া আসি।'], 90, 480, 900, 700, G - 740);
  return s;
});
// 51 Walking to Chacha's
add(51, t => {
  let s = setPath(t) + P('ammaOld', 380, G - Math.abs(Math.sin(t * 5)) * 8, 1.7, t, { body: { armR: 'hold' } }) + potli(410, G - 300, .8);
  s += P('rafiqAdult', 640, G - Math.abs(Math.sin(t * 5 + 1)) * 8, 1.7, t, { flip: false });
  s += label(t, S(51), E(51) + .2, 'শুক্রবার');
  return s;
});
// 52–53 Chacha's hut
add(52, t => {
  const k = ease(pr(t, S(53), S(53) + 1));
  let s = setHut(t) + hari(980, G - 10, .7);
  s += kin(t, M(52, .55), 'পানি দেওয়া ভাত', 820, G - 1000, { size: 52, until: E(52) + .4 });
  s += sfx(t, S(52) + .2, M(52, .5), 'টপ টপ', 560, 420, -6);
    s += P('ammaOld', 300, G, 1.7, t, { head: { mouth: 'smile', look: .7 }, body: { armR: t < S(53) + 1 ? 'reach' : 'down' } });
  s += potli(lerp(450, 620, k), G - 300, .8);
  s += P('chachaOld', 760, G, 1.7, t, { flip: true, head: { lid: 'half', mouth: 'tremble', brow: 'sad', look: -.9 }, body: { armR: t > S(53) + .8 ? 'hold' : 'down', stick: false } });
  return s;
});
// 54 "অপয়া" → "মুঠি চাল"
add(54, t => {
  let s = voidBg(t);
  s += kin(t, S(54) + .1, 'অপয়া', W / 2, 700, { size: 150, fill: '#ff8a7a', strike: M(54, .5) });
  s += kolosh(540, 1450, 1.3, 1) + lampGlow(540, 1320, t, lerp(0, 420, pr(t, M(54, .55), E(54))));
  s += kin(t, M(54, .6), 'আম্মার মুঠি চাল', W / 2, 1000, { size: 90, fill: '#ffd36b' });
  return s;
});
// 55 The reveal: who left the sacks
add(55, t => {
  const pages = [[0, .34, ['বর্ষার রাইতে দরজার সামনে', 'ধানের বস্তাগুলা কে রাখতো জানোস?']], [.34, .45, ['তোর চাচা।']], [.45, .73, ['তোর বাপের ধার শোধ করতে', 'জমিটা রাখছিল।']], [.73, 1.02, ['মুখ দেখাইতে লজ্জা পাইতো,', 'তাই গালি দিত।']]];
  const fb = t > M(55, .34);
  let s;
  if (!fb) {
    s = setYard(t, 'dusk') + P('rafiqAdult', 330, G, 1.75, t, { head: { look: .8 } }) + P('ammaOld', 740, G, 1.7, t, { flip: true, head: { mouth: 'flat' }, talk: [[S(55), E(55)]] });
  } else {
    const k = pr(t, M(55, .36), M(55, .7));
    s = flt + `<g filter="url(#sep)">${setYard(t, 'night')}${rain(t, 80)}${sack(380, G, ease(pr(k, .35, .55)))}${P('chachaYoung', k < .45 ? lerp(1200, 520, ease(k / .45)) : lerp(520, 1250, ease((k - .55) / .45)), G, 1.7, t, { flip: k < .5, body: { armR: k < .5 ? 'hold' : 'down', armL: 'down' }, head: { brow: 'sad', mouth: 'flat' } })}</g>`;
    s += `<rect x="20" y="20" width="${W - 40}" height="${H - 40}" fill="none" stroke="#f3e6c4" stroke-width="14" opacity=".8"/>`;
  }
  pages.forEach(([a, b, lines]) => { s += bubble(t, M(55, a), M(55, b), lines, 90, 360, 900, fb ? null : 740, fb ? null : G - 740); });
  return s;
});
// 56–57 Rafiq speechless
add(56, t => {
  let s = voidBg(t, false);
  s += BigHead('rafiqAdult', 540, 1300, 3, t, { head: { lid: 'half', mouth: 'tremble', brow: 'sad', tears: t > S(56) + .5, look: 0 } });
  s += kin(t, S(57) + .1, '২৬ বছর ঘৃণা', W / 2, 400, { size: 96, fill: '#ff9b8a', until: M(57, .55) });
  s += kin(t, M(57, .55), 'আর সে রাইতের অন্ধকারে', W / 2, 400, { size: 64 });
  s += kin(t, M(57, .75), 'আমাগো খাওয়াইছে', W / 2, 520, { size: 72, fill: '#ffd36b' });
  return s;
}, { dip: true });
// 58–59 Tuba saves a fistful
add(58, t => {
  const k = pr(t, S(58) + .5, E(58));
  let s = setDhaka(t, { counter: true }) + riceCooker(140);
  s += kouta(400, G - 300);
  s += P('tuba', 700, G, 1.8, t, { flip: true, body: { armR: on(t, S(58), E(58) + .3) ? 'reach' : 'down' }, head: { mouth: 'smile', look: .7 }, talk: [[S(59), E(59)]] });
  s += grains(560, G - 420, 400, G - 390, k, 12);
  s += kin(t, M(58, .4), 'এক মুঠ', 400, G - 620, { size: 80, fill: '#ffd36b' });
  s += bubble(t, S(59), E(59) + .35, ['এইটা দাদির।'], 420, 760, 560, 740, G - 640);
  return s;
});
// 60 Amma arrives in Dhaka
add(60, t => {
  let s = setDhaka(t) + `<rect x="90" y="${G - 760}" width="300" height="500" fill="#8a6440" stroke="${INK}" stroke-width="5"/>`;
  s += P('ammaOld', lerp(240, 520, ease(pr(t, S(60), E(60)))), G, 1.7, t, { head: { mouth: 'smile' } });
  s += P('tuba', 860, G - Math.abs(Math.sin(t * 7)) * 22, 1.7, t, { flip: true, head: { mouth: 'talk' } });
  s += label(t, S(60), E(60) + .3, 'গত মাস');
  return s;
});
// 61–62 Tuba: "I've eaten, Dadi, you eat."
add(61, t => {
  const p = ease(pr(t, S(61) + .3, M(61, .45)));
  let s = setDhaka(t);
  s += P('ammaOld', 260, G, 1.7, t, { body: { sit: true, armR: t > M(62, .35) ? 'wipe' : 'down' }, head: { mouth: 'smile', look: .7, tears: t > M(62, .4) } });
  s += P('tuba', 830, G, 1.7, t, { flip: true, body: { sit: true, armR: on(t, S(61), M(61, .5)) ? 'reach' : 'down' }, head: { mouth: 'smile', look: .7 }, talk: [[M(61, .45), E(61)]] });
  s += table(540, 520, 230) + plate(lerp(690, 420, p), G - 240, .9, 'riceBig');
  s += bubble(t, M(61, .45), E(61) + .25, ['আমি খাইয়া লইছি দাদি,', 'তুমি খাও।'], 120, 900, 840, 780, G - 600);
  const z = ease(pr(t, S(62), E(62) + .5));
  s = cam(s, lerp(1, 1.5, z), 260, G - 420);
  return s;
});
// 63–64 Meaning
add(63, t => {
  let s = voidBg(t) + lampGlow(540, 1300, t, 520) + kolosh(540, 1520, 1.3, 1);
  s += kin(t, S(63) + .2, 'মুঠি চাল', W / 2, 400, { size: 110, fill: '#ffd36b' });
  s += kin(t, M(63, .45), 'মানে — আম্মার না খাওয়া ভাত', W / 2, 560, { size: 58, until: E(63) + .1 });
  s += kin(t, S(64) + .1, '"খাইয়া লইছি"', W / 2, 560, { size: 80, fill: '#fff' });
  s += kin(t, M(64, .5), 'ভালোবাসার আরেক নাম', W / 2, 700, { size: 76, fill: '#ffc9c0' });
  return s;
});
// 65–66 End: Amma walks home, slow fade, CTA, "শেষ"
add(65, t => {
  const k = ease(pr(t, S(65), E(66) + 2.5));
  let s = setYard(t, 'dusk');
  s += P('ammaOld', lerp(640, 380, k), lerp(G, G - 140, k), lerp(1.5, .95, k), t, { flip: true, head: { mouth: 'smile' } });
  s += kin(t, S(65) + .2, 'আপনার মা শেষ কবে কইছিল', W / 2, 380, { size: 58 });
  s += kin(t, M(65, .4), '"আমার খিদা নাই"?', W / 2, 500, { size: 78, fill: '#ffd36b' });
  s += kin(t, S(66), 'কমেন্টে লিখেন', W / 2, 700, { size: 84, fill: '#fff', stroke: '#c94a3a', sw: 10 });
  const fade = ease(pr(t, E(66) + .6, E(66) + 2.6));
  s += `<rect width="${W}" height="${H}" fill="#000" opacity="${fade}"/>`;
  if (t > E(66) + 2.6) s += `<g opacity="${ease(pr(t, E(66) + 2.6, E(66) + 3.2))}"><rect x="${W / 2 - 140}" y="${H / 2 - 60}" width="280" height="120" rx="60" fill="#fff"/><text x="${W / 2}" y="${H / 2 + 22}" style="font-size:64px;font-weight:800">শেষ</text></g>`;
  return s;
});

// ---------- timeline ----------
sc.forEach((s, i) => { s.start = i === 0 ? 0 : S(s.a) - .12; });
sc.forEach((s, i) => { s.end = i < sc.length - 1 ? sc[i + 1].start : DUR; });

window.DUR = DUR;
window.frame = function (t) {
  const i = sc.findIndex(s => t >= s.start && t < s.end);
  const s = sc[i < 0 ? sc.length - 1 : i];
  let body = s.draw(t);
  let dip = 0;
  if (s.dip) dip = Math.max(dip, 1 - pr(t, s.start, s.start + .35));
  const nx = sc[sc.indexOf(s) + 1];
  if (nx && nx.dip) dip = Math.max(dip, pr(t, nx.start - .35, nx.start));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><style>text{font-family:'Noto Sans Bengali',sans-serif;text-anchor:middle;fill:#1e140c}.bb{font-size:50px;font-weight:700}.lb{font-size:48px;font-weight:700}</style><rect width="${W}" height="${H}" fill="#000"/>${body}${vignette}${dip > 0 ? `<rect width="${W}" height="${H}" fill="#000" opacity="${dip}"/>` : ''}</svg>`;
};
window.sceneStarts = () => sc.map(s => [s.a, +s.start.toFixed(2)]);
})();
