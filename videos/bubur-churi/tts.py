# Make voice.mp3 + timings.json from cues.json with free Microsoft Edge Bangla TTS (one clip per cue, joined with short pauses).
import asyncio, json, subprocess, sys, os
import edge_tts, ssl
import edge_tts.communicate as _ec
_ec.SSL_CTX = ssl.create_default_context(cafile="/root/.ccr/ca-bundle.crt")  # trust the session proxy CA
VOICE = sys.argv[1] if len(sys.argv) > 1 else "bn-BD-PradeepNeural"
RATE = sys.argv[2] if len(sys.argv) > 2 else "+0%"
cues = json.load(open("cues.json"))
os.makedirs("tts", exist_ok=True)
async def one(i, text):
    await edge_tts.Communicate(text.replace('"', ''), VOICE, rate=RATE, proxy=os.environ.get("HTTPS_PROXY")).save(f"tts/c{i:02d}.mp3")
async def main():
    for i, c in enumerate(cues): await one(i, c)
asyncio.run(main())
def dur(f): return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f]))
GAP = {10: 0.9, 1: 0.5}  # extra pause before cue index (time jump, after the hook)
T, t, parts = [], 0.3, []
subprocess.run(["ffmpeg","-v","error","-y","-f","lavfi","-i","anullsrc=r=24000:cl=mono","-t","2","tts/sil.wav"], check=True)
lst = open("tts/list.txt","w")
def sil(sec):
    subprocess.run(["ffmpeg","-v","error","-y","-i","tts/sil.wav","-t",f"{sec:.3f}",f"tts/s{len(parts)}.wav"], check=True)
    lst.write(f"file 's{len(parts)}.wav'\n"); parts.append(sec)
sil(0.3)
for i in range(len(cues)):
    if i: g = 0.6 + GAP.get(i, 0); sil(g); t += g
    subprocess.run(["ffmpeg","-v","error","-y","-i",f"tts/c{i:02d}.mp3","-ar","24000","-ac","1",f"tts/c{i:02d}.wav"], check=True)
    # trim leading/trailing silence of each clip for tight timing
    subprocess.run(["ffmpeg","-v","error","-y","-i",f"tts/c{i:02d}.wav","-af","silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse",f"tts/t{i:02d}.wav"], check=True)
    d = dur(f"tts/t{i:02d}.wav"); T.append({"s": round(t,3), "e": round(t+d,3)}); t += d
    lst.write(f"file 't{i:02d}.wav'\n")
lst.close()
subprocess.run(["ffmpeg","-v","error","-y","-f","concat","-safe","0","-i","tts/list.txt","-c:a","libmp3lame","-b:a","192k","voice.mp3"], check=True)
json.dump(T, open("timings.json","w"), indent=0)
print("voice", dur("voice.mp3"), "last cue end", T[-1]["e"])
