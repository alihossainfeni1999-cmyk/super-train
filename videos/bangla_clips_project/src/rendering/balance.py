"""Speech intelligibility check on the stems: voice level against music+effects during every line (needs a finished mix)."""
import json, pathlib, sys
import numpy as np
sys.path.insert(0, str(pathlib.Path(__file__).parent)); import mix
R = mix.ROOT; tm = json.loads((R / "scripts/scene_timing.json").read_text("utf-8")); S = {k: mix.ff(R / f"audio/stems/{k}.flac") for k in ("narrator", "rashed", "mother", "rahima", "music", "effects")}
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9); low = []
for l in tm["lines"]:
    i, j = int(l["start"] * mix.SR), int(l["end"] * mix.SR); v, m, e = rms(S[l["who"]][i:j]), rms(S["music"][i:j]), rms(S["effects"][i:j]); d = v - rms(S["music"][i:j] + S["effects"][i:j])
    print(f"{l['id']:7} voice {v:6.1f}  music {m:6.1f}  fx {e:6.1f}  margin {d:5.1f} dB"); low += [l["id"]] if d < 10 else []
print("margin under 10 dB:", low or "none")
