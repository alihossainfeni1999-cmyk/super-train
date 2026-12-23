// ---------- timeline ----------
sc.forEach((s, i) => { s.start = i === 0 ? 0 : S(s.a) - .12; });
sc.forEach((s, i) => { s.end = i < sc.length - 1 ? sc[i + 1].start : DUR; });

window.DUR = DUR;
window.frame = function (t) {
  const i = sc.findIndex(s => t >= s.start && t < s.end);
  const s = sc[i < 0 ? sc.length - 1 : i];
  let body = s.draw(t);
  let dip = 0;
  if (s.dip) dip = Math.max(dip, 1 - pr(t, s.start, s.start + .35));
  const nx = sc[sc.indexOf(s) + 1];
  if (nx && nx.dip) dip = Math.max(dip, pr(t, nx.start - .35, nx.start));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><style>text{font-family:'Noto Sans Bengali',sans-serif;text-anchor:middle;fill:#1e140c}.bb{font-size:50px;font-weight:700}.lb{font-size:48px;font-weight:700}</style><rect width="${W}" height="${H}" fill="#000"/>${body}${vignette}${dip > 0 ? `<rect width="${W}" height="${H}" fill="#000" opacity="${dip}"/>` : ''}</svg>`;
};
window.sceneStarts = () => sc.map(s => [s.a, +s.start.toFixed(2)]);
})();
