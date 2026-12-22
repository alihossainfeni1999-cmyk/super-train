// Scene 1 — Mystery Hook (0-30 s). Also exports the two set-ups that Scene 8 deliberately repeats.
const nightWalk = (t, a, b, x0, x1, z0, z1, o = {}) => { // Rashed walks home through the rain with the saree
  const k = pr(t, a, b), x = lerp(x0, x1, k), ph = (t - a) * (o.speed ?? 6.4);
  return { cam: cam(t, lerp(o.cx0 ?? 900, o.cx1 ?? 1010, ease(k)), lerp(o.cy0 ?? 560, o.cy1 ?? 600, ease(k)), lerp(z0, z1, ease(k))),
    layers: [...setYard('night', t, { train: o.train ? lerp(-100, 3300, pr(t, a - 1, b + 5)) : null }), [.85, yardDoor(0, 'night') + glow(1095, 480, 260, '#ffc66e', .55) + `<circle cx="1095" cy="474" r="11" fill="#ffe9b0" stroke="${INK}" stroke-width="3"/>`],
      [1, splashes(t, 860, 1080)], [1, actor('rashed', { t, x, y: lerp(o.y0 ?? 985, o.y1 ?? 905, k), s: lerp(o.s0 ?? .98, o.s1 ?? .74, k), walk: ph, light: 1, armL: [-36, 104], armR: [36, 104], hold: g('translate(0 78) scale(.62)', SAREE()), face: { yaw: .75, look: [.6, 0], smile: o.smile ?? .15, brow: o.brow ?? -.35, wetFace: 1 } })],],
    grade: [['#6f8fd0', .14]], light: glow(1095, 500, 420, '#ffb45c', .22), over: rain(t) , vig: .62 };
};
const doorway = (t, a, o) => { // seen from inside the dark house: the door opens on Rashed
  const op_ = ep(t, a, a + 1.0), W = 330, w = W * (1 - op_ * .8);
  const L = `<path d="M-400 -300 H2320 V1400 H-400Z M${960 - W} 60 V1010 H${960 + W} V60Z" fill="#17100d" fill-rule="evenodd"/><path d="M${960 - W - 34} 30 H${960 + W + 34} V1010 H${960 + W} V62 H${960 - W} V1010 H${960 - W - 34}Z" fill="#3a2416" stroke="#0d0806" stroke-width="5"/><path d="M${960 - W} 1010 H${960 + W} L${960 + W + 260} 1300 H${960 - W - 260}Z" fill="#6c86b4" opacity="${.24 * op_}"/>`;
  const leaf = (s) => `<path d="M${960 + s * W} 62 L${960 + s * (W - w)} ${62 - 26 * op_} V${1010 + 44 * op_} L${960 + s * W} 1010Z" fill="${s < 0 ? '#2b464e' : '#243c44'}" stroke="#0d0806" stroke-width="5"/>` + (op_ < .6 ? `<path d="M${960 + s * (W - 40)} 120 H${960 + s * (W - w + 40)} V470 H${960 + s * (W - 40)}Z M${960 + s * (W - 40)} 540 H${960 + s * (W - w + 40)} V950 H${960 + s * (W - 40)}Z" fill="none" stroke="#1a2d34" stroke-width="7"/>` : '');
  return { cam: cam(t, 960, lerp(o.y0 ?? 540, o.y1 ?? 500, ep(t, a, a + 5)), lerp(o.z0 ?? 1, o.z1 ?? 1.24, ep(t, a, a + (o.push ?? 5.2)))),
    layers: [[.5, img('yard_night_b')], [.8, rain(t, 80, .45)], [1, glow(960, 90, 700, '#ffbe6a', .5)], [1, actor('rashed', { t, x: 960, y: 1180, s: 2.02, light: 1, noShadow: 1, ...o.pose(t) })], [1, L + leaf(-1) + leaf(1)]], grade: [['#8fa6d8', .16]], vig: .75, bubble: { rashed: o.tip || [960, 322] } };
};
// 1. distant train, long walk home; readable from the very first second
shot(0, 8.4, t => nightWalk(t, 0, 8.8, 300, 860, 1.1, 1.28, { train: true }));
// 2. the door opens: "মা! দেখো..."
shot(8.4, 13.4, t => doorway(t, 8.5, { z0: 1.0, z1: 1.22, pose: t => { const u = ep(t, 9.5, 10.4); return {
  lean: kf(t, [[9.4, 0], [10, 2.5], [12.4, 1]]), tilt: kf(t, [[9.4, 0], [10.3, -4], [11.6, 3], [12.8, 0]]), armL: lerp([-44, 128], [-52, 92], u), armR: lerp([44, 128], [52, 92], u),
  hold: g(`translate(0 ${lerp(98, 58, u)}) scale(${lerp(.72, .82, u)})`, SAREE()),
  face: face(t, 'rashed', { smile: kf(t, [[9, .2], [9.8, .95], [12.6, .9], [13.2, .35]]), browUp: kf(t, [[9.2, 0], [9.9, .9], [12.6, .4]]), brow: -.25, wet: .8, wetFace: 1, look: [kf(t, [[9, 0], [11.2, 0], [12, -.6], [12.8, .55]]), .1] }) }; } }));
// 3. empty room, slow pan from the empty chair to the table
shot(13.4, 18.3, t => { const k = ep(t, 13.4, 18.3); return { cam: cam(t, lerp(620, 850, k), lerp(600, 590, k), lerp(1.12, 1.42, k)),
  layers: [...setRoom('night'), [.92, tableTop(t, { lantern: 1 })], [1, `<path d="M1500 1260 L1290 772 H1560 L2100 1260Z" fill="#8fa9da" opacity=".16"/>`], [1.45, `<path d="M-400 -400 H-90 Q-40 300 -120 1500 H-400Z" fill="#070508"/>`]],
  grade: [['#33406e', .74]], light: glow(1066, 650, 520, '#ffab4d', .62 + wob(t * 6) * .05) + glow(1066, 640, 130, '#ffdf9a', .7), over: dust(t, 14, '#ffd9a0'), vig: .85 }; });
// 4. the old photograph
shot(18.3, 20.8, t => ({ cam: cam(t, 960, 540, lerp(1.04, 1.16, ep(t, 18.1, 21))), layers: [[.3, img('room_b')], [1, `<path d="M-400 838 H2320 V1500 H-400Z" fill="#8f5c33" stroke="${INK}" stroke-width="5"/><path d="M-400 838 H2320 V872 H-400Z" fill="#b97d45"/>` + g('translate(960 850) scale(2.75)', FRAME('mother', t, .05 * wob(t))) + g('translate(520 838) scale(2.1)', GLASSES()) + g('translate(1500 846) scale(2.7)', LANTERN(t))]],
  grade: [['#4a4a70', .6]], light: glow(1500, 730, 900, '#ffab4d', .6 + wob(t * 6) * .05), over: dust(t, 14), vig: .85 }));
// 5. extreme close-up: the envelope
const envelopeShot = (t, a, o = {}) => { const k = ep(t, a, a + 4.6), sway = wob(t * .6, 2) * 1.2; return { cam: cam(t, 960, 520, lerp(1.0, 1.26, k), .6), layers: [[.3, img('room_b')],
  [1, g(`translate(960 ${lerp(640, 540, ep(t, a, a + 1))}) rotate(${sway})`, g('translate(-430 158) scale(.74)', HAND_B('rashed')) + g('translate(430 158) scale(-.74 .74)', HAND_B('rashed')) + ENVELOPE(1) + g('translate(-430 158) scale(.74)', HAND_F('rashed')) + g('translate(430 158) scale(-.74 .74)', HAND_F('rashed')))]],
  grade: [[o.g || '#54507a', o.go ?? .55]], light: glow(1400, 240, 1100, '#ffab4d', .5 + wob(t * 6) * .04), over: dust(t, 12), vig: .8 }; };
shot(20.8, 25.6, t => envelopeShot(t, 20.8));
// 6. his eyes
shot(25.6, 30, t => { const k = ep(t, 25.6, 30); return { cam: cam(t, 960, 540, lerp(1, 1.12, k), .7), layers: [[.3, img('room_b')], [1, g('translate(960 985) scale(4.15)', head('rashed', { t, light: 1, lid: kf(t, [[25.6, .12], [27.2, .3], [27.4, .95], [27.65, .22], [30, .3]]), look: [kf(t, [[25.6, -.7], [26.6, .55], [27.4, .2]]), .55], brow: -kf(t, [[25.6, .5], [28, 1]]), smile: -.5, wet: 1, tears: kf(t, [[26.8, 0], [29.4, .9]]), pitch: .1 }))]],
  grade: [['#6a5a70', .46]], light: glow(1650, 460, 1200, '#ffab4d', .5 + wob(t * 6) * .04), vig: .7 }; }, { fout: 1.1, col: '#ffe9bd' });
