"""Voice + score + effects -> six separate stems (audio/stems) and one ducked, loudness-normalised master."""
import fnmatch, json, pathlib, re, subprocess, sys
import numpy as np
sys.path.insert(0, str(pathlib.Path(__file__).parent))
import music, sfx, tts
from sfx import SR
ROOT = pathlib.Path(__file__).resolve().parents[2]
db = lambda x: 10 ** (x / 20)
CHAIN = {"clean": "highpass=f=85,equalizer=f=250:t=q:w=1:g=-1.5,equalizer=f=3200:t=q:w=1:g=2.5,acompressor=threshold=0.09:ratio=3:attack=8:release=160",
         "phone": "highpass=f=380,lowpass=f=3300,acompressor=threshold=0.08:ratio=4,volume=0.9"}
def ff(path, af=None, ch=1):
    a = ["ffmpeg", "-v", "error", "-i", str(path)] + (["-af", af] if af else []) + ["-f", "f32le", "-ac", str(ch), "-ar", str(SR), "-"]
    x = np.frombuffer(subprocess.run(a, capture_output=True, check=True).stdout, np.float32).astype(np.float64)
    return x.reshape(-1, 2) if ch == 2 else x
def save(path, x, codec=()):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-i", "-", *codec, str(path)], input=x.astype(np.float32).tobytes(), check=True)
def loud(path):
    e = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(path), "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", e)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", e)[-1])
def run():
    story, tm, sd = tts.load_story(), json.loads((ROOT / "scripts/scene_timing.json").read_text("utf-8")), json.loads((ROOT / "scripts/sound_design.json").read_text("utf-8"))
    n = int(tm["duration"] * SR); st = ROOT / "audio/stems"; st.mkdir(exist_ok=True)
    stem = {k: np.zeros((n, 2)) for k in ("narrator", "rashed", "mother", "rahima", "music", "effects")}
    allv = np.zeros(n)
    for l in tm["lines"]:
        kind = next((v for k, v in sd["voice_fx"].items() if fnmatch.fnmatch(l["id"], k)), "clean")
        p = tts.line_path(story, l); raw = tts.decode(p); y = tts.trim(raw); a = max(0, int(np.argmax(np.abs(raw) >= 0)))  # timing = trimmed audio
        tmp = st / "_l.wav"; save(tmp, np.stack([y, y], 1)); x = ff(tmp, CHAIN["phone" if kind == "phone" else "clean"]); tmp.unlink()
        act = x[np.abs(x) > .02]; x *= db(-19 if l["who"] != "narrator" else -18.5) / (np.sqrt(np.mean(act ** 2)) + 1e-9)
        wet = {"letter": (1.6, .2), "clean": (.45, .07)}.get(kind)
        if wet: x = sfx.verb(x, *wet)
        i = int(round(l["start"] * SR)); m = min(len(x), n - i); stem[l["who"]][i:i + m] += x[:m, None]; allv[i:i + m] += np.abs(x[:m])
    # speech envelope for ducking: 30 ms blocks, quick attack, slow release
    h = SR // 50; e = (np.array([allv[i:i + h].max(initial=0) for i in range(0, n, h)]) > .03) * 1.0; g = np.zeros(len(e)); c = 0
    for i in range(len(e)):
        t = e[min(i + 6, len(e) - 1)] or e[i]; c += (t - c) * (.28 if t > c else .035); g[i] = c
    duck = np.interp(np.arange(n), np.arange(len(g)) * h, g)[:, None]
    mus = ff(music.run(), None, 2); m = min(len(mus), n); stem["music"][:m] = mus[:m]
    stem["music"] *= db(-22) / np.sqrt(np.mean(stem["music"][np.abs(stem["music"]).max(1) > .003] ** 2)) * db(sd["music_gain_db"])
    lib = ROOT / "assets/sound_effects"; done = {}
    for k, f in enumerate(sd["effects"]):
        key = (f["fx"], f["dur"])
        if key not in done:
            x = sfx.FX[f["fx"]](f["dur"]); done[key] = x / (np.abs(x).max() + 1e-9)
            save(lib / f"{f['fx']}.mp3", np.stack([done[key]] * 2, 1) * .7, ("-b:a", "128k"))
        x = done[key] * db(f["db"]) * 1.9; a, b = f.get("fade", [.01, .05]); t = np.arange(len(x)) / SR
        x = x * np.clip(t / a, 0, 1) * np.clip((len(x) / SR - t) / b, 0, 1); i = int(f["at"] * SR); m = min(len(x), n - i)
        pan = .5 + .16 * np.sin(k * 2.4); stem["effects"][i:i + m] += np.stack([x[:m] * np.sqrt(1 - pan), x[:m] * np.sqrt(pan)], 1) * 1.41
    fade = np.clip((tm["duration"] - np.arange(n) / SR) / 1.2, 0, 1)[:, None]
    stem["music"] *= db(sd["duck_music_db"] * duck); stem["effects"] *= db(sd["duck_effects_db"] * duck)
    # guarantee intelligibility: where music+effects still sit too close to a line, lower them further for that line only
    bed, extra = stem["music"] + stem["effects"], np.zeros(n)
    for l in tm["lines"]:
        i, j = int(l["start"] * SR), int(l["end"] * SR); lv = lambda x: 10 * np.log10(np.mean(x[i:j] ** 2) + 1e-12)
        need = sd["min_voice_margin_db"] - (lv(stem[l["who"]]) - lv(bed))
        if need > 0:
            q = np.arange(max(0, i - SR), min(n, j + SR)); w = np.clip(np.minimum((q - i) / (.5 * SR) + 1, (j - q) / (.9 * SR) + 1), 0, 1); w = w * w * (3 - 2 * w); extra[q] = np.maximum(extra[q], need * w)
    stem["music"] *= db(-extra)[:, None]; stem["effects"] *= db(-extra)[:, None]
    total = sum(stem.values()) * fade
    for k, x in stem.items(): save(st / f"{k}.flac", np.clip(x, -1, 1), ("-sample_fmt", "s16"))
    pre, out = st / "_pre.wav", ROOT / "audio/master.wav"; save(pre, total, ("-c:a", "pcm_f32le")); L, _ = loud(pre)
    lim = db(sd["true_peak_db"] - .4)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(pre), "-af", f"volume={sd['loudness_lufs'] - L + .3:.2f}dB,aresample=192000,alimiter=limit={lim:.4f}:attack=3:release=60:level=false,aresample={SR}", "-t", str(tm["duration"]), "-c:a", "pcm_s16le", str(out)], check=True); pre.unlink()
    print("master: %.1f LUFS, true peak %.1f dBFS" % loud(out)); return out
if __name__ == "__main__": run()
