"""Step 1: voice. A cast member with "provider": "elevenlabs" uses the ready-made mp3 in audio/ (nothing is generated or charged here);
remove "provider" to go back to the free Microsoft Edge voice (edge-tts, no API key, internet needed for lines not cached). Writes scripts/scene_timing.json from the REAL audio lengths."""
import asyncio, hashlib, json, os, pathlib, subprocess, sys
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parents[2]
SR = 48000

def load_story():
    return json.loads((ROOT / "scripts/storyboard.json").read_text("utf-8"))

def decode(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()

def trim(x, thr=0.006, pad=0.05):
    n = SR // 100
    e = np.array([np.abs(x[i:i + n]).max() for i in range(0, len(x) - n, n)])
    on = np.where(e > thr)[0]
    if not len(on): raise RuntimeError("silent TTS line")
    a, b = max(0, on[0] * n - int(pad * SR)), min(len(x), (on[-1] + 1) * n + int(pad * SR))
    return x[a:b]

def line_path(story, l):
    return ROOT / "audio" / story["voices"][l["who"]]["stem"] / f"{l['id']}_{l['who']}.mp3"

def check_ready(story, l):
    """ElevenLabs lines are made outside this script: stop if the file is missing or the text changed since it was recorded."""
    e, path = story["voices"][l["who"]]["elevenlabs"], line_path(story, l); tag = path.with_suffix(".key")
    key = hashlib.sha1(json.dumps([l["text"], e["voice_id"], e["model"]], ensure_ascii=False).encode()).hexdigest()
    if not path.exists() or not tag.exists() or tag.read_text() != key:
        raise SystemExit(f"{l['id']}: no ElevenLabs recording of this text. Make it with voice {e['name']} ({e['model']}), save it as {path},\nand write {key} into {tag.name}. Or remove \"provider\" for {l['who']} in storyboard.json to use the free voice.")

async def synth(story, l, sem):
    if story["voices"][l["who"]].get("provider") == "elevenlabs": return check_ready(story, l)
    import certifi
    ca = os.environ.get("SSL_CERT_FILE") or os.environ.get("REQUESTS_CA_BUNDLE")
    if ca and os.path.exists(ca): certifi.where = lambda: ca      # honour a corporate/proxy CA bundle
    import edge_tts
    v = {**story["voices"][l["who"]], **l.get("voice", {})}
    path = line_path(story, l)
    key = hashlib.sha1(json.dumps([l["text"], v["voice"], v["rate"], v["pitch"]], ensure_ascii=False).encode()).hexdigest()
    tag = path.with_suffix(".key")
    if path.exists() and tag.exists() and tag.read_text() == key: return
    async with sem:
        for k in range(4):
            try:
                await edge_tts.Communicate(l["text"], v["voice"], rate=v["rate"], pitch=v["pitch"],
                                           proxy=os.environ.get("HTTPS_PROXY")).save(str(path))
                break
            except Exception as e:
                if k == 3: raise SystemExit(f"TTS failed for {l['id']}: {e}\nInternet to speech.platform.bing.com is needed to make new lines.")
                await asyncio.sleep(2 ** k)
    tag.write_text(key); print("voiced", l["id"], flush=True)

def run():
    story = load_story()
    lines = [(s, l) for s in story["scenes"] for l in s["lines"]]
    async def go():
        sem = asyncio.Semaphore(5)
        await asyncio.gather(*(synth(story, l, sem) for _, l in lines))
    asyncio.run(go())
    fps, out, prev = story["fps"], [], None
    for s, l in lines:
        x = trim(decode(line_path(story, l)))
        d = len(x) / SR
        hop = SR // fps
        env = np.array([np.sqrt(np.mean(x[i:i + hop] ** 2)) for i in range(0, len(x), hop)])
        env = np.clip(env / (np.percentile(env, 92) + 1e-6), 0, 1)
        out.append({"id": l["id"], "scene": s["id"], "who": l["who"], "text": l["text"], "start": round(l["at"], 3),
                    "end": round(l["at"] + d, 3), "mouth": [round(float(v), 2) for v in env]})
    bad = []
    for i, o in enumerate(out):
        s = story["scenes"][o["scene"] - 1]
        if o["start"] < s["start"] or o["end"] > s["end"]: bad.append(f"{o['id']} {o['start']}-{o['end']} leaves scene {s['start']}-{s['end']}")
        if i and o["start"] < out[i - 1]["end"] + .1: bad.append(f"{o['id']} starts {o['start']} before {out[i-1]['id']} ends {out[i-1]['end']}")
    (ROOT / "scripts/scene_timing.json").write_text(json.dumps({"fps": fps, "duration": story["duration"],
        "scenes": [{k: s[k] for k in ("id", "name", "start", "end")} for s in story["scenes"]], "lines": out}, ensure_ascii=False, indent=1), "utf-8")
    vs = [f"# {story['title']}", ""]
    for s in story["scenes"]:
        vs.append(f"\n## দৃশ্য {s['id']} — {s['name']} ({s['start']}–{s['end']} s)")
        vs += [f"[{o['start']:.2f}–{o['end']:.2f}] {o['who']}: {o['text']}" for o in out if o["scene"] == s["id"]]
    (ROOT / "scripts/voiceover_script.txt").write_text("\n".join(vs) + "\n", "utf-8")
    def ts(t): m = round(t * 1000); return f"{m//3600000:02}:{m//60000%60:02}:{m//1000%60:02},{m%1000:03}"
    (ROOT / "subtitles/bengali.srt").write_text("\n".join(
        f"{i}\n{ts(c['s'])} --> {ts(c['e'])}\n{c['t']}\n" for i, c in enumerate(cues(out), 1)), "utf-8")
    (ROOT / "subtitles/cues.json").write_text(json.dumps(cues(out), ensure_ascii=False), "utf-8")
    for o in out: print(f"{o['id']:8} {o['start']:7.2f} {o['end']:7.2f}")
    if bad: raise SystemExit("TIMING PROBLEMS:\n" + "\n".join(bad))

def cues(lines, width=46):
    """Split long lines at punctuation/space into readable one-line cues, timed by character share."""
    out = []
    for o in lines:
        words, chunks, cur = o["text"].split(), [], ""
        for w in words:
            if cur and (len(cur) + len(w) + 1 > width or (cur[-1] in "।…!?" and len(cur) > 18)):
                chunks.append(cur); cur = w
            else: cur = (cur + " " + w).strip()
        if len(cur) < 12 and chunks and len(chunks[-1]) + len(cur) < width + 14: chunks[-1] += " " + cur
        else: chunks.append(cur)
        tot, t = sum(map(len, chunks)), o["start"]
        for c in chunks:
            e = t + (o["end"] - o["start"]) * len(c) / tot
            out.append({"s": round(t, 3), "e": round(e, 3), "t": c, "who": o["who"]}); t = e
        out[-1]["e"] = round(out[-1]["e"] + .15, 3)
    return out

if __name__ == "__main__": run()
