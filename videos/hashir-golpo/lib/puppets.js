// মিষ্টি চোর — locked flat-2D puppets (SVG). One builder, reused for every scene.
// Units: a puppet is drawn around x=0, feet at y=0 (ground line), growing upward.

const INK = '#3b2a1e';
const SKIN = '#EAC9A3';
const BLUE = '#2f74e6';

function eyes(o) {
  // o.lid: 'open' | 'half' | 'closed' | 'squeeze'; o.look: -1..1 ; o.lashes
  const out = [];
  for (const s of [-1, 1]) {
    const cx = s * 34, cy = o.eyeY;
    if (o.lid === 'closed') {
      out.push(`<path d="M${cx - 15} ${cy} Q${cx} ${cy + 9} ${cx + 15} ${cy}" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>`);
    } else if (o.lid === 'squeeze') {
      out.push(`<path d="M${cx - 14} ${cy - 6} L${cx + 12} ${cy} L${cx - 14} ${cy + 6}" transform="${s > 0 ? `translate(${2 * cx} 0) scale(-1 1)` : ''}" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`);
    } else {
      out.push(`<ellipse cx="${cx}" cy="${cy}" rx="16" ry="12" fill="#fff" stroke="${INK}" stroke-width="2.5"/>`);
      out.push(`<circle cx="${cx + 5 * (o.look ?? 0.4)}" cy="${cy + 2}" r="5.5" fill="#1b130d"/>`);
      const lidY = o.lid === 'half' ? cy - 1 : cy - 6;
      out.push(`<path d="M${cx - 17} ${lidY} Q${cx} ${lidY - (o.lid === 'half' ? 3 : 9)} ${cx + 17} ${lidY}" stroke="${INK}" stroke-width="4.5" fill="${o.lid === 'half' ? o.skin : 'none'}" stroke-linecap="round"/>`);
      if (o.lid === 'half') out.push(`<rect x="${cx - 17}" y="${cy - 13}" width="34" height="${12}" fill="${o.skin}"/><path d="M${cx - 17} ${lidY} L${cx + 17} ${lidY}" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`);
      if (o.lashes) {
        const ox = cx + s * 15;
        for (let i = 0; i < 3; i++) out.push(`<path d="M${ox} ${cy - 6 + i * 4} l${s * 9} ${-5 + i * 2}" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>`);
      }
    }
    // brows
    const bY = o.eyeY - 24, tilt = { neutral: 0, sad: -14, angry: 16, surprised: 0 }[o.brow || 'neutral'];
    const raise = o.brow === 'surprised' ? -8 : 0;
    out.push(`<path d="M${cx - 14 * s} ${bY + raise - tilt * -1 * 0} L${cx + 14 * s} ${bY + raise + (s > 0 ? 0 : 0)}" transform="rotate(${s * -tilt} ${cx} ${bY})" stroke="${o.browColor || INK}" stroke-width="${o.thinBrow ? 3 : 6}" stroke-linecap="round"/>`);
  }
  if (o.tears) out.push(`<path d="M34 ${o.eyeY + 14} q-5 9 0 13 q5 -4 0 -13z" fill="#5aa9e6"/><path d="M-34 ${o.eyeY + 14} q-5 9 0 13 q5 -4 0 -13z" fill="#5aa9e6"/>`);
  return out.join('');
}

function mouth(kind, y) {
  switch (kind) {
    case 'talk': return `<ellipse cx="0" cy="${y + 2}" rx="9" ry="7" fill="#6b2b22" stroke="${INK}" stroke-width="2.5"/>`;
    case 'sad': return `<path d="M-13 ${y + 6} Q0 ${y - 6} 13 ${y + 6}" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
    case 'shout': return `<ellipse cx="0" cy="${y + 4}" rx="13" ry="12" fill="#6b2b22" stroke="${INK}" stroke-width="3"/>`;
    case 'tremble': return `<path d="M-14 ${y} l5 -2 l5 3 l5 -3 l5 3 l5 -2" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    case 'tongue': return `<ellipse cx="0" cy="${y + 4}" rx="24" ry="19" fill="#5a2019" stroke="${INK}" stroke-width="3"/><path d="M-15 ${y + 6} Q-16 ${y + 34} 0 ${y + 35} Q16 ${y + 34} 15 ${y + 6} Q0 ${y - 1} -15 ${y + 6}Z" fill="${BLUE}" stroke="${INK}" stroke-width="2.5"/><path d="M0 ${y + 9} V${y + 25}" stroke="#1c4fae" stroke-width="2.5"/>`;
    case 'tongueTeeth': return mouth('tongue', y) + `<path d="M-20 ${y - 5} Q0 ${y - 16} 20 ${y - 5} L18 ${y + 1} Q0 ${y - 5} -18 ${y + 1}Z" fill="#7db4ff" stroke="${INK}" stroke-width="2"/>`;
    case 'shoutBlue': return `<ellipse cx="0" cy="${y + 4}" rx="22" ry="18" fill="#5a2019" stroke="${INK}" stroke-width="3"/><ellipse cx="0" cy="${y + 13}" rx="14" ry="8" fill="${BLUE}"/>`;
    case 'talkBlue': return `<ellipse cx="0" cy="${y + 2}" rx="13" ry="10" fill="#5a2019" stroke="${INK}" stroke-width="2.5"/><ellipse cx="0" cy="${y + 7}" rx="8" ry="4.5" fill="${BLUE}"/>`;
    case 'grinBlue': case 'grinWhite': { const c = kind === 'grinBlue' ? '#5b9bff' : '#ffffff'; return `<path d="M-30 ${y - 8} Q0 ${y} 30 ${y - 8} Q24 ${y + 19} 0 ${y + 20} Q-24 ${y + 19} -30 ${y - 8}Z" fill="${c}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><path d="M-26 ${y + 5} Q0 ${y + 11} 26 ${y + 5} M-15 ${y - 4} V${y + 15} M0 ${y - 3} V${y + 19} M15 ${y - 4} V${y + 15}" stroke="${INK}" stroke-width="1.6" fill="none"/>`; }
    case 'pursed': return `<path d="M-9 ${y} q4 -6 9 0 q5 -6 9 0 q-4 7 -9 5 q-5 2 -9 -5z" fill="#b9765f" stroke="${INK}" stroke-width="2.5"/>`;
    case 'flat': return `<path d="M-11 ${y} L11 ${y}" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`;
    default: return `<path d="M-12 ${y - 2} Q0 ${y + 8} 12 ${y - 2}" stroke="${INK}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
  }
}

// ---------- heads ----------
// veil outer contour (face circle r=90 centred at VC): pointed hood (veilPoint) or round wrap
function veilOuter(o, VC) {
  return o.veilPoint
    ? `M-98 ${-14} C-104 ${VC - 30} -100 ${VC - 90} 0 ${VC - 126} C100 ${VC - 90} 104 ${VC - 30} 98 ${-14}`
    : `M-98 ${-14} C-106 ${VC - 50} -96 ${VC - 124} 0 ${VC - 126} C96 ${VC - 124} 106 ${VC - 50} 98 ${-14}`;
}
function head(o) {
  const W = 172, H = 176, top = -H; // head drawn with bottom at y=0 (chin)
  const skin = o.skin || SKIN;
  const p = [];
  const faceRect = o.veil ? `<circle cx="0" cy="-90" r="90"` : `<rect x="${-W / 2}" y="${top}" width="${W}" height="${H}" rx="62" ry="66"`;
  // ears
  if (!o.scarf && !o.veil) for (const s of [-1, 1]) p.push(`<ellipse cx="${s * (W / 2 + 2)}" cy="${top + 98}" rx="13" ry="17" fill="${skin}" stroke="${INK}" stroke-width="3"/>`);
  // scarf back layer (frames the face, falls to shoulders)
  if (o.scarf) {
    p.push(`<path d="M${-W / 2 - 18} ${top + 70} Q${-W / 2 - 22} ${top - 22} 0 ${top - 24} Q${W / 2 + 22} ${top - 22} ${W / 2 + 18} ${top + 70} L${W / 2 + 24} ${30} L${-W / 2 - 24} ${30} Z" fill="${o.scarf}" stroke="${INK}" stroke-width="3"/>`);
    if (o.bun) p.push(`<circle cx="${W / 2 + 4}" cy="${top + 10}" r="22" fill="${o.bun}" stroke="${INK}" stroke-width="3"/>`);
  }
  // veil (reference style): hood over the head, side panels end in flared points beside the face
  const VR = 90, VC = -90; // face circle radius / centre when veiled (chin at 0)
  if (o.veil) {
    if (o.bun) p.push(`<circle cx="80" cy="${VC - 92}" r="27" fill="${o.bun}" stroke="${INK}" stroke-width="3"/>`);
    p.push(`<path d="${veilOuter(o, VC)} L98 ${-14} L82 ${VC + 34} L-82 ${VC + 34} L-98 ${-14} Z" fill="${o.veil}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`);
  }
  if (o.braids) {
    for (const s of o.braids === 2 ? [-1, 1] : [-1]) for (let i = 0; i < 6; i++) p.push(`<circle cx="${s * (W / 2 - 4)}" cy="${top + 110 + i * 17}" r="10" fill="#1d1612" stroke="${INK}" stroke-width="2"/>`);
  }
  p.push(`${faceRect} fill="${skin}" stroke="${INK}" stroke-width="3.5"/>`);
  // stubble band
  if (o.stubble) p.push(`<clipPath id="c${o.id}"><rect x="${-W / 2}" y="${top}" width="${W}" height="${H}" rx="62" ry="66"/></clipPath><path clip-path="url(#c${o.id})" d="M${-W / 2} ${top + 118} Q0 ${top + 104} ${W / 2} ${top + 118} L${W / 2} 0 L${-W / 2} 0Z" fill="${o.stubble}" opacity=".55"/>`);
  if (o.beard) p.push(`<path d="M${-W / 2 + 10} ${top + 112} Q${-W / 2 + 6} ${top + 200} 0 ${top + 230} Q${W / 2 - 6} ${top + 200} ${W / 2 - 10} ${top + 112} Q0 ${top + 150} ${-W / 2 + 10} ${top + 112}Z" fill="${o.beard}" stroke="${INK}" stroke-width="3"/>`);
  // hair
  if (o.hair === 'short') p.push(`<path d="M${-W / 2 - 3} ${top + 72} Q${-W / 2 - 6} ${top - 8} 0 ${top - 10} Q${W / 2 + 6} ${top - 8} ${W / 2 + 3} ${top + 72} L${W / 2 - 4} ${top + 72} Q${W / 2 - 10} ${top + 38} ${W / 2 - 30} ${top + 34} Q${10} ${top + 44} ${-28} ${top + 26} Q${-W / 2 + 6} ${top + 40} ${-W / 2 + 4} ${top + 72} Z" fill="${o.hairColor || '#1d1612'}" stroke="${INK}" stroke-width="3"/><path d="M-28 ${top + 26} Q-10 ${top + 8} 10 ${top + 6}" stroke="#4a3a30" stroke-width="2.5" fill="none"/>`);
  if (o.scarf) p.push(`<path d="M${-W / 2 - 6} ${top + 62} Q${-W / 2} ${top - 14} 0 ${top - 16} Q${W / 2} ${top - 14} ${W / 2 + 6} ${top + 62} Q${W / 2 - 12} ${top + 22} 0 ${top + 22} Q${-W / 2 + 12} ${top + 22} ${-W / 2 - 6} ${top + 62}Z" fill="${o.scarf}" stroke="${INK}" stroke-width="3"/>`);
  if (o.veil) {
    const inner = o.veilPoint ? `L86 ${VC + 26} C86 ${VC - 30} 54 ${VC - 72} 0 ${VC - 82} C-54 ${VC - 72} -86 ${VC - 30} -86 ${VC + 26}`
                              : `L86 ${VC + 30} C86 ${VC - 30} 50 ${VC - 66} 0 ${VC - 72} C-50 ${VC - 66} -86 ${VC - 30} -86 ${VC + 30}`;
    p.push(`<path d="${veilOuter(o, VC)} L98 ${-14} ${inner} L-98 ${-14} Z" fill="${o.veil}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`);
  }
  if (o.scarf && o.fringe) p.push(`<path d="M${-W / 2 + 16} ${top + 44} Q0 ${top + 18} ${W / 2 - 16} ${top + 44} Q0 ${top + 32} ${-W / 2 + 16} ${top + 44}Z" fill="${o.fringe}"/>`);
  if (o.cap) p.push(`<path d="M${-W / 2 + 6} ${top + 34} Q${-W / 2 + 4} ${top - 14} 0 ${top - 16} Q${W / 2 - 4} ${top - 14} ${W / 2 - 6} ${top + 34} Q0 ${top + 24} ${-W / 2 + 6} ${top + 34}Z" fill="#f4f1ea" stroke="${INK}" stroke-width="3"/><path d="M${-W / 2 + 14} ${top + 14} Q0 ${top + 2} ${W / 2 - 14} ${top + 14}" stroke="#cfc8b8" stroke-width="2.5" fill="none"/>`);
  if (o.wrinkles && o.veil) p.push(`<path d="M-26 -158 Q0 -166 26 -158 M-34 -148 Q0 -157 34 -148 M-30 -138 Q0 -146 30 -138 M-22 -128 Q0 -134 22 -128" stroke="#a5835f" stroke-width="2.3" fill="none" stroke-linecap="round"/><path d="M-62 -100 l-12 -3 M-62 -92 l-12 3 M62 -100 l12 -3 M62 -92 l12 3 M-30 -62 q-8 12 -2 26 M30 -62 q8 12 2 26 M-10 -14 q10 5 20 0" stroke="#a5835f" stroke-width="2.2" fill="none" stroke-linecap="round"/>`);
  else if (o.wrinkles) p.push(`<path d="M-30 ${top + 46} Q0 ${top + 38} 30 ${top + 46} M-24 ${top + 56} Q0 ${top + 49} 24 ${top + 56}" stroke="#a5835f" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M-54 ${top + 120} q-6 14 2 24 M54 ${top + 120} q6 14 -2 24" stroke="#b08d6a" stroke-width="2.5" fill="none" stroke-linecap="round"/>`);
  const eyeY = top + 82;
  p.push(eyes({ ...o, eyeY, skin }));
  if (o.glasses) p.push(`<circle cx="-34" cy="${eyeY}" r="21" fill="none" stroke="${INK}" stroke-width="3"/><circle cx="34" cy="${eyeY}" r="21" fill="none" stroke="${INK}" stroke-width="3"/><path d="M-13 ${eyeY} L13 ${eyeY}" stroke="${INK}" stroke-width="3"/>`);
  // nose
  p.push(`<path d="M2 ${eyeY + 14} Q-8 ${eyeY + 38} 2 ${eyeY + 40} Q8 ${eyeY + 40} 10 ${eyeY + 36}" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`);
  if (o.moustache) p.push(`<path d="M-26 ${eyeY + 56} Q0 ${eyeY + 40} 26 ${eyeY + 56} Q0 ${eyeY + 50} -26 ${eyeY + 56}Z" fill="${o.moustache}" stroke="${INK}" stroke-width="2"/>`);
  if (o.bigMoustache) p.push(`<path d="M0 ${eyeY + 44} Q-26 ${eyeY + 36} -44 ${eyeY + 50} Q-54 ${eyeY + 56} -58 ${eyeY + 44} Q-58 ${eyeY + 64} -38 ${eyeY + 62} Q-14 ${eyeY + 62} 0 ${eyeY + 52} Q14 ${eyeY + 62} 38 ${eyeY + 62} Q58 ${eyeY + 64} 58 ${eyeY + 44} Q54 ${eyeY + 56} 44 ${eyeY + 50} Q26 ${eyeY + 36} 0 ${eyeY + 44}Z" fill="${o.bigMoustache}" stroke="${INK}" stroke-width="2.5"/>`);
  p.push(mouth(o.mouth, eyeY + (o.bigMoustache ? 72 : o.moustache && /tongue|grin|shoutBlue/.test(o.mouth || '') ? 74 : 62)));
  if (o.handMouth) p.push(`<path d="M46 14 L20 ${eyeY + 74}" stroke="${INK}" stroke-width="30" stroke-linecap="round"/><path d="M46 14 L20 ${eyeY + 74}" stroke="${skin}" stroke-width="23" stroke-linecap="round"/><path d="M34 ${eyeY + 50} Q40 ${eyeY + 84} 16 ${eyeY + 88} L-34 ${eyeY + 82} q-9 -5 0 -10 q-13 -4 -2 -11 q-10 -6 2 -11 q-6 -9 6 -9 L18 ${eyeY + 42} Q30 ${eyeY + 42} 34 ${eyeY + 50}Z" fill="${skin}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-34 ${eyeY + 72} H4 M-36 ${eyeY + 61} H4 M-34 ${eyeY + 50} H4" stroke="${INK}" stroke-width="2.2"/>`);
  if (o.blush) p.push(`<ellipse cx="-50" cy="${eyeY + 32}" rx="12" ry="7" fill="#e89a8a" opacity=".6"/><ellipse cx="50" cy="${eyeY + 32}" rx="12" ry="7" fill="#e89a8a" opacity=".6"/>`);
  return p.join('');
}

// ---------- bodies ----------
function plaid(id, base, line) {
  return `<pattern id="pl${id}" width="18" height="18" patternUnits="userSpaceOnUse"><rect width="18" height="18" fill="${base}"/><path d="M0 9H18M9 0V18" stroke="${line}" stroke-width="3" opacity=".8"/><path d="M0 3H18M3 0V18" stroke="#fff" stroke-width="1" opacity=".35"/></pattern>`;
}

function body(o) {
  // body height L (shoulder to feet). Feet at y=0.
  const L = o.L, p = [];
  const sh = -L, hip = -L * 0.42, knee = -L * 0.2;
  const tw = o.torsoW || 74;
  const legGap = 14;
  // legs
  const legTop = o.lower === 'sari' ? -L * 0.04 : o.lower === 'lungi' ? -L * 0.18 : o.lower === 'frock' ? -L * 0.32 : o.lower === 'shorts' ? -L * 0.3 : hip;
  if (!o.sit) for (const s of [-1, 1]) {
    if (!o.sari2) p.push(`<path d="M${s * legGap} ${legTop} L${s * legGap} -6" stroke="#1b130d" stroke-width="7" stroke-linecap="round"/>`);
    p.push(`<ellipse cx="${s * legGap + s * 8}" cy="-4" rx="17" ry="7" fill="#1b130d"/>`);
  }
  if (o.stick) p.push(`<path d="M${tw / 2 + 32} ${-L * 0.62} L${tw / 2 + 40} 0" stroke="#7a5230" stroke-width="7" stroke-linecap="round"/>`);
  // lower garment
  if (o.lower === 'trousers') p.push(`<path d="M${-tw / 2 + 4} ${hip - 10} L${tw / 2 - 4} ${hip - 10} L${tw / 2 - 6} ${hip + L * 0.14} L${-tw / 2 + 6} ${hip + L * 0.14}Z" fill="${o.lowerColor}" stroke="${INK}" stroke-width="3"/>`);
  if (o.lower === 'shorts') p.push(`<path d="M${-tw / 2 + 2} ${hip - 6} L${tw / 2 - 2} ${hip - 6} L${tw / 2} ${-L * 0.28} L${-tw / 2} ${-L * 0.28}Z" fill="${o.lowerColor}" stroke="${INK}" stroke-width="3"/>`);
  if (o.lower === 'lungi') p.push(`${'<defs>' + plaid(o.id, o.lowerColor, o.plaidLine) + '</defs>'}<path d="M${-tw / 2 - 2} ${hip - 8} L${tw / 2 + 2} ${hip - 8} L${tw / 2 + 8} ${-L * 0.16} L${-tw / 2 - 8} ${-L * 0.16}Z" fill="url(#pl${o.id})" stroke="${INK}" stroke-width="3"/>`);
  if (o.lower === 'frock') p.push(`<path d="M${-tw / 2} ${hip - 14} L${tw / 2} ${hip - 14} L${tw / 2 + 22} ${-L * 0.3} L${-tw / 2 - 22} ${-L * 0.3}Z" fill="${o.lowerColor}" stroke="${INK}" stroke-width="3"/>`);
  // torso
  if (o.lower === 'sari' && o.sari2 && !o.sit) {
    // reference style: blouse/torso piece over a straight skirt column, waist seam, hem stripe, two-line আঁচল
    const wy = sh + L * 0.44, hw = tw / 2;
    p.push(`<path d="M${-hw + 2} ${wy} L${-hw + 4} -18 L${hw + 4} -18 L${hw + 2} ${wy} Z" fill="${o.top}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`);
    p.push(`<path d="M${-hw + 4} -30 L${hw + 4} -30" stroke="${o.border}" stroke-width="7"/><path d="M${-hw + 4} -18 L${hw + 4} -18" stroke="${INK}" stroke-width="3"/>`);
    p.push(`<path d="M${-hw} ${sh + 14} Q${-hw} ${sh} ${-hw + 14} ${sh} L${hw - 14} ${sh} Q${hw} ${sh} ${hw} ${sh + 14} L${hw + 4} ${wy + 6} L${-hw - 4} ${wy + 6} Z" fill="${o.top}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`);
    const d = o.anchalDir || 1; // 1: from viewer-left shoulder down to viewer-right waist
    p.push(`<path d="M${d * (-hw + 18)} ${sh + 4} L${d * (hw - 2)} ${wy - 34} M${d * (-hw + 2)} ${sh + 30} L${d * (hw - 10)} ${wy + 4}" stroke="${INK}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`);
  } else if (o.lower === 'sari') {
    p.push(`<path d="M${-tw / 2} ${sh} L${tw / 2} ${sh} L${tw / 2 + 18} ${-L * 0.04} L${-tw / 2 - 18} ${-L * 0.04}Z" fill="${o.top}" stroke="${INK}" stroke-width="3"/>`);
    if (o.border) p.push(`<path d="M${-tw / 2 - 16} ${-L * 0.08} L${tw / 2 + 16} ${-L * 0.08}" stroke="${o.border}" stroke-width="6"/>`);
    if (o.anchal) {
      p.push(`<path d="M${tw / 2 - 24} ${sh + 2} L${tw / 2 - 2} ${sh + 2} L${tw / 2 - 2} ${sh + 22} L${-tw / 2 - 4} ${hip + 16} L${-tw / 2 - 4} ${hip - 12} Z" fill="${o.anchal}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`);
      p.push(`<path d="M${tw / 2 - 2} ${sh + 22} L${-tw / 2 - 4} ${hip + 16}" stroke="${o.border || INK}" stroke-width="4"/>`);
    } else if (o.sari2) { const d = o.anchalDir || 1; p.push(`<path d="M${d * (-tw / 2 + 18)} ${sh + 4} L${d * (tw / 2 - 2)} ${hip - 10} M${d * (-tw / 2 + 2)} ${sh + 30} L${d * (tw / 2 - 10)} ${hip + 14}" stroke="${INK}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`); }
    else p.push(`<path d="M${tw / 2 - 4} ${sh + 4} L${-tw / 2 + 2} ${hip + 6}" stroke="${o.border || INK}" stroke-width="4" opacity=".9"/>`);
  } else {
    p.push(`<path d="M${-tw / 2} ${sh} L${tw / 2} ${sh} L${tw / 2 + 2} ${hip} L${-tw / 2 - 2} ${hip}Z" fill="${o.top}" stroke="${INK}" stroke-width="3"/>`);
    if (o.collar) p.push(`<path d="M-14 ${sh} L0 ${sh + 16} L14 ${sh}" stroke="${INK}" stroke-width="2.5" fill="none"/>`);
    if (o.panjabi) p.push(`<path d="M0 ${sh + 4} L0 ${sh + 40}" stroke="#bdb6a6" stroke-width="2.5"/>`);
  }
  if (o.sit) {
    const lapC = o.lower === 'sari' ? o.top : (o.lowerColor || o.top);
    p.push(`<path d="M${-tw / 2 - 6} ${hip - 6} L${tw / 2 + 6} ${hip - 6} Q${tw / 2 + 70} ${-14} ${tw / 2 + 64} 0 L${-tw / 2 - 64} 0 Q${-tw / 2 - 70} -14 ${-tw / 2 - 6} ${hip - 6}Z" fill="${lapC}" stroke="${INK}" stroke-width="3"/>`);
    if (o.border) p.push(`<path d="M${-tw / 2 - 60} -8 L${tw / 2 + 60} -8" stroke="${o.border}" stroke-width="6"/>`);
    for (const s of [-1, 1]) p.push(`<ellipse cx="${s * (tw / 2 + 46)}" cy="-4" rx="18" ry="7" fill="#1b130d"/>`);
  }
  // arms + hands
  const armColor = o.sleeve || o.top;
  for (const s of [-1, 1]) {
    const pose = s > 0 ? (o.armR || 'down') : (o.armL || 'down');
    const ax = s * (tw / 2 - 4), ay = sh + 8;
    let hx = s * (tw / 2 + 6), hy = hip + 10, elbow = null;
    if (o.sari2 && !o.sit) { hx = s * (tw / 2 + 16); hy = sh + L * 0.44; }
    if (pose === 'hold') { hx = s * 14; hy = hip - 4; elbow = [s * (tw / 2 + 8), sh + L * 0.3]; }
    if (pose === 'point') { hx = s * (tw / 2 + 70); hy = sh + 4; }
    if (pose === 'reach') { hx = s * (tw / 2 + 78); hy = sh + L * 0.3; elbow = [s * (tw / 2 + 30), sh + L * 0.3]; }
    if (pose === 'up') { hx = s * (tw / 2 + 30); hy = sh - 150; elbow = [s * (tw / 2 + 34), sh + 40]; }
    if (pose === 'phone' || pose === 'wipe') { hx = s * 70; hy = sh - (pose === 'phone' ? 70 : 105); elbow = [s * (tw / 2 + 34), sh + L * 0.22]; }
    if (pose === 'mouth') { hx = s * 10; hy = sh - 14; elbow = [s * (tw / 2 + 44), sh + 34]; }
    if (pose === 'chest') { hx = s * 6; hy = sh + 34; elbow = [s * (tw / 2 + 10), sh + L * 0.32]; }
    const d = elbow ? `M${ax} ${ay} L${elbow[0]} ${elbow[1]} L${hx} ${hy}` : `M${ax} ${ay} L${hx} ${hy}`;
    p.push(`<path d="${d}" stroke="${INK}" stroke-width="11" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${armColor}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`);
    if (pose === 'phone') p.push(`<rect x="${hx - 12}" y="${hy - 34}" width="24" height="46" rx="5" fill="#222" stroke="${INK}" stroke-width="2"/>`);
    p.push(`<circle cx="${hx}" cy="${hy}" r="8" fill="${o.skin || SKIN}" stroke="${INK}" stroke-width="2.5"/>`);
  }
  if (o.prop) p.push(o.prop(sh, hip));
  return p.join('');
}

// ---------- character definitions (LOCKED) ----------
const C = {
  rafiqChild: {
    name: 'রফিক', sub: 'শিশু, ১৯৯৮', scale: 0.82,
    head: { hair: 'short', mouth: 'smile' },
    body: { L: 210, top: '#e0562f', collar: true, lower: 'shorts', lowerColor: '#3d4a63', torsoW: 66 },
  },
  rafiqAdult: {
    name: 'রফিক', sub: 'বড়, বর্তমান', scale: 1,
    head: { hair: 'short', mouth: 'smile', stubble: '#b99a7b' },
    body: { L: 270, top: '#e0562f', collar: true, lower: 'trousers', lowerColor: '#2f3445' },
  },
  ammaYoung: {
    name: 'আম্মা', sub: '১৯৯৮', scale: 1,
    head: { veil: '#f1ece0', bun: '#1d1612', lashes: true, thinBrow: true, mouth: 'flat' },
    body: { L: 250, top: '#f1ece0', lower: 'sari', sari2: true, border: '#3f8a5c', torsoW: 96, anchalDir: -1 },
  },
  ammaOld: {
    name: 'আম্মা', sub: 'বৃদ্ধা, বর্তমান', scale: 0.97,
    head: { veil: '#e7dcc6', veilPoint: true, lashes: true, thinBrow: true, browColor: '#9d958a', glasses: true, wrinkles: true, lid: 'half', mouth: 'smile' },
    body: { L: 245, top: '#ede6d6', lower: 'sari', sari2: true, border: '#3f8a5c', torsoW: 94 },
  },
  chachaYoung: {
    name: 'জব্বার চাচা', sub: '১৯৯৮', scale: 1.04,
    head: { hair: 'short', moustache: '#1d1612', brow: 'angry', mouth: 'flat', stubble: '#b99a7b' },
    body: { L: 275, top: '#8a5a3b', collar: true, lower: 'lungi', lowerColor: '#5f7d5a', plaidLine: '#2f4a35', armR: 'point' },
  },
  chachaOld: {
    name: 'জব্বার চাচা', sub: 'বৃদ্ধ, একা', scale: 0.98,
    head: { cap: true, beard: '#e9e6df', wrinkles: true, lid: 'half', brow: 'sad', browColor: '#9d958a', mouth: 'sad' },
    body: { L: 255, top: '#e9e6df', panjabi: true, lower: 'lungi', lowerColor: '#7d8a8f', plaidLine: '#4d585c', stick: true, armR: 'hold' },
  },
  headmaster: {
    name: 'হেডস্যার', sub: '', scale: 1,
    head: { hair: 'short', hairColor: '#8d8a86', glasses: true, moustache: '#8d8a86', brow: 'angry', browColor: '#6d6a66', mouth: 'flat' },
    body: { L: 268, top: '#f4f1ea', panjabi: true, lower: 'trousers', lowerColor: '#55504a', armR: 'point' },
  },
  minu: {
    name: 'মিনু', sub: 'ছোট বোন', scale: 0.72,
    head: { hair: 'short', braids: 1, lashes: true, thinBrow: true, blush: true, mouth: 'smile', look: -0.6 },
    body: { L: 175, top: '#f2c14e', lower: 'frock', lowerColor: '#f2c14e', torsoW: 58 },
  },
  tuba: {
    name: 'তুবা', sub: 'রফিকের মাইয়া', scale: 0.76,
    head: { hair: 'short', braids: 2, lashes: true, thinBrow: true, blush: true, mouth: 'smile' },
    body: { L: 185, top: '#ffffff', lower: 'frock', lowerColor: '#d9647a', torsoW: 58, armR: 'hold',
      prop: (sh, hip) => `<path d="M-6 ${hip - 22} q14 -10 30 0 l-3 14 h-24z" fill="#c9a874" stroke="${INK}" stroke-width="2.5"/><circle cx="4" cy="${hip - 22}" r="3" fill="#fff"/><circle cx="12" cy="${hip - 24}" r="3" fill="#fff"/><circle cx="18" cy="${hip - 21}" r="3" fill="#fff"/>` },
  },
};

// Cast of this story = the SAME locked puppets from মুঠি চাল (only name + default pose/mood differ).
const as = (k, name, sub, head = {}, body = {}) => ({ ...C[k], name, sub, head: { ...C[k].head, ...head }, body: { ...C[k].body, ...body } });
Object.assign(C, {
  ami: as('rafiqChild', 'আমি', 'গল্পের কথক'),
  dadi: as('ammaOld', 'দাদি', 'বাড়ির পুলিশ', { lid: 'open', mouth: 'flat' }, { stick: true }),
  amma: as('ammaYoung', 'আম্মা', '"লবণ দেখছি"'),
  abba: as('headmaster', 'আব্বা', '"ডায়াবেটিস"', { brow: 'neutral' }, { armR: 'down' }),
  chacha: as('chachaYoung', 'চাচা', '"ডায়েটে আছি"', { brow: 'neutral' }, { armR: 'down' }),
  tuni: as('minu', 'টুনি', 'ছোট বোন', { look: 0.4 }),
  dula: as('rafiqAdult', 'দুলাভাই', 'মেহমান'),
});

// extra cast for the comedy series (same builder, same proportions)
Object.assign(C, {
  sir: as('rafiqAdult', 'স্যার', 'মাস্টার', { stubble: null, glasses: true, moustache: '#1d1612' }, { top: '#6f8fb5', lowerColor: '#3a3f4d' }),
  doctor: as('rafiqAdult', 'ডাক্তার', '', { stubble: null, glasses: true, hairColor: '#5b5550' }, { top: '#ffffff', lowerColor: '#4b6b78' }),
  scam: as('rafiqAdult', 'প্রতারক', '', { hairColor: '#3a2417', brow: 'angry' }, { top: '#4a4458', lowerColor: '#25232d' }),
  boss: as('rafiqAdult', 'মালিক', '', { stubble: null, moustache: '#1d1612' }, { top: '#8a4fa3', lowerColor: '#2f3445' }),
  baap: as('chachaOld', 'পাত্রীর বাপ', '', { lid: 'open', brow: 'neutral', mouth: 'flat' }, { stick: false, armR: 'down' }),
  kazi: as('chachaOld', 'কাজি', '', { lid: 'open', brow: 'neutral', beard: '#4a403a', wrinkles: false, mouth: 'smile' }, { stick: false, armR: 'down', top: '#dfe9e2' }),
  kone: as('ammaYoung', 'পাত্রী', '', { veil: '#c8323a', bun: null, blush: true }, { top: '#c8323a', border: '#e8c65a' }),
  pola1: as('rafiqChild', 'পোলা', '', { hairColor: '#3a2417' }, { top: '#3f8a5c' }),
  pola2: as('rafiqChild', 'পোলা', '', {}, { top: '#4a7fc1', lowerColor: '#6b4b34' }),
});

let uid = 0;
function puppet(key, over = {}) {
  const c = C[key];
  const id = `${key}${uid++}`;
  const h = { ...c.head, ...(over.head || {}), id };
  const b = { ...c.body, ...(over.body || {}), id };
  if (b.sit) b.L = Math.round(b.L * 0.62);
  const bodySvg = body(b);
  const headSvg = `<g transform="translate(0 ${-b.L + 18})">${head(h)}</g>`;
  return `<g transform="scale(${c.scale})">${bodySvg}${headSvg}</g>`;
}

if (typeof module !== 'undefined') module.exports = { C, puppet, head, INK }; else Object.assign(window, { C, puppet, head, INK });
