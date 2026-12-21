"""Measured quality control: python src/rendering/qc.py output/final_video.mp4 [from] [to]. Exits 1 on any failure."""
import json, pathlib, re, subprocess, sys
import numpy as np
sys.path.insert(0, str(pathlib.Path(__file__).parent)); import tts
ROOT = pathlib.Path(__file__).resolve().parents[2]
f = sys.argv[1]; a = float(sys.argv[2]) if len(sys.argv) > 2 else 0; tm = json.loads((ROOT / "scripts/scene_timing.json").read_text("utf-8")); b = float(sys.argv[3]) if len(sys.argv) > 3 else tm["duration"]
bad = []; 
def chk(n, ok, v): print(("PASS " if ok else "FAIL ") + f"{n}: {v}"); bad.append(n) if not ok else None
j = json.loads(subprocess.run(["ffprobe", "-v", "error", "-count_packets", "-show_streams", "-show_format", "-of", "json", f], capture_output=True, text=True, check=True).stdout)
v = next(s for s in j["streams"] if s["codec_type"] == "video"); au = next(s for s in j["streams"] if s["codec_type"] == "audio")
chk("resolution", (v["width"], v["height"]) == (1920, 1080), f"{v['width']}x{v['height']}"); chk("frame rate", v["avg_frame_rate"] == "24/1", v["avg_frame_rate"])
chk("frame count", int(v["nb_read_packets"]) == round((b - a) * 24), v["nb_read_packets"]); chk("video duration", abs(float(v["duration"]) - (b - a)) < .05, v["duration"]); chk("audio duration", abs(float(au["duration"]) - (b - a)) < .1, au["duration"])
e = subprocess.run(["ffmpeg", "-hide_banner", "-i", f, "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
I, P = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", e)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", e)[-1]); chk("loudness / no clipping", P < -.3 and -17 < I < -12, f"{I} LUFS, true peak {P} dBFS")
# sync: correlate each finished voice line with the soundtrack of the delivered file
sr = 48000; mixd = tts.decode(f); story = tts.load_story(); off = []
for l in tm["lines"]:
    if l["start"] < a or l["end"] > b: continue
    x = tts.trim(tts.decode(tts.line_path(story, l))); x = np.diff(x); i = int((l["start"] - a - .25) * sr); s = np.diff(mixd[max(0, i):i + len(x) + sr // 2]); n = len(s) + len(x)
    c = np.fft.irfft(np.fft.rfft(s, n) * np.conj(np.fft.rfft(x, n)), n)[:sr // 2]; off.append((l["id"], (int(np.argmax(np.abs(c))) + max(0, i)) / sr - (l["start"] - a)))
w = max(off, key=lambda o: abs(o[1])); chk("voice sync", abs(w[1]) < .042, f"{len(off)} lines, worst {w[0]} {w[1]*1000:+.0f} ms")
cu = json.loads((ROOT / "subtitles/cues.json").read_text("utf-8")); chk("subtitles", all(c["e"] > c["s"] for c in cu) and all(cu[i]["e"] <= cu[i + 1]["s"] + .2 for i in range(len(cu) - 1)), f"{len(cu)} cues, reading speed max {max(len(c['t']) / (c['e'] - c['s']) for c in cu):.0f} chars/s")
e = subprocess.run(["ffmpeg", "-hide_banner", "-i", f, "-an", "-vf", "scale=320:-1,blackdetect=d=0.6:pix_th=0.04,freezedetect=n=-62dB:d=1.5", "-f", "null", "-"], capture_output=True, text=True).stderr
print("info black:", re.findall(r"black_start:(\S+) black_end:(\S+)", e)); print("info frozen >1.5s:", re.findall(r"freeze_start: (\S+)", e)); print("info decode errors:", len(re.findall(r"error|corrupt", e, re.I)))
sys.exit(1 if bad else 0)
