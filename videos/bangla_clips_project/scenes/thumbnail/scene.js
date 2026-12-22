// YouTube thumbnail, kept outside the film's timeline: render with `stills <dir> 1000`
shot(1000, 1001, t => ({ cam: cam(0, 960, 540, 1, 0), layers: [[.3, img('win_night')], [.3, img('room_b')],
  [1, `<rect x="-50" y="-50" width="2020" height="1180" fill="#141a48" opacity=".68"/>`],
  [1, glow(540, 520, 900, '#ffb45c', .75) + glow(1400, 700, 760, '#ffd98c', .6)],
  [1, `<path d="M-50 975 H1970 V1130 H-50Z" fill="#8f5c33" stroke="${INK}" stroke-width="7"/><path d="M-50 975 H1970 V1003 H-50Z" fill="#c98a50"/>` + g('translate(1395 1010) scale(2.4)', FRAME('mother', 0, 0))],
  [1, P(0, 'rashed', 540, 1390, 2.75, { noShadow: 1, light: 1, mute: 1, tilt: 4, armL: [-52, 92], armR: [52, 92], hold: g('translate(0 62) scale(.86)', SAREE()), face: { t: 0, light: 1, smile: -.75, brow: -1.2, browUp: .5, wet: 1, wetFace: 1, tears: 1, look: [.55, .1], yaw: .3 } })]],
  grade: [], vig: .3,
  top: `<text x="1385" y="235" style="font:700 215px HL,HS;fill:#ffd93b;paint-order:stroke;stroke:#1a0c06;stroke-width:34px;stroke-linejoin:round">মা… দেখো!</text><g transform="translate(1395 330)"><rect x="-235" y="-52" width="470" height="106" rx="16" fill="#d3271f" stroke="#fff" stroke-width="6"/><text y="28" style="font:700 78px HL,HS;fill:#fff">৬ বছর পর</text></g>` }));
