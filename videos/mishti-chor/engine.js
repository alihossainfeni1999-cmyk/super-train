// মিষ্টি চোর — scene engine. Browser-side: needs puppets.js globals (puppet, head, INK) and window.T (cue timings).
(function () {
const W = 1080, H = 1920, G = 1600;
const T = window.T;
const DUR = T[T.length - 1].e + 3.2;
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = x => { x = cl(x); return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; };
const back = x => { x = cl(x); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const S = i => T[i - 1].s, E = i => T[i - 1].e, M = (i, k = .5) => lerp(S(i), E(i), k);
const pr = (t, a, b) => cl((t - a) / (b - a));
const hash = s => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 997; return h / 97; };
const bn = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
const on = (t, a, b) => t >= a && t <= b;

// ---------- characters ----------
function P(key, x, y, sc, t, o = {}) {
  const h = hash(key + (o.seed || ''));
  const head = { ...(o.head || {}) };
  const blink = ((t + h) % 3.9) < 0.13;
  if (blink && !['closed', 'squeeze'].includes(head.lid)) head.lid = 'closed';
  const talking = o.talk && o.talk.some(([a, b]) => t >= a && t <= b);
  if (talking) head.mouth = (Math.floor(t * 7 + h) % 2) ? (o.tm || 'talk') : (o.rm || (head.mouth && head.mouth !== 'smile' ? head.mouth : 'flat'));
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
  return `<g transform="translate(0 ${lerp(-260, 0, k)})"><rect x="${W / 2 - w / 2}" y="150" width="${w}" height="92" rx="46" fill="#fff" stroke="${INK}" stroke-width="4"/><text x="${W / 2}" y="212" class="lb">${esc(text)}</text></g>`;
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
  return `<g transform="translate(${x} ${y}) rotate(${o.rot || 0}) scale(${k * out})" opacity="${out}"><text x="0" y="${size * .35}" style="font-size:${size}px;font-weight:800;fill:${fill};stroke:${o.stroke || INK};stroke-width:${o.sw ?? 12};stroke-linejoin:round;paint-order:stroke">${esc(text)}</text>${strike}</g>`;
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
const vignette = `<defs><radialGradient id="vg" cx="50%" cy="52%" r="72%"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#2a1a0e" stop-opacity=".3"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#vg)"/>`;

function setYard(t, mode = 'day') {
  return sky(t, mode === 'morning' ? 'morning' : mode) + palm(900, 1.05) + palm(1010, .8) + palm(60, .9) + ground(mode) + house(60, mode);
}
function interiorWall(mode, win = true) {
  return `<defs><pattern id="bamI" width="34" height="34" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="34" height="34" fill="#cfae74"/><path d="M0 0H34M0 0V34" stroke="#a3824c" stroke-width="5"/></pattern></defs>
  <rect width="${W}" height="${G - 120}" fill="url(#bamI)"/><rect y="0" width="${W}" height="120" fill="#7a5a36"/>${[0, 1, 2, 3, 4].map(i => `<path d="M${i * 270} 0 V120" stroke="#5c4024" stroke-width="10"/>`).join('')}
  ${win ? `<rect x="640" y="430" width="230" height="260" fill="${mode === 'night' ? '#1c2a4a' : '#bfe0ef'}" stroke="${INK}" stroke-width="5"/>${[0, 1, 2, 3].map(i => `<path d="M${675 + i * 50} 430V690" stroke="#6d7479" stroke-width="7"/>`).join('')}` : ''}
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
function setPath(t) {
  return sky(t, 'day') + ground('day') + `<path d="M0 ${G - 60} H${W}" stroke="#b39468" stroke-width="80"/>` + palm((200 - t * 30) % 1300 + 200, 1) + palm((800 - t * 30) % 1300 + 300, .85);
}
const voidBg = (t, warm = true) => `<defs><radialGradient id="vd" cx="50%" cy="48%" r="70%"><stop offset="0" stop-color="${warm ? '#6a4a2c' : '#2b3550'}"/><stop offset="1" stop-color="#120b06"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#vd)"/>`;
const cam = (inner, s, cx, cy) => `<g transform="translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})">${inner}</g>`;
const flt = `<defs><filter id="sil"><feColorMatrix type="matrix" values="0 0 0 0 .04 0 0 0 0 .05 0 0 0 0 .09 0 0 0 1 0"/></filter><filter id="sep"><feColorMatrix type="matrix" values=".5 .45 .2 0 .05 .4 .4 .18 0 .03 .3 .3 .15 0 0 0 0 0 1 0"/></filter></defs>`;

// ---------- props for this story ----------
const Q = i => T[i - 1].q ?? S(i);
const BLU = '#2f74e6', _ = 0;
const ras = (x, y, s = 1, blue = 0) => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="34" fill="${blue ? '#a9cbff' : '#fffaf0'}" stroke="${INK}" stroke-width="4"/><path d="M-20 10 Q0 28 20 10" stroke="${blue ? '#5b93ea' : '#e2d3b4'}" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="-11" cy="-13" rx="9" ry="6" fill="#fff"/></g>`;
// clay pot; syr = syrup colour, n = rasgullas heaped on top (max 9)
const HEAP = [[-62, -166], [0, -172], [62, -166], [-94, -160], [94, -160], [-32, -208], [32, -208], [0, -246], [-64, -200]];
function pot(x, y, s = 1, o = {}) {
  const n = o.n ?? 0;
  return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="-165" rx="122" ry="30" fill="#6d3518" stroke="${INK}" stroke-width="5"/>${o.syr ? `<ellipse cx="0" cy="-160" rx="108" ry="22" fill="${o.syr}"/><ellipse cx="-34" cy="-166" rx="26" ry="5" fill="#fff" opacity=".5"/>` : ''}${HEAP.slice(0, n).map(([a, b]) => ras(a, b, .95, o.blue)).join('')}<path d="M-122 -165 Q-190 -60 -80 0 H80 Q190 -60 122 -165 Q100 -134 0 -134 Q-100 -134 -122 -165Z" fill="#c26c3c" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M-138 -96 Q0 -58 138 -96" stroke="#8d4a28" stroke-width="7" fill="none"/><path d="M-120 -60 q20 -14 40 0 t40 0 t40 0 t40 0 t40 0 t40 0" stroke="#e9a878" stroke-width="5" fill="none"/></g>`;
}
function almirah(x, o = {}) {
  const w = 440, h = 980, y = G - 60 - h, op = o.open ?? 1;
  let s = `<g transform="translate(${x} ${y})"><rect x="-20" y="-34" width="${w + 40}" height="40" rx="10" fill="#6e4224" stroke="${INK}" stroke-width="5"/><rect width="${w}" height="${h}" fill="#8f5a33" stroke="${INK}" stroke-width="6"/><rect x="28" y="30" width="${w - 56}" height="${h - 70}" fill="#3d2616" stroke="${INK}" stroke-width="4"/>${[330, 630].map(yy => `<rect x="28" y="${yy}" width="${w - 56}" height="22" fill="#a56b3e" stroke="${INK}" stroke-width="4"/>`).join('')}`;
  s += `<g><rect x="60" y="250" width="70" height="80" rx="8" fill="#7fa3b8" stroke="${INK}" stroke-width="4"/><rect x="150" y="270" width="60" height="60" rx="8" fill="#d8b85a" stroke="${INK}" stroke-width="4"/><path d="M60 900 h300 v-60 h-300z M80 840 h260 v-46 h-260z" fill="#b95a5a" stroke="${INK}" stroke-width="4"/></g></g>`;
  if (o.pot !== false) s += pot(x + w / 2, y + 630, .92, o.potO || {});
  for (const sd of [-1, 1]) { const dw = (w / 2) * lerp(1, .3, op), x0 = sd < 0 ? x - (op * dw) : x + w - dw + op * dw; if (op > .02) s += `<rect x="${x0}" y="${y}" width="${dw}" height="${h}" fill="#a56b3e" stroke="${INK}" stroke-width="5"/><circle cx="${sd < 0 ? x0 + 14 : x0 + dw - 14}" cy="${y + 500}" r="9" fill="#e8c65a" stroke="${INK}" stroke-width="3"/>`; else s += `<rect x="${sd < 0 ? x : x + w / 2}" y="${y}" width="${w / 2}" height="${h}" fill="#a56b3e" stroke="${INK}" stroke-width="5"/>`; }
  return s;
}
const glass = (x, y, s, lvl, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M${-34 - 8 * lvl} ${-110 * lvl} H${34 + 8 * lvl} L34 0 H-34Z" fill="${BLU}" opacity="${lvl > .02 ? .92 : 0}"/><path d="M-44 -130 L-36 0 H36 L44 -130" fill="#dff1ff" fill-opacity=".35" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M-26 -108 L-22 -24" stroke="#fff" stroke-width="6" opacity=".8" stroke-linecap="round"/></g>`;
const bottle = (x, y, s, rot) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><rect x="-46" y="-150" width="92" height="150" rx="16" fill="${BLU}" stroke="${INK}" stroke-width="5"/><rect x="-20" y="-196" width="40" height="50" fill="#c9dcff" stroke="${INK}" stroke-width="5"/><rect x="-46" y="-108" width="92" height="66" fill="#fff" stroke="${INK}" stroke-width="4"/><text x="0" y="-60" style="font-size:38px;font-weight:800;fill:#1c4fae">রঙ</text></g>`;
const cross = (x, y, s, k) => k <= 0 ? '' : `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-60 -60 L${lerp(-60, 60, cl(k * 2))} ${lerp(-60, 60, cl(k * 2))}" stroke="#d1352b" stroke-width="22" stroke-linecap="round"/>${k > .5 ? `<path d="M60 -60 L${lerp(60, -60, cl(k * 2 - 1))} ${lerp(-60, 60, cl(k * 2 - 1))}" stroke="#d1352b" stroke-width="22" stroke-linecap="round"/>` : ''}</g>`;
const spark = (x, y, s, t) => `<path transform="translate(${x} ${y}) rotate(${t * 60}) scale(${s * (1 + Math.sin(t * 8) * .2)})" d="M0 -40 L9 -9 L40 0 L9 9 L0 40 L-9 9 L-40 0 L-9 -9Z" fill="#fff6c9" stroke="#e8b93a" stroke-width="3"/>`;
const sweat = (x, y, t, s = 1) => `<path transform="translate(${x} ${y + (t * 60) % 50}) scale(${s})" opacity="${1 - ((t * 60) % 50) / 60}" d="M0 -18 q-13 20 0 27 q13 -7 0 -27z" fill="#6bb8f0" stroke="${INK}" stroke-width="2.5"/>`;
const leaves = t => [0, 1, 2].map(i => { const y = ((t * 110 + i * 520) % 1500) + 120, x = 940 - i * 330 + Math.sin(t * 1.6 + i * 2) * 70; return `<path transform="translate(${x} ${y}) rotate(${Math.sin(t * 2 + i) * 60})" d="M-16 0 Q0 -13 16 0 Q0 13 -16 0Z" fill="#8aa84e" stroke="#54702c" stroke-width="2"/>`; }).join('');
const burst = (x, y, r, k, c = '#ffe08a') => k <= 0 || k >= 1 ? '' : Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6, r0 = r * (.5 + k * .5), r1 = r * (.75 + k * .75); return `<path d="M${x + Math.cos(a) * r0} ${y + Math.sin(a) * r0} L${x + Math.cos(a) * r1} ${y + Math.sin(a) * r1}" stroke="${c}" stroke-width="${14 * (1 - k)}" stroke-linecap="round"/>`; }).join('');
const rays = (x, y, t, c = '#fff', o = .14) => Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6 + t * .25, b = a + .22; return `<path d="M${x} ${y} L${x + Math.cos(a) * 1900} ${y + Math.sin(a) * 1900} L${x + Math.cos(b) * 1900} ${y + Math.sin(b) * 1900}Z" fill="${c}" opacity="${o}"/>`; }).join('');
const flat = (c, x, y, t, r = '#fff') => `<rect width="${W}" height="${H}" fill="${c}"/>` + rays(x, y, t, r);
const stickUp = rot => (sh, hip) => `<g transform="translate(77 ${sh - 150}) rotate(${rot})"><path d="M0 50 L0 -210" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M0 50 L0 -210" stroke="#7a5230" stroke-width="7" stroke-linecap="round"/></g>`;
const DADIUP = r => ({ stick: false, armR: 'up', prop: stickUp(r) });
const yard = (t, m) => setYard(t, m) + leaves(t);
const room = (t, m = 'day', win = true) => interiorWall(m, win);
const A = 'ami', D = 'dadi';
const talkQ = i => [[Q(i), E(i)]];
const shake = (t, a = 6) => Math.sin(t * 55) * a;

const sc = [];
const add = (a, draw, o = {}) => sc.push({ a, draw, ...o });
const nightRoom = (t, lx, ly) => room(t, 'night') + nightTint(.5) + lampGlow(lx, ly, t, 620);

// 1-4 HOOK: a shadow thief ignores money and gold, takes only rasgulla
add(1, t => {
  const k = ease(pr(t, 0, 1.5));
  let s = room(t, 'night', false) + almirah(600, { open: ease(pr(t, 1.0, 1.7)), potO: { n: 9, syr: '#f0d9a0' } }) + nightTint(.42);
  s += lampGlow(820, 1130, t, 480 * ease(pr(t, 1.2, 1.9)));
  const x = lerp(-140, 330, k), step = Math.abs(Math.sin(t * 9)) * -16 * (k < 1 ? 1 : 0);
  s += P(A, x, G + step, 2.05, t, { filter: 'sil', body: { armR: t > S(4) ? 'reach' : 'down' }, rot: k < 1 ? Math.sin(t * 9) * 3 : 0 });
  s += kin(t, .08, 'বাড়িতে চোর!', W / 2, 330, { size: 118, fill: '#ffd36b', until: S(2) + .05 }) + sfx(t, .5, 1.7, 'টুক টুক', 260, 760);
  s += card(t, S(2), 110, 250, 400, 300, `<g>${money(200, 110, 1.5)}${money(215, 150, 1.5)}</g>`, 'টাকা', { until: S(4) + .1 }) + (on(t, S(2) + .45, S(4) + .1) ? cross(310, 400, 1.6, pr(t, S(2) + .45, S(2) + .75)) : '');
  s += card(t, S(3), 570, 250, 400, 300, `<path d="M90 40 Q200 260 310 40" stroke="#e8b93a" stroke-width="16" fill="none"/><circle cx="200" cy="172" r="32" fill="#d1352b" stroke="#e8b93a" stroke-width="10"/>`, 'গয়না', { until: S(4) + .1 }) + (on(t, S(3) + .4, S(4) + .1) ? cross(770, 400, 1.6, pr(t, S(3) + .4, S(3) + .7)) : '');
  if (t > S(4)) { const a = pr(t, S(4) + .35, S(4) + 1.1); s += burst(540, 560, 260, pr(t, S(4) + .1, S(4) + .7)) + kin(t, S(4) + .1, 'খালি রসগোল্লা!', W / 2, 330, { size: 112, fill: '#fff' }) + ras(lerp(820, 540, ease(a)), lerp(1070, 600, ease(a)) + Math.sin(t * 5) * 8, lerp(1, 3.6, back(a))); }
  return s;
});
// 5 week strip
add(5, t => {
  const d = ['শনি', 'রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহ', 'শুক্র'], hit = S(5) + .62;
  let s = flat('#c9864a', W / 2, 900, t, '#ffe9bd');
  d.forEach((n, i) => { const f = i === 6, k = back(pr(t, S(5) - .1 + i * .06, S(5) + .2 + i * .06)); s += `<g transform="translate(${108 + i * 144} 540) scale(${k * (f && t > hit ? 1.12 : 1)})"><rect x="-66" y="-120" width="132" height="240" rx="20" fill="#f8f1e2" stroke="${f && t > hit ? '#d1352b' : INK}" stroke-width="${f && t > hit ? 10 : 4}"/><text x="0" y="16" style="font-size:42px;font-weight:800">${n}</text></g>`; });
  s += P('dula', lerp(1300, 560, ease(pr(t, S(5), hit + .3))), G, 1.95, t, { flip: true, body: { armR: t > hit ? 'up' : 'down' } }) + kin(t, hit, 'দুলাভাই আসবো!', W / 2, 330, { size: 96, fill: '#fff' });
  return s;
});
// 6 Dadi stores 20 rasgullas
add(6, t => {
  const n = Math.round(20 * ease(pr(t, S(6) + .3, E(6) - .5)));
  let s = room(t, 'day', false) + almirah(590, { open: 1, potO: { n: Math.ceil(n * 9 / 20), syr: '#f0d9a0' } });
  s += P(D, 300, G, 1.85, t, { body: { stick: false, armR: Math.floor(t * 4) % 2 ? 'reach' : 'hold' }, head: { mouth: 'smile', look: .8 } });
  for (let i = 0; i < 4; i++) { const k = ((t * 1.6 + i * .25) % 1); if (t < E(6) - .4) s += ras(lerp(500, 810, k), lerp(1240, 920, k) - Math.sin(k * Math.PI) * 170, .95); }
  s += `<g transform="translate(300 480)"><circle r="150" fill="#fff" stroke="${INK}" stroke-width="7"/><text y="42" style="font-size:130px;font-weight:800;fill:#c94a3a">${bn(n)}</text></g>` + kin(t, S(6) + .4, 'টা রসগোল্লা', 690, 480, { size: 84 });
  return s;
});
// 7-8 20 -> 17 -> 12
add(7, t => {
  const e7 = S(7) + 1.45, e8 = S(8) + .5, c = t < e7 ? 20 : t < e8 ? 17 : 12;
  let s = flat('#4e7a86', W / 2, 760, t, '#d8f1f2') + `<rect x="130" y="440" width="820" height="700" rx="44" fill="#8f5a33" stroke="${INK}" stroke-width="7"/><rect x="164" y="474" width="752" height="632" rx="28" fill="#f3e3c0" stroke="${INK}" stroke-width="4"/>`;
  for (let i = 0; i < 20; i++) { const x = 250 + (i % 5) * 145, y = 560 + Math.floor(i / 5) * 155, go = i >= 17 ? e7 + (i - 17) * .06 : i >= 12 ? e8 + (i - 12) * .06 : 1e9, k = pr(t, go, go + .25); if (k < 1) s += ras(x, y - k * 60, 1.65 * (1 - k)); else s += `<circle cx="${x}" cy="${y}" r="50" fill="none" stroke="#c2a878" stroke-width="5" stroke-dasharray="14 12"/>`; s += burst(x, y, 60, pr(t, go, go + .4), '#fff'); }
  s += label(t, S(7) - .1, S(8) - .02, 'পরদিন সকাল') + label(t, S(8), E(8) + .1, 'তার পরদিন');
  const kk = back(pr(t, c === 17 ? e7 : c === 12 ? e8 : S(7), (c === 17 ? e7 : c === 12 ? e8 : S(7)) + .3));
  s += `<g transform="translate(540 350) scale(${kk})"><text y="50" style="font-size:170px;font-weight:800;fill:${c === 20 ? '#fff' : c === 17 ? '#ffd36b' : '#ff8d7e'};stroke:${INK};stroke-width:16;paint-order:stroke">${bn(c)}টা</text></g>`;
  s += BigHead(D, 540, 1830, 3.1, t, { head: { brow: c === 20 ? 'neutral' : c === 17 ? 'surprised' : 'angry', mouth: c === 12 ? 'shout' : c === 17 ? 'talk' : 'flat', look: Math.sin(t * 5) } });
  return s;
});
// 9-10 stick thump
add(9, t => {
  const hits = [S(9) + .25, S(9) + .65, S(10) + .1], h = hits.map(a => pr(t, a, a + .3)).find(k => k > 0 && k < 1), j = h ? -Math.sin(h * Math.PI) * 26 : 0;
  let s = yard(t, 'morning');
  [['abba', 575, .8], ['amma', 715, .8], ['chacha', 855, .8], ['tuni', 965, .8]].forEach(([k, x, z], i) => s += P(k, x, G - 90 + j * (i % 2 ? 1 : 1.3), z, t, { flip: true, head: { brow: 'surprised', mouth: t > S(10) ? 'tremble' : 'flat' } }));
  s += P(D, 300, G + j * .4, 1.85, t, { head: { brow: 'angry', mouth: 'flat', look: .7 }, talk: [[S(10), E(10)]] });
  s = cam(s, lerp(1, 1.04, ease(pr(t, S(9), E(10)))), 540, 1300);
  s += burst(420, G, 130, h || 0, '#fff') + sfx(t, hits[0], hits[0] + .4, 'ঠক!', 520, 1660) + sfx(t, hits[1], hits[1] + .5, 'ঠক!', 160, 1690);
  return s + bubble(t, S(10), E(10) + .1, ['এই বাড়িতে চোর আছে।'], 120, 470, 700, 330, 770);
});
// 11-15 questioning, face to face with Dadi
function ask(i, key, lines, o = {}) {
  add(i, t => {
    const kx = lerp(1300, 790, back(pr(t, S(i) - .12, S(i) + .3)));
    let s = yard(t) + P(D, 270, G, 1.65, t, { head: { brow: t > Q(i) + .4 ? 'angry' : 'neutral', mouth: 'flat', look: .9 } });
    s += P(key, kx, G, o.sc || 1.8, t, { flip: true, body: o.body, head: { ...(o.head || {}), look: Math.sin(t * 6) * .8 }, talk: talkQ(i) });
    s += (o.extra ? o.extra(t) : '') + bubble(t, Q(i), E(i) + .1, lines, o.bx ?? 220, 480, o.bw ?? 800, 790, o.ty ?? 860);
    return cam(s, lerp(1, 1.06, pr(t, S(i), E(i))), 700, 1200);
  });
}
ask(11, 'abba', ['আমার তো ডায়াবেটিস।'], { body: { armR: 'chest' }, extra: t => t > Q(11) + .5 ? sweat(900, 1000, t, 1.5) : '' });
ask(12, 'amma', ['আমি মিষ্টি দুই চোখে', 'দেখতে পারি না।'], { body: { armR: 'point' }, ty: 850, head: { brow: 'sad' } });
ask(13, 'chacha', ['আমি ডায়েটে আছি।'], { body: { armR: 'chest', armL: 'chest', torsoW: 74 }, extra: t => sfx(t, Q(13) + .5, E(13) + .1, 'গুড় গুড়', 560, 1350) });
add(14, t => {
  const g = pr(t, S(15) + .15, S(15) + .75), z = ease(pr(t, S(14), S(15)));
  let s = flat('#e0a63f', W / 2, 1000, t, '#fff3c9') + BigHead('tuni', 540, 1420 + (g > 0 && g < 1 ? Math.sin(g * Math.PI) * 26 : 0), lerp(3.2, 4, z), t, { head: { mouth: g > 0 ? 'pursed' : 'flat', look: Math.sin(t * 4), brow: 'surprised', lid: g > .2 && g < .8 ? 'closed' : 'open' } });
  if (g > 0 && g < 1) s += `<ellipse cx="540" cy="${lerp(1430, 1560, g)}" rx="60" ry="40" fill="#EAC9A3" stroke="${INK}" stroke-width="6"/>`;
  s += kin(t, S(14) + .1, 'টুনি: . . .', W / 2, 380, { size: 104, until: S(15) }) + sfx(t, S(15) + .2, E(15) + .2, 'ঢোক!', 760, 430).replace(/font-size:68px/g, 'font-size:150px');
  return s;
});
// 16-18 the only honest person
add(16, t => {
  const near = ease(pr(t, S(16), S(16) + .8));
  let s = room(t) + `<g opacity="${t > S(17) ? .8 : 0}">${rays(700, 1000, t, '#fff6c9', .3)}</g>`;
  s += P(A, 730, G, 2.05, t, { flip: true, head: { mouth: t > S(17) + .8 ? 'grinWhite' : 'flat', look: .6, lid: on(t, S(16) + .7, S(17)) ? 'closed' : 'open' }, body: { armR: t > S(18) ? 'up' : 'down' } });
  s += P(D, lerp(120, 370, near), G, 1.8, t, { body: { stick: false, armR: near > .8 ? 'reach' : 'down' }, head: { mouth: 'smile', look: .8 }, talk: [[S(17), E(18)]] });
  if (t > S(17) + .7) s += `<g transform="translate(730 ${930 + Math.sin(t * 3) * 6})"><ellipse rx="110" ry="24" fill="none" stroke="#f5c93b" stroke-width="13"/></g>`;
  s += bubble(t, S(17), E(17) + .02, ['এই বাড়িতে সৎ মানুষ', 'একটাই, তুই।'], 90, 440, 800, 380, 830) + bubble(t, S(18), E(18) + .15, ['চোর ধর।'], 170, 500, 420, 380, 830);
  if (t > S(18)) { const k = back(pr(t, S(18), S(18) + .3)); s += `<g transform="translate(${850} ${lerp(200, 660, k)}) rotate(${Math.sin(t * 8) * 8})"><path d="M50 50 L120 130" stroke="#7a5230" stroke-width="26" stroke-linecap="round"/><circle r="78" fill="#d8efff" fill-opacity=".75" stroke="${INK}" stroke-width="12"/></g>`; }
  return s;
});
// 19-20 the plan: blue colour in the syrup at night
add(19, t => {
  const b = back(pr(t, S(19) + .35, S(19) + .7));
  let s = flat('#26345c', W / 2, 820, t, '#ffd36b') + BigHead(A, 540, 1560, 4, t, { head: { mouth: 'grinWhite', look: Math.sin(t * 5), brow: 'angry' } });
  s += `<g transform="translate(540 560) scale(${b})"><circle r="150" fill="#ffe27a" opacity=".35"/><path d="M-46 70 Q-50 40 -74 10 A84 84 0 1 1 74 10 Q50 40 46 70Z" fill="#ffd93b" stroke="${INK}" stroke-width="7"/><rect x="-40" y="72" width="80" height="46" rx="10" fill="#8d9aa3" stroke="${INK}" stroke-width="6"/></g>`;
  return s + kin(t, S(19) + .4, 'বুদ্ধি!', W / 2, 330, { size: 120, fill: '#ffd36b' });
});
add(20, t => {
  const p = ease(pr(t, S(20) + .5, S(20) + 1.2)), c = pr(t, S(20) + 1.2, E(20) - .3), mix = (a, b) => Math.round(lerp(a, b, c)), col = `rgb(${mix(240, 47)},${mix(217, 116)},${mix(160, 230)})`;
  let s = nightRoom(t, 640, 1200) + table(640, 760, 330) + lamp(940, G - 330);
  s += P(A, 230, G, 2.05, t, { head: { look: .9, mouth: c > .5 ? 'grinWhite' : 'flat' }, body: { armR: 'reach' } });
  s += pot(660, G - 330, 1.45, { n: 5, syr: col, blue: c > .75 });
  s += bottle(lerp(420, 500, p), lerp(1050, 850, p), 1.25, lerp(0, 118, p));
  if (c > 0 && c < 1) s += `<path d="M690 905 Q712 960 700 1040" stroke="${BLU}" stroke-width="${16 + Math.sin(t * 30) * 4}" fill="none" stroke-linecap="round"/>`;
  s += label(t, S(20) - .1, S(20) + 1.1, 'গভীর রাইত') + kin(t, S(20) + 1.45, 'নীল রঙ!', W / 2, 400, { size: 130, fill: '#8fbcff' }) + sfx(t, S(20) + 1.2, E(20), 'টপ টপ', 880, 960);
  return s;
}, { dip: 1 });
// 21 rule: whoever eats -> blue tongue
add(21, t => {
  const k = pr(t, S(21) + .2, S(21) + .8), blue = t > S(21) + 1.15;
  let s = flat(blue ? '#7fb0ff' : '#d9a35a', W / 2, 1150, t);
  s += BigHead('tuba', 540, 1480, 4, t, { head: { mouth: blue ? 'tongue' : k < 1 ? 'shout' : 'pursed', brow: blue ? 'surprised' : 'neutral' } });
  if (k < 1) s += ras(lerp(1000, 545, ease(k)), lerp(520, 1345, ease(k)), lerp(2.6, 1, k), 1);
  s += kin(t, S(21), 'যে খাইবো...', W / 2, 330, { size: 96, until: S(21) + .75 }) + kin(t, S(21) + 1, 'জিহ্বা নীল!', W / 2, 340, { size: 130, fill: '#fff', stroke: '#1c4fae', sw: 18 }) + burst(540, 1360, 330, pr(t, S(21) + 1.15, S(21) + 1.6), '#fff');
  return s;
});
// 22-23 empty pot in the morning
add(22, t => {
  const op = ease(pr(t, S(22) + .3, S(22) + .8)), shock = t > S(22) + 1;
  let s = room(t, 'day', false) + `<path d="M640 430 L200 1700 H760 L870 690Z" fill="#fff6cf" opacity=".25"/>` + almirah(590, { open: op, potO: { syr: BLU } });
  s += P(A, 290, G + (shock ? -Math.abs(Math.sin((t - S(22) - 1) * 9)) * 24 * (1 - pr(t, S(22) + 1, S(22) + 1.8)) : 0), 2.05, t, { head: { look: .8, brow: shock ? 'surprised' : 'neutral', mouth: shock ? 'shout' : 'smile' }, body: { armR: shock ? 'up' : 'reach', armL: shock ? 'up' : 'down' } });
  s += label(t, S(22) - .1, S(22) + 1, 'সকাল') + kin(t, S(22) + 1.05, 'হাঁড়ি খালি!', W / 2, 360, { size: 118, fill: '#fff', until: S(23) });
  return s + kin(t, S(23), '১২টা → ০', W / 2, 360, { size: 140, fill: '#ff8d7e' });
}, { dip: 1 });
// 24-25 line-up
const LINE = [['abba', 190], ['amma', 400], ['chacha', 620], ['tuni', 815], [D, 970]];
add(24, t => {
  let s = yard(t, 'morning');
  LINE.slice(0, 4).forEach(([k, x], i) => { const a = pr(t, S(24) + i * .25, S(24) + .6 + i * .25); s += P(k, lerp(1300, [430, 620, 810, 970][i], ease(a)), G - 110, 1.02, t, { head: { look: Math.sin(t * 5 + i), mouth: t > Q(25) ? 'tremble' : 'flat', brow: t > Q(25) ? 'surprised' : 'neutral' } }); });
  s += `<path d="M340 ${G - 100} H1050" stroke="#fff" stroke-width="9" stroke-dasharray="34 20" opacity=".9"/>`;
  s += P(A, lerp(-200, 160, ease(pr(t, S(24) + .9, S(24) + 1.6))), G + 20, 1.5, t, { body: { armR: 'point' }, head: { brow: 'angry', look: .8 }, talk: talkQ(25) });
  return s + label(t, S(24), E(24), 'উঠানে লাইন!') + bubble(t, Q(25), E(25) + .1, ['জিহ্বা দেখান।'], 60, 760, 520, 165, 1130).replace(/class="bb"/g, 'class="bb" style="font-size:58px"');
});
// tongue reveal close-up
const reveal = (t, key, a, o = {}) => { const op = t > a, z = back(pr(t, a, a + .25)); return flat(op ? '#6fa6ff' : '#d9a35a', W / 2, 1150, t) + BigHead(key, 540 + (op && t < a + .35 ? shake(t, 8) : 0), 1500, lerp(3.4, 4.2, z), t, { head: { mouth: op ? 'tongue' : 'pursed', brow: op ? 'sad' : 'surprised', look: Math.sin(t * 5) * .6, ...(o.head || {}) } }) + (o.bl ? '' : burst(540, 1370, 340, pr(t, a, a + .5), '#fff')) + kin(t, a, o.text || 'নীল!', W / 2, 370, { size: 170, fill: '#fff', stroke: '#1c4fae', sw: 22, rot: -5 }); };
// 26-28 Abba
add(26, t => {
  let s = yard(t) + P(A, 230, G, 1.75, t, { head: { look: .9, brow: 'angry', mouth: 'flat' }, body: { armR: 'point' } });
  s += P('abba', 770, G, 1.9, t, { flip: true, body: { armR: 'mouth', armL: 'mouth' }, head: { brow: 'sad', look: Math.sin(t * 6), mouth: 'flat', handMouth: 1 } }) + sweat(935, 960, t, 1.6);
  return s + bubble(t, Q(26), E(26) + .1, ['আমার দাঁতে ব্যথা।'], 260, 480, 700, 790, 820);
});
add(27, t => {
  const a = S(27) + 1.72; if (t > a - .12) return reveal(t, 'abba', a);
  const u = ease(pr(t, S(27) + .2, S(27) + .75));
  let s = yard(t) + P('abba', 770 + shake(t, 3), G, 1.9, t, { flip: true, body: { armR: 'mouth', armL: 'mouth' }, head: { brow: 'surprised', mouth: 'flat', look: .9, handMouth: 1 } });
  s += P(D, 280, G, 1.75, t, { body: DADIUP(lerp(-50, 25 + Math.sin(t * 12) * 6, u)), head: { brow: 'angry', mouth: 'shout', look: .9 } }) + sfx(t, S(27) + .5, a - .12, 'সাঁই!', 560, 560);
  return cam(s, lerp(1, 1.12, u), 540, 1200);
});
const excuse = (i, key, lines, o = {}) => add(i, t => {
  let s = yard(t) + P(D, 235, G, 1.6, t, { head: { brow: 'angry', look: .9, mouth: 'flat' } });
  s += P(key, 760, G, 1.9, t, { flip: true, body: o.body || { armR: 'chest' }, head: { brow: 'sad', mouth: 'smile', look: Math.sin(t * 6), ...(o.head || {}) }, tm: 'talkBlue', talk: talkQ(i) }) + sweat(925, 950, t, 1.6) + sweat(610, 975, t + .4, 1.3);
  return s + (o.extra ? o.extra(t) : '') + bubble(t, Q(i), E(i) + .1, lines, o.bx ?? 150, o.by ?? 440, o.bw ?? 860, 780, o.ty ?? 820);
});
excuse(28, 'abba', ['ডায়াবেটিস আছে কিনা,', 'পরীক্ষা করতেছিলাম।']);
// 29-31 Amma
add(29, t => reveal(t, 'amma', S(29) + .62));
excuse(30, 'amma', ['আমি তো খালি লবণ', 'হইছে কিনা দেখছি।'], { body: { armR: 'point' } });
add(31, t => {
  let s = flat('#d8788a', 540, 800, t, '#ffe3e8');
  s += pot(540, 1080, 1.9, { n: 7, syr: '#f0d9a0' }) + `<g transform="translate(720 ${470 + Math.sin(t * 24) * 18}) rotate(215)"><path d="M-50 0 L-40 -130 H40 L50 0Z" fill="#eef4f7" stroke="${INK}" stroke-width="6"/><path d="M-42 -130 Q0 -190 42 -130Z" fill="#9aa7ae" stroke="${INK}" stroke-width="6"/><text y="-40" transform="rotate(180 0 -52)" style="font-size:40px;font-weight:800">লবণ</text></g>`;
  for (let i = 0; i < 16; i++) { const k = (t * 1.8 + i / 16) % 1; s += `<rect x="${600 + (i * 37) % 130 - k * 30}" y="${lerp(610, 740, k)}" width="9" height="9" fill="#fff" stroke="#999" stroke-width="1.5"/>`; }
  s += BigHead(A, 540, 1800, 3, t, { head: { mouth: Math.floor(t * 8) % 2 ? 'grinWhite' : 'shout', lid: 'closed', brow: 'surprised' } });
  return s + kin(t, S(31), 'রসগোল্লায় লবণ?!', W / 2, 300, { size: 104, fill: '#fff' }) + sfx(t, S(31) + .3, E(31) + .1, 'হা হা হা!', 230, 1230);
});
// 32-35 Chacha: tongue, teeth, moustache
add(32, t => {
  const a = S(32) + .62, te = t > S(33) + .1, mo = t > S(34) + .15;
  const txt = mo ? 'মোচটাও নীল!' : te ? 'দাঁত নীল!' : 'জিহ্বা নীল!', ta = mo ? S(34) + .15 : te ? S(33) + .1 : a;
  let s = flat(t > a ? '#6fa6ff' : '#d9a35a', W / 2, 1150, t) + BigHead('chacha', 540 + (t - ta < .3 && t > ta ? shake(t, 9) : 0), 1500, lerp(3.4, 4.3, back(pr(t, a, a + .25))) + (te ? .15 : 0) + (mo ? .2 : 0), t, { head: { mouth: t < a ? 'pursed' : te ? 'tongueTeeth' : 'tongue', moustache: mo ? BLU : '#1d1612', brow: t > a ? 'sad' : 'surprised', look: Math.sin(t * 5) * .6 } });
  return s + burst(540, 1360, 380, pr(t, ta, ta + .4), '#fff') + kin(t, ta, txt, W / 2, 370, { size: mo ? 140 : 130, fill: '#fff', stroke: '#1c4fae', sw: 20, rot: mo ? 4 : te ? 3 : -4 });
});
add(35, t => {
  if (t < Q(35) - .05) return yard(t) + P(D, 235, G, 1.6, t, { head: { brow: 'angry', look: .9, mouth: 'flat' } }) + P('chacha', 760, G, 1.9, t, { flip: true, head: { moustache: BLU, brow: 'sad', mouth: 'flat', look: Math.sin(t * 7) }, body: { armR: 'chest' } }) + sweat(935, 950, t, 1.6);
  const k = pr(t, Q(35), E(35));
  let s = room(t, 'night', false) + almirah(640, { open: 1, potO: { n: 6, syr: BLU, blue: 1 } }) + nightTint(.42) + lampGlow(860, 1130, t, 420);
  s += P('chacha', lerp(120, 480, k), G - Math.abs(Math.sin(t * 6)) * 18, 1.85, t, { rot: Math.sin(t * 6) * 4, body: { armR: 'reach', armL: 'down' }, head: { lid: 'closed', brow: 'neutral', moustache: BLU, mouth: 'smile' } });
  [0, 1, 2].forEach(i => { const z = (t * .6 + i / 3) % 1; s += `<text x="${lerp(120, 480, k) + 170 + z * 90}" y="${1000 - z * 220}" style="font-size:${50 + z * 50}px;font-weight:800;fill:#fff" opacity="${1 - z}">জ</text>`; });
  return s + bubble(t, Q(35), E(35) + .1, ['ঘুমের মধ্যে হাঁটার', 'অভ্যাস আছে আমার।'], 100, 400, 800, lerp(130, 470, k), 820);
});
// 36-38 Tuni confesses and counts
add(36, t => {
  const a = S(36) + .75;
  if (t < S(37) - .05) return reveal(t, 'tuni', a, { text: 'এই যে!', head: { brow: 'neutral', mouth: t > a ? 'tongue' : 'smile' } });
  const four = t > S(38);
  let s = yard(t) + P('chacha', 800, G, 1.75, t, { flip: true, head: { moustache: BLU, brow: four ? 'surprised' : 'neutral', mouth: four ? 'shoutBlue' : 'flat', look: .9 } });
  s += P('tuni', 300, G, 2.1, t, { body: { armR: four ? 'point' : 'up' }, head: { look: four ? .9 : 0 }, tm: 'talkBlue', talk: [[S(37), E(38)]] });
  if (!four) s += ras(410, 1010, 1.4, 1);
  for (let i = 0; i < 4; i++) { const g = S(38) + .3 + i * .13; if (t > g) s += ras(650 + i * 95, 790, 1.15 * back(pr(t, g, g + .2)), 1) + `<text x="${650 + i * 95}" y="803" style="font-size:38px;font-weight:800;fill:#123a86">${bn(i + 1)}</text>`; }
  return s + bubble(t, S(37), E(37) + .02, ['আমি একটা খাইছি।'], 90, 640, 640, 300, 1045) + bubble(t, S(38), E(38) + .1, ['চাচা চাইরটা খাইছে,', 'আমি গুনছি।'], 90, 440, 760, 290, 1045);
});
// 39-40 Dadi explodes
add(39, t => {
  const y = t > S(40);
  if (!y) { const s = flat('#c94a3a', 540, 1100, t, '#ffb36b') + BigHead(D, 540 + shake(t, 9), 1500, lerp(3.4, 4.1, pr(t, S(39), E(39))), t, { head: { brow: 'angry', mouth: 'tremble', skin: '#e79a80' } }); return s + [-1, 1].map(d => { const z = (t * 2) % 1; return `<g opacity="${1 - z}">${cloud(540 + d * (430 + z * 60), 950 - z * 260, .9 + z * .5)}</g>`; }).join(''); }
  let s = yard(t); LINE.slice(0, 4).forEach(([k, x], i) => s += P(k, 560 + i * 135, G - 130 + Math.abs(Math.sin(t * 18 + i)) * 7, 1.02, t, { flip: true, head: { brow: 'surprised', mouth: 'tremble', lid: 'squeeze', ...(k === 'chacha' ? { moustache: BLU } : {}) } }));
  s += P(D, 300 + shake(t, 4), G, 1.95, t, { body: DADIUP(Math.sin(t * 14) * 25), head: { brow: 'angry', mouth: 'shoutBlue', skin: '#e79a80', look: .8 }, tm: 'shoutBlue', rm: 'talkBlue', talk: [[S(40), E(40)]] });
  s = cam(s, 1 + Math.abs(Math.sin(t * 12)) * .012, 300, 1200);
  return s + bubble(t, S(40), S(40) + 1.03, ['চোরের গুষ্টি!'], 90, 420, 560, 310, 730).replace(/class="bb"/g, 'class="bb" style="font-size:66px"') + bubble(t, S(40) + 1.05, E(40) + .1, ['আমার বাড়িতে সব চোর!'], 60, 440, 800, 310, 730);
});
// 41-42 silence, then Tuni asks
add(41, t => {
  const q = t > S(42) - .05; let s = yard(t);
  if (!q) { LINE.slice(0, 4).forEach(([k, x]) => s += P(k, x + 60, G - 60, 1.12, t, { head: { look: t % 1 > .5 ? .9 : -.9, mouth: 'flat', ...(k === 'chacha' ? { moustache: BLU } : {}) } })); return cam(s, 1.08, 540, 1300) + kin(t, S(41) + .1, '. . .', W / 2, 640, { size: 190, fill: '#fff' }); }
  const ask = t > Q(42) + 1.1;
  s += P(D, 760, G, 1.9, t, { flip: true, still: ask, head: { brow: ask ? 'surprised' : 'angry', mouth: ask ? 'shoutBlue' : 'talkBlue', look: .9, lid: 'open' } });
  s += P('tuni', 270, G, 2.0, t, { body: { armR: ask ? 'point' : 'chest' }, head: { look: .8, brow: 'sad' }, tm: 'talkBlue', talk: talkQ(42) });
  const z = ease(pr(t, Q(42) + 1.1, E(42) + .1));
  return cam(s, lerp(1, 1.35, z), 720, 1050) + bubble(t, Q(42), E(42) + .02, ['দাদি, আপনের জিহ্বাটা', 'নীল ক্যান?'], 60, 330, 860, lerp(270, 180, z), lerp(1075, 1040, z));
});
// 43-44 Dadi caught
add(43, t => {
  if (t < Q(44) - .05) { const shut = pr(t, S(43) + .5, S(43) + .7); let s = flat('#8a78b8', 540, 1100, t) + BigHead(D, 540, 1500, 4, t, { head: { brow: 'surprised', mouth: shut > .5 ? 'pursed' : 'tongue', handMouth: on(t, S(43) + .55, S(44) + .35), look: t > S(44) ? Math.sign(Math.sin(t * 7)) : 0 } }); return s + sweat(200, 1000, t, 3) + sweat(885, 960, t + .4, 3) + sfx(t, S(43) + .55, E(43) + .3, 'খপ!', 800, 480).replace(/font-size:68px/g, 'font-size:150px'); }
  let s = yard(t); LINE.slice(0, 4).forEach(([k, x], i) => s += P(k, 100 + i * 150, G - 110, 1.02, t, { head: { look: .9, lid: 'half', mouth: 'flat', ...(k === 'chacha' ? { moustache: BLU } : {}) } }));
  s += P(D, 800, G, 1.8, t, { flip: true, head: { brow: 'sad', mouth: 'smile', look: Math.sin(t * 6) }, tm: 'talkBlue', talk: talkQ(44) }) + sweat(955, 960, t, 1.6);
  return s + bubble(t, Q(44), E(44) + .02, ['আমি পাহারা দিতে', 'গেছিলাম।'], 240, 420, 720, 800, 800);
});
// 45-46 gate
const gate = open => `<g><path d="M0 ${G - 60} V900 H300 V${G - 60}Z M780 ${G - 60} V900 H1080 V${G - 60}Z" fill="#c98d5e" stroke="${INK}" stroke-width="6"/><path d="M0 1050 H300 M0 1200 H300 M0 1350 H300 M780 1050 H1080 M780 1200 H1080 M780 1350 H1080" stroke="#a36a42" stroke-width="5"/>${[-1, 1].map(d => `<rect x="${d < 0 ? 300 : 780 - 240 * (1 - open * .75)}" y="960" width="${240 * (1 - open * .75)}" height="${G - 60 - 960}" fill="#3f8a8c" stroke="${INK}" stroke-width="6"/>`).join('')}<rect x="270" y="820" width="540" height="90" rx="14" fill="#f8f1e2" stroke="${INK}" stroke-width="6"/><text x="540" y="884" style="font-size:54px;font-weight:800">আমাগো বাড়ি</text></g>`;
add(45, t => {
  const o = ease(pr(t, S(46) - .1, S(46) + .3)), kn = t < S(46);
  let s = sky(t, 'day') + palm(140, 1) + palm(960, 1.05) + ground('day');
  if (o > .3 && o <= .9) s += P('dula', 540, G - 60, lerp(1.2, 1.7, ease(pr(t, S(46), S(46) + .6))), t, { head: { mouth: 'grinWhite' }, body: { armR: 'up' } });
  s = s + `<g transform="translate(${kn ? shake(t, 5) : 0} 0)">${gate(o)}</g>`;
  if (o > .9) s += P('dula', 540, G + 20, 1.7, t, { head: { mouth: 'grinWhite' }, body: { armR: Math.floor(t * 5) % 2 ? 'up' : 'point' } });
  return s + sfx(t, S(45) + .1, S(45) + .6, 'ঠক ঠক!', 300, 640).replace(/font-size:68px/g, 'font-size:120px') + sfx(t, S(45) + .55, S(46), 'ঠক ঠক!', 760, 700).replace(/font-size:68px/g, 'font-size:120px') + kin(t, S(46), 'দুলাভাই হাজির!', W / 2, 480, { size: 104, fill: '#fff' });
});
// 47-48 no sweets, only blue syrup
add(47, t => {
  const p = t > S(47) + 1.0, z = t > S(48);
  if (!z) {
    let s = room(t, 'day', false) + P(D, 540, G - 40, 1.9, t, { body: { stick: false }, head: { brow: 'surprised', mouth: 'flat', look: p ? .9 : -.9 } }) + table(540, 900, 360);
    s += `<g transform="translate(230 ${G - 360}) scale(.8)"><ellipse rx="150" ry="36" fill="#d8dde0" stroke="${INK}" stroke-width="5"/><ellipse cy="-5" rx="110" ry="22" fill="#eef1f2"/></g>` + (t > S(47) + .3 ? cross(230, 1130, 1.2, pr(t, S(47) + .3, S(47) + .7)) : '') + kin(t, S(47) + .2, 'মিষ্টি নাই', 250, 620, { size: 72, fill: '#ff8d7e' });
    if (p) s += pot(810, G - 360 - (1 - back(pr(t, S(47) + 1, S(47) + 1.3))) * 500, 1.25, { syr: BLU }) + kin(t, S(47) + 1.6, 'নীল রস!', 820, 620, { size: 84, fill: '#8fbcff' });
    return s;
  }
  const lv = pr(t, S(48) + 1.0, E(48) - .1), r = ease(pr(t, S(48) + .55, S(48) + 1));
  let s = room(t) + table(660, 720, 360) + P(D, 230, G, 1.85, t, { body: { stick: false, armR: 'reach' }, head: { look: .8, brow: lv > 0 ? 'neutral' : 'surprised', mouth: 'smile' } });
  s += glass(800, G - 360, 2.1, lv) + `<g transform="translate(${lerp(560, 640, r)} ${lerp(1240, 1010, r)}) rotate(${lerp(0, 62, r)})">${pot(0, 60, .95, { syr: BLU })}</g>`;
  if (lv > 0 && lv < 1) s += `<path d="M800 1030 V${G - 380}" stroke="${BLU}" stroke-width="20" stroke-linecap="round"/>`;
  return s + kin(t, S(48) + .1, '১ সেকেন্ড!', W / 2, 420, { size: 110, until: S(48) + 1.1 }) + sfx(t, S(48) + 1.1, E(48), 'কল কল', 880, 860);
});
// 49-51 "foreign sherbet"
add(49, t => {
  const g = ease(pr(t, S(49), S(49) + .5));
  let s = room(t) + P(D, 290, G, 1.8, t, { body: { stick: false, armR: 'reach' }, head: { mouth: 'smile', look: .8 }, tm: 'talkBlue', talk: [[S(49), E(49)]] }) + P('dula', 800, G, 1.75, t, { flip: true, body: { armR: g > .7 ? 'reach' : 'down' }, head: { look: .8, brow: 'surprised' } });
  s += glass(lerp(470, 550, g), 1370, 1.35, .95);
  return s + bubble(t, S(49), E(49) + .1, ['নেও জামাই,', 'বিদেশি শরবত।'], 90, 460, 620, 300, 810);
});
add(50, t => {
  const d = pr(t, S(50) + .3, E(50) - .5), done = t > E(50) - .4;
  if (!done) { let s = flat('#5aa88f', 540, 1100, t) + BigHead('dula', 540, 1560, 3.8, t, { head: { mouth: 'shout', lid: 'closed', brow: 'surprised' } }); s += glass(885, 1385, 2.6, cl(1 - d), -100) ; return s + sfx(t, S(50) + .3, E(50), 'ঢক ঢক ঢক!', 480, 420).replace(/font-size:68px/g, 'font-size:120px'); }
  let s = room(t) + P(D, 270, G, 1.7, t, { body: { stick: false }, head: { mouth: t > S(51) + .8 ? 'shoutBlue' : 'flat', brow: 'surprised', look: .9 } });
  s += P('dula', 770, G, 1.85, t, { flip: true, body: { armR: 'reach' }, head: { mouth: 'smile', look: .7 }, tm: 'talkBlue', talk: [[S(51), E(51)]] }) + glass(530, 1350, 1.35, 0);
  return s + bubble(t, S(51), E(51) + .02, ['দারুণ তো,', 'আরেক গ্লাস দেন।'], 280, 440, 700, 780, 810);
});
add(52, t => {
  const b = t > S(53) - .25; let s = flat(b ? '#6fa6ff' : '#e0a63f', 540, 1150, t) + BigHead('dula', 540, 1500, b ? 4.4 : lerp(3.5, 4, pr(t, S(52), S(53))), t, { head: { mouth: b ? 'grinBlue' : 'smile', lid: b ? 'closed' : 'open' } });
  if (b) s += spark(400, 1310, 1.3, t) + spark(700, 1420, 1, t + 1);
  return s + burst(540, 1360, 380, pr(t, S(53) - .25, S(53) + .2), '#fff') + kin(t, S(53) - .1, 'সব দাঁত নীল!', W / 2, 370, { size: 130, fill: '#fff', stroke: '#1c4fae', sw: 20 });
});
// 54-58 family photo
function family(t, blue) {
  const m = blue ? 'grinBlue' : 'smile';
  return setYard(t) + P('abba', 200, G - 150, 1.2, t, { head: { mouth: m } }) + P('amma', 420, G - 150, 1.2, t, { head: { mouth: m } }) + P('chacha', 660, G - 150, 1.2, t, { head: { mouth: m, moustache: blue ? BLU : '#1d1612' } }) + P('dula', 880, G - 150, 1.18, t, { head: { mouth: m } })
    + P(D, 290, G + 40, 1.2, t, { head: { mouth: m } }) + P(A, 540, G + 60, 1.35, t, { head: { mouth: blue ? 'grinWhite' : 'smile' } }) + P('tuni', 790, G + 50, 1.35, t, { head: { mouth: m } });
}
add(54, t => {
  const fl = S(54) + 1.95, sh = t > fl;
  let s = family(sh ? fl : t, sh);
  if (!sh) { const c = pr(t, S(54) + .6, fl), z = lerp(1.25, 1, c); s += `<g stroke="#fff" stroke-width="12" fill="none" transform="translate(540 1180) scale(${z})"><path d="M-470 -430 v-90 h90 M470 -430 v-90 h-90 M-470 500 v90 h90 M470 500 v90 h-90"/></g>` + kin(t, S(54) + .1, 'ফ্যামিলি ফটো', W / 2, 400, { size: 96 }); return s; }
  const w = t > S(56);
  s = cam(s, w ? lerp(1.15, 2.3, ease(pr(t, S(56), S(56) + .5))) : lerp(1, 1.15, pr(t, fl, S(56))), 540, w ? 1250 : 1200);
  if (w) s += spark(690, 1130, 1.6, t) + spark(400, 1330, 1.1, t + 1);
  s += `<rect width="${W}" height="${H}" fill="#fff" opacity="${1 - pr(t, fl, fl + .45)}"/>` + sfx(t, fl, fl + .5, 'ক্লিক!', 800, 430);
  return s + kin(t, S(55), 'সবার হাসি নীল', W / 2, 360, { size: 110, fill: '#8fbcff', until: S(56) }) + kin(t, S(56), 'আমারটা সাদা!', W / 2, 360, { size: 124, fill: '#fff' });
});
add(57, t => {
  const k = back(pr(t, S(57), S(57) + .5)), z = ease(pr(t, S(58) + .5, E(58)));
  let s = room(t) + P(D, 200, G, 1.75, t, { body: { stick: false, armR: 'point' }, head: { mouth: 'smile', look: .8 }, tm: 'talkBlue', talk: [[S(58), E(58)]] });
  s += `<g transform="translate(690 1130) scale(${k}) rotate(3)"><rect x="-300" y="-330" width="600" height="660" rx="16" fill="#b9822f" stroke="${INK}" stroke-width="8"/><svg x="-262" y="-292" width="524" height="584" viewBox="${lerp(20, 300, z)} ${lerp(740, 1080, z)} ${lerp(1040, 480, z)} ${lerp(1159, 535, z)}">${family(0, 1)}</svg><rect x="-262" y="-292" width="524" height="584" fill="none" stroke="${INK}" stroke-width="5"/>${z > .7 ? `<circle cx="0" cy="-40" r="190" fill="none" stroke="#d1352b" stroke-width="12"/>` : ''}</g>`;
  return s + bubble(t, S(58), E(58) + .1, ['দেখো, এই বাড়ির', 'একমাত্র সৎ মানুষ।'], 60, 420, 760, 200, 830);
});
// 59 sly smile
add(59, t => { const g = t > S(59) + .85; return flat('#33426e', 540, 1100, t, '#ffd36b') + BigHead(A, 540, 1520, lerp(3.4, 4.3, ease(pr(t, S(59), E(59)))), t, { head: { mouth: g ? 'grinWhite' : 'smile', look: g ? -.9 : 0, brow: g ? 'angry' : 'neutral', lid: g ? 'half' : 'open' } }) + (g ? sfx(t, S(59) + .9, E(59) + .1, 'হি হি...', 780, 420).replace(/font-size:68px/g, 'font-size:110px') : ''); });
// 60-61 twist: the hook shadow was the narrator
add(60, t => {
  const lit = ease(pr(t, S(60) + 1.2, S(60) + 1.5)), left = 8 - Math.min(8, Math.floor(pr(t, S(60) + 1.3, E(60)) * 8.99));
  let s = room(t, 'night', false) + almirah(600, { open: 1, potO: { n: 6, syr: '#f0d9a0' } }) + nightTint(.42) + lampGlow(400, 1130, t, 700 * lit);
  const ch = Math.floor(t * 7) % 2;
  s += lit < .5 ? P(A, 320, G, 2.05, t, { filter: 'sil', body: { armR: 'reach' } }) : P(A, 320, G, 2.05, t, { body: { armR: t > S(61) + 1 || ch ? 'mouth' : 'reach', armL: 'down' }, head: { mouth: t > E(61) - .2 ? 'grinWhite' : ch ? 'talk' : 'pursed', handMouth: ch && t < S(61) + 1, blush: true, look: t > S(61) ? -.6 : .6, brow: t > S(61) ? 'surprised' : 'neutral' } });
  s += burst(330, 1150, 420, pr(t, S(60) + 1.2, S(60) + 1.7)) + label(t, S(60), S(60) + 1.2, 'রঙ মিশানোর আগে');
  for (let i = 0; i < 8; i++) s += i < left ? ras(155 + i * 110, 420, 1.35) : `<circle cx="${155 + i * 110}" cy="420" r="42" fill="none" stroke="#fff3c4" stroke-width="5" stroke-dasharray="12 10"/>`;
  s += kin(t, S(60) + 1.5, 'চোর তো আমি!', W / 2, 610, { size: 118, fill: '#ffd36b', until: S(61) });
  return s + kin(t, S(61), '৮টার হিসাব?', W / 2, 580, { size: 100, fill: '#fff' }) + kin(t, S(61) + 1.2, 'কেউ চায় নাই!', W / 2, 700, { size: 92, fill: '#ff8d7e' });
}, { dip: 1 });
// 62-63 CTA + end
add(62, t => {
  const ks = ['abba', 'amma', 'chacha', 'tuni', D, 'dula'], pick = Math.floor(t * 5) % 6;
  let s = flat('#c9864a', 540, 1000, t, '#ffe9bd');
  ks.forEach((k, i) => { const x = 210 + (i % 3) * 330, y = 900 + Math.floor(i / 3) * 370, h = i === pick && t < E(63) + .2; s += `<rect x="${x - 145}" y="${y - 300}" width="290" height="330" rx="30" fill="${h ? '#fff3c4' : '#f8f1e2'}" stroke="${h ? '#d1352b' : INK}" stroke-width="${h ? 12 : 5}"/>` + BigHead(k, x, y - 8, 1.18, t, { head: { mouth: 'grinBlue', ...(k === 'chacha' ? { moustache: BLU } : {}) } }); });
  s += kin(t, S(62), 'আপনার বাড়ির', W / 2, 330, { size: 78 }) + kin(t, S(62) + .4, 'মিষ্টি চোরটা কে?', W / 2, 460, { size: 112, fill: '#ffd36b' });
  s += kin(t, S(63), 'কমেন্টে নাম লিখেন', W / 2, 1420, { size: 90, fill: '#fff', stroke: '#c94a3a', sw: 14 });
  s += P(A, lerp(-150, 1250, pr(t, S(62) + .4, E(63))), G + 235 - Math.abs(Math.sin(t * 10)) * 14, .85, t, { body: { armR: 'hold', prop: (sh, hip) => ras(0, hip - 20, 1) }, head: { mouth: 'grinWhite' } });
  return s;
});
// 64-66 channel name + subscribe
if (!window.FB) add(64, t => {
  const nm = S(65) - .05, sb = S(66), tap = S(66) + .42, done = t > tap, out = ease(pr(t, E(66) + .6, E(66) + 2));
  let s = flat(done ? '#e8a93a' : '#4a86c9', 540, 1150, t);
  [['abba', 170, 1.15], ['chacha', 905, 1.15], [D, 350, 1.2], ['amma', 730, 1.2]].forEach(([k, x, z], i) => { const a = back(pr(t, S(64) + .5 + i * .22, S(64) + .85 + i * .22)); s += P(k, x, lerp(2500, G - 30, a) - (done ? Math.abs(Math.sin(t * 9 + i)) * 40 : 0), z, t, { body: { stick: false, armR: done ? 'up' : 'down', armL: done ? 'up' : 'down' }, head: { mouth: 'grinBlue', ...(k === 'chacha' ? { moustache: BLU } : {}) } }); });
  s += P(A, 540, G + 90 - (done ? Math.abs(Math.sin(t * 9 + 2)) * 46 : 0), 1.55, t, { body: { armR: done ? 'up' : 'point', armL: done ? 'up' : 'down' }, head: { mouth: 'grinWhite' }, tm: 'talk', rm: 'grinWhite', talk: [[S(64), E(66)]] });
  s += kin(t, S(64) + .1, 'আরও মজার গল্প চান?', W / 2, 330, { size: 92, until: nm });
  if (t > nm) { const k = back(pr(t, nm, nm + .3)); s += `<g transform="translate(540 400) scale(${k})"><rect x="-420" y="-130" width="840" height="260" rx="56" fill="#fff" stroke="${INK}" stroke-width="8"/>${ras(-310, -8, 2)}<text x="75" y="8" style="font-size:98px;font-weight:800;fill:#c9302c">Bangla Clips</text><text x="75" y="80" style="font-size:44px;font-weight:700;fill:#555">@banglaclips-bc</text></g>`; }
  if (t > sb - .1) {
    const k = back(pr(t, sb - .1, sb + .2)) * (t > tap && t < tap + .16 ? .9 : 1), ring = done ? Math.sin(t * 26) * 18 * (1 - pr(t, tap, tap + 1.4)) : 0;
    s += `<g transform="translate(540 690) scale(${k})"><rect x="-350" y="-85" width="700" height="170" rx="85" fill="${done ? '#4b5563' : '#e62117'}" stroke="#fff" stroke-width="9"/><text x="${done ? -40 : 0}" y="28" style="font-size:80px;font-weight:800;fill:#fff">${done ? 'সাবস্ক্রাইবড' : 'সাবস্ক্রাইব'}</text>${done ? `<g transform="translate(262 -44) rotate(${ring})"><path d="M-42 72 Q-32 56 -32 28 Q-32 -6 0 -6 Q32 -6 32 28 Q32 56 42 72Z" fill="#ffd93b" stroke="${INK}" stroke-width="5"/><circle cy="82" r="11" fill="#ffd93b" stroke="${INK}" stroke-width="5"/></g>` : ''}</g>`;
    const h = ease(pr(t, sb, tap)), aw = ease(pr(t, tap + .2, tap + .6));
    if (aw < 1) s += `<g opacity="${1 - aw}" transform="translate(${lerp(980, 690, h)} ${lerp(1050, 715, h)}) scale(1.5)"><path d="M0 0 q14 -12 24 4 l14 40 q30 -6 52 12 q16 20 8 62 l-52 10 q-40 -22 -56 -56 q4 -16 22 -4z" fill="#EAC9A3" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/></g>`;
    s += burst(540, 690, 420, pr(t, tap, tap + .5), '#fff');
  }
  s += `<rect width="${W}" height="${H}" fill="#000" opacity="${out}"/>`;
  const f = ease(pr(t, E(66) + 1.6, E(66) + 2.1)); if (f > 0) s += `<g opacity="${f}"><rect x="${W / 2 - 140}" y="${H / 2 - 60}" width="280" height="120" rx="60" fill="#fff"/><text x="${W / 2}" y="${H / 2 + 22}" style="font-size:64px;font-weight:800">শেষ</text></g>`;
  return s;
});
// Facebook ending, 64-69: like, comment, follow
else add(64, t => {
  const lk = S(65) + .2, cm = S(66) + .2, nm = S(68) - .05, sb = S(69), tap = S(69) + .42, done = t > tap, out = ease(pr(t, E(69) + .6, E(69) + 2));
  let s = flat(done ? '#e8a93a' : '#4a86c9', 540, 1150, t);
  [['abba', 170, 1.15], ['chacha', 905, 1.15], [D, 350, 1.2], ['amma', 730, 1.2]].forEach(([k, x, z], i) => { const a = back(pr(t, S(64) + .3 + i * .22, S(64) + .65 + i * .22)); s += P(k, x, lerp(2500, G - 30, a) - (done ? Math.abs(Math.sin(t * 9 + i)) * 40 : 0), z, t, { body: { stick: false, armR: done ? 'up' : 'down', armL: done ? 'up' : 'down' }, head: { mouth: 'grinBlue', ...(k === 'chacha' ? { moustache: BLU } : {}) } }); });
  s += P(A, 540, G + 90 - (done ? Math.abs(Math.sin(t * 9 + 2)) * 46 : 0), 1.55, t, { body: { armR: done ? 'up' : 'point', armL: done ? 'up' : 'down' }, head: { mouth: 'grinWhite' }, tm: 'talk', rm: 'grinWhite', talk: [[S(64), E(69)]] });
  s += kin(t, S(64) + .05, 'গল্পটা ভালো লাগছে?', W / 2, 350, { size: 92, until: nm });
  if (t > nm) s += `<g transform="translate(540 350) scale(${back(pr(t, nm, nm + .3))})"><rect x="-420" y="-125" width="840" height="230" rx="56" fill="#fff" stroke="${INK}" stroke-width="8"/>${ras(-310, -10, 2)}<text x="75" y="4" style="font-size:98px;font-weight:800;fill:#1d5fd1">Bangla Clips</text><text x="75" y="72" style="font-size:46px;font-weight:700;fill:#555">বাংলা ক্লিপস</text></g>`;
  const ic = (x, a, col, art, txt) => { if (t < a - .25) return ''; const p = t > a, k = back(pr(t, a - .25, a)) * (p && t < a + .15 ? .85 : 1); return `<g transform="translate(${x} 620) scale(${k})"><circle r="92" fill="${p ? col : '#fff'}" stroke="${INK}" stroke-width="7"/>${art(p ? '#fff' : '#8a93a3')}<text y="146" style="font-size:52px;font-weight:800;fill:#fff;stroke:${INK};stroke-width:10;paint-order:stroke">${txt}</text></g>` + burst(x, 620, 150, pr(t, a, a + .45), '#fff'); };
  s += ic(340, lk, '#1877f2', c => `<path d="M-50 -6 h24 v54 h-24z M-18 -6 L4 -54 q22 0 16 28 l-4 18 h30 q14 2 10 18 l-10 30 q-4 10 -16 10 h-48z" fill="${c}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`, 'লাইক');
  s += ic(740, cm, '#2fa84f', c => `<path d="M-52 -40 h104 q10 0 10 10 v52 q0 10 -10 10 h-58 l-26 26 v-26 h-20 q-10 0 -10 -10 v-52 q0 -10 10 -10z" fill="${c}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><circle cx="-26" cy="-4" r="7" fill="${INK}"/><circle cy="-4" r="7" fill="${INK}"/><circle cx="26" cy="-4" r="7" fill="${INK}"/>`, 'কমেন্ট');
  if (t > sb - .1) s += `<g transform="translate(540 900) scale(${back(pr(t, sb - .1, sb + .2)) * (done && t < tap + .16 ? .9 : 1)})"><rect x="-300" y="-80" width="600" height="160" rx="34" fill="${done ? '#4b5563' : '#1877f2'}" stroke="#fff" stroke-width="9"/><text y="28" style="font-size:80px;font-weight:800;fill:#fff">${done ? 'ফলো করছি ✓' : '+ ফলো'}</text></g>` + burst(540, 900, 380, pr(t, tap, tap + .5), '#fff');
  // one hand taps like, comment, follow in turn
  const to = (a, b, t0, t1) => { const k = ease(pr(t, t0, t1)); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; };
  const p0 = [1150, 1000], p1 = [360, 650], p2 = [760, 650], p3 = [680, 925];
  const [hx, hy] = t < lk + .15 ? to(p0, p1, lk - .5, lk) : t < sb - .1 ? to(p1, p2, cm - .5, cm) : to(p2, p3, sb - .05, tap);
  const gone = Math.max(pr(t, tap + .2, tap + .6), t < sb - .1 ? pr(t, cm + .5, cm + .8) : 0);
  s += `<g opacity="${1 - gone}" transform="translate(${hx} ${hy}) scale(1.5)"><path d="M0 0 q14 -12 24 4 l14 40 q30 -6 52 12 q16 20 8 62 l-52 10 q-40 -22 -56 -56 q4 -16 22 -4z" fill="#EAC9A3" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/></g>`;
  s += `<rect width="${W}" height="${H}" fill="#000" opacity="${out}"/>`;
  const f = ease(pr(t, E(69) + 1.6, E(69) + 2.1)); if (f > 0) s += `<g opacity="${f}"><rect x="${W / 2 - 140}" y="${H / 2 - 60}" width="280" height="120" rx="60" fill="#fff"/><text x="${W / 2}" y="${H / 2 + 22}" style="font-size:64px;font-weight:800">শেষ</text></g>`;
  return s;
});

// ---------- timeline ----------
sc.forEach((s, i) => { s.start = i === 0 ? 0 : S(s.a) - .12; });
sc.forEach((s, i) => { s.end = i < sc.length - 1 ? sc[i + 1].start : DUR; });

const NAME = `<g opacity=".85"><rect x="36" y="52" width="300" height="64" rx="32" fill="#1b130d" opacity=".7"/><text x="186" y="97" style="font-size:38px;font-weight:700;fill:#fff">Bangla Clips</text></g>`;
window.DUR = DUR;
window.frame = function (t) {
  const i = sc.findIndex(s => t >= s.start && t < s.end);
  const s = sc[i < 0 ? sc.length - 1 : i];
  let body = s.draw(t);
  let dip = 0;
  if (s.dip) dip = Math.max(dip, 1 - pr(t, s.start, s.start + .2));
  const nx = sc[sc.indexOf(s) + 1];
  if (nx && nx.dip) dip = Math.max(dip, pr(t, nx.start - .18, nx.start));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><style>text{font-family:'Noto Sans Bengali',sans-serif;text-anchor:middle;fill:#1e140c}.bb{font-size:50px;font-weight:700}.lb{font-size:48px;font-weight:700}</style><rect width="${W}" height="${H}" fill="#000"/>${flt}${body}${vignette}${t < S(64) - .12 ? NAME : ''}${dip > 0 ? `<rect width="${W}" height="${H}" fill="#000" opacity="${dip}"/>` : ''}</svg>`;
};
window.sceneStarts = () => sc.map(s => [s.a, +s.start.toFixed(2)]);
})();
