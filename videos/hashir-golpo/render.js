// VARIANT=youtube|facebook STORY=stories/xx node render.js stills <out> t1 t2 ... | frames <out> <fps> <workers> [start] [end] | sfx <out.json> | thumb <out.png>
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const FB = process.env.VARIANT === 'facebook', dir = path.resolve(process.env.STORY);
const J = JSON.parse(fs.readFileSync(path.join(dir, `timings-${FB ? 'facebook' : 'youtube'}.json`)));
const src = f => fs.readFileSync(f, 'utf8'), L = f => src(path.join(__dirname, 'lib', f));
const page0 = `<html><head><style>body{margin:0;background:#000}</style></head><body><div id="v" style="font-family:'Noto Sans Bengali'">অ</div>
<script>window.FB=${FB};window.N=${J.n};window.T=${JSON.stringify(J.T)};</script>
<script>${L('puppets.js')}\n${L('base.js')}\n${L('kit.js')}\n${src(path.join(dir, 'scenes.js'))}\nfinish();</script></body></html>`;

async function open(browser) {
  const p = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  p.on('pageerror', e => { console.error('PAGE ERROR', e.message); process.exitCode = 1; });
  await p.setContent(page0);
  await p.evaluate(() => document.fonts.ready);
  return p;
}
const draw = (p, t) => p.evaluate(t => { document.getElementById('v').innerHTML = window.frame(t); }, t);

(async () => {
  const [mode, out, ...rest] = process.argv.slice(2);
  if (mode === 'stills' || mode === 'frames') fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  if (mode === 'sfx') { const p = await open(browser); fs.writeFileSync(out, JSON.stringify(await p.evaluate(() => ({ dur: window.DUR, fx: window.SFX })))); }
  else if (mode === 'thumb') { const p = await open(browser); await p.evaluate(() => { document.getElementById('v').innerHTML = window.THUMB(); }); await p.screenshot({ path: out }); }
  else if (mode === 'stills') {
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
