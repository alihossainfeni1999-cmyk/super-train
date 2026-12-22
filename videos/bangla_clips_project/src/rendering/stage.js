// DOM compositor: PNG plates stay as pooled <img> elements, live art is SVG. window.frame(t) draws one exact frame.
(function () {
  const root = document.getElementById('v'), pool = {}, svgs = [];
  let z = 0, used, nsvg;
  const el = (cls) => { const d = document.createElement(cls); d.style.cssText = 'position:absolute;left:0;top:0;transform-origin:0 0'; root.appendChild(d); return d; };
  function plate(name, m) {
    let i = 0; while (used.has(name + i)) i++;
    const k = name + i; used.add(k);
    const e = pool[k] || (pool[k] = Object.assign(el('img'), { src: window.PLATE[name] }));
    e.style.width = '2560px'; e.style.height = '1440px'; e.style.display = 'block'; e.style.zIndex = z++;
    e.style.transform = `matrix(${m.z},0,0,${m.z},${m.tx - 320 * m.z},${m.ty - 180 * m.z})`;
    e.style.opacity = m.o ?? 1;
  }
  function vec(s, m, blend) {
    let e = svgs[nsvg]; if (!e) { const h = el('div'); e = svgs[nsvg] = h; }
    nsvg++;
    e.style.display = 'block'; e.style.zIndex = z++; e.style.mixBlendMode = blend || 'normal';
    e.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" style="display:block;overflow:hidden">${m ? `<g transform="matrix(${m.z} 0 0 ${m.z} ${m.tx} ${m.ty})">${s}</g>` : s}</svg>`;
  }
  const VIG = `<defs><radialGradient id="vg" cx=".5" cy=".48" r=".75"><stop offset=".3" stop-color="#1c1108" stop-opacity="0"/><stop offset=".7" stop-color="#1c1108" stop-opacity=".42"/><stop offset="1" stop-color="#120a05" stop-opacity=".86"/></radialGradient></defs>`;
  function draw(sh, t, alpha) {
    const r = sh.fn(t, (t - sh.a) / (sh.b - sh.a));
    const c = r.cam || { x: 960, y: 540, z: 1 };
    for (const [d, s] of r.layers) { if (!s) continue; const m = layerMatrix(c, d); if (s.img) plate(s.img, { ...m, o: s.o }); else vec(s, m); }
    for (const [col, o, mode] of r.grade || []) vec(`<rect width="1920" height="1080" fill="${col}" opacity="${o}"/>`, null, mode || 'multiply');
    if (r.light) vec(r.light, layerMatrix(c, 1), 'screen');
    if (r.over) vec(r.over);
    vec(VIG + `<rect width="1920" height="1080" fill="url(#vg)" opacity="${r.vig ?? .6}"/>`);
    let f = 0, col = sh.col || '#000';
    if (sh.fin) f = Math.max(f, 1 - ep(t, sh.a, sh.a + sh.fin));
    if (sh.fout) f = Math.max(f, ep(t, sh.b - sh.fout, sh.b));
    if (f > 0) vec(`<rect width="1920" height="1080" fill="${t > (sh.a + sh.b) / 2 && sh.colOut || (t < (sh.a + sh.b) / 2 && sh.colIn) || col}" opacity="${f}"/>`);
    if (r.top) vec(r.top);
    return r;
  }
  // dialogue is written in a speech bubble above the speaker; shots give the tail point: bubble: {who: [x, y]} (world space, depth 1)
  const meas = document.createElement('canvas').getContext('2d');
  function bubble(cue, r, t) {
    const at = r.bubble && r.bubble[cue.who]; if (!at) return false;
    const m = layerMatrix(r.cam || { x: 960, y: 540, z: 1 }, r.bd || 1), px = at[0] * m.z + m.tx, py = at[1] * m.z + m.ty, fs = 48;
    meas.font = `700 ${fs}px HL,HS`; const words = cue.t.split(' '), full = meas.measureText(cue.t).width, max = full > 760 ? full / Math.ceil(full / 760) + 90 : 1e9, L = [''];
    for (const w of words) { const n = (L[L.length - 1] + ' ' + w).trim(); if (meas.measureText(n).width > max) L.push(w); else L[L.length - 1] = n; }
    const W = Math.max(...L.map(l => meas.measureText(l).width)) + 72, H = L.length * 62 + 36, x = cl(px, W / 2 + 40, 1880 - W / 2), y = Math.max(H + 50, py - 30), tx = cl(px, x - W / 2 + 50, x + W / 2 - 50);
    const k = ep(t, cue.s, cue.s + .18), sc = .82 + .18 * k;
    vec(`<g opacity="${k * (1 - ep(t, cue.e - .12, cue.e))}" transform="translate(${tx} ${y}) scale(${sc}) translate(${-tx} ${-y})"><path d="M${x - W / 2 + 24} ${y - H} H${x + W / 2 - 24} q24 0 24 24 V${y - 24} q0 24 -24 24 H${tx + 20} L${tx} ${y + 30} L${tx - 20} ${y} H${x - W / 2 + 24} q-24 0 -24 -24 V${y - H + 24} q0 -24 24 -24Z" fill="#fbf4ea" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` + L.map((l, i) => `<text x="${x}" y="${y - H + 66 + i * 62}" style="font:700 ${fs}px HL,HS;fill:#2b1c12">${esc(l)}</text>`).join('') + '</g>');
    return true;
  }
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  window.frame = t => {
    _uid = 0; z = 1; nsvg = 0; used = new Set();
    const sh = SHOTS.find(s => t >= s.a && t < s.b);
    if (!sh) throw new Error('no shot at ' + t);
    const r = draw(sh, t);
    const cue = window.SUBS && window.CUES.find(c => t >= c.s && t < c.e);
    if (cue && !bubble(cue, r, t)) vec((r.subBox ? `<defs><linearGradient id="sbx" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c1109" stop-opacity="0"/><stop offset=".3" stop-color="#1c1109"/></linearGradient></defs><rect y="868" width="1920" height="212" fill="url(#sbx)"/>` : '') + `<text class="sub" x="960" y="1004">${esc(cue.t)}</text>`);
    for (const k in pool) if (!used.has(k)) pool[k].style.display = 'none';
    for (let i = nsvg; i < svgs.length; i++) svgs[i].style.display = 'none';
  };
  window.ready = async () => { // decode every plate before the first frame so nothing pops in late
    for (const n in window.PLATE) { const e = pool[n + '0'] || (pool[n + '0'] = Object.assign(el('img'), { src: window.PLATE[n] })); e.style.display = 'none'; await e.decode(); }
    await Promise.all([...document.fonts].map(f => f.load())); await document.fonts.ready;
  };
})();
