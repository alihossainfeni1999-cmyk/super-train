// node src/rendering/render_frames.js stills <dir> t1 t2 ...
// node src/rendering/render_frames.js video <dir> [--from s] [--to s] [--no-subs] [--workers n]   -> <dir>/seg_XXXX.mp4 + list.txt
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), { spawn } = require('child_process'), { pathToFileURL } = require('url');
const R = path.resolve(__dirname, '../..'), rd = f => fs.readFileSync(path.join(R, f), 'utf8');
const [mode, out, ...rest] = process.argv.slice(2), arg = (n, d) => { const i = rest.indexOf(n); return i < 0 ? d : +rest[i + 1]; };
const T = JSON.parse(rd('scripts/scene_timing.json')), FPS = T.fps;
const font = (fam, w, f) => `@font-face{font-family:${fam};font-weight:${w};src:url(${pathToFileURL(path.join(R, 'assets/fonts', f))})}`;
const plates = Object.fromEntries(fs.readdirSync(path.join(R, 'assets/backgrounds')).filter(f => f.endsWith('.png')).map(f => [f.slice(0, -4), pathToFileURL(path.join(R, 'assets/backgrounds', f)).href]));
const js = ['src/animation/core.js', 'src/characters/rig.js', 'src/camera/camera.js', 'src/animation/props.js', 'src/animation/sets.js', 'scenes/common.js', ...fs.readdirSync(path.join(R, 'scenes')).sort().map(d => `scenes/${d}/scene.js`).filter(f => fs.existsSync(path.join(R, f))), 'src/rendering/stage.js'];
const html = `<!doctype html><meta charset="utf-8"><style>${font('HS', 700, 'hind-siliguri-bengali-700-normal.woff2')}${font('HL', 700, 'hind-siliguri-latin-700-normal.woff2')}${font('HW', 400, 'atma-bengali-400-normal.woff2')}${font('GA', 400, 'galada-bengali-400-normal.woff2')}${font('TB', 400, 'tiro-bangla-bengali-400-normal.woff2')}
html,body{margin:0;background:#000;overflow:hidden}#v{position:relative;width:1920px;height:1080px;overflow:hidden;isolation:isolate}text{text-anchor:middle;font-family:HL,HS}
.hand{font-family:HW}.ui{font-family:HL,HS;font-weight:700}.tt{font-family:TB,HL;paint-order:stroke;stroke:#1a0f08;stroke-width:7px;stroke-opacity:.45;stroke-linejoin:round}.sub{font:700 50px HL,HS;fill:#fff;paint-order:stroke;stroke:#140c07;stroke-width:10px;stroke-linejoin:round}.logo{font-family:HL,HS;font-weight:700}</style><div id="v"></div>
<script>window.LINES=${JSON.stringify(T.lines)};window.CUES=${rd('subtitles/cues.json')};window.PLATE=${JSON.stringify(plates)};window.SUBS=${!rest.includes('--no-subs')};</script><script>${js.map(rd).join('\n')}</script>`;
const boot = path.join(R, 'output', `.stage_${process.pid}.html`);
async function open(b) {
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  p.on('pageerror', e => { console.error('PAGE ERROR', e.message); process.exitCode = 1; });
  await p.goto(pathToFileURL(boot).href); await p.evaluate(() => window.ready()); return p;
}
(async () => {
  fs.mkdirSync(out, { recursive: true }); fs.mkdirSync(path.join(R, 'output'), { recursive: true }); fs.writeFileSync(boot, html);
  const b = await chromium.launch();
  try {
    if (mode === 'stills') {
      const q = rest.filter(x => !x.startsWith('--')).map(Number), n = Math.min(4, q.length);
      await Promise.all(Array.from({ length: n }, async () => { const p = await open(b); let t; while ((t = q.shift()) != null) { await p.evaluate(t => window.frame(t), t); await p.screenshot({ path: path.join(out, `s_${t.toFixed(2).padStart(6, '0')}.jpg`), type: 'jpeg', quality: 88 }); } }));
      return;
    }
    const f0 = Math.round(arg('--from', 0) * FPS), f1 = Math.round(arg('--to', T.duration) * FPS), W = arg('--workers', Math.min(6, require('os').cpus().length));
    // segments never cross a scene boundary, so every scene can also be extracted losslessly
    const segs = []; for (const s of T.scenes) { const a = Math.max(f0, s.start * FPS), e = Math.min(f1, s.end * FPS); for (let i = a; i < e; i += 120) segs.push([i, Math.min(e, i + 120)]); }
    const names = segs.map(s => `seg_${String(s[0]).padStart(5, '0')}.mp4`), total = f1 - f0; let k = 0, done = 0; const t0 = Date.now();
    await Promise.all(Array.from({ length: Math.min(W, segs.length) }, async () => {
      const p = await open(b), cdp = await p.context().newCDPSession(p); let i;
      while ((i = k++) < segs.length) {
        const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', FPS, '-c:v', 'mjpeg', '-i', '-', '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-threads', '2', '-r', FPS, '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-video_track_timescale', '24000', path.join(out, names[i])], { stdio: ['pipe', 'inherit', 'inherit'] });
        const end = new Promise((ok, no) => ff.on('close', c => c ? no(new Error('ffmpeg ' + c)) : ok()));
        for (let f = segs[i][0]; f < segs[i][1]; f++) {
          await p.evaluate(t => window.frame(t), f / FPS);
          const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 95, optimizeForSpeed: true });
          if (!ff.stdin.write(Buffer.from(data, 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
          if (++done % 480 === 0) console.log(`frames ${done}/${total}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
        }
        ff.stdin.end(); await end;
      }
    }));
    fs.writeFileSync(path.join(out, 'list.txt'), names.map(n => `file '${n}'`).join('\n') + '\n');
    console.log(`rendered ${total} frames in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  } finally { await b.close(); fs.unlinkSync(boot); }
})().catch(e => { console.error(e); process.exit(1); });
