# Split the ElevenLabs take into lines at the real silences between them, add pauses, write voice.mp3 + timings.json.
# Cut points are the middle of the longest quiet run (< -45 dB) near each line boundary, so no word is clipped;
# each line's start/end come from the audio itself (first/last 10 ms window above -40 dB).
import json, subprocess
import numpy as np
SR = 44100
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'el/raw.mp3', '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True, check=True).stdout
x = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
hop = SR // 100
db = np.array([20 * np.log10(np.sqrt(np.mean(x[i:i + 2 * hop] ** 2)) + 1e-9) for i in range(0, len(x) - 2 * hop, hop)])
# line boundaries (end of last word, start of next) from the ElevenLabs word timestamps; used only to find the nearby silence
B = [(2.96, 3.04), (6.32, 6.40), (9.68, 9.76), (13.40, 13.44), (17.24, 17.28), (20.453, 20.507), (23.72, 23.76),
     (25.88, 25.92), (28.213, 28.24), (30.731, 30.80), (33.0, 33.04), (36.827, 36.853), (42.213, 42.24), (45.72, 45.74)]
def quiet_mid(a, b):
    lo, hi = int((a - .7) * 100), int((b + .3) * 100)
    q = db[lo:hi] < -45
    best, s = (0, 0), None
    for k in range(len(q) + 1):
        if k < len(q) and q[k]:
            s = k if s is None else s
        elif s is not None:
            best = max(best, (s, k), key=lambda r: r[1] - r[0]); s = None
    return (lo + (best[0] + best[1]) / 2) / 100
cuts = [0.0] + [quiet_mid(a, b) for a, b in B] + [len(x) / SR]
GAP = {1: 0.6, 10: 1.1}   # extra pause before cue index; others 0.2 s (on top of the take's own pause)
pcm, T, t = [np.zeros(int(.3 * SR), np.float32)], [], .3
for i in range(len(cuts) - 1):
    if i:
        g = GAP.get(i, .2); pcm.append(np.zeros(int(g * SR), np.float32)); t += g
    seg = x[int(cuts[i] * SR):int(cuts[i + 1] * SR)]
    loud = np.where(db[int(cuts[i] * 100):int(cuts[i + 1] * 100)] > -40)[0]
    T.append({'s': round(t + loud[0] / 100, 3), 'e': round(t + (loud[-1] + 2) / 100, 3)})
    pcm.append(seg); t += len(seg) / SR
y = (np.concatenate(pcm) * 32767).astype(np.int16).tobytes()
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '192k', 'voice.mp3'], input=y, check=True)
json.dump(T, open('timings.json', 'w'), indent=0)
print('cuts', [round(c, 2) for c in cuts]); print('voice end', round(t, 2), 'last cue', T[-1])
