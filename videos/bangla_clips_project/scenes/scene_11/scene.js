// Scene 11 — Regret (270-285 s)
const HUG = { armL: [-14, 74], armR: [16, 92], hold: g('translate(0 26) scale(.72)', SAREE_HUG()) };
const floorSit = (t, c, o = {}) => inRoom(t, 'night', c, P(t, 'rashed', 880, 1030, 1.3, { sit: 'floor', ...HUG, tilt: 8 + Math.sin(t * 1.3) * 2, face: { ...grief, look: [0, .8], lid: .5, tears: 1 } }), { table: { lantern: 1, glasses: 1, frame: 'mother' }, ...o });
shot(270, 272.8, t => floorSit(t, cam(t, 900, 650, lerp(1.1, 1.2, ep(t, 270, 272.8)))), { fin: .5 });
shot(272.8, 279.9, t => cu(t, 272.8, 279.9, 'rashed', 'room_b', { win: 'night', ...HUG, z1: 1.16, face: { smile: -.7, brow: -1.2, wet: 1, tears: 1, tremble: .7, lid: kf(t, [[272.8, .5], [274, .2], [277.4, .25], [279.6, .9]]), look: [0, kf(t, [[272.8, .7], [274.4, -.2], [279, .4]])] }, grade: [['#6a5f80', .45]], lamp: glow(1500, 560, 1000, '#ffab4d', .5) }));
shot(279.9, 285, t => floorSit(t, cam(t, lerp(900, 960, ep(t, 279.9, 285)), lerp(680, 600, ep(t, 279.9, 285)), lerp(1.42, 1.0, ep(t, 279.9, 285))), { grade: [['#3a4478', lerp(.55, .75, ep(t, 279.9, 285))]] }), { fout: .7 });
