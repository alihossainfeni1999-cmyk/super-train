// Bangla Clips puppet rig. Visual language follows the approved "মুঠি চাল" character sheet
// (rounded heads, ink outline, slim limbs); the rig itself is new: IK arms, walk cycle, chair/floor sitting,
// eyelids, gaze, brows, lip-sync mouth, tears, head turn, back view.
const INK = '#33241a';
const SKIN = '#EAC9A3', SKIN_SH = '#d6ac83';

const CAST = { // LOCKED identities: scenes may change pose and expression only
  rashed:  { L: 238, head: 'rashed', top: '#27437c', topSh: '#1b3160', lower: '#22242e', tw: 72, scale: 1 },
  child:   { L: 176, head: 'child', top: '#e8b53a', topSh: '#c4463a', lower: '#3f6fa8', tw: 62, scale: .78, kid: true }, // childhood only: striped half-sleeve T-shirt, shorts, bare feet
  young:   { L: 220, head: 'young', top: '#c9566b', topSh: '#a33f55', border: '#e8c25a', sari: true, tw: 76, scale: .95 }, // mother in the childhood memory only
  mother:  { L: 214, head: 'mother', top: '#f6f3ea', topSh: '#dcd6c8', border: '#2f5fae', sari: true, tw: 78, scale: .95 },
  rahima:  { L: 220, head: 'rahima', top: '#4b8a57', topSh: '#386c43', border: '#d9b64a', sari: true, tw: 80, scale: .97 },
};
const limb = (d, w, c) => `<path d="${d}" stroke="${INK}" stroke-width="${w + 5}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
function ik(ax, ay, hx, hy, l1, l2, bend) {
  let dx = hx - ax, dy = hy - ay, d = Math.hypot(dx, dy) || 1;
  const m = (l1 + l2) * .998; if (d > m) { hx = ax + dx / d * m; hy = ay + dy / d * m; dx = hx - ax; dy = hy - ay; d = m; }
  const a = Math.acos(cl((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), b = Math.atan2(dy, dx) + a * bend;
  return [ax + Math.cos(b) * l1, ay + Math.sin(b) * l1, hx, hy];
}

// ---------- face ----------
function eye(cx, cy, s, f) {
  const e = cl(1 - f.lid), rx = 17, ry = 13;
  if (e < .14) return `<path d="M${cx - 16} ${cy + 1} Q${cx} ${cy + 10} ${cx + 16} ${cy + 1}" stroke="${INK}" stroke-width="4.2" fill="none" stroke-linecap="round"/>` + (f.lashes ? lashes(cx, cy + 5, s) : '');
  const id = uid('e'), ly = cy - ry + (1 - e) * ry * 1.75, k = cl(1 - ((ly - cy) / ry) ** 2, .12), w = rx * Math.sqrt(k);
  const px = cx + f.look[0] * 7.5, py = cy + 1 + f.look[1] * 5, pr_ = 6.6 * (f.pupil ?? 1);
  return `<clipPath id="${id}"><rect x="${cx - 20}" y="${ly}" width="40" height="40"/></clipPath><g clip-path="url(#${id})"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fffdf8" stroke="${INK}" stroke-width="2.4"/><circle cx="${px}" cy="${py}" r="${pr_}" fill="#1b120c"/><circle cx="${px - 2.4}" cy="${py - 2.6}" r="2" fill="#fff"/>${f.wet > .05 ? `<path d="M${cx - 13} ${cy + 7} Q${cx} ${cy + 15} ${cx + 13} ${cy + 7} Q${cx} ${cy + 10} ${cx - 13} ${cy + 7}Z" fill="#a9d8f5" opacity="${cl(f.wet) * .95}"/>` : ''}</g>`
    + `<path d="M${cx - w - 2} ${ly + 2} Q${cx} ${ly - 5 * e} ${cx + w + 2} ${ly + 2}" stroke="${INK}" stroke-width="4.6" fill="none" stroke-linecap="round"/>` + (f.lashes ? lashes(cx, ly + 6, s) : '')
    + (f.old ? `<path d="M${cx - 13} ${cy + 19} Q${cx} ${cy + 25} ${cx + 13} ${cy + 19}" stroke="#b48b66" stroke-width="2.2" fill="none" stroke-linecap="round"/>` : '');
}
const lashes = (cx, y, s) => [0, 1, 2].map(i => `<path d="M${cx + s * 15} ${y - 2 + i * 4} l${s * 8} ${-4 + i * 2}" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`).join('');
function mouthShape(f, y) {
  const o = cl(f.open), c = f.smile, w = 13 + 3 * Math.abs(c) + (f.wide || 0) * 5 - o * 2, ty = f.tremble ? Math.sin(f.t * 31) * 1.6 * f.tremble : 0;
  const cy = y - c * 3 + ty;
  if (o < .07) return `<path d="M${-w} ${cy - c * 2} Q${ty} ${cy + c * 14} ${w} ${cy - c * 2}" stroke="${INK}" stroke-width="3.8" fill="none" stroke-linecap="round"/>`;
  const up = cy - 3 - o * 3 + c * 3, dn = cy + 5 + o * 17 + c * 2;
  const id = uid('m'), d = `M${-w} ${cy - c * 2} Q0 ${up} ${w} ${cy - c * 2} Q${w * .72} ${dn} 0 ${dn} Q${-w * .72} ${dn} ${-w} ${cy - c * 2}Z`;
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="#5c1f1b"/><g clip-path="url(#${id})"><ellipse cx="0" cy="${dn + 2}" rx="${w * .7}" ry="${4 + o * 5}" fill="#c8685c"/>${o > .35 ? `<rect x="${-w * .7}" y="${up - 2}" width="${w * 1.4}" height="6" fill="#fffaf0"/>` : ''}</g><path d="${d}" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
}
function tearRun(cx, cy, amt, t, seed) {
  if (amt <= .02) return '';
  const len = 74 * cl(amt), p = ((t * .42 + seed) % 1), yy = cy + 13 + len * p;
  return `<path d="M${cx} ${cy + 12} q${seed > .3 ? 4 : -4} ${len * .5} 0 ${len}" stroke="#8ecbf0" stroke-width="5" opacity=".62" fill="none" stroke-linecap="round"/><path d="M${cx} ${yy - 5} q-6 11 0 15 q6 -4 0 -15z" fill="#bfe6ff" stroke="#6fb4df" stroke-width="1.2"/>`;
}

const HEADS = {
  rashed: { w: 170, h: 178, stubble: true, brow: 6.4, browC: INK },
  child: { w: 168, h: 168, brow: 5, browC: INK },
  mother: { round: 90, veil: '#f6f3ea', veilSh: '#dcd6c8', border: '#2f5fae', hair: '#a9a6a3', point: true, lashes: true, old: 1, brow: 3.4, browC: '#8f8a85', glasses: true },
  young: { round: 88, veil: '#c9566b', veilSh: '#a33f55', border: '#e8c25a', hair: '#1c1512', lashes: true, brow: 3.6, browC: '#2a1d16' },
  rahima: { round: 88, veil: '#4b8a57', veilSh: '#386c43', border: '#d9b64a', hair: '#4a4744', lashes: true, old: .45, brow: 4, browC: '#4a4744', nosepin: true },
};
const waveHair = (top, W, back) => { // wavy black hair, scalloped silhouette
  const h = W / 2;
  const crown = `M${-h - 5} ${top + 76} C${-h - 17} ${top + 58} ${-h - 15} ${top + 40} ${-h - 4} ${top + 32} C${-h - 9} ${top + 8} ${-h + 10} ${top - 9} ${-h + 28} ${top - 5} C${-h + 36} ${top - 25} ${-10} ${top - 28} ${-4} ${top - 14} C8 ${top - 31} 44 ${top - 25} 50 ${top - 7} C70 ${top - 12} ${h + 5} ${top + 8} ${h + 2} ${top + 30} C${h + 16} ${top + 42} ${h + 14} ${top + 60} ${h + 5} ${top + 76}`;
  return back ? crown + ` C${h + 10} ${top + 130} ${h - 14} ${top + 152} 46 ${top + 148} Q34 ${top + 162} 18 ${top + 150} Q0 ${top + 164} -18 ${top + 150} Q-34 ${top + 162} -46 ${top + 148} C${-h + 14} ${top + 152} ${-h - 10} ${top + 130} ${-h - 5} ${top + 76}Z`
    : crown + ` L${h - 6} ${top + 74} C${h - 2} ${top + 54} ${h - 16} ${top + 42} ${h - 24} ${top + 34} C${h - 32} ${top + 50} ${h - 52} ${top + 48} 22 ${top + 32} C16 ${top + 50} -8 ${top + 50} -20 ${top + 32} C-28 ${top + 48} -48 ${top + 46} -54 ${top + 38} C${-h + 14} ${top + 46} ${-h + 4} ${top + 58} ${-h + 6} ${top + 74}Z`;
};
function helmetSvg(top) {
  return `<path d="M-93 ${top + 44} C-94 ${top - 34} -50 ${top - 48} 0 ${top - 48} C50 ${top - 48} 94 ${top - 34} 93 ${top + 44} Q0 ${top + 24} -93 ${top + 44}Z" fill="#f3b52f" stroke="${INK}" stroke-width="3.5"/><path d="M-104 ${top + 47} Q0 ${top + 18} 104 ${top + 47} Q0 ${top + 34} -104 ${top + 47}Z" fill="#d8961c" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><path d="M-16 ${top - 47} Q-20 ${top} -18 ${top + 30} M16 ${top - 47} Q20 ${top} 18 ${top + 30}" stroke="#c98a18" stroke-width="3" fill="none"/>`;
}
// chin at y=0. f = expression
function head(key, f0) {
  const H = HEADS[key];
  const f = { t: 0, lid: 0, look: [0, 0], brow: 0, browUp: 0, smile: .5, open: 0, yaw: 0, pitch: 0, wet: 0, tears: 0, tremble: 0, ...f0, lashes: H.lashes, old: H.old };
  const p = [], gid = uid('f'), lx = f.light ?? -1;
  const fx = f.yaw * 20, fy = f.pitch * 11;
  p.push(`<defs><linearGradient id="${gid}" x1="${lx < 0 ? 0 : 1}" y1="0" x2="${lx < 0 ? 1 : 0}" y2=".35"><stop offset="0" stop-color="#f3d6b3"/><stop offset=".55" stop-color="${SKIN}"/><stop offset="1" stop-color="${SKIN_SH}"/></linearGradient></defs>`);
  const skin = SKIN; // flat colour, no shading
  let eyeY, top;
  if (H.round) { // veiled women
    const R = H.round, C = -R, pt = H.point;
    top = -2 * R + 4; eyeY = top + 82;
    const outer = pt ? `M-99 -8 C-108 ${C - 30} -101 ${C - 90} 0 ${C - 124} C101 ${C - 90} 108 ${C - 30} 99 -8` : `M-98 -8 C-108 ${C - 48} -95 ${C - 119} 0 ${C - 121} C95 ${C - 119} 108 ${C - 48} 98 -8`;
    if (f.back) return `<path d="${outer} Q104 26 84 44 Q0 62 -84 44 Q-104 26 -99 -8Z" fill="${H.veil}" stroke="${INK}" stroke-width="3.6"/><path d="M-52 ${C - 60} Q-70 ${C} -56 30 M40 ${C - 74} Q66 ${C} 52 34 M-6 ${C - 80} Q-14 ${C} -8 38" stroke="${H.veilSh}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-84 38 Q0 56 84 38" stroke="${H.border}" stroke-width="7" fill="none"/>`;
    p.push(`<path d="${outer} L84 ${C + 40} L-84 ${C + 40}Z" fill="${H.veilSh}" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>`);
    p.push(`<circle cx="0" cy="${C}" r="${R}" fill="${skin}" stroke="${INK}" stroke-width="3.4"/>`);
    p.push(`<path d="M-84 ${C - 26} C-74 ${C - 84} -34 ${C - 93} 0 ${C - 93} C34 ${C - 93} 74 ${C - 84} 84 ${C - 26} C64 ${C - 62} 30 ${C - 70} 0 ${C - 74} C-30 ${C - 70} -64 ${C - 62} -84 ${C - 26}Z" fill="${H.hair}" stroke="${INK}" stroke-width="2.6"/><path d="M0 ${C - 90} L0 ${C - 74} M-22 ${C - 86} Q-46 ${C - 72} -62 ${C - 56} M22 ${C - 86} Q46 ${C - 72} 62 ${C - 56}" stroke="${key === 'mother' ? '#d5d2cf' : '#75716d'}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`);
    f.veilFront = `<path d="${outer} L87 ${C + 28} C88 ${C - 30} 58 ${C - 74} 0 ${C - 86} C-58 ${C - 74} -88 ${C - 30} -87 ${C + 28} L-99 -8Z" fill="${H.veil}" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/><path d="M89 ${C + 22} C88 ${C - 34} 58 ${C - 79} 0 ${C - 91} C-58 ${C - 79} -88 ${C - 34} -89 ${C + 22}" fill="none" stroke="${H.border}" stroke-width="6.5"/><path d="M-60 ${C - 78} Q-88 ${C - 44} -94 ${C + 20} M40 ${C - 100} Q72 ${C - 80} 86 ${C - 44}" stroke="${H.veilSh}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  } else {
    const W = H.w; top = -H.h; eyeY = top + 88;
    if (f.back) return [-1, 1].map(s => `<ellipse cx="${s * (W / 2 + 1)}" cy="${top + 100}" rx="12" ry="17" fill="${SKIN_SH}" stroke="${INK}" stroke-width="3"/>`).join('') + `<rect x="-60" y="${top + 60}" width="120" height="${H.h - 62}" rx="40" fill="${SKIN_SH}" stroke="${INK}" stroke-width="3.4"/><path d="${waveHair(top, W, 1)}" fill="#17120f" stroke="${INK}" stroke-width="3.4"/><path d="M-50 ${top + 20} q-14 40 0 90 M0 ${top + 4} q10 50 -4 110 M48 ${top + 24} q14 40 2 86" stroke="#3b312b" stroke-width="3" fill="none" stroke-linecap="round"/>` + (f.helmet ? helmetSvg(top) : '');
    for (const s of [-1, 1]) p.push(`<ellipse cx="${s * (W / 2 + 2) - f.yaw * 7}" cy="${top + 104}" rx="12.5" ry="17" fill="${skin}" stroke="${INK}" stroke-width="3"/><path d="M${s * (W / 2 + 3) - f.yaw * 7} ${top + 96} q${s * 5} 6 0 15" stroke="#b58a64" stroke-width="2.4" fill="none"/>`);
    p.push(`<rect x="${-W / 2}" y="${top}" width="${W}" height="${H.h}" rx="66" ry="72" fill="${skin}" stroke="${INK}" stroke-width="3.6"/>`);
    if (H.stubble) { const id = uid('s'); p.push(`<clipPath id="${id}"><rect x="${-W / 2 + 2}" y="${top}" width="${W - 4}" height="${H.h - 2}" rx="64" ry="70"/></clipPath><path clip-path="url(#${id})" d="M${-W / 2} ${top + 92} C${-W / 2 + 12} ${top + 120} ${-46 + fx} ${top + 126} ${-28 + fx} ${top + 133 + fy} Q${fx} ${top + 126 + fy} ${28 + fx} ${top + 133 + fy} C${46 + fx} ${top + 126} ${W / 2 - 12} ${top + 120} ${W / 2} ${top + 92} L${W / 2} 0 L${-W / 2} 0Z" fill="#5b4433" opacity=".29"/>`); }
  }
  const F = [];
  if (H.old) F.push(`<g opacity="${.35 + H.old * .5}" stroke="#b08760" stroke-width="2.3" fill="none" stroke-linecap="round"><path d="M-28 ${eyeY - 44 - f.browUp * 4} Q0 ${eyeY - 51 - f.browUp * 4} 28 ${eyeY - 44 - f.browUp * 4} M-20 ${eyeY - 35 - f.browUp * 4} Q0 ${eyeY - 40 - f.browUp * 4} 20 ${eyeY - 35 - f.browUp * 4}"/><path d="M-58 ${eyeY + 2} l-11 -4 M-58 ${eyeY + 9} l-11 3 M58 ${eyeY + 2} l11 -4 M58 ${eyeY + 9} l11 3"/><path d="M-27 ${eyeY + 38} q-9 13 -3 26 M27 ${eyeY + 38} q9 13 3 26"/></g>`);
  if (f.tears > .05 || f.flush) F.push(`<ellipse cx="-50" cy="${eyeY + 32}" rx="17" ry="10" fill="#e08a72" opacity="${.18 + .3 * cl(f.tears + f.wet * .5)}"/><ellipse cx="50" cy="${eyeY + 32}" rx="17" ry="10" fill="#e08a72" opacity="${.18 + .3 * cl(f.tears + f.wet * .5)}"/>`);
  for (const s of [-1, 1]) {
    const cx = s * 34;
    F.push(eye(cx, eyeY, s, f));
    const by = eyeY - 26 - f.browUp * 8, a = -s * f.brow * 17;
    F.push(`<path d="M${cx - 16} ${by + 2} Q${cx} ${by - 5} ${cx + 16} ${by + 2}" transform="rotate(${a} ${cx} ${by})" stroke="${H.browC}" stroke-width="${H.brow}" fill="none" stroke-linecap="round"/>`);
    F.push(tearRun(cx + s * 4, eyeY, f.tears, f.t, s > 0 ? .55 : .05));
  }
  if (H.glasses && !f.noGlasses) F.push(`<g fill="#dff1ff" fill-opacity=".13" stroke="#4a3424" stroke-width="3.2"><circle cx="-34" cy="${eyeY + 1}" r="25"/><circle cx="34" cy="${eyeY + 1}" r="25"/><path d="M-9 ${eyeY - 1} Q0 ${eyeY - 7} 9 ${eyeY - 1} M-59 ${eyeY} l-20 -6 M59 ${eyeY} l20 -6" fill="none"/></g><path d="M-46 ${eyeY - 10} l9 -8 M22 ${eyeY - 10} l9 -8" stroke="#fff" stroke-width="3" opacity=".6" stroke-linecap="round"/>`);
  F.push(g(`translate(${f.yaw * 6} 0)`, `<path d="M2 ${eyeY + 13} Q-9 ${eyeY + 37} 1 ${eyeY + 40} Q8 ${eyeY + 41} 11 ${eyeY + 36}" stroke="#7d5637" stroke-width="3.2" fill="none" stroke-linecap="round"/>` + (H.nosepin ? `<circle cx="12" cy="${eyeY + 34}" r="2.6" fill="#f4cf4b" stroke="${INK}" stroke-width="1"/>` : '')));
  F.push(mouthShape(f, eyeY + 62));
  if (f.wetFace) for (let i = 0; i < 7; i++) { const x = -56 + rnd(i) * 112, yy = eyeY - 46 + ((rnd(i + 9) * 120 + f.t * (14 + rnd(i) * 16)) % 125); F.push(`<path d="M${x} ${yy - 5} q-4 8 0 10 q4 -2 0 -10z" fill="#d9f0ff" opacity=".8"/>`); }
  p.push(g(`translate(${fx} ${fy})`, F.join('')));
  if (!H.round) {
    if (key === 'child') { const W = H.w; p.push(`<path d="M${-W / 2 - 3} ${top + 72} Q${-W / 2 - 6} ${top - 8} 0 ${top - 10} Q${W / 2 + 6} ${top - 8} ${W / 2 + 3} ${top + 72} L${W / 2 - 4} ${top + 72} Q${W / 2 - 10} ${top + 38} ${W / 2 - 30} ${top + 34} Q10 ${top + 44} -28 ${top + 26} Q${-W / 2 + 6} ${top + 40} ${-W / 2 + 4} ${top + 72}Z" fill="#17120f" stroke="${INK}" stroke-width="3"/>`); }
    else p.push(g(`translate(${f.yaw * 4} ${f.pitch * 3})`, `<path d="${waveHair(top, H.w)}" fill="#17120f" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>`));
    if (f.helmet) p.push(helmetSvg(top));
  } else p.push(f.veilFront);
  return p.join('');
}

// ---------- hands ---------- small round hands, the same at every scale
const BALL = (x, y, r = 10.5) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${SKIN}" stroke="${INK}" stroke-width="3"/>`;

// ---------- body ----------
// o: {t,x,y,s,flip,lean,tilt,sit:'chair'|'floor',walk,back,armL,armR,holdBack,hold,face,vest,seed}
// arms are hand targets in shoulder space (0,0 = neck base, +y down), screen-left is armL
function actor(key, o) {
  const c = CAST[key], t = o.t, sd = (o.seed ?? key.length * 1.7);
  const L = c.L, T = L * .56, tw = c.tw, hip = 0; // torso drawn from hip(0) up to -T
  const br = Math.sin(t * 1.9 + sd) * (o.breath ?? 1); // breathing
  const sh = -T - br * 1.5, w2 = tw / 2;
  const gid = uid('b');
  const defs = `<defs><linearGradient id="${gid}" x1="${(o.light ?? -1) < 0 ? 0 : 1}" x2="${(o.light ?? -1) < 0 ? 1 : 0}"><stop offset=".25" stop-color="${c.top}"/><stop offset="1" stop-color="${c.topSh}"/></linearGradient></defs>`;
  const fill = c.top, legs = [], tor = [];
  const wk = o.walk, legH = L - T;
  let hipY = -legH;
  if (o.sit === 'chair') hipY = -legH * .84;
  if (o.sit === 'floor') hipY = -36;
  if (o.kneel) hipY = -legH * .46;
  let bob = 0;
  // --- lower body, absolute coords with feet at 0
  if (c.sari) {
    if (o.sit === 'floor') ;
    else if (o.sit === 'chair') legs.push(`<ellipse cx="-20" cy="-3" rx="19" ry="7" fill="#6d4a2f" stroke="${INK}" stroke-width="2"/><ellipse cx="22" cy="-3" rx="19" ry="7" fill="#6d4a2f" stroke="${INK}" stroke-width="2"/><path d="M${-w2 - 4} ${hipY - 14} L${w2 + 4} ${hipY - 14} Q${w2 + 22} ${hipY + 6} ${w2 + 17} ${hipY + 34} L${w2 + 10} -9 L${-w2 - 10} -9 L${-w2 - 17} ${hipY + 34} Q${-w2 - 22} ${hipY + 6} ${-w2 - 4} ${hipY - 14}Z" fill="${fill}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/><path d="M${-w2 - 11} -18 L${w2 + 11} -18" stroke="${c.border}" stroke-width="8"/><path d="M${-w2 - 14} ${hipY + 34} Q0 ${hipY + 52} ${w2 + 14} ${hipY + 34} M-14 ${hipY + 48} L-18 -24 M20 ${hipY + 48} L22 -24" stroke="${c.topSh}" stroke-width="3.6" fill="none"/>`);
    else {
      const a = wk != null ? Math.sin(wk) : 0; bob = wk != null ? -Math.abs(Math.cos(wk)) * 4 : 0;
      for (const s of [-1, 1]) legs.push(`<ellipse cx="${s * 22 + s * a * 12}" cy="${-4 - (wk != null ? Math.max(0, s * Math.cos(wk)) * 5 : 0)}" rx="18" ry="7" fill="#6d4a2f" stroke="${INK}" stroke-width="2"/>`);
      legs.push(`<path d="M${-w2 + 2} ${hipY - 12 + bob} L${w2 - 2} ${hipY - 12 + bob} L${w2 + 9 + a * 5} -10 Q0 -4 ${-w2 - 9 + a * 5} -10Z" fill="${fill}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/><path d="M${-w2 - 8 + a * 5} -21 Q0 -15 ${w2 + 8 + a * 5} -21" stroke="${c.border}" stroke-width="8" fill="none"/>` + (o.back ? '' : `<path d="M-6 ${hipY} Q${-10 + a * 8} ${hipY / 2} ${-8 + a * 10} -26 M10 ${hipY} Q${8 + a * 8} ${hipY / 2} ${12 + a * 10} -26" stroke="${c.topSh}" stroke-width="3.6" fill="none"/>`));
    }
  } else {
    const lc = c.kid ? SKIN : c.lower, W = 9, shoe = (x, y, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})"><ellipse cx="3" cy="-5" rx="17" ry="7" fill="${c.kid ? SKIN : '#14100d'}" stroke="${INK}" stroke-width="2"/></g>`;
    if (o.sit === 'chair') for (const s of [-1, 1]) legs.push(limb(`M${s * 17} ${hipY - 4} L${s * 30} ${hipY + 16} L${s * 27} -13`, W, lc) + shoe(s * 27 - 3, 0));
    else if (o.sit === 'floor') ;
    else if (o.kneel) legs.push(limb(`M-15 ${hipY - 6} L-30 -11 L-66 -10`, W, lc) + limb(`M15 ${hipY - 6} L30 -11 L64 -10`, W, lc));
    else {
      const ph = wk ?? 0, amp = wk != null ? 26 * (o.stride ?? 1) : 0, d = o.back ? 0 : 1; bob = wk != null ? -Math.abs(Math.cos(ph)) * 5 : 0;
      for (const s of [-1, 1]) {
        const a = Math.sin(ph + (s > 0 ? Math.PI : 0)), li = wk != null ? Math.max(0, Math.cos(ph + (s > 0 ? Math.PI : 0))) * 20 * (o.stride ?? 1) : 0;
        const fx = s * (wk != null && d ? 7 : 17) + a * amp * d, fy = -12 - li - (d ? 0 : Math.max(0, a) * 9), hx = s * 15, hy = hipY - 6 + bob;
        const [kx, ky, ax, ay] = ik(hx, hy, fx, fy, (legH + 2) * .5, (legH + 2) * .5, wk != null && d ? -1 : -s * .6);
        legs.push(limb(wk == null ? `M${hx} ${hy} L${fx} ${fy}` : `M${hx} ${hy} L${kx} ${ky} L${ax} ${ay}`, W, lc) + shoe(ax - 3, ay + 12, li * .9));
      }
    }
  }
  if (!c.sari && !o.kneel && o.sit !== 'floor') legs.push(o.sit === 'chair' ? `<path d="M${-w2 + 3} ${hipY - 8} H${w2 - 3} L${w2 + 9} ${hipY + 22} H${-w2 - 9}Z" fill="${c.lower}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` : `<path d="M${-w2 + 4} ${hipY - 8 + bob} H${w2 - 4} L${w2 - 3} ${hipY + 24 + bob} H${-w2 + 3}Z" fill="${c.lower}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`);
  // --- torso
  if (c.sari) {
    tor.push(`<path d="M${-w2} 6 L${-w2 + 5} ${sh + 22} Q${-w2 + 5} ${sh} ${-w2 + 24} ${sh} L${w2 - 24} ${sh} Q${w2 - 5} ${sh} ${w2 - 5} ${sh + 22} L${w2} 6 Q0 12 ${-w2} 6Z" fill="${fill}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>`);
    if (!o.back) tor.push(`<path d="M${-w2 + 7} ${sh + 24} Q-6 ${sh + 52} ${w2 - 2} ${-22}" stroke="${c.border}" stroke-width="7.5" fill="none"/><path d="M${-w2 + 12} ${sh + 52} Q-14 ${sh + 78} ${w2 - 22} 2 M${-w2 + 4} ${sh + 88} Q-24 ${-24} -8 2" stroke="${c.topSh}" stroke-width="3.6" fill="none"/>`);
    else tor.push(`<path d="M${w2 - 26} ${sh + 4} L${w2 - 6} 6 M${-w2 + 26} ${sh + 4} L${-w2 + 34} 6" stroke="${c.border}" stroke-width="6"/>`);
  } else {
    tor.push(`<path d="M${-w2 + 2} 8 L${-w2} ${sh + 20} Q${-w2} ${sh} ${-w2 + 20} ${sh} L${w2 - 20} ${sh} Q${w2} ${sh} ${w2} ${sh + 20} L${w2 - 2} 8Z" fill="${fill}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>`);
    if (c.kid) tor.push([.34, .56, .78].map(k => `<path d="M${-w2 + 2} ${sh * (1 - k)} H${w2 - 2}" stroke="${c.topSh}" stroke-width="8"/>`).join('')); else if (!o.back) tor.push(`<path d="M0 ${sh + 16} L0 6" stroke="${c.topSh}" stroke-width="3"/>` + [30, 60, 92, 122].filter(v => v < T).map(v => `<circle cx="0" cy="${sh + v}" r="2.8" fill="#dfe6f3"/>`).join('') + `<path d="M12 ${sh + 44} h18 v20 l-9 5 l-9 -5z" fill="none" stroke="${c.topSh}" stroke-width="2.6"/><path d="M${-w2 + 12} -14 q10 -10 18 -6 M${w2 - 12} -30 q-10 -8 -16 -2" stroke="${c.topSh}" stroke-width="3" fill="none"/>`);
    if (o.vest) tor.push(`<path d="M${-w2 + 1} 4 L${-w2 + 1} ${sh + 18} L${-w2 + 20} ${sh + 1} L-10 ${sh + 60} L-10 5Z M${w2 - 1} 4 L${w2 - 1} ${sh + 18} L${w2 - 20} ${sh + 1} L10 ${sh + 60} L10 5Z" fill="#ef7d2d" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/><path d="M${-w2 + 2} ${-34} H-11 M11 ${-34} H${w2 - 2}" stroke="#f7f3c2" stroke-width="9"/>`);
  }
  const neck = `<path d="M-15 ${sh - 14} L-16 ${sh + 5} Q0 ${sh + 16} 16 ${sh + 5} L15 ${sh - 14}Z" fill="${SKIN_SH}" stroke="${INK}" stroke-width="2.6"/>`;
  const collar = c.kid ? (o.back ? '' : `<path d="M-17 ${sh + 1} Q0 ${sh + 22} 17 ${sh + 1}" fill="${SKIN}" stroke="${c.topSh}" stroke-width="6"/>`) : c.sari || o.back ? '' : `<path d="M-19 ${sh - 3} L0 ${sh + 17} L-15 ${sh + 27} L-29 ${sh + 5}Z M19 ${sh - 3} L0 ${sh + 17} L15 ${sh + 27} L29 ${sh + 5}Z" fill="${c.top}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`;
  // --- arms: one slim sleeve per side, always outside the clothes, ending in a round hand
  const seg = L * .27, AW = 13;
  const arm = (s, tgt, grip) => {
    const ax = s * (w2 - 5), ay = sh + 13; let ex, ey, hx, hy;
    if (!tgt) {
      const k = wk != null ? Math.sin(wk + (s > 0 ? 0 : Math.PI)) * (o.stride ?? 1) * (o.back ? .4 : 1) : 0, out = Math.max(0, k * s), inn = Math.max(0, -k * s);
      const u = s * (.16 + .012 * br + .14 * out), lo = s * (.09 + .22 * out);
      ex = ax + Math.sin(u) * seg; ey = ay + Math.cos(u) * seg; hx = ex + Math.sin(lo) * seg * (1 - .12 * inn); hy = ey + Math.cos(lo) * seg * (1 - .12 * inn);
    } else {
      hx = tgt[0]; hy = sh + tgt[1];
      const nx = ax + s * 11, ny = ay + seg * .9, f = Math.hypot(hx - nx, hy - ny) / seg; // elbow hanging beside the body
      const d = Math.hypot(hx - ax, hy - ay), m = 1.98 * seg; if (d > m) { hx = ax + (hx - ax) / d * m; hy = ay + (hy - ay) / d * m; }
      const A = ik(ax, ay, hx, hy, seg, seg, 1), B = ik(ax, ay, hx, hy, seg, seg, -1), I2 = A[1] > B[1] ? A : B, k = ease(pr(f, .92, 1.12));
      ex = lerp(nx, I2[0], k); ey = lerp(ny, I2[1], k);
    }
    const held = o['hand' + (s < 0 ? 'L' : 'R')], ball = BALL(hx, hy);
    const slv = c.kid ? limb(`M${ex.toFixed(1)} ${ey.toFixed(1)} L${lerp(ex, hx, .9).toFixed(1)} ${lerp(ey, hy, .9).toFixed(1)}`, 7, SKIN) + limb(`M${ax.toFixed(1)} ${ay.toFixed(1)} L${lerp(ax, ex, .8).toFixed(1)} ${lerp(ay, ey, .8).toFixed(1)}`, 15, c.top) : limb(`M${ax.toFixed(1)} ${ay.toFixed(1)} L${ex.toFixed(1)} ${ey.toFixed(1)} L${lerp(ex, hx, .86).toFixed(1)} ${lerp(ey, hy, .86).toFixed(1)}`, AW, c.top);
    return { arm: slv + (held ? g(`translate(${hx} ${hy})`, held) : '') + ball, front: grip === 'under' || grip === 'pinch' ? ball : '' };
  };
  const gripOf = s => o['grip' + (s < 0 ? 'L' : 'R')] || o.grip || (o.hold && (s < 0 ? o.armL : o.armR) ? 'under' : 'relax');
  const AL = arm(-1, o.armL, gripOf(-1)), AR = arm(1, o.armR, gripOf(1));
  const talkBob = (o.face?.open || 0) * 2.2;
  const tilt = (o.tilt || 0) + wob(t * .45, sd) * 1.3 * (o.breath ?? 1) + (o.face?.open || 0) * 1.2 * Math.sin(t * 5 + sd);
  const blinkT = (t + sd * 1.3) % 3.7, bl = blinkT < .2 ? 1 - Math.abs(blinkT / .1 - 1) : 0;
  const fc = { t, light: o.light, back: o.back, ...o.face }; fc.lid = Math.max(fc.lid || 0, bl);
  if (!fc.fixGaze) fc.look = [(fc.look?.[0] || 0) + wob(t * .7, sd + 3) * .12, (fc.look?.[1] || 0) + wob(t * .6, sd + 5) * .08];
  const hd = g(`translate(0 ${sh - 2 - talkBob + br * .4}) rotate(${tilt}) scale(.96)`, head(c.head, fc));
  const hold = o.hold ? g(`translate(0 ${sh})`, o.hold) : '';
  // cross-legged on the ground: wide flat lap, shins crossed in front, feet showing underneath
  const K = w2 + 62, foot = o.vest ? '#14100d' : SKIN, shin = o.vest ? '#5b6178' : SKIN, cloth = c.sari ? c.top : c.lower;
  const lap = o.sit !== 'floor' ? '' : g(`translate(0 ${-hipY})`, `<path d="M${-K} -8 Q${-K + 6} -30 ${-w2 - 6} -40 Q0 -50 ${w2 + 6} -40 Q${K - 6} -30 ${K} -8 Q${K - 4} -2 ${K - 16} -3 Q0 4 ${-K + 16} -3 Q${-K + 4} -2 ${-K} -8Z" fill="${cloth}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>`
    + `<ellipse cx="30" cy="1" rx="19" ry="8" fill="${foot}" stroke="${INK}" stroke-width="2.6"/>` + limb(`M${-K + 20} -13 L16 -3`, 11, shin) + limb(`M${K - 20} -13 L-16 -3`, 11, shin) + `<ellipse cx="-30" cy="1" rx="19" ry="8" fill="${foot}" stroke="${INK}" stroke-width="2.6"/>`);
  const up = o.back
    ? hold + AL.arm + AR.arm + tor.join('') + neck + hd
    : tor.join('') + lap + neck + collar + hd + (o.holdFront ? '' : AL.arm + AR.arm + hold + AL.front + AR.front) + (o.holdFront ? hold + AL.arm + AR.arm : '');
  const s = (o.s ?? 1) * c.scale, shd = o.noShadow ? '' : `<ellipse cx="0" cy="2" rx="${o.sit === 'floor' || o.kneel ? 120 : 66}" ry="12" fill="#1a0f08" opacity=".26"/>`;
  const upper = g(`translate(0 ${hipY + bob}) rotate(${o.lean || 0})`, up);
  return g(`translate(${o.x} ${o.y}) scale(${(o.flip ? -1 : 1) * s} ${s})`, defs + shd + legs.join('') + upper, o.opacity != null ? `opacity="${o.opacity}"` : '');
}
