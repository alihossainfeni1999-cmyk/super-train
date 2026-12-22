// Staging helpers shared by scenes 2-12. cu's `pan` slides only the far room behind the face (keeps an empty chair or bed out of a shot it contradicts).
const TALL = { rashed: 442, mother: 392, rahima: 402, child: 285, young: 398 }; // feet -> top of head at s = 1
const tip = (k, x, y, s) => [x, y - TALL[k] * s];
const P = (t, k, x, y, s, o = {}) => actor(k, { t, x, y, s, ...o, face: o.mute ? o.face : face(t, k, o.face) }); // mute: picture only, never lip-synced (letter scenes)
const CUP = { rashed: [2.4, 1440], mother: [2.6, 1400], rahima: [2.55, 1410] };
// soft wooden door that closes the room where a far pan would run past the painted wall
const DOORPOST = `<defs><linearGradient id="dpost"><stop offset="0" stop-color="#7d4a2b" stop-opacity="0"/><stop offset=".03" stop-color="#7d4a2b"/><stop offset=".11" stop-color="#7d4a2b"/><stop offset=".14" stop-color="#96603a"/><stop offset="1" stop-color="#96603a"/></linearGradient></defs><rect x="2150" y="-500" width="700" height="2200" fill="url(#dpost)"/>`;
const cu = (t, a, b, k, bg, o = {}) => { const [s, y] = CUP[k], D = o.pan || 0, x = (o.x ?? 960) + D; return { cam: cam(t, 960 + D, 540, lerp(o.z0 ?? 1, o.z1 ?? 1.1, ep(t, a, b)), .6),
  layers: [...(o.win ? [[.3, img('win_' + o.win)]] : []), [.3, img(bg)], ...(D > 1100 ? [[.3, DOORPOST]] : []), ...(o.behind ? [[.6, o.behind]] : []), [1, P(t, k, x, y, s, { noShadow: 1, ...o })]], grade: o.grade || [], light: o.lamp && g(`translate(${D} 0)`, o.lamp), over: o.over, vig: o.vig ?? .75, bubble: { [k]: [x, 385] } }; };
const inRoom = (t, win, c, art, o = {}) => ({ cam: c, layers: [...(o.win2 ? [[.45, img('win_night')], [.45, { img: 'win_gold', o: o.win2 }], [.92, img('room')]] : setRoom(win)), [.92, tableTop(t, { glasses: 0, frame: 'child', ...o.table }) + (win === 'gold' ? '' : glow(...(o.lampAt || [1066, 650]), 640, '#ffc06a', .7 + wob(t * 6) * .05)) + art]], grade: o.grade || (win === 'gold' ? [['#ffe6bf', .25]] : [['#5a6088', .38]]),
  light: o.light ?? (win === 'gold' ? glow(430, 420, 760, '#ffd98c', .32) : glow(...(o.lampAt || [1066, 650]), 620, '#ffab4d', .2)), over: o.over ?? dust(t, 12), vig: o.vig ?? .75, bubble: o.bubble, bd: .92 });
const onSite = (t, c, art, o = {}) => ({ cam: c, layers: [...setSite(t), [1, art]], grade: o.grade || [['#e7d3b4', .25]], light: o.light, over: o.over, vig: o.vig ?? .75, bubble: o.bubble });
const PH = (ui = '', on = 1) => g('rotate(8) translate(0 -14) scale(.17)', PHONE(ui, on));
const SACK = () => `<path d="M-92 34 Q-104 -6 -90 -40 Q0 -56 90 -40 Q104 -6 92 34 Q0 48 -92 34Z" fill="#cfc7b4" stroke="${INK}" stroke-width="3.4"/><path d="M-60 -44 V38 M60 -44 V38" stroke="#a79f8c" stroke-width="4"/><text class="ui" y="8" font-size="26" fill="#7d7564">সিমেন্ট</text>`;
const VEST = { helmet: 1 };
const ENV = () => g('translate(-60 0) scale(.15)', ENVELOPE(1));
// ill in bed: sitting back against a pillow that rests on the headboard, face nearly upright; (x, y) = feet end of the body axis, hidden by the quilt
const PILLOW = (x, y, r, w, h) => g(`translate(${x} ${y}) rotate(${r})`, `<path d="M${-w} ${-h * .8} Q0 ${-h * 1.25} ${w} ${-h * .8} Q${w * 1.09} 0 ${w} ${h * .8} Q0 ${h * 1.2} ${-w} ${h * .8} Q${-w * 1.09} 0 ${-w} ${-h * .8}Z" fill="#fbf7ee" stroke="${INK}" stroke-width="${w > 150 ? 6 : 3.5}" stroke-linejoin="round"/>`);
const lying = (t, x, y, s, f, breath = 1) => g(`translate(${x} ${y}) rotate(34)`, P(t, 'mother', 0, 0, s, { noShadow: 1, breath, tilt: -20, face: f }));
const quilt = t => { const b = Math.sin(t * 1.7) * 3; return `<path d="M1150 852 V756 Q1160 726 1210 ${722 - b} H1340 Q1400 ${716 - b} 1430 ${704 - b} Q1478 ${732 - b} 1508 778 V852Z" fill="#a9473f" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M1156 762 Q1380 756 1456 ${726 - b} M1156 794 Q1400 790 1492 ${758 - b} M1156 826 H1504" stroke="#f2c869" stroke-width="4" stroke-dasharray="16 12" fill="none"/>`; };
const flash = (t, a) => t < a || t > a + .5 ? 0 : (t < a + .09 ? 1 : t < a + .16 ? .2 : .8 * (1 - (t - a - .16) / .34));
const flashes = (t, ...as) => { const v = Math.max(...as.map(a => flash(t, a))); return v > .01 ? `<rect width="1920" height="1080" fill="#cfe0ff" opacity="${(v * .42).toFixed(3)}"/>` : ''; };
