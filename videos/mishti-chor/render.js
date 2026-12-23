// Usage:
//   node render.js stills <outdir> t1 t2 ...      -> PNG stills at given seconds
//   node render.js frames <outdir> <fps> <workers> -> JPEG frames for the whole film
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const FB = process.env.VARIANT === 'facebook'; // default: YouTube ending
const T = JSON.parse(fs.readFileSync(path.join(__dirname, FB ? 'timings-facebook.json' : 'timings.json')));
const page0 = `<html><head><style>body{margin:0;background:#000}</style></head><body><div id="v"></div>
<script>window.FB=${FB};window.T=${JSON.stringify(T)};</script>
<script>${fs.readFileSync(path.join(__dirname, 'puppets.js'), 'utf8')}</script>
<script>${fs.readFileSync(path.join(__dirname, 'engine.js'), 'utf8')}</script></body></html>`;

async function open(browser) {
  const p = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await p.setContent(page0);
  await p.evaluate(() => document.fonts.ready);
  return p;
}
const draw = (p, t) => p.evaluate(t => { document.getElementById('v').innerHTML = window.frame(t); }, t);

(async () => {
  const [mode, out, ...rest] = process.argv.slice(2);
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  if (mode === 'stills') {
    const p = await open(browser);
    for (const ts of rest) { await draw(p, +ts); await p.screenshot({ path: path.join(out, `s_${(+ts).toFixed(2)}.png`) }); }
  } else {
    const fps = +rest[0], workers = +rest[1];
    const p0 = await open(browser);
    const dur = await p0.evaluate(() => window.DUR);
    const n = Math.min(Math.ceil(dur * fps), +(rest[3] ?? 1e9)); // optional: start frame, end frame
    let next = +(rest[2] ?? 0), done = 0;
    const job = async (p) => {
      while (true) {
        const i = next++; if (i >= n) return;
        await draw(p, i / fps);
        await p.screenshot({ path: path.join(out, `f_${String(i).padStart(6, '0')}.jpg`), type: 'jpeg', quality: 90 });
        if (++done % 300 === 0) console.log(`${done}/${n}`);
      }
    };
    const pages = [p0];
    for (let w = 1; w < workers; w++) pages.push(await open(browser));
    await Promise.all(pages.map(job));
    console.log('frames', n, 'dur', dur.toFixed(2));
  }
  await browser.close();
})();
