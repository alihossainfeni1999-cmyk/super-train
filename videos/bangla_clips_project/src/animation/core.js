// Deterministic animation helpers: every value is a pure function of time t (seconds).
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, k) => Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * k) : a + (b - a) * k;
const ease = x => { x = cl(x); return x * x * x * (x * (x * 6 - 15) + 10); };
const pr = (t, a, b) => cl((t - a) / (b - a));
const ep = (t, a, b) => ease(pr(t, a, b));
// keyframes: kf(t, [[t0, v0], [t1, v1], ...]) eased; v may be number or array
function kf(t, ks) {
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) if (t < ks[i][0]) return lerp(ks[i - 1][1], ks[i][1], ep(t, ks[i - 1][0], ks[i][0]));
  return ks[ks.length - 1][1];
}
const rnd = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
// smooth 1-D noise in -1..1
const wob = (t, seed = 0) => { const i = Math.floor(t), f = ease(t - i); return lerp(rnd(i + seed * 57), rnd(i + 1 + seed * 57), f) * 2 - 1; };
const bump = (t, a, b, r = .3) => ep(t, a, a + r) * (1 - ep(t, b - r, b));
let _uid = 0;
const uid = p => p + (_uid++);
const g = (tr, s, extra = '') => `<g transform="${tr}" ${extra}>${s}</g>`;
const op = (o, s) => o <= .004 ? '' : o >= .996 ? s : `<g opacity="${o.toFixed(3)}">${s}</g>`;
