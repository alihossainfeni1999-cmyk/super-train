// Scene 3 — The Promise (60-85 s)
shot(62.3, 69.6, t => dayYard(t, cam(t, 1060, lerp(690, 700, ep(t, 62.3, 69)), lerp(1.3, 1.5, ep(t, 62.3, 69.6))),
  actor('mother', { t, x: 930, y: 960, s: .98, armR: [44, 84], face: face(t, 'mother', { smile: -.1, brow: -.5, yaw: .6, look: [.6, 0], wet: .7 }) }) + actor('rashed', { t, x: 1180, y: 960, s: .98, armL: [-70, 86], face: face(t, 'rashed', { smile: .4, brow: -.3, yaw: -.6, look: [-.6, .1] }) }),
  { hen: 1440, bubble: { rashed: [1180, 540], mother: [930, 575] } }));
