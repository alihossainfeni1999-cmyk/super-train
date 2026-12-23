// Shared scene helpers (taken from mishti-chor/engine.js). Globals: window.T cue timings.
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
  else s += `<circle cx="985" cy="165" r="46" fill="#f3ecd0" opacity=".85"/>`;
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
const BLU = '#2f74e6';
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

