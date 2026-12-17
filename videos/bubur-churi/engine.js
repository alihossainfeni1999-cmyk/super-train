// বুবুর চুড়ি — scene engine (helpers reused from মুঠি চাল). Browser-side: needs puppets.js globals (puppet, head, INK) and window.T (cue timings).
(function () {
const W = 1080, H = 1920, G = 1720;
const T = window.T;
const DUR = T[T.length - 1].e + 5.6;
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

// ---------- props for this story ----------
function bangle(x, y, s = 1, t = 0) {
  const g = (Math.sin(t * 6) + 1) / 2;
  return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse rx="62" ry="22" fill="none" stroke="#9a7416" stroke-width="20"/><ellipse rx="62" ry="22" fill="none" stroke="#f0c445" stroke-width="13"/><ellipse cx="14" cy="-34" rx="62" ry="22" fill="none" stroke="#9a7416" stroke-width="20"/><ellipse cx="14" cy="-34" rx="62" ry="22" fill="none" stroke="#f0c445" stroke-width="13"/><path d="M-30 -52 l8 -8" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="${.4 + g * .6}"/><path d="M40 4 l10 -6" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="${1 - g * .6}"/></g>`;
}
function trunk(x, y, s = 1, open = 0, full = false, t = 0) {
  const lid = lerp(0, -105, open);
  return `<g transform="translate(${x} ${y}) scale(${s})">${full && open > .3 ? bangle(0, -150, .7, t) : ''}<rect x="-140" y="-150" width="280" height="150" rx="10" fill="#3f6b86" stroke="${INK}" stroke-width="5"/><path d="M-140 -110 H140 M-140 -40 H140" stroke="#2d4f63" stroke-width="6"/><rect x="-18" y="-128" width="36" height="30" rx="5" fill="#d9b24a" stroke="${INK}" stroke-width="3"/>
  <g transform="rotate(${lid} -140 -150)"><rect x="-146" y="-196" width="292" height="50" rx="12" fill="#4f7f9c" stroke="${INK}" stroke-width="5"/></g>${!full && open > .5 ? `<rect x="-124" y="-146" width="248" height="20" fill="#1c2a33" opacity=".7"/>` : ''}</g>`;
}
const bed = x => `<g transform="translate(${x} ${G})"><rect x="-330" y="-190" width="660" height="40" rx="8" fill="#8c5d36" stroke="${INK}" stroke-width="4"/><rect x="-310" y="-150" width="26" height="150" fill="#6e4628"/><rect x="284" y="-150" width="26" height="150" fill="#6e4628"/><rect x="-330" y="-222" width="660" height="34" rx="10" fill="#e9e2cf" stroke="${INK}" stroke-width="3"/><ellipse cx="-250" cy="-232" rx="70" ry="28" fill="#fff" stroke="${INK}" stroke-width="3"/></g>`;
const letter = (x, y, s = 1, txt = 'চান্স পাইছি!') => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-70" y="-90" width="140" height="180" rx="6" fill="#fbf8ef" stroke="${INK}" stroke-width="4"/><path d="M-44 -50 h88 M-44 -20 h88 M-44 10 h60" stroke="#a99d84" stroke-width="5"/><circle cx="34" cy="52" r="20" fill="#d1352b" opacity=".8"/></g>`;
function setWedding(t) {
  let s = `<rect width="${W}" height="${H}" fill="#6e1f2a"/><rect width="${W}" height="${G - 160}" fill="#7d2430"/>`;
  for (let i = 0; i < 11; i++) {
    const x = 50 + i * 98, len = 7 + (i % 3) * 2;
    s += `<path d="M${x} 0 V${len * 70}" stroke="#d9b24a" stroke-width="3"/>`;
    for (let j = 0; j < len; j++) { const on_ = ((Math.floor(t * 4) + i + j) % 3) !== 0; s += `<circle cx="${x}" cy="${40 + j * 70}" r="11" fill="${on_ ? '#ffe28a' : '#b98d3a'}" opacity="${on_ ? 1 : .7}"/>`; }
  }
  s += `<path d="M0 0 Q${W / 2} 200 ${W} 0" stroke="#f0c445" stroke-width="10" fill="none"/>${[0, 1, 2, 3, 4, 5, 6].map(i => `<circle cx="${120 + i * 140}" cy="${60 + Math.sin(i / 6 * Math.PI) * 120}" r="22" fill="#e8574d" stroke="#f0c445" stroke-width="4"/>`).join('')}`;
  s += `<rect y="${G - 160}" width="${W}" height="${H}" fill="#b98a5a"/><path d="M0 ${G - 160} H${W}" stroke="#8a6440" stroke-width="5"/>`;
  return s;
}
const sofa = x => `<g transform="translate(${x} ${G - 200})"><path d="M-260 0 Q-270 -260 -150 -270 H150 Q270 -260 260 0Z" fill="#f2e6c9" stroke="${INK}" stroke-width="5"/><rect x="-300" y="-40" width="600" height="110" rx="30" fill="#efe0bf" stroke="${INK}" stroke-width="5"/><path d="M-200 -240 Q0 -290 200 -240" stroke="#d9b24a" stroke-width="8" fill="none"/></g>`;
const kolshiHip = (x, y) => `<g transform="translate(${x} ${y}) scale(.48)"><path d="M-70 -10 Q-110 -110 -46 -170 L-40 -196 H40 L46 -170 Q110 -110 70 -10 Q40 6 0 6 Q-40 6 -70 -10Z" fill="#b9653a" stroke="${INK}" stroke-width="7"/><path d="M-80 -90 Q0 -70 80 -90" stroke="#8d4a28" stroke-width="8" fill="none"/></g>`;
const xMark = (x, y, k, s = 1) => k <= 0 ? '' : `<g transform="translate(${x} ${y}) scale(${s * back(k)})"><path d="M-80 -80 L80 80 M80 -80 L-80 80" stroke="#d1352b" stroke-width="26" stroke-linecap="round"/></g>`;
const sepia = s => `<g filter="url(#sep)">${s}</g>`;

// ---------- scenes ----------
const sc = [];
const add = (a, draw, o = {}) => sc.push({ a, draw, ...o });

// 1 HOOK: bangles drop & bounce, Bubu pushes them away, bubble, red X
add(1, t => {
  const drop = back(pr(t, 0, .5)), push = ease(pr(t, M(1, .55), E(1) + .2));
  let s = setYard(t) ;
  s += shadow(320) + P('bubuYoung', 320, G, 1.8, t, { body: { armR: on(t, .6, E(1) + .4) ? 'reach' : 'down' }, head: { look: .7, brow: 'sad', mouth: 'smile' }, talk: [[S(1), E(1)]] });
  const bx = lerp(700, 860, push), by = lerp(500, G - 120, drop);
  s += bangle(bx, by, 1.3, t);
  s += sfx(t, .45, 1.2, 'ঝনঝন!', 820, G - 330, 8);
  s += bubble(t, S(1), E(1) + .5, ['চুড়ি পরলে আমার', 'হাত চুলকায় রে।'], 90, 520, 760, 330, 960);
  s += xMark(bx, by - 20, pr(t, E(1) - .1, E(1) + .25), 1);
  return s;
});
// 2 Bubu always bare-handed: walks across yard with kolshi; brother watches; wrist callout
add(2, t => {
  const k = ease(pr(t, S(2), E(2) + .3));
  const bx = lerp(900, 640, k);
  let s = setYard(t);
  s += shadow(210, 90) + P('shohelTeen', 210, G, 1.6, t, { head: { look: .8 } });
  s += shadow(bx) + P('bubuYoung', bx, G, 1.75, t, { flip: true, body: { armL: 'hold' }, head: { look: .5 } });
  s += kolshiHip(bx + 40, G - 250);
  s += label(t, S(2), E(2), 'আমার বুবু');
  s += kin(t, M(2, .5), 'খালি হাত', bx, G - 860, { size: 66, until: E(2) + .3, fill: '#fff3c4' });
  return s;
});
// 3 Flashback: dying Amma gives the gold bangles (sepia)
add(3, t => {
  const g = ease(pr(t, M(3, .35), M(3, .8)));
  let s = interiorWall('day') + bed(560);
  s += `<g transform="translate(880 ${G - 218}) rotate(-90)">${P('amma', 0, 0, 1.3, t, { still: true, flip: true, body: { armL: 'reach' }, head: { look: 0 } })}</g>`;
  s += P('bubuYoung', 840, G, 1.6, t, { body: { sit: true, armR: 'reach' }, head: { look: .8, brow: 'sad', mouth: 'tremble' }, flip: true });
  s += bangle(lerp(560, 690, g), lerp(G - 470, G - 430, g), .5, t);
  s = sepia(s);
  s += label(t, S(3), E(3) + .2, 'আম্মার শেষ দিন');
  return cam(s, lerp(1, 1.12, pr(t, S(3), E(3))), 540, G - 450);
}, { dip: true });
// 4 Night: she puts the bangles in the tin box, lid shuts
add(4, t => {
  const fall = ease(pr(t, S(4) + .3, M(4, .45))), lid = 1 - ease(pr(t, M(4, .55), M(4, .75)));
  let s = interiorWall('night') + nightTint(.45) + lampGlow(700, G - 260, t, 600) + lamp(900, G - 40);
  s += mat(560, 520);
  s += P('bubuYoung', 330, G, 1.7, t, { body: { sit: true, armR: on(t, S(4), M(4, .5)) ? 'reach' : 'down' }, head: { look: .7, mouth: 'smile', lid: 'half' } });
  s += trunk(760, G - 10, 1.05, lid, true, t);
  if (fall < 1) s += bangle(lerp(560, 760, fall), lerp(G - 420, G - 190, fall), .6, t);
  s += sfx(t, M(4, .75), M(4, .75) + .7, 'খট!', 800, G - 330, -6);
  s += kin(t, M(4, .2), 'কোনোদিন পরে নাই', W / 2, 330, { size: 64, until: E(4) + .3 });
  return s;
}, { dip: true });
// 5 Admission chance: joy with the letter, then "no money" strike
add(5, t => {
  const sad = t > M(5, .55);
  const jump = sad ? 0 : Math.abs(Math.sin(t * 6)) * 60;
  let s = setYard(t);
  s += shadow(540) + P('shohelTeen', 540, G - jump, 1.8, t, { body: { armR: sad ? 'down' : 'up' }, head: { mouth: sad ? 'sad' : 'shout', brow: sad ? 'sad' : 'surprised', look: 0 } });
  if (!sad) s += letter(540 + 150, G - jump - 900, 1.1);
  s += card(t, S(5) + .2, 190, 420, 700, 220, `<text x="350" y="90" style="font-size:52px;font-weight:800">ঢাকার ভার্সিটি</text><text x="350" y="160" style="font-size:46px;font-weight:700;fill:#2f6b45">চান্স পাইছি!</text>`, '', { until: M(5, .55) });
  s += kin(t, M(5, .55), 'ভর্তি: ৳১২,০০০', W / 2, 520, { size: 76, strike: M(5, .62), until: E(5) + .3 });
  s += kin(t, M(5, .72), 'ঘরে টাকা নাই', W / 2, 680, { size: 64, fill: '#ffc9c0', until: E(5) + .3 });
  return s;
});
// 6 Abba, head low, face-to-face: "পড়া বাদ দে বাপ।"
add(6, t => {
  let s = setYard(t, 'dusk');
  s += piri(330) + P('abba', 330, G - 22, 1.7, t, { body: { sit: true }, head: { look: .7 }, talk: [[M(6, .4), E(6)]] });
  s += shadow(780) + P('shohelTeen', 780, G, 1.75, t, { flip: true, head: { look: .7, brow: 'sad', mouth: t > M(6, .6) ? 'tremble' : 'flat' } });
  s += bubble(t, M(6, .4), E(6) + .3, ['পড়া বাদ দে বাপ।'], 80, 640, 620, 330, 1100);
  return cam(s, lerp(1, 1.08, pr(t, S(6), E(6))), 540, G - 500);
});
// 7–9 Next morning: Bubu presses money in his hand; he asks; she smiles, sends him off
add(7, t => {
  const walk = ease(pr(t, S(7), S(7) + 1.2)), give = ease(pr(t, M(7, .45), M(7, .8)));
  const exit = ease(pr(t, M(9, .5), E(9) + .4));
  const bx = lerp(-150, 380, walk), sx = lerp(720, 1350, exit);
  let s = setYard(t, 'morning');
  s += shadow(bx) + P('bubuYoung', bx, G, 1.75, t, { body: { armR: on(t, M(7, .3), E(7)) || on(t, M(9, 0), M(9, .6)) ? 'reach' : 'down' }, head: { look: .7, mouth: 'smile' }, talk: [[M(9, .1), E(9)]] });
  s += shadow(sx) + P('shohelTeen', sx, G, 1.75, t, { flip: t < M(9, .5), body: { armR: on(t, M(7, .6), E(8)) ? 'reach' : 'down' }, head: { look: .7, brow: t > S(8) ? 'surprised' : 'neutral', mouth: t > M(7, .8) && t < S(8) ? 'shout' : 'flat' }, talk: [[S(8), E(8)]] });
  if (on(t, M(7, .3), E(7) + .6)) s += money(lerp(bx + 200, sx - 190, give), G - 480, .7, '৳');
  s += label(t, S(7), E(7), 'পরদিন সকাল');
  s += kin(t, M(7, .8), '৳১২,০০০', W / 2, 560, { size: 84, fill: '#c9f0b0', until: E(7) + .2 });
  s += bubble(t, S(8), E(8) + .3, ['টাকা কই পাইলা বুবু?'], 260, 620, 720, sx - 40, 1060);
  s += bubble(t, M(9, .05), E(9) + .3, ['তুই যা, পড়।'], 110, 640, 520, 360, 1060);
  return s;
});
// 10 Night: the tin box is empty; iris closes on it
add(10, t => {
  const open = ease(pr(t, S(10) + .2, M(10, .5)));
  let s = interiorWall('night') + nightTint(.5) + lampGlow(560, G - 220, t, 520) + lamp(860, G - 40);
  s += P('shohelTeen', 300, G, 1.7, t, { head: { look: .8, brow: 'sad', mouth: t > M(10, .6) ? 'tremble' : 'flat', tears: t > M(10, .75) } });
  s += trunk(740, G - 10, 1.15, open, false, t);
  s += kin(t, M(10, .55), 'খালি', 740, G - 420, { size: 90, fill: '#fff3c4' });
  const ir = lerp(1400, 520, ease(pr(t, M(10, .6), E(10) + .8)));
  s += `<defs><mask id="ir"><rect width="${W}" height="${H}" fill="#fff"/><circle cx="600" cy="${G - 250}" r="${ir}" fill="#000"/></mask></defs><rect width="${W}" height="${H}" fill="#0a0604" mask="url(#ir)" opacity=".92"/>`;
  return s;
}, { dip: true });
// 11 Twenty years: years roll on a void
add(11, t => {
  const yr = Math.round(lerp(2005, 2025, ease(pr(t, S(11), E(11)))));
  const bn = String(yr).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
  let s = voidBg(t) + lampGlow(540, 960, t, 600);
  s += card(t, S(11) - .1, 290, 760, 500, 360, `<text x="250" y="230" style="font-size:150px;font-weight:800;fill:#7d2430">${bn}</text><rect width="500" height="80" rx="28" fill="#c94a3a"/>`, '');
  s += label(t, S(11), E(11) + .3, 'বিশ বছর পরে');
  return s;
}, { dip: true });
// 12 Wedding: bride on stage, Bubu (older) waits, brother arrives with a red box
add(12, t => {
  const walk = ease(pr(t, S(12) + .2, M(12, .55)));
  const sx = lerp(1300, 860, walk);
  let s = setWedding(t) + sofa(540);
  s += P('bride', 540, G - 220, 1.4, t, { body: { sit: true }, head: { look: 0 } });
  s += shadow(220) + P('bubuOld', 220, G, 1.65, t, { head: { look: .8, mouth: 'smile' } });
  s += shadow(sx) + P('shohelAdult', sx, G, 1.65, t, { flip: true, body: { armR: 'hold', holdBox: true }, head: { look: .7, mouth: 'smile' } });
  if (t > M(12, .6)) s += bangle(sx - 10, G - 330 - ease(pr(t, M(12, .6), E(12))) * 40, .5, t);
  s += label(t, S(12), E(12), 'বুবুর মাইয়ার বিয়া');
  return s;
}, { dip: true });
// 13–15 Puts the bangles on; she pulls away; he holds her hand; she wipes her eyes; walk away + slow fade
add(13, t => {
  const on1 = t > M(13, .2);
  const pull = on(t, M(13, .45), S(14) + .2);
  const hold = t > S(14) && t < M(15, .2);
  const wipe = t > M(15, .2);
  const out = ease(pr(t, E(15) + .3, E(15) + 4.2));
  let s = setWedding(t) + sofa(540) + P('bride', 540, G - 220, 1.4, t, { body: { sit: true }, head: { look: -.3 } });
  let pair = shadow(330) + P('bubuOld', 330, G, 1.7, t, {
    body: { armR: wipe ? 'wipe' : pull ? 'down' : 'reach', bangles: on1 ? 'R' : false },
    head: { look: .8, mouth: wipe ? 'tremble' : 'smile', brow: hold || wipe ? 'sad' : 'neutral', lid: wipe ? 'squeeze' : 'open', tears: t > M(14, .6) }, talk: [[M(13, .45), E(13)]] });
  pair += shadow(760) + P('shohelAdult', 760, G, 1.7, t, { flip: true, body: { armR: wipe && t > E(15) ? 'down' : (hold || !pull) ? 'reach' : 'down' }, head: { look: .8, mouth: 'smile', brow: 'sad' }, talk: [[S(14), E(14)]] });
  if (out > 0) pair = cam(pair, lerp(1, .55, out), 560, G - 900);
  s += pair;
  s += bubble(t, M(13, .45), E(13) + .3, ['চুড়ি পরলে আমার', 'হাত চুলকায় রে।'], 130, 560, 600, 330, 1000);
  s += bubble(t, S(14), E(14) + .3, ['আইজ আর চুলকাইবো না', 'বুবু।'], 250, 560, 700, 760, 1000);
  s += sfx(t, M(13, .2), M(13, .2) + .6, 'টুংটাং', 600, G - 520, 6);
  s = cam(s, lerp(1, 1.18, ease(pr(t, S(13), E(14)))) * lerp(1, 1 / 1.18, out), 560, G - 520);
  const fade = ease(pr(t, E(15) + 1, E(15) + 4.4));
  s += `<rect width="${W}" height="${H}" fill="#000" opacity="${fade}"/>`;
  if (t > E(15) + 4.4) s += `<g opacity="${ease(pr(t, E(15) + 4.4, E(15) + 5))}"><rect x="${W / 2 - 140}" y="${H / 2 - 60}" width="280" height="120" rx="60" fill="#fff"/><text x="${W / 2}" y="${H / 2 + 22}" style="font-size:64px;font-weight:800">শেষ</text></g>`;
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
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><style>text{font-family:'Noto Sans Bengali',sans-serif;text-anchor:middle;fill:#1e140c}.bb{font-size:50px;font-weight:700}.lb{font-size:48px;font-weight:700}</style><rect width="${W}" height="${H}" fill="#000"/>${flt}${body}${vignette}${dip > 0 ? `<rect width="${W}" height="${H}" fill="#000" opacity="${dip}"/>` : ''}</svg>`;
};
window.sceneStarts = () => sc.map(s => [s.a, +s.start.toFixed(2)]);
})();
