// Motion-graphic scene changes for the vertical cut, built from the story's own objects. TR.name(p, A, B, t) styles the outgoing/incoming
// pictures (A, B are the two layer elements) and returns SVG (1080x1920) drawn above them. p runs 0..1; the picture must be fully swapped at 1.
(() => {
  const W = 1080, H = 1920, K = '#33241a', c = x => Math.max(0, Math.min(1, x)), io = x => { x = c(x); return x * x * x * (x * (x * 6 - 15) + 10); }, out = x => 1 - Math.pow(1 - c(x), 3), inn = x => Math.pow(c(x), 3), r = (p, a, b) => (p - a) / (b - a), rnd = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
  const seq = n => Array.from({ length: n }, (_, i) => i), B_ON = (B, on) => { B.style.visibility = on ? 'visible' : 'hidden'; };
  const dust = (p, n, x, y, R, col, seed = 0) => seq(n).map(i => { const a = rnd(i + seed) * 6.28, d = R * (.25 + .9 * rnd(i + seed + 50)) * out(p), s = (5 + 13 * rnd(i + seed + 90)) * Math.sin(Math.PI * c(p)); return `<circle cx="${x + Math.cos(a) * d}" cy="${y + Math.sin(a) * d}" r="${Math.max(0, s)}" fill="${col}" opacity=".9"/>`; }).join('');
  window.TR = {
    // the front door swings shut on his smile, then opens on the empty room
    doors(p, A, B) {
      const open = p < .46 ? io(r(p, 0, .42)) : 1 - io(r(p, .54, 1)); B_ON(B, p >= .5); B.style.transform = `scale(${1.14 - .14 * io(r(p, .5, 1))})`; A.style.transform = `scale(${1 + .1 * io(r(p, 0, .5))})`;
      const leaf = `<rect x="-30" width="572" height="${H}" fill="#2c7f86"/><rect x="-30" width="572" height="${H}" fill="none" stroke="${K}" stroke-width="12"/>` + [[70, 520], [690, 560], [1350, 480]].map(([y, h]) => `<rect x="70" y="${y}" width="390" height="${h}" fill="#256d74" stroke="${K}" stroke-width="9"/><path d="M84 ${y + h - 14}V${y + 14}H446" fill="none" stroke="#4aa3a8" stroke-width="9" opacity=".7"/>`).join('') + `<circle cx="497" cy="965" r="25" fill="#e0a93b" stroke="${K}" stroke-width="8"/><path d="M497 990v64" stroke="#e0a93b" stroke-width="13"/>`;
      const sh = (1 - open) * .55, one = `<g transform="scale(${open} 1)">${leaf}<rect x="-30" width="572" height="${H}" fill="#120a05" opacity="${sh}"/></g>`;
      const gap = p < .5 ? '' : `<rect x="${W * open / 2 - 60}" width="${Math.max(0, W - W * open) + 120}" height="${H}" fill="url(#gl)" opacity="${.65 * (1 - io(r(p, .55, 1)))}"/>`;
      return open < .002 ? '' : `<defs><linearGradient id="gl"><stop stop-color="#ffd58a" stop-opacity="0"/><stop offset=".5" stop-color="#ffd58a"/><stop offset="1" stop-color="#ffd58a" stop-opacity="0"/></linearGradient></defs>${gap}${one}<g transform="translate(${W} 0) scale(-1 1)">${one}</g>`;
    },
    // push into the framed photograph on the table
    zoom(p, A, B) { const k = io(p); A.style.transformOrigin = '502px 1008px'; A.style.transform = `scale(${1 + 1.9 * k})`; B_ON(B, p > .3); B.style.transformOrigin = '540px 870px'; B.style.transform = `scale(${.8 + .2 * k})`; B.style.opacity = io(r(p, .34, .74)); B.style.clipPath = `inset(${(1 - k) * 12}% ${(1 - k) * 14}%)`; return ''; },
    // the memory opens out of her photograph
    iris(p, A, B) {
      const R = 1280 * (p < .3 ? .16 * out(p / .3) : .16 + .84 * io(r(p, .3, 1))), x = 540, y = 800; B_ON(B, 1); B.style.clipPath = `circle(${R}px at ${x}px ${y}px)`; B.style.transformOrigin = `${x}px ${y}px`; B.style.transform = `scale(${1.3 - .3 * io(p)})`; A.style.transformOrigin = `${x}px ${y}px`; A.style.transform = `scale(${1 + .12 * io(p)})`;
      return [[0, 34, '#fff3d6'], [38, 20, '#f2b84b'], [74, 12, '#c8452f']].map(([d, w, col]) => `<circle cx="${x}" cy="${y}" r="${R + d * (1 + p)}" fill="none" stroke="${col}" stroke-width="${w}"/>`).join('') + seq(16).map(i => { const a = i / 16 * 6.283 + p * 1.6, q = R + 135 + 60 * p; return `<g transform="translate(${x + Math.cos(a) * q} ${y + Math.sin(a) * q}) rotate(${a * 57.3 + 90})"><path d="M0 -34C20 -14 18 14 0 26C-18 14 -20 -14 0 -34Z" fill="${i % 2 ? '#f2b84b' : '#e2603f'}" stroke="${K}" stroke-width="4"/></g>`; }).join('') + dust(p, 26, x, y, 1150, '#ffe3a0');
    },
    // the red saree he has just promised sweeps across the screen
    saree(p, A, B, t) {
      const L = 1900, x = -L - 160 + (L + W + 360) * (p * .72 + .28 * io(p)), mid = p >= .5, pts = (o, ph) => seq(25).map(i => { const y = -40 + i * 84; return [x + o + 58 * Math.sin(y / 210 + p * 9 + ph) + (y - 960) * -.13, y]; });
      B_ON(B, mid); A.style.transform = `translateX(${90 * io(p * 2)}px)`; B.style.transform = `translateX(${-90 * (1 - io(r(p, .5, 1)))}px)`;
      const line = (o, ph) => 'M' + pts(o, ph).map(q => q.map(v => v.toFixed(1)).join(' ')).join('L'), band = (a, b, col, st = '') => `<path d="${line(a, 0)}L${pts(b, 0).reverse().map(q => q.map(v => v.toFixed(1)).join(' ')).join('L')}Z" fill="${col}" ${st}/>`;
      const edge = (o, dir) => band(o, o + dir * 120, '#e9b13c', `stroke="${K}" stroke-width="7"`) + seq(24).map(i => { const q = pts(o + dir * 60, 0)[i]; return `<path d="M${q[0]} ${q[1] + 10}l27 32l-27 32l-27 -32Z" fill="#a9181f"/>`; }).join('') + `<path d="${line(o + dir * 146, 0)}" fill="none" stroke="#f6d271" stroke-width="10"/>`;
      return band(0, L, '#c9232b', `stroke="${K}" stroke-width="12"`) + seq(8).map(i => `<path d="${line(260 + i * 190, i * .5)}" fill="none" stroke="${i % 2 ? '#e4484a' : '#981820'}" stroke-width="${i % 2 ? 26 : 40}" opacity=".55"/>`).join('') + seq(8).map(i => pts(230 + i * 200, 0).map((q, j) => (i + j) % 2 ? `<circle cx="${q[0]}" cy="${q[1]}" r="12" fill="#f3c04d"/>` : '').join('')).join('') + edge(0, 1) + edge(L, -1);
    },
    // the call leaves her window and reaches his site
    slide(p, A, B) {
      const k = io(p), x = W * (1 - k), s = 150 * Math.sin(Math.PI * k); B_ON(B, k > .001); A.style.transform = `translateX(${-420 * k}px)`; B.style.transform = `translateX(${300 * (1 - k)}px)`; const ox = 300 * (1 - k);
      B.style.clipPath = `polygon(${x + s - ox}px 0, 1500px 0, 1500px ${H}px, ${x - s - ox}px ${H}px)`;
      const bar = (o, w, col) => `<path d="M${x + s + o} 0h${w}L${x - s + o + w} ${H}h${-w}Z" fill="${col}"/>`, on = Math.sin(Math.PI * c(p));
      return bar(-46, 46, '#fff3d6') + bar(-74, 18, '#f2b84b') + bar(-100, 12, '#2c7f86') + `<g opacity="${on}" transform="translate(${x} 960)"><circle r="92" fill="#2c7f86" stroke="#fff3d6" stroke-width="12"/><path d="M-36 -40c-14 40 38 98 78 80l8 -26l-30 -18l-14 12c-14 -6 -24 -18 -28 -32l14 -12l-12 -30Z" fill="#fff3d6"/>${[0, 1, 2].map(i => { const q = (p * 2.2 + i / 3) % 1; return `<circle r="${100 + 190 * q}" fill="none" stroke="#fff3d6" stroke-width="${9 * (1 - q)}" opacity="${1 - q}"/>`; }).join('')}</g>`;
    },
    // "later" never came: the hands wipe the hours away
    clock(p, A, B) {
      const a = 360 * io(r(p, .1, .92)), v = Math.min(io(p / .16), 1 - io(r(p, .86, 1))), m = `conic-gradient(from 0deg at 540px 860px, #000 ${a}deg, transparent ${a + .4}deg)`; B_ON(B, a > .2); if (a < 359.5) { B.style.webkitMaskImage = m; B.style.maskImage = m; }
      const hand = (d, l, w, col) => `<path d="M0 46V${-l}" transform="rotate(${d})" stroke="${K}" stroke-width="${w + 10}" stroke-linecap="round"/><path d="M0 46V${-l}" transform="rotate(${d})" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`;
      const ray = q => `<path d="M0 0L${Math.sin(q / 57.2958) * 1500} ${-Math.cos(q / 57.2958) * 1500}" stroke="#fff3d6" stroke-width="10" opacity="${.9 * v}"/>`;
      return `<g transform="translate(540 860)">${a > .2 && a < 359.5 ? ray(a) + ray(0) : ''}<g opacity="${v}" transform="scale(${.7 + .3 * v})"><circle r="300" fill="#fff3d6" fill-opacity=".93" stroke="${K}" stroke-width="12"/><circle r="272" fill="none" stroke="#e0a93b" stroke-width="16"/>${seq(12).map(i => `<path d="M0 -${i % 3 ? 238 : 222}V-250" transform="rotate(${i * 30})" stroke="${K}" stroke-width="${i % 3 ? 9 : 17}" stroke-linecap="round"/>`).join('')}${hand(120 + a / 4, 130, 20, '#2c7f86')}${hand(a, 205, 13, '#c9232b')}<circle r="22" fill="${K}"/></g></g>`;
    },
    // dark rain runs down over everything
    drip(p, A, B) {
      const n = 13, w = W / (n - 1), y = (q, i, amp) => q + amp * (.3 + rnd(i * 3 + 5)) * (i % 2 ? 1 : .25), lead = -620 + 2650 * io(p / .62), tail = -620 + 2650 * io(r(p, .42, 1)), curve = (q, amp, rev) => { const P = seq(n).map(i => [i * w, y(q, i, amp)]); if (rev) P.reverse(); return P.map(([x, v], i) => i ? `C${(P[i - 1][0] + x) / 2} ${P[i - 1][1]} ${(P[i - 1][0] + x) / 2} ${v} ${x} ${v}` : `${x} ${v}`).join(' '); };
      B_ON(B, p > .4); B.style.clipPath = `path('M0 -50 H${W} L${curve(tail, 420, true)} Z')`; A.style.filter = `saturate(${1 - .8 * c(p * 2)})`;
      return `<path d="M${curve(tail, 420)} L${curve(lead + 70, 520, true)} Z" fill="#3b4a63"/><path d="M${curve(tail, 420)} L${curve(lead, 520, true)} Z" fill="#141824"/>` + seq(18).map(i => { const q = (rnd(i) + p * 1.7) % 1; return `<path d="M${rnd(i + 30) * W} ${q * 2300 - 200}l-10 90" stroke="#9db8e0" stroke-width="6" stroke-linecap="round" opacity="${.55 * Math.sin(Math.PI * p)}"/>`; }).join('');
    },
    // her letter comes up over the screen and is lifted away
    paper(p, A, B) {
      const y = p < .5 ? 2350 * (1 - out(p / .44)) : -2500 * inn(r(p, .56, 1)), rot = p < .5 ? 9 * (1 - out(p / .44)) - 1.5 : -1.5 - 8 * inn(r(p, .56, 1)); B_ON(B, p >= .5); A.style.transform = `scale(${1 - .06 * io(p * 2)})`; A.style.filter = `brightness(${1 - .4 * io(p * 2)})`; B.style.transform = `scale(${1.1 - .1 * io(r(p, .5, 1))})`;
      const T = ['বাবা রাশেদ,', 'শুধু একবার সময় করে', 'আমার পাশে বসে বলিস,', 'মা, আমি এসেছি।'], w = r(p, .16, .5);
      return `<g transform="translate(540 ${960 + y}) rotate(${rot})"><rect x="-650" y="-1130" width="1300" height="2270" rx="10" fill="#120a05" opacity=".35" transform="translate(16 26)"/><rect x="-650" y="-1130" width="1300" height="2270" rx="10" fill="#f4e4bd" stroke="${K}" stroke-width="10"/>${seq(17).map(i => `<path d="M-600 ${-920 + i * 122}H600" stroke="#b99f6d" stroke-width="4" opacity=".6"/>`).join('')}<path d="M-650 -10H650" stroke="#c9ae78" stroke-width="16" opacity=".6"/>${T.map((s, i) => `<text x="-440" y="${-455 + i * 122}" style="font:400 92px HW;text-anchor:start;fill:#2c3566" opacity="${c(w * 5 - i)}">${s}</text>`).join('')}<path d="M0 230c-60 -70 -150 -10 -110 66c26 48 80 74 110 104c30 -30 84 -56 110 -104c40 -76 -50 -136 -110 -66Z" fill="#c9232b" opacity="${.85 * c(w * 5 - 4)}"/></g>`;
    },
    // the memory shrinks into a photograph and slips out of his hands
    photo(p, A, B) {
      const k = io(p / .5), f = inn(r(p, .56, 1)); A.style.zIndex = 3; B_ON(B, p > .02); B.style.transform = `scale(${1.16 - .16 * io(p)})`; B.style.filter = `brightness(${.45 + .55 * io(r(p, .3, 1))})`;
      A.style.transformOrigin = '540px 860px'; A.style.transform = `translate(${-150 * f}px, ${2000 * f}px) rotate(${-6 * k - 26 * f}deg) scale(${1 - .46 * k})`; A.style.clipPath = `inset(${230 * k}px 0 ${430 * k}px 0)`; A.dataset.frame = k; return '';
    },
    // same place, a breath later: a slow lantern-light dissolve
    glow(p, A, B) { B_ON(B, 1); B.style.opacity = io(p); A.style.transform = `scale(${1 + .1 * io(p)})`; const x = 1300 - 1500 * io(p); return `<defs><radialGradient id="lk"><stop stop-color="#ffd48a" stop-opacity=".85"/><stop offset=".45" stop-color="#ff9d4d" stop-opacity=".35"/><stop offset="1" stop-color="#ff8a3c" stop-opacity="0"/></radialGradient></defs><ellipse cx="${x}" cy="760" rx="820" ry="1250" fill="url(#lk)" opacity="${Math.sin(Math.PI * p)}"/>` + dust(p, 18, 540, 900, 900, '#ffdf9c', 7); },
  };
})();
