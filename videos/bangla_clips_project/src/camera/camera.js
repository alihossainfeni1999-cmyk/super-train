// 2.5D camera. A shot returns {cam:{x,y,z,r}, layers:[[depth, content], ...]}.
// depth 1 = character plane, <1 = further away (moves and scales less), >1 = nearer than the characters.
const layerMatrix = (cam, d) => {
  const z = 1 + (cam.z - 1) * (d < 1 ? .35 + .65 * d : d), ox = 960 + (cam.x - 960) * d, oy = 540 + (cam.y - 540) * d;
  return { z, tx: 960 - ox * z, ty: 540 - oy * z };
};
// very small hand-held drift keeps long takes alive without being noticed
const drift = (t, a = 1) => [wob(t * .31, 11) * 5 * a, wob(t * .27, 12) * 4 * a];
const cam = (t, x, y, z, a = 1) => { const [dx, dy] = drift(t, a); return { x: x + dx, y: y + dy, z }; };
