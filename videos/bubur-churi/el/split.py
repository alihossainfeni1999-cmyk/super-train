# Split the ElevenLabs take at cue boundaries (from its word timestamps), add pauses, write voice.mp3 + timings.json.
import json, subprocess
# (first-word start, last-word end) per cue, from the ElevenLabs word timestamps of the take
W = [(0.148, 2.96), (3.04, 6.32), (6.40, 9.68), (9.76, 13.40), (13.44, 17.24), (17.28, 20.453), (20.507, 23.72),
     (23.76, 25.88), (25.92, 28.213), (28.24, 30.731), (30.80, 33.0), (33.04, 36.827), (36.853, 42.213), (42.24, 45.72), (45.74, 49.2)]
GAP = {1: 0.8, 10: 1.3}   # pause before cue index (after the hook, before the time jump); others 0.35 s
cuts = [0.0] + [(W[i][1] + W[i + 1][0]) / 2 for i in range(len(W) - 1)] + [49.24]
lst, T, t = open('el/list.txt', 'w'), [], 0.3
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono', '-t', '3', 'el/sil.wav'], check=True)
def sil(n, d):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'el/sil.wav', '-t', f'{d:.3f}', f'el/s{n}.wav'], check=True); lst.write(f"file 's{n}.wav'\n")
sil('lead', 0.3)
for i, (a, b) in enumerate(W):
    if i: g = GAP.get(i, 0.35); sil(i, g); t += g
    c0, c1 = cuts[i], cuts[i + 1]
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{c0:.3f}', '-to', f'{c1:.3f}', '-i', 'el/raw.mp3', '-ac', '1', '-ar', '44100',
                    '-af', f'afade=t=in:d=0.01,afade=t=out:st={c1 - c0 - 0.02:.3f}:d=0.02', f'el/c{i:02d}.wav'], check=True)
    lst.write(f"file 'c{i:02d}.wav'\n")
    T.append({'s': round(t + a - c0, 3), 'e': round(t + b - c0, 3)}); t += c1 - c0
lst.close()
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', 'el/list.txt', '-c:a', 'libmp3lame', '-b:a', '192k', 'voice.mp3'], check=True)
json.dump(T, open('timings.json', 'w'), indent=0)
print('voice end', round(t, 2), 'last cue', T[-1])
