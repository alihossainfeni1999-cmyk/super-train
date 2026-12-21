#!/usr/bin/env python3
"""Bangla Clips production pipeline.
  python render.py                      full film  -> output/final_video.mp4
  python render.py --preview            Scene 1    -> output/preview.mp4
  python render.py --from 30 --to 60    any range  -> output/range_30_60.mp4
  options: --no-subs   --audio-only   --skip-plates   --workers N"""
import argparse, json, pathlib, shutil, subprocess, sys, time
ROOT = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT / "src/rendering"))
def need():
    miss = [c for c in ("ffmpeg", "ffprobe", "node") if not shutil.which(c)]
    for m in ("numpy", "edge_tts", "certifi"):
        try: __import__(m)
        except ImportError: miss.append("python package " + m.replace("_", "-"))
    if subprocess.run(["node", "-e", "require('playwright')"], cwd=ROOT, capture_output=True).returncode: miss.append("node package playwright")
    if miss: raise SystemExit("Missing free dependencies: " + ", ".join(miss) + "\nSee README.md")
def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument("--preview", action="store_true"); a.add_argument("--from", dest="a", type=float, default=0); a.add_argument("--to", dest="b", type=float)
    for f in ("--no-subs", "--audio-only", "--skip-plates"): a.add_argument(f, action="store_true")
    a.add_argument("--workers", type=int); o = a.parse_args(); need(); import mix, tts
    t0 = time.time(); say = lambda s: print(f"[{time.time() - t0:5.0f}s] {s}", flush=True)
    dur = json.loads((ROOT / "scripts/storyboard.json").read_text("utf-8"))["duration"]
    x0, x1 = (0, 30) if o.preview else (o.a, o.b or dur); full = (x0, x1) == (0, dur)
    out = ROOT / "output" / ("preview.mp4" if o.preview else "final_video.mp4" if full else f"range_{x0:g}_{x1:g}.mp4")
    say("1/5 voice, timing, subtitles"); tts.run()
    say("2/5 score, effects, mix"); master = mix.run()
    if o.audio_only: return
    if not o.skip_plates or not any((ROOT / "assets/backgrounds").glob("*.png")): say("3/5 environments"); subprocess.run(["node", "src/rendering/backgrounds.js"], cwd=ROOT, check=True); subprocess.run(["node", "src/rendering/sheet.js"], cwd=ROOT, check=True)
    say("4/5 scenes"); w = ROOT / "output/_segments"; shutil.rmtree(w, ignore_errors=True)
    subprocess.run(["node", "src/rendering/render_frames.js", "video", str(w), "--from", str(x0), "--to", str(x1)] + (["--no-subs"] if o.no_subs else []) + (["--workers", str(o.workers)] if o.workers else []), cwd=ROOT, check=True)
    say("5/5 combine")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(w / "list.txt"), "-ss", str(x0), "-t", str(x1 - x0), "-i", str(master), "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-t", str(x1 - x0), "-movflags", "+faststart", "-metadata", "title=ছয় বছর পর মায়ের জন্য শাড়ি নিয়ে ফিরল ছেলে…", str(out)], check=True)
    shutil.rmtree(w); say(f"done -> {out}")
    subprocess.run([sys.executable, "src/rendering/qc.py", str(out), str(x0), str(x1)], cwd=ROOT, check=True)
if __name__ == "__main__": main()
