// Scene kit for the comedy series: declarative scenes on top of base.js
const V = (v, t) => typeof v === 'function' ? v(t) : v;
const cv = document.createElement('canvas').getContext('2d');
const tw = (s, size, w = 800) => { cv.font = `${w} ${size}px 'Noto Sans Bengali'`; return cv.measureText(s).width; };
function wrap(s, max, size) {
  const out = []; let l = '';
  for (const w of s.split(' ')) { const n = l ? l + ' ' + w : w; if (l && tw(n, size, 700) > max) { out.push(l); l = w; } else l = n; }
  out.push(l);
  if (out.length > 1 && tw(out.at(-1), size, 700) < max * .3) { const all = wrap(s, max * .8, size); if (all.length === out.length) return all; }
  return out;
}
const N0 = window.N;                  // number of story cues; the ending uses N0+1...
window.SFX = [];
const fx = (n, t, l = -22, cut) => window.SFX.push([n, +t.toFixed(3), l, cut]);
const lvl = t => 0;

// ---------- text ----------
function txt(t, a, s, y, o = {}) {      // big kinetic caption, auto fitted
  const size = Math.min(o.size || 96, (o.max || 980) / tw(s, 1000) * 1000);
  return kin(t, a, s, o.x || W / 2, y, { ...o, size });
}
function bub(t, a, b, s, cx, bottom, tx, ty) {
  if (t < a || t > b) return '';
  const fs = 58, lh = 76, ls = wrap(s, 800, fs), w = Math.max(...ls.map(l => tw(l, fs, 700))) + 100, h = ls.length * lh + 50;
  const x = cl(cx - w / 2, 60, W - 60 - w), y = Math.max(150, bottom - h), mx = x + w / 2, my = y + h / 2, k = back(pr(t, a, a + .18));
  const bx = cl(tx, x + 70, x + w - 80), far = Math.min(1, 130 / Math.max(1, ty - y - h)); tx = lerp(bx, tx, far); ty = lerp(y + h, ty, far);
  return `<g transform="translate(${mx} ${my}) scale(${k}) translate(${-mx} ${-my})"><path d="M${bx - 32} ${y + h - 8} L${tx} ${ty} L${bx + 32} ${y + h - 8}Z" fill="#fff" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="46" fill="#fff" stroke="${INK}" stroke-width="6"/><rect x="${bx - 29}" y="${y + h - 14}" width="58" height="14" fill="#fff"/>${ls.map((l, i) => `<text x="${mx}" y="${y + 80 + i * lh}" style="font-size:${fs}px;font-weight:700">${esc(l)}</text>`).join('')}</g>`;
}
const chip = (x, y, s, c = '#fff', size = 54, f = INK) => { const w = tw(s, size) + 70; return `<g transform="translate(${x} ${y})"><rect x="${-w / 2}" y="${-size * .8}" width="${w}" height="${size * 1.6}" rx="${size * .5}" fill="${c}" stroke="${INK}" stroke-width="5"/><text y="${size * .34}" style="font-size:${size}px;font-weight:800;fill:${f}">${s}</text></g>`; };
const zzz = (x, y, t) => [0, 1, 2].map(i => { const k = (t * .7 + i / 3) % 1; return `<text x="${x + k * 90 + i * 8}" y="${y - k * 230}" style="font-size:${50 + k * 50}px;font-weight:800;fill:#fff;stroke:${INK};stroke-width:8;paint-order:stroke" opacity="${1 - k}">Z</text>`; }).join('');
const popIn = (t, a, x, y, inner, s = 1) => t < a ? '' : `<g transform="translate(${x} ${y}) scale(${back(pr(t, a, a + .28)) * s})">${inner}</g>`;
const qmark = (t, a, x, y, c = '?') => popIn(t, a, x, y + Math.sin(t * 6) * 10, `<text style="font-size:150px;font-weight:800;fill:#ffd93b;stroke:${INK};stroke-width:16;paint-order:stroke">${c}</text>`);

// ---------- actors ----------
const topOf = (k, z, sit) => { const c = window.C[k], h = c.head; return ((sit ? Math.round(c.body.L * .62) : c.body.L) - 18 + (h.veil ? (h.veilPoint ? 216 : 216) : 188)) * c.scale * z; };
function act(o, t, sc, spk) {
  if (o.show && !(t >= o.show[0] && t < (o.show[1] ?? 1e9))) return '';
  let x = V(o.x, t), y = V(o.y, t) ?? G, rot = V(o.rot, t) || 0; const z = V(o.z, t) || 1.75; let mv = 0;
  if (o.in) { const [f, a = sc.start, d = .5] = o.in; const k = pr(t, a, a + d); x = lerp(f, x, ease(k)); mv = k < 1 ? 1 : 0; }
  if (o.out) { const [f, a, d = .6] = o.out; const k = pr(t, a, a + d); x = lerp(x, f, ease(k)); mv = mv || (k > 0 && k < 1 ? 1 : 0); }
  if (mv || V(o.walk, t)) { y -= Math.abs(Math.sin(t * 13)) * 22; rot += Math.sin(t * 13) * 3; }
  if (V(o.jump, t)) y -= Math.abs(Math.sin(t * 9 + hash(o.k + (o.seed || '')))) * 55;
  if (V(o.shake, t)) x += Math.sin(t * 55) * 6;
  const talk = spk.filter(s => s[2] === o.k && (o.sid == null || s[3] === o.sid)).map(s => [s[0], s[1]]), on_ = talk.some(([a, b]) => t >= a && t <= b);
  const r = V(o.r, t), l = V(o.l, t);
  const body = { ...(o.sit ? { sit: true, stick: false } : {}), ...(r ? { armR: r } : on_ && !o.sit && !o.noarm ? { armR: Math.sin(t * 5) > -.2 ? 'reach' : 'chest' } : {}), ...(l ? { armL: l } : {}), ...V(o.bd, t) };
  const head = { ...(V(o.m, t) ? { mouth: V(o.m, t) } : {}), ...(V(o.b, t) ? { brow: V(o.b, t) } : {}), ...(V(o.lid, t) ? { lid: V(o.lid, t) } : {}), ...(o.look != null ? { look: V(o.look, t) } : {}), ...V(o.hd, t) };
  return (o.flat || o.sh === 0 ? '' : shadow(x, 110)) + P(o.k, x, y, z, t, { flip: V(o.flip, t), body, head, talk, rot, seed: o.seed, tm: o.shout ? 'shout' : 'talk', opacity: V(o.op, t), filter: V(o.filter, t) }) + (o.over ? o.over(t, x, y - topOf(o.k, z, o.sit), y) : '');
}

// ---------- sets ----------
const wall2 = (a, b, f) => `<rect width="${W}" height="${G - 120}" fill="${a}"/><rect y="${G - 520}" width="${W}" height="400" fill="${b}"/><path d="M0 ${G - 520}H${W}" stroke="${INK}" stroke-width="5" opacity=".4"/><rect y="${G - 120}" width="${W}" height="${H - G + 120}" fill="${f}"/><path d="M0 ${G - 120}H${W}" stroke="${INK}" stroke-width="5" opacity=".6"/>`;
const winB = (x, y) => `<g transform="translate(${x} ${y})"><rect width="210" height="240" fill="#bfe0ef" stroke="${INK}" stroke-width="6"/><path d="M52 0V240M105 0V240M158 0V240" stroke="#6d7479" stroke-width="7"/></g>`;
const stall = (x, c, it) => `<g transform="translate(${x} ${G - 230})"><rect x="-150" y="-330" width="12" height="330" fill="#7b5634"/><rect x="138" y="-330" width="12" height="330" fill="#7b5634"/><path d="M-185 -330 L-140 -430 H140 L185 -330Z" fill="${c}" stroke="${INK}" stroke-width="5"/>${[-90, 0, 90].map(i => `<path d="M${i * .8} -430 L${i} -330" stroke="#fff" stroke-width="16" opacity=".7"/>`).join('')}<rect x="-165" y="-110" width="330" height="110" fill="#a56b3e" stroke="${INK}" stroke-width="5"/>${it}</g>`;
const veg = c => [-100, -50, 0, 50, 100].map((i, k) => `<circle cx="${i}" cy="${-128 - k % 2 * 14}" r="30" fill="${c[k % c.length]}" stroke="${INK}" stroke-width="4"/>`).join('');
function banyan(x, gy = G - 230) {
  return `<g transform="translate(${x} ${gy})"><path d="M-110 20 Q-60 -200 -90 -520 H90 Q60 -200 120 20Z" fill="#6b4a30" stroke="${INK}" stroke-width="6"/>${[-260, -190, 180, 270].map((i, k) => `<path d="M${i} -520 Q${i + 14} -250 ${i - 6} ${-60 - k * 25}" stroke="#7d5a3b" stroke-width="12" fill="none"/>`).join('')}<g fill="#2f6b3a" stroke="${INK}" stroke-width="6"><ellipse cx="-250" cy="-600" rx="230" ry="160"/><ellipse cx="260" cy="-610" rx="230" ry="160"/><ellipse cx="0" cy="-720" rx="310" ry="200"/></g><g fill="#3d7f48"><ellipse cx="-190" cy="-650" rx="130" ry="70"/><ellipse cx="90" cy="-770" rx="160" ry="80"/><ellipse cx="290" cy="-660" rx="110" ry="60"/></g></g>`;
}
const BG = {
  yard: t => yard(t, 'day'), morning: t => yard(t, 'morning'), dusk: t => yard(t, 'dusk'),
  night: t => setYard(t, 'night') + nightTint(.25), room: t => room(t, 'day'), roomN: t => room(t, 'night') + nightTint(.38), path: t => setPath(t),
  class: t => wall2('#f3e7c4', '#dcc894', '#a88456') + `<g transform="translate(150 480)"><rect width="780" height="430" rx="10" fill="#2f5d46" stroke="#7b5634" stroke-width="22"/><path d="M70 90q90 -40 180 0t180 0M90 340q120 -30 260 0M520 330h160" stroke="#fff" stroke-width="10" fill="none" opacity=".16"/><rect x="60" y="424" width="660" height="22" fill="#9a6538" stroke="#1b130d" stroke-width="4"/></g>`,
  clinic: t => wall2('#d9f0ea', '#a9d6cb', '#c9c2b4') + winB(90, 520) + `<g transform="translate(760 500)"><rect width="220" height="280" fill="#fff" stroke="${INK}" stroke-width="6"/><path d="M110 60v110M55 115h110" stroke="#d1352b" stroke-width="36"/><text x="110" y="245" style="font-size:46px;font-weight:800">ডাক্তার</text></g>`,
  haat: t => sky(t, 'day') + ground('day') + stall(190, '#d1584a', veg(['#e05a3a', '#d1352b'])) + stall(560, '#3f8a5c', veg(['#6fae4e', '#8fc45f'])) + stall(920, '#4a7fc1', veg(['#f2c14e', '#e8a93a'])),
  gach: t => sky(t, 'night') + `<rect y="${G - 300}" width="${W}" height="80" fill="#1f3a2a"/><rect y="${G - 230}" width="${W}" height="600" fill="#4a4334"/>` + banyan(540) + nightTint(.12),
};
const bgOf = (b, t) => typeof b === 'function' ? b(t) : b[0] === '#' ? flat(b, W / 2, 1000, t) : BG[b](t);

// ---------- scene ----------
const lift = (a, b) => ({ start: a, end: b });
function SC(a, o) {
  const says = Object.entries(o.say || {}).map(([i, k]) => { const c = T[i - 1], [key, sid] = [].concat(k); return [c.q, c.qe, key, sid, c.say]; });
  (o.fx || []).forEach(f => fx(...f));
  const s = { a, dip: o.dip };
  (o.k || []).forEach(k => { if (!k[3]?.mute) fx('pop', k[0], -27); });
  s.draw = t => {
    const c = o.cam || {}, z = lerp(c.a ?? 1, c.b ?? 1.05, pr(t, s.start, s.end)) + (c.snap === 0 ? 0 : .05 * (1 - ease(pr(t, s.start, s.start + .28))));
    let g = bgOf(o.bg, t) + (o.u ? o.u(t, s) : '') + (o.a || []).map(p => typeof p === 'function' ? p(t, s) : act(p, t, s, says)).join('') + (o.x ? o.x(t, s) : '');
    const tops = (o.a || []).filter(p => p.k && !p.notop).map(p => (V(p.y, t) ?? G) - topOf(p.k, V(p.z, t) || 1.75, p.sit)), low = Math.min(...tops, o.top ?? 1e9);
    says.forEach(([q, e, key, sid, line], i) => {
      const p = (o.a || []).find(p => p.k === key && (sid == null || p.sid === sid)), nx = says[i + 1]; let hx, hy;
      if (p) { hx = V(p.x, t); hy = (V(p.y, t) ?? G) - topOf(key, V(p.z, t) || 1.75, p.sit); } else { [hx, hy] = o.mouth || [540, 900]; }
      g += bub(t, q - .04, Math.min(e + .45, nx ? nx[0] - .06 : 1e9), line, hx, Math.min(low, hy) - (o.bubUp ?? 80), hx, hy - 12);
    });
    g = cam(g, z, c.x ?? W / 2, c.y ?? 1050);
    (o.k || []).forEach(([at, str, y, p = {}]) => { g += txt(t, at, str, y ?? 330, { until: s.end + 1, ...p }); });
    return g + (o.top_ ? o.top_(t, s) : '');
  };
  sc.push(s);
}

// ---------- animals ----------
function goat(x, y, s, t, o = {}) {
  const w = o.walk ? 1 : 0, L = [-78, -50, 52, 80], hd = (o.nod ? Math.sin(t * 8) * 6 : Math.sin(t * 1.8) * 2) + (o.hr || 0), blink = (t + 1) % 3.3 < .12, tk = o.talk && Math.sin(t * 22) > -.3;
  const leg = L.map((lx, i) => `<path d="M${lx} -100 L${lx + Math.sin(t * 13 + i * 1.7) * 26 * w} 0" stroke="${INK}" stroke-width="22" stroke-linecap="round"/><path d="M${lx} -100 L${lx + Math.sin(t * 13 + i * 1.7) * 26 * w} -4" stroke="${o.c || '#f0e9dc'}" stroke-width="14" stroke-linecap="round"/>${o.watch && i === 3 ? `<g transform="translate(${lx + Math.sin(t * 13 + i * 1.7) * 16 * w} -48)"><rect x="-17" y="-8" width="34" height="16" fill="#222"/><rect x="-19" y="-19" width="38" height="38" rx="9" fill="#222" stroke="#fff" stroke-width="3"/><circle r="8" fill="#5fe38a"/></g>` : ''}`).join('');
  const belly = o.preg ? `<ellipse cx="0" cy="-118" rx="96" ry="56" fill="${o.c || '#f0e9dc'}" stroke="${INK}" stroke-width="5"/>` : '';
  const shirt = o.shirt ? `<path d="M-30 -214 Q30 -222 96 -206 L104 -92 Q30 -76 -36 -90Z" fill="#e0562f" stroke="${INK}" stroke-width="5"/><path d="M34 -94 V-214" stroke="${INK}" stroke-width="4"/><circle cx="46" cy="-180" r="5" fill="#fff"/><circle cx="46" cy="-140" r="5" fill="#fff"/><path d="M84 -212 l34 -2 -10 30z" fill="#f4f1ea" stroke="${INK}" stroke-width="4"/>` : '';
  const bag = o.bag ? `<path d="M96 -214 Q10 -170 -40 -128" stroke="#5a3b22" stroke-width="13" fill="none"/><rect x="-92" y="-160" width="96" height="84" rx="12" fill="#3f6ea8" stroke="${INK}" stroke-width="5"/><path d="M-92 -124 H4" stroke="${INK}" stroke-width="5"/><rect x="-54" y="-132" width="20" height="18" fill="#e8c65a" stroke="${INK}" stroke-width="3"/>` : '';
  const head = `<g transform="translate(122 -236) rotate(${hd})"><path d="M-14 -58 Q-34 -112 -66 -104 Q-40 -92 -34 -48Z" fill="#8d8070" stroke="${INK}" stroke-width="5"/><path d="M14 -60 Q8 -116 -22 -122 Q-4 -100 -8 -56Z" fill="#a3957f" stroke="${INK}" stroke-width="5"/><path d="M-40 -20 q-52 -8 -62 26 q34 14 66 -4z" fill="#d9c7ad" stroke="${INK}" stroke-width="5"/><path d="M-44 -30 Q-36 -72 10 -66 Q48 -58 76 -10 Q92 22 66 34 Q30 48 -10 40 Q-50 26 -44 -30Z" fill="${o.c || '#f0e9dc'}" stroke="${INK}" stroke-width="5"/><path d="M-20 -62 Q6 -72 28 -52 Q10 -30 -14 -34Z" fill="#a9825c"/>${o.beard === 0 ? '' : `<path d="M4 38 Q2 84 24 100 Q38 74 32 38Z" fill="#fff" stroke="${INK}" stroke-width="4"/>`}${blink ? `<path d="M6 -14 q14 8 28 0" stroke="${INK}" stroke-width="5" fill="none"/>` : `<ellipse cx="20" cy="-16" rx="17" ry="15" fill="#fff" stroke="${INK}" stroke-width="4"/><circle cx="${25 + (o.look || 0) * 4}" cy="-14" r="7" fill="#1b130d"/>`}<circle cx="68" cy="2" r="4" fill="${INK}"/>${tk ? `<path d="M30 18 Q56 12 78 16 Q70 46 42 38Z" fill="#6b2b22" stroke="${INK}" stroke-width="4"/><path d="M46 32 q14 -8 22 0" stroke="#e68a8a" stroke-width="7"/>` : `<path d="M36 22 Q56 30 74 18" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>`}${o.glass ? `<circle cx="20" cy="-16" r="25" fill="#fff" fill-opacity=".25" stroke="${INK}" stroke-width="5"/><path d="M-5 -18 L-40 -24" stroke="${INK}" stroke-width="5"/>` : ''}${o.food || ''}</g>`;
  return `<g transform="translate(${x} ${y - (w ? Math.abs(Math.sin(t * 13)) * 10 : 0)}) scale(${(o.flip ? -1 : 1) * s} ${s})"${o.filter ? ` filter="url(#${o.filter})"` : ''}>${leg}<path d="M-104 -196 q-34 -20 -30 -46 q22 6 40 34z" fill="${o.c || '#f0e9dc'}" stroke="${INK}" stroke-width="5"/>${belly}<path d="M-104 -196 Q-20 -224 92 -210 L120 -250 L150 -200 Q124 -160 110 -110 Q40 -78 -90 -94 Q-128 -140 -104 -196Z" fill="${o.c || '#f0e9dc'}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>${o.shirt ? '' : `<path d="M-90 -190 Q-50 -206 -20 -196 Q-20 -150 -60 -140 Q-100 -150 -90 -190Z" fill="#a9825c"/>`}${shirt}${bag}${head}</g>`;
}
function rooster(x, y, s, t, o = {}) {
  const cr = o.crow, hr = cr ? -24 + Math.sin(t * 40) * 3 : Math.sin(t * 5) * 4;
  return `<g transform="translate(${x} ${y - (o.walk ? Math.abs(Math.sin(t * 12)) * 12 : 0)}) scale(${(o.flip ? -1 : 1) * s} ${s}) rotate(${o.rot || 0})"><path d="M-14 -60 L-18 0 l-16 4 m16 -4 l18 6 M18 -60 L20 0 l-14 5 m14 -5 l20 4" stroke="#e2a02c" stroke-width="9" fill="none" stroke-linecap="round"/>${[['#1f5c46', -150, -205], ['#2f8060', -172, -160], ['#7a2a1c', -160, -112], ['#1f5c46', -128, -238]].map(([c, a, b]) => `<path d="M-46 -100 Q${a + 20} ${b - 40} ${a} ${b} Q${a + 56} ${b + 30} -30 -72Z" fill="${c}" stroke="${INK}" stroke-width="4"/>`).join('')}<path d="M-70 -110 Q-40 -60 10 -52 Q66 -56 74 -118 L62 -190 L22 -180 Q10 -130 -70 -110Z" fill="#c4512b" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M-40 -100 Q-4 -118 26 -92 Q0 -62 -40 -100Z" fill="#8a3018" stroke="${INK}" stroke-width="4"/><g transform="rotate(${hr} 46 -160)"><path d="M20 -160 Q14 -222 52 -230 Q92 -226 84 -160 Q52 -140 20 -160Z" fill="#e8933a" stroke="${INK}" stroke-width="5"/><path d="M26 -222 q-6 -34 14 -28 q4 -24 20 -10 q18 -14 18 12 q16 4 4 26 q-28 -14 -56 0z" fill="#d1352b" stroke="${INK}" stroke-width="4"/>${cr ? `<path d="M82 -204 L128 -222 L92 -190 L122 -168 L82 -180Z" fill="#f2c14e" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` : `<path d="M82 -202 L120 -188 L82 -176Z" fill="#f2c14e" stroke="${INK}" stroke-width="4"/>`}<path d="M74 -172 q14 22 0 32 q-14 -10 0 -32z" fill="#d1352b" stroke="${INK}" stroke-width="3"/>${o.sleep ? `<path d="M50 -198 q12 12 24 0" stroke="${INK}" stroke-width="5" fill="none"/>` : `<circle cx="62" cy="-198" r="11" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="${65 + (o.look || 0) * 3}" cy="-197" r="5" fill="#1b130d"/>`}${o.angry ? `<path d="M48 -216 L74 -206" stroke="${INK}" stroke-width="6"/>` : ''}</g></g>`;
}
const crowText = (t, a, b, x = 540, y = 420) => sfx(t, a, b, 'কুক্কুরু কুউউ!', x, y);

// ---------- props ----------
const R = (x, y, s, inner, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${inner}</g>`;
const phoneB = (x, y, s, inner, rot = 0) => R(x, y, s, `<rect x="-190" y="-370" width="380" height="740" rx="46" fill="#1f2328" stroke="${INK}" stroke-width="8"/><rect x="-168" y="-330" width="336" height="660" rx="22" fill="#f4f6f8"/><circle cy="-350" r="7" fill="#555"/>${inner}`, rot);
const router = (x, y, s, on, t = 0) => R(x, y, s, `<path d="M-90 -50 L-120 -210 M90 -50 L120 -210" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><rect x="-150" y="-60" width="300" height="80" rx="18" fill="#f3f3f1" stroke="${INK}" stroke-width="6"/>${[-90, -45, 0, 45].map((i, k) => `<circle cx="${i}" cy="-20" r="11" fill="${on && Math.sin(t * 9 + k * 2) > -.5 ? '#38c95c' : '#6a6f73'}" stroke="${INK}" stroke-width="3"/>`).join('')}${on ? [0, 1, 2].map(i => `<path d="M${-40 - i * 34} ${-250 - i * 26} Q0 ${-300 - i * 46} ${40 + i * 34} ${-250 - i * 26}" stroke="#2f8bd8" stroke-width="13" fill="none" stroke-linecap="round" opacity="${.35 + .65 * (Math.sin(t * 6 - i) > 0)}"/>`).join('') : ''}`);
const paper = (x, y, s, inner, rot = 0, c = '#fdfbf3') => R(x, y, s, `<rect x="-250" y="-330" width="500" height="660" rx="10" fill="${c}" stroke="${INK}" stroke-width="7"/>${inner}`, rot);
const lines = (y0, n, w = 380) => Array.from({ length: n }, (_, i) => `<path d="M${-w / 2} ${y0 + i * 44}h${i === n - 1 ? w * .6 : w}" stroke="#b9b2a2" stroke-width="7"/>`).join('');
const T_ = (x, y, z, s, f = INK, ex = '') => `<text x="${x}" y="${y}" style="font-size:${z}px;font-weight:800;fill:${f};${ex}">${s}</text>`;
const shoe = (x, y, s, flip, c = '#6b3f22') => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})"><path d="M-46 -170 Q-80 -60 -56 60 Q-40 150 10 150 Q62 148 64 70 Q64 0 44 -60 Q34 -130 24 -170 Q-10 -190 -46 -170Z" fill="${c}" stroke="${INK}" stroke-width="7"/><path d="M-40 -160 Q-10 -178 20 -160 Q32 -110 36 -72 Q0 -50 -52 -72 Q-52 -120 -40 -160Z" fill="#2c1a10" stroke="${INK}" stroke-width="5"/><path d="M-30 -30 L30 -40 M-32 0 L36 -10" stroke="#f3e3c2" stroke-width="7"/></g>`;
const sandal = (x, y, s, rot = 0) => R(x, y, s, `<rect x="-90" y="-16" width="180" height="26" rx="13" fill="#3f6ea8" stroke="${INK}" stroke-width="5"/><path d="M-30 -14 Q10 -70 60 -14" fill="none" stroke="#e8c65a" stroke-width="13"/>`, rot);
const parcel = (x, y, s, o = {}) => R(x, y, s, `<rect x="-140" y="-190" width="280" height="190" rx="8" fill="#c99a5b" stroke="${INK}" stroke-width="7"/><rect x="-26" y="-190" width="52" height="190" fill="#e7cf9a" stroke="${INK}" stroke-width="4"/>${o.open ? `<path d="M-140 -190 L-200 -250 M140 -190 L200 -250" stroke="#a97b3f" stroke-width="22"/>` : ''}<path d="M60 -60h56M60 -40h40" stroke="${INK}" stroke-width="6"/>`);
const envel = (x, y, s, rot = 0) => R(x, y, s, `<rect x="-150" y="-95" width="300" height="190" rx="10" fill="#f0dca6" stroke="${INK}" stroke-width="7"/><path d="M-150 -90 L0 30 L150 -90" fill="none" stroke="${INK}" stroke-width="7"/>`, rot);
const tie = sh => `<path d="M-11 ${sh + 4} H11 L6 ${sh + 20} L15 ${sh + 74} L0 ${sh + 92} L-15 ${sh + 74} L-6 ${sh + 20}Z" fill="#d1352b" stroke="${INK}" stroke-width="3"/>`;
const suit = (x, y, s, c = '#8b3a3a') => R(x, y, s, `<path d="M-46 -190 v-36 q0 -16 16 -16 h60 q16 0 16 16 v36" fill="none" stroke="${INK}" stroke-width="14"/><rect x="-140" y="-190" width="280" height="190" rx="22" fill="${c}" stroke="${INK}" stroke-width="7"/><path d="M-84 -190 V0 M84 -190 V0" stroke="#e8c65a" stroke-width="16"/>`);
const bucket = (x, y, s, full = 1) => R(x, y, s, `<path d="M-62 -110 Q0 -200 62 -110" fill="none" stroke="${INK}" stroke-width="7"/><path d="M-70 -110 H70 L50 0 H-50Z" fill="#4a7fc1" stroke="${INK}" stroke-width="6"/><ellipse cy="-110" rx="70" ry="16" fill="${full ? '#9fd8f5' : '#2d4f78'}" stroke="${INK}" stroke-width="5"/>`);
const khat = (x, w = 820) => `<g transform="translate(${x} ${G})"><rect x="${-w / 2}" y="-330" width="34" height="330" rx="8" fill="#7a4d2a" stroke="${INK}" stroke-width="5"/><rect x="${w / 2 - 34}" y="-240" width="34" height="240" rx="8" fill="#7a4d2a" stroke="${INK}" stroke-width="5"/><rect x="${-w / 2 + 10}" y="-170" width="${w - 20}" height="54" fill="#9a6538" stroke="${INK}" stroke-width="5"/><rect x="${-w / 2 + 30}" y="-212" width="${w - 60}" height="46" rx="16" fill="#e9dcc0" stroke="${INK}" stroke-width="5"/><rect x="${-w / 2 + 44}" y="-262" width="190" height="66" rx="28" fill="#fff" stroke="${INK}" stroke-width="5"/></g>`;
function sleeper(k, x, z, t, o = {}) { // lying on khat, head left at x; quilt over the body
  const br = Math.sin(t * 2.4) * 8, hw = window.C[k].scale * z * 95, bx = x + hw + 150, ex = Math.max(bx + 300, x + (window.C[k].body.L + 60) * window.C[k].scale * z + 24);
  return P(k, x + (window.C[k].body.L + 60) * window.C[k].scale * z, G - 262 - 40, z, t, { rot: -90, still: true, head: { lid: 'closed', mouth: 'flat', ...(o.head || {}) }, body: { stick: false } }) + (o.quilt === 0 ? '' : `<path d="M${bx - 190} ${G - 168} Q${bx - 170} ${G - 400 - br} ${bx} ${G - 400 - br} Q${ex - 20} ${G - 390 - br} ${ex} ${G - 150} L${bx - 190} ${G - 150}Z" fill="${o.qc || '#b95a5a'}" stroke="${INK}" stroke-width="6"/>${[0, 1, 2, 3].map(i => `<path d="M${bx - 70 + i * 90} ${G - 385 - br} V${G - 156}" stroke="#f4e3a1" stroke-width="7" stroke-dasharray="20 14"/>`).join('')}`);
}
const chair = (x, s = 1) => R(x, G, s, `<rect x="-130" y="-470" width="260" height="280" rx="20" fill="#8a5a33" stroke="${INK}" stroke-width="7"/><path d="M-80 -450 V-200 M0 -450 V-200 M80 -450 V-200" stroke="#6e4628" stroke-width="10"/><rect x="-150" y="-210" width="300" height="40" rx="10" fill="#9a6538" stroke="${INK}" stroke-width="6"/><path d="M-130 -170 V0 M130 -170 V0" stroke="#6e4628" stroke-width="24"/>`);
const desk = (x, w = 620, h = 270, c = '#a56b3e') => `<g transform="translate(${x} ${G + 20})"><rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" fill="${c}" stroke="${INK}" stroke-width="6"/><rect x="${-w / 2 - 20}" y="${-h - 26}" width="${w + 40}" height="36" rx="8" fill="#c08a54" stroke="${INK}" stroke-width="6"/></g>`;
function ghost(k, x, y, z, t, o = {}) { // someone under a white sheet
  const c = window.C[k], h = (c.body.L + 170) * c.scale * z, w = 150 * z * (c.scale ** .5), wv = i => Math.sin(t * 5 + i) * 8;
  return `<g transform="translate(${x} ${y + Math.sin(t * 3 + x) * 6}) rotate(${o.rot || 0})"${o.op ? ` opacity="${o.op}"` : ''}>${o.op ? '' : [-1, 1].map(s => `<path d="M${s * 22 * z} ${-60 * z} V-6" stroke="#1b130d" stroke-width="${8 * z}"/><ellipse cx="${s * 30 * z}" cy="-5" rx="${20 * z}" ry="${8 * z}" fill="#1b130d"/>`).join('')}${o.stick ? `<path d="M${w * .8} ${-h * .5} L${w * .9} 0" stroke="${INK}" stroke-width="18"/><path d="M${w * .8} ${-h * .5} L${w * .9} 0" stroke="#7a5230" stroke-width="10"/>` : ''}<path d="M${-w * .85} ${-26 * z + wv(0)} Q${-w * .7} ${-h * .5} ${-w * .52} ${-h * .72} Q${-w * .5} ${-h} 0 ${-h} Q${w * .5} ${-h} ${w * .52} ${-h * .72} Q${w * .7} ${-h * .5} ${w * .85} ${-26 * z + wv(1)} Q${w * .6} ${-60 * z} ${w * .42} ${-24 * z + wv(2)} Q${w * .2} ${-60 * z} 0 ${-22 * z + wv(3)} Q${-w * .2} ${-60 * z} ${-w * .42} ${-24 * z} Q${-w * .6} ${-60 * z} ${-w * .85} ${-26 * z + wv(0)}Z" fill="${o.c || '#f7f5ee'}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M${-w * .3} ${-h * .5} Q${-w * .4} ${-h * .3} ${-w * .5} ${-60 * z} M${w * .28} ${-h * .5} Q${w * .3} ${-h * .3} ${w * .4} ${-70 * z}" stroke="#c9c5b6" stroke-width="7" fill="none"/>${[-1, 1].map(s => `<ellipse cx="${s * w * .22}" cy="${-h * .82}" rx="${19 * z * (o.wide || 1)}" ry="${22 * z * (o.wide || 1)}" fill="${o.eye || '#fff'}" stroke="${INK}" stroke-width="6"/>${o.eye ? '' : `<circle cx="${s * w * .22 + (o.look || 0) * 9}" cy="${-h * .82}" r="${8 * z}" fill="#1b130d"/>`}`).join('')}${o.shout ? `<ellipse cy="${-h * .66}" rx="${26 * z}" ry="${30 * z}" fill="#5a2019" stroke="${INK}" stroke-width="6"/>` : ''}${o.glasses ? `<g fill="none" stroke="${INK}" stroke-width="7"><circle cx="${-w * .22}" cy="${-h * .82}" r="${32 * z}"/><circle cx="${w * .22}" cy="${-h * .82}" r="${32 * z}"/></g>` : ''}</g>`;
}
const mosq = (x, y, w, h, t) => { // mosquito net draped from the top
  const q = Array.from({ length: 13 }, (_, i) => `<path d="M${x - w / 2 + i * w / 12} ${y} V${y + h}"/>`).join('') + Array.from({ length: Math.floor(h / 44) }, (_, i) => `<path d="M${x - w / 2} ${y + i * 44} H${x + w / 2}"/>`).join('');
  return `<g><path d="M${x} ${y - 130} L${x - w / 2} ${y} H${x + w / 2}Z" fill="#bfe6dc" fill-opacity=".55" stroke="#4d8f80" stroke-width="6"/><rect x="${x - w / 2}" y="${y}" width="${w}" height="${h + Math.sin(t * 3) * 6}" fill="#bfe6dc" fill-opacity=".38" stroke="#4d8f80" stroke-width="7"/><g stroke="#4d8f80" stroke-width="2.5" opacity=".75">${q}</g></g>`;
};
const saree = (x, y, s, c = '#c8323a') => R(x, y, s, `<rect x="-150" y="-110" width="300" height="220" rx="16" fill="${c}" stroke="${INK}" stroke-width="7"/><path d="M-150 -60 H150 M-150 60 H150" stroke="#f2c14e" stroke-width="18"/>${[-90, -30, 30, 90].map(i => `<circle cx="${i}" r="13" fill="#f2c14e"/>`).join('')}`);
const wclock = (x, y, s, h, m, digital) => R(x, y, s, `<circle r="130" fill="#fff" stroke="${INK}" stroke-width="12"/>${Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${i * 30})" d="M0 -112V-94" stroke="${INK}" stroke-width="8"/>`).join('')}<path transform="rotate(${(h % 12) * 30 + m / 2})" d="M0 12V-62" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><path transform="rotate(${m * 6})" d="M0 12V-94" stroke="#d1352b" stroke-width="10" stroke-linecap="round"/><circle r="10" fill="${INK}"/>`);
const steps = (x, y, s, n) => R(x, y, s, `<rect x="-60" y="-330" width="120" height="660" rx="30" fill="#2a2e35"/><rect x="-220" y="-190" width="440" height="380" rx="70" fill="#15181d" stroke="${INK}" stroke-width="10"/><rect x="-190" y="-160" width="380" height="320" rx="50" fill="#0f2b22"/>${T_(0, 34, Math.min(120, 330 / Math.max(1, tw(n, 1))), n, '#5fe38a')}${T_(0, 110, 52, 'পা', '#fff')}`);
const lota = (x, y, s, rot = 0) => R(x, y, s, `<path d="M-40 -100 H40 L30 -72 Q80 -30 40 0 H-40 Q-80 -30 -30 -72Z" fill="#d8b85a" stroke="${INK}" stroke-width="6"/>`, rot);
const cup = (x, y, s) => R(x, y, s, `<path d="M-60 -90 H60 L46 0 H-46Z" fill="#fff" stroke="${INK}" stroke-width="6"/><path d="M60 -72 q50 4 30 40 q-12 18 -36 14" fill="none" stroke="${INK}" stroke-width="9"/><ellipse cy="-90" rx="60" ry="13" fill="#9a5a2c" stroke="${INK}" stroke-width="5"/>`);
const dish = (x, y, s, kind) => R(x, y, s, `<ellipse rx="150" ry="42" fill="#e6ecef" stroke="${INK}" stroke-width="6"/><ellipse cy="-6" rx="112" ry="27" fill="#f8fafb"/>${{
  polao: `<path d="M-96 -8 Q-70 -92 0 -96 Q70 -92 96 -8 Q0 20 -96 -8Z" fill="#f6e3a1" stroke="${INK}" stroke-width="5"/>${[-50, -10, 34, 10, -26].map((i, k) => `<circle cx="${i}" cy="${-34 - k % 3 * 16}" r="6" fill="#c9782c"/>`).join('')}`,
  biri: `<path d="M-100 -8 Q-74 -104 0 -108 Q74 -104 100 -8 Q0 20 -100 -8Z" fill="#eeb04e" stroke="${INK}" stroke-width="5"/><path d="M-20 -108 q30 -50 66 -14 q10 30 -30 40z" fill="#a95426" stroke="${INK}" stroke-width="5"/><circle cx="-44" cy="-50" r="20" fill="#fff" stroke="${INK}" stroke-width="4"/><circle cx="-44" cy="-50" r="9" fill="#f5b72e"/>`,
  roast: `<path d="M-80 -20 Q-90 -100 0 -100 Q70 -100 78 -40 L120 -64 q22 -4 18 14 q12 14 -10 18 L74 -14 Q0 14 -80 -20Z" fill="#b5642c" stroke="${INK}" stroke-width="6"/><path d="M-40 -76 q26 -14 50 -4" stroke="#f0b070" stroke-width="8" fill="none"/>`,
  payes: `<path d="M-90 -40 Q-80 14 0 14 Q80 14 90 -40Z" fill="#c26c3c" stroke="${INK}" stroke-width="5"/><ellipse cy="-40" rx="90" ry="20" fill="#fff8e4" stroke="${INK}" stroke-width="5"/>`,
  dal: `<path d="M-90 -40 Q-80 14 0 14 Q80 14 90 -40Z" fill="#d8dde0" stroke="${INK}" stroke-width="5"/><ellipse cy="-40" rx="90" ry="20" fill="#e8b93a" stroke="${INK}" stroke-width="5"/>`,
  korola: [-60, 0, 60].map((i, k) => `<path d="M${i - 34} ${-20 - k % 2 * 24} Q${i} ${-82 - k % 2 * 24} ${i + 40} ${-34 - k % 2 * 24} Q${i + 6} ${4 - k % 2 * 24} ${i - 34} ${-20 - k % 2 * 24}Z" fill="#5f9a3e" stroke="${INK}" stroke-width="5"/><path d="M${i - 20} ${-30 - k % 2 * 24} q20 -20 44 -8 M${i - 14} ${-18 - k % 2 * 24} q20 -14 38 -8" stroke="#3a6b22" stroke-width="5" fill="none" stroke-dasharray="7 6"/>`).join(''),
}[kind] || ''}`);
const mic = (x, y, s) => R(x, y, s, `<path d="M0 0 V-420" stroke="${INK}" stroke-width="14"/><ellipse rx="60" ry="14" fill="${INK}"/><rect x="-30" y="-510" width="60" height="96" rx="30" fill="#8d9499" stroke="${INK}" stroke-width="6"/>`);
const horn = (x, y, s, t) => R(x, y, s, `<path d="M-40 -30 L70 -90 V90 L-40 30Z" fill="#b9c0c4" stroke="${INK}" stroke-width="7"/><rect x="-76" y="-30" width="40" height="60" fill="#6b7378" stroke="${INK}" stroke-width="6"/>${[0, 1, 2].map(i => { const k = (t * 2 + i / 3) % 1; return `<path d="M${100 + k * 130} ${-50 - k * 70} Q${130 + k * 160} 0 ${100 + k * 130} ${50 + k * 70}" stroke="#ffd93b" stroke-width="14" fill="none" opacity="${1 - k}"/>`; }).join('')}`);
const sheet = (x, y, w, h) => `<path d="M${x - w / 2} ${y} H${x + w / 2} L${x + w / 2 - 10} ${y + h} q${-w / 8} -24 ${-w / 4} 0 t${-w / 4} 0 t${-w / 4} 0 t${-w / 4 + 20} 0Z" fill="#f7f5ee" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`;
const crowd = (t, y = G - 60, z = 1.05, jump = 1) => [['pola1', 90], ['kone', 250], ['chacha', 420], ['pola2', 600], ['kazi', 770], ['amma', 940], ['boss', 1040]].map(([k, x], i) => P(k, x, y - (jump ? Math.abs(Math.sin(t * 8 + i)) * 26 : 0), z, t, { seed: 'cr' + i, body: { armR: jump && i % 2 ? 'up' : 'down', stick: false }, head: { mouth: jump ? 'grinWhite' : 'flat' } })).join('');
const cashNote = (x, y, s, v, rot = 0) => R(x, y, s, `<rect x="-120" y="-62" width="240" height="124" rx="10" fill="#8cc887" stroke="${INK}" stroke-width="6"/><circle r="40" fill="#d8efd0" stroke="#3f7a3b" stroke-width="4"/>${T_(0, 17, v.length > 3 ? 40 : 50, v, '#2c5a2a')}`, rot);

const cupPrize = (x, y, s, t) => R(x, y, s, `<path d="M-50 -170 q-60 0 -40 50 q10 26 50 30 M50 -170 q60 0 40 50 q-10 26 -50 30" fill="none" stroke="#d99a1c" stroke-width="16"/><path d="M-62 -190 H62 Q58 -70 0 -62 Q-58 -70 -62 -190Z" fill="#f7c52e" stroke="${INK}" stroke-width="6"/><rect x="-12" y="-64" width="24" height="34" fill="#d99a1c"/><rect x="-46" y="-32" width="92" height="32" rx="6" fill="#7a4d2a" stroke="${INK}" stroke-width="5"/>`) + spark(x + 70 * s, y - 190 * s, .8, t);
const specs = (x, y, s, br, rot = 0) => R(x, y, s, `<g fill="#dff1fb" fill-opacity=".75" stroke="${INK}" stroke-width="16"><circle cx="-125" r="100"/><circle cx="125" r="100"/><path d="M-26 -10 Q0 -34 26 -10 M-225 -10 L-290 -50 M225 -10 L290 -50" fill="none"/></g>${br ? `<path d="M-190 -60 L-130 0 L-160 40 L-100 90 M-130 0 L-60 -40 M60 -70 L120 10 L200 -20 M120 10 L100 90" stroke="${INK}" stroke-width="8" fill="none"/>` : `<path d="M-170 -40 L-130 -70 M80 -40 L120 -70" stroke="#fff" stroke-width="16" stroke-linecap="round"/>`}`, rot);
const pencil = (x, y, s, rot) => R(x, y, s, `<path d="M0 0 L-16 -40 V-250 H16 V-40Z" fill="#f2b632" stroke="${INK}" stroke-width="6"/><path d="M0 0 L-7 -18 H7Z" fill="${INK}"/>`, rot);
const kids = (t, xs, o = {}) => xs.map(([k, x], i) => P(k, x, G - 30, 1.6, t, { seed: 'kd' + i, head: { mouth: o.m || 'smile', look: o.look ?? 0, ...(o.hd || {}) }, body: { armR: 'down' } }) + desk(x, 260, 230)).join('');
// last cue: question to the viewer
function ASK(i, bg, lines, actors, extra) {
  SC(i, { bg, a: actors, k: lines.map((l, j) => [S(i) + .1 + j * .45, l, 300 + j * 120, { size: 104 - j * 8, fill: j ? '#ffd93b' : '#fff' }]).concat([[E(i) - 1, 'কমেন্টে লিখেন ↓', 1770, { size: 84, fill: '#ffd93b' }]]), x: extra, fx: [['ding', E(i) - .95, -24]] });
}
// 9:16 cover: big two-line title on top, scene below
function cover(bg, inner, l1, l2, o = {}) {
  const t = o.t || 1.3, z = s => Math.min(190, 1000 / tw(s, 1000) * 1000);
  const line = (s, y, f) => `<text x="540" y="${y}" style="font-size:${z(s)}px;font-weight:800;fill:${f};stroke:#1b130d;stroke-width:34;paint-order:stroke;stroke-linejoin:round">${s}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><style>text{font-family:'Noto Sans Bengali',sans-serif;text-anchor:middle;fill:#1e140c}</style>${flt}${bgOf(bg, t)}${typeof inner === 'function' ? inner(t) : inner}${vignette}${line(l1, 330, '#fff')}${line(l2, 330 + z(l2) * 1.12, '#ffd93b')}</svg>`;
}

// ---------- ending (YouTube: subscribe / Facebook: like, comment, follow) ----------
function ENDING() {
// 64-66 channel name + subscribe
if (!window.FB) add(N0 + 1, t => {
  const nm = S(N0 + 2) - .05, sb = S(N0 + 3), tap = S(N0 + 3) + .42, done = t > tap, out = ease(pr(t, E(N0 + 3) + .6, E(N0 + 3) + 2));
  let s = flat(done ? '#e8a93a' : '#4a86c9', 540, 1150, t);
  [['abba', 170, 1.15], ['chacha', 905, 1.15], [D, 350, 1.2], ['amma', 730, 1.2]].forEach(([k, x, z], i) => { const a = back(pr(t, S(N0 + 1) + .5 + i * .22, S(N0 + 1) + .85 + i * .22)); s += P(k, x, lerp(2500, G - 30, a) - (done ? Math.abs(Math.sin(t * 9 + i)) * 40 : 0), z, t, { body: { stick: false, armR: done ? 'up' : 'down', armL: done ? 'up' : 'down' }, head: { mouth: 'grinWhite' } }); });
  s += P(A, 540, G + 90 - (done ? Math.abs(Math.sin(t * 9 + 2)) * 46 : 0), 1.55, t, { body: { armR: done ? 'up' : 'point', armL: done ? 'up' : 'down' }, head: { mouth: 'grinWhite' }, tm: 'talk', rm: 'grinWhite', talk: [[S(N0 + 1), E(N0 + 3)]] });
  s += kin(t, S(N0 + 1) + .1, 'আরও মজার গল্প চান?', W / 2, 330, { size: 92, until: nm });
  if (t > nm) { const k = back(pr(t, nm, nm + .3)); s += `<g transform="translate(540 400) scale(${k})"><rect x="-420" y="-130" width="840" height="260" rx="56" fill="#fff" stroke="${INK}" stroke-width="8"/><g transform="translate(-326 50) scale(.78)">${window.head({ ...window.C.ami.head, mouth: "grinWhite", id: "lg1" })}</g><text x="75" y="8" style="font-size:98px;font-weight:800;fill:#c9302c">Bangla Clips</text><text x="75" y="80" style="font-size:44px;font-weight:700;fill:#555">@banglaclips-bc</text></g>`; }
  if (t > sb - .1) {
    const k = back(pr(t, sb - .1, sb + .2)) * (t > tap && t < tap + .16 ? .9 : 1), ring = done ? Math.sin(t * 26) * 18 * (1 - pr(t, tap, tap + 1.4)) : 0;
    s += `<g transform="translate(540 690) scale(${k})"><rect x="-350" y="-85" width="700" height="170" rx="85" fill="${done ? '#4b5563' : '#e62117'}" stroke="#fff" stroke-width="9"/><text x="${done ? -40 : 0}" y="28" style="font-size:80px;font-weight:800;fill:#fff">${done ? 'সাবস্ক্রাইবড' : 'সাবস্ক্রাইব'}</text>${done ? `<g transform="translate(262 -44) rotate(${ring})"><path d="M-42 72 Q-32 56 -32 28 Q-32 -6 0 -6 Q32 -6 32 28 Q32 56 42 72Z" fill="#ffd93b" stroke="${INK}" stroke-width="5"/><circle cy="82" r="11" fill="#ffd93b" stroke="${INK}" stroke-width="5"/></g>` : ''}</g>`;
    const h = ease(pr(t, sb, tap)), aw = ease(pr(t, tap + .2, tap + .6));
    if (aw < 1) s += `<g opacity="${1 - aw}" transform="translate(${lerp(980, 690, h)} ${lerp(1050, 715, h)}) scale(1.5)"><path d="M0 0 q14 -12 24 4 l14 40 q30 -6 52 12 q16 20 8 62 l-52 10 q-40 -22 -56 -56 q4 -16 22 -4z" fill="#EAC9A3" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/></g>`;
    s += burst(540, 690, 420, pr(t, tap, tap + .5), '#fff');
  }
  s += `<rect width="${W}" height="${H}" fill="#000" opacity="${out}"/>`;
  const f = ease(pr(t, E(N0 + 3) + 1.6, E(N0 + 3) + 2.1)); if (f > 0) s += `<g opacity="${f}"><rect x="${W / 2 - 140}" y="${H / 2 - 60}" width="280" height="120" rx="60" fill="#fff"/><text x="${W / 2}" y="${H / 2 + 22}" style="font-size:64px;font-weight:800">শেষ</text></g>`;
  return s;
});
// Facebook ending, 64-69: like, comment, follow
else add(N0 + 1, t => {
  const lk = S(N0 + 2) + .2, cm = S(N0 + 3) + .2, nm = S(N0 + 5) - .05, sb = S(N0 + 6), tap = S(N0 + 6) + .42, done = t > tap, out = ease(pr(t, E(N0 + 6) + .6, E(N0 + 6) + 2));
  let s = flat(done ? '#e8a93a' : '#4a86c9', 540, 1150, t);
  [['abba', 170, 1.15], ['chacha', 905, 1.15], [D, 350, 1.2], ['amma', 730, 1.2]].forEach(([k, x, z], i) => { const a = back(pr(t, S(N0 + 1) + .3 + i * .22, S(N0 + 1) + .65 + i * .22)); s += P(k, x, lerp(2500, G - 30, a) - (done ? Math.abs(Math.sin(t * 9 + i)) * 40 : 0), z, t, { body: { stick: false, armR: done ? 'up' : 'down', armL: done ? 'up' : 'down' }, head: { mouth: 'grinWhite' } }); });
  s += P(A, 540, G + 90 - (done ? Math.abs(Math.sin(t * 9 + 2)) * 46 : 0), 1.55, t, { body: { armR: done ? 'up' : 'point', armL: done ? 'up' : 'down' }, head: { mouth: 'grinWhite' }, tm: 'talk', rm: 'grinWhite', talk: [[S(N0 + 1), E(N0 + 6)]] });
  s += kin(t, S(N0 + 1) + .05, 'গল্পটা ভালো লাগছে?', W / 2, 350, { size: 92, until: nm });
  if (t > nm) s += `<g transform="translate(540 350) scale(${back(pr(t, nm, nm + .3))})"><rect x="-420" y="-125" width="840" height="230" rx="56" fill="#fff" stroke="${INK}" stroke-width="8"/><g transform="translate(-326 50) scale(.78)">${window.head({ ...window.C.ami.head, mouth: "grinWhite", id: "lg2" })}</g><text x="75" y="4" style="font-size:98px;font-weight:800;fill:#1d5fd1">Bangla Clips</text><text x="75" y="72" style="font-size:46px;font-weight:700;fill:#555">বাংলা ক্লিপস</text></g>`;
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
  const f = ease(pr(t, E(N0 + 6) + 1.6, E(N0 + 6) + 2.1)); if (f > 0) s += `<g opacity="${f}"><rect x="${W / 2 - 140}" y="${H / 2 - 60}" width="280" height="120" rx="60" fill="#fff"/><text x="${W / 2}" y="${H / 2 + 22}" style="font-size:64px;font-weight:800">শেষ</text></g>`;
  return s;
});
if (window.FB) { fx('pop', S(N0 + 2) + .2, -20); fx('pop', S(N0 + 3) + .2, -20); fx('pop', S(N0 + 5), -20); fx('click', S(N0 + 6) + .42, -23); fx('bell', S(N0 + 6) + .5, -20); }
else { fx('pop', S(N0 + 2), -20); fx('click', S(N0 + 3) + .42, -23); fx('bell', S(N0 + 3) + .5, -20); }
}

const NAME = `<g opacity=".85"><rect x="36" y="52" width="300" height="64" rx="32" fill="#1b130d" opacity=".7"/><text x="186" y="97" style="font-size:38px;font-weight:700;fill:#fff">Bangla Clips</text></g>`;
window.DUR = DUR;
function finish() {
  ENDING();
  sc.sort((a, b) => a.a - b.a);
  sc.forEach((s, i) => { s.start = i === 0 ? 0 : S(s.a) - .1; });
  sc.forEach((s, i) => { s.end = i < sc.length - 1 ? sc[i + 1].start : DUR; });
}
window.frame = function (t) {
  const i = sc.findIndex(s => t >= s.start && t < s.end), s = sc[i < 0 ? sc.length - 1 : i], nx = sc[sc.indexOf(s) + 1];
  let dip = 0;
  if (s.dip) dip = 1 - pr(t, s.start, s.start + .2);
  if (nx && nx.dip) dip = Math.max(dip, pr(t, nx.start - .15, nx.start));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><style>text{font-family:'Noto Sans Bengali',sans-serif;text-anchor:middle;fill:#1e140c}.bb{font-size:50px;font-weight:700}.lb{font-size:48px;font-weight:700}</style><rect width="${W}" height="${H}" fill="#000"/>${flt}${s.draw(t)}${vignette}${t < S(N0 + 1) - .1 ? NAME : ''}${dip > 0 ? `<rect width="${W}" height="${H}" fill="#000" opacity="${dip}"/>` : ''}</svg>`;
};
