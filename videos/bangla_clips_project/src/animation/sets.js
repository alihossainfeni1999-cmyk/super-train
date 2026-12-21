// Sets, weather, light and the shot registry shared by every scene file.
const SHOTS = []; // {a,b,fn,fin,fout}
const shot = (a, b, fn, o = {}) => SHOTS.push({ a, b, fn, ...o });
const img = n => ({ img: n });
const LN = id => window.LINES.find(l => l.id === id);
const speaking = (t, who) => { const l = window.LINES.find(l => l.who === who && t >= l.start && t < l.end); if (!l) return 0; const x = (t - l.start) * 24, i = Math.floor(x), m = l.mouth; const v = lerp(m[i] || 0, m[i + 1] || 0, x - i); return v < .1 ? 0 : cl(.12 + v * (.62 + .26 * Math.sin(t * 17))); };
const face = (t, who, o = {}) => ({ ...o, open: Math.max(o.open || 0, speaking(t, who)) });
const NOFACE = {};

const rain = (t, n = 110, o = .5, ang = .16) => { let d = ''; for (let i = 0; i < n; i++) { const sp = 1500 + rnd(i) * 900, l = 34 + rnd(i + 5) * 60, y = ((t * sp + rnd(i + 9) * 1400) % 1400) - 160, x = rnd(i + 3) * 2200 - y * ang; d += `M${x.toFixed(0)} ${y.toFixed(0)}l${(-l * ang).toFixed(1)} ${l.toFixed(0)}`; } return `<path d="${d}" stroke="#bcd3ee" stroke-width="2.4" opacity="${o}" stroke-linecap="round"/>`; };
const splashes = (t, y0, y1, n = 34) => { let s = ''; for (let i = 0; i < n; i++) { const k = (t * 2.3 + rnd(i)) % 1, c = Math.floor(t * 2.3 + rnd(i)), x = -200 + rnd(i * 7 + c) * 2300, y = lerp(y0, y1, rnd(i * 3 + c * 5)); s += `<ellipse cx="${x}" cy="${y}" rx="${4 + 18 * k}" ry="${1.4 + 5 * k}" fill="none" stroke="#a9c3e4" stroke-width="2" opacity="${.6 * (1 - k)}"/>`; } return s; };
const dust = (t, n = 26, c = '#ffeec2') => { let s = ''; for (let i = 0; i < n; i++) { const x = (rnd(i) * 1920 + t * (8 + rnd(i + 2) * 12) + 30 * wob(t * .4, i)) % 1920, y = ((rnd(i + 4) * 1080 - t * (6 + rnd(i) * 9)) % 1080 + 1080) % 1080; s += `<circle cx="${x}" cy="${y}" r="${1.4 + rnd(i + 6) * 3}" fill="${c}" opacity="${(.18 + .3 * Math.abs(wob(t * .6, i + 40))).toFixed(2)}"/>`; } return s; };
const glow = (x, y, r, c, o) => { const i = uid('g'); return `<defs><radialGradient id="${i}"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset=".45" stop-color="${c}" stop-opacity="${o * .38}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs><circle cx="${x}" cy="${y}" r="${r}" fill="url(#${i})"/>`; };
const shaft = (pts, c, o) => { const i = uid('h'); return `<defs><linearGradient id="${i}" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient></defs><path d="${pts}" fill="url(#${i})"/>`; };
const title = (t, a, b, txt, x = 960, y = 540, size = 84, extra = '') => { const k = bump(t, a, b, .7); return k <= 0 ? '' : `<g opacity="${k}" transform="translate(${x} ${y + (1 - ep(t, a, a + .9)) * 16})"><text class="tt" font-size="${size}" fill="#fff6df" ${extra}>${txt}</text></g>`; };
const birds = t => [0, 1, 2, 3].map(i => { const x = 300 + i * 74 + t * 46, y = 190 + i * 26 + wob(t * .5, i) * 14, f = Math.sin(t * 9 + i) * 9; return `<path d="M${x - 15} ${y - f} Q${x - 6} ${y - 5} ${x} ${y} Q${x + 6} ${y - 5} ${x + 15} ${y - f}" stroke="#4d3a2c" stroke-width="3" fill="none" stroke-linecap="round"/>`; }).join('');

// --- composed sets: return arrays of [depth, content]
const setYard = (k, t, o = {}) => {
  const n = k === 'night', L = [[.08, img('sky_' + k)]];
  if (!n) L.push([.12, birds(t)]);
  L.push([.35, img('far_' + k)]);
  if (o.train != null) L.push([.42, trainSvg(t, o.train)]);
  L.push([.85, img('yard_' + k)]);
  return L;
};
const trainSvg = (t, x) => { let s = ''; for (let i = 0; i < 9; i++) s += g(`translate(${x - i * 172} 652)`, `<rect x="0" y="0" width="164" height="54" rx="5" fill="#0b1322"/>` + [0, 1, 2, 3, 4].map(j => `<rect x="${12 + j * 30}" y="13" width="20" height="18" fill="#ffd488" opacity="${.75 + .25 * rnd(i * 5 + j)}"/>`).join('') + `<circle cx="30" cy="56" r="8" fill="#0b1322"/><circle cx="134" cy="56" r="8" fill="#0b1322"/>`); return s + glow(x + 175, 682, 170, '#ffe6ab', .85); };
const yardDoor = (open, k) => { const c = k === 'night' ? ['#3f5a63', '#2d434b'] : ['#3f7f86', '#2c5f66'], w = 79 * (1 - open * .82); return `<path d="M1016 512 h${w} v292 h${-w}z M1174 512 h${-w} v292 h${w}z" fill="${c[0]}" stroke="${INK}" stroke-width="3"/>` + (open < .5 ? `<path d="M1026 530 h${w - 20} v110 h${-w + 20}z M1026 660 h${w - 20} v126 h${-w + 20}z M1164 530 h${-w + 20} v110 h${w - 20}z M1164 660 h${-w + 20} v126 h${w - 20}z" fill="none" stroke="${c[1]}" stroke-width="4"/>` : ''); };
const setRoom = (win, o = {}) => [[.3, g('', '') , 0], [.45, img('win_' + win)], [.92, img('room' + (o.blur ? '_b' : ''))]].slice(1);
const setSite = (t, o = {}) => o.blur ? [[.8, img('site_b')]] : [[.05, img('site_sky')], [.3, img('site_far')], [.55, craneSvg(t)], [.85, img('site_mid')]];
const craneSvg = t => { const a = Math.sin(t * .25) * 110; return `<g stroke="${INK}" stroke-width="3"><path d="M1000 -20 H2200 M1000 26 H2200" stroke="#d99a2b" stroke-width="11"/>${Array.from({ length: 20 }, (_, i) => `<path d="M${1000 + i * 60} -20 L${1030 + i * 60} 26 L${1060 + i * 60} -20" stroke="#d99a2b" stroke-width="4" fill="none"/>`).join('')}<path d="M${1180 + a} 30 V${330}" stroke="#2f3a42" stroke-width="4"/><path d="M${1130 + a} 380 L${1180 + a} 330 L${1230 + a} 380" fill="none"/><rect x="${1110 + a}" y="380" width="140" height="26" fill="#8f969a"/></g>`; };
// objects on mother's table (table top front edge y~690)
const tableTop = (t, o = {}) => (o.lantern ? g('translate(1066 686) scale(.95)', LANTERN(t)) : '') + (o.frame === 0 ? '' : g('translate(930 682) scale(.62)', FRAME(o.frame || 'mother'))) + (o.glasses !== 0 ? g('translate(836 684) scale(.62)', GLASSES()) : '') + (o.saree ? g(`translate(${o.saree[0]} ${o.saree[1]}) scale(.62)`, SAREE()) : '');
