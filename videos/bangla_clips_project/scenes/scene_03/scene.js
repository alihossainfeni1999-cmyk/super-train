// Scene 3 — The Promise (60-85 s)
const promise = (t, z0, z1, a, b) => dayYard(t, cam(t, 1060, lerp(690, 700, ep(t, a, b)), lerp(z0, z1, ep(t, a, b))),
  P(t, 'mother', 930, 960, .98, { armR: [54, 88], face: { smile: .1, brow: -.5, yaw: .6, look: [.6, 0], wet: .7 } }) + P(t, 'rashed', 1180, 960, .98, { armL: [-78, 88], handR: holdBag(), face: { smile: .5, brow: -.3, yaw: -.6, look: [-.6, .1] } }),
  { hen: 1440, bubble: { rashed: tip('rashed', 1180, 960, .98) } });
shot(60, 62.3, t => promise(t, 1.02, 1.08, 60, 62.3));
shot(62.3, 69.6, t => promise(t, 1.3, 1.5, 62.3, 69.6));
shot(69.6, 75.6, t => cu(t, 69.6, 75.6, 'mother', 'yard_gold_b', { armR: [30, 58], face: { smile: kf(t, [[69.6, .3], [70.6, .95], [75, .7]]), brow: -.4, yaw: .3, look: [.4, 0], wet: 1, lid: .15, tears: kf(t, [[73, 0], [75.4, .4]]) }, grade: [['#ffdca6', .3]] }));
// down the village road; he turns once and waves
shot(75.6, 79.8, t => { const k = pr(t, 75.6, 79.8), turn = t > 77.7 && t < 79.1, wk = turn ? null : (t - 75.6) * 7; return { cam: cam(t, 960, 640, lerp(1.08, 1.0, ease(k))), layers: [[.08, img('sky_gold')], [.12, birds(t)], [.35, img('far_gold')], [.85, img('road')], [1, P(t, 'rashed', lerp(960, 1010, k), lerp(1060, 940, k), lerp(1.0, .72, k), { back: !turn, walk: wk, handL: holdBag(), armR: turn ? [116 + 7 * Math.sin(t * 13), -30 - 9 * Math.sin(t * 13)] : undefined, face: { smile: .8 } })]], grade: [['#ffdca6', .3]], light: glow(1480, 400, 800, '#ffd27a', .3), vig: .75 }; });
shot(79.8, 85, t => cu(t, 79.8, 85, 'mother', 'yard_gold_b', { armR: kf(t, [[79.8, [30, 60]], [82, [40, 58]], [83, [44, -30]], [85, [44, -28]]]), face: { smile: kf(t, [[79.8, .8], [82.2, .5], [84, -.2]]), brow: -.8, wet: 1, yaw: .3, look: [.6, 0], lid: .2, tears: ep(t, 80.4, 82.6) }, grade: [['#ffcf96', .4]] }), { fout: .7 });
