# মুঠি চাল — 2D village-drama cartoon (9:16)

গ্রামের এক মায়ের ত্যাগের গল্প। ৪:০৩ মিনিট, 1080×1920, 30 fps।

| ফাইল | কী |
|---|---|
| `muthi-chal-9x16.mp4` | ফাইনাল ভিডিও |
| `thumbnail-16x9.png`, `thumbnail-9x16.png` | YouTube / Shorts thumbnail |
| `character-sheet.png` | চরিত্র তালিকা (locked puppets) |
| `script.txt`, `cues.json` | script আর ৬৬টা বাক্য-cue |
| `voice.mp3` | ElevenLabs voice-over — **Towhidul - Narrator** (`uzKg9QGzIsqjJiqLrni8`), model `eleven_v4` |
| `scribe_words.json` | ElevenLabs Scribe শব্দ-timestamp |
| `timings.json` | প্রতিটা cue-এর শুরু/শেষ (Scribe থেকে; cue 11 আর 17 হাতে ঠিক করা) |
| `QA-report.md`, `qa/` | QA রিপোর্ট, প্রতি দৃশ্যের still, আম্মার সাজ বনাম reference |

## কোড
- `puppets.js` — SVG puppet builder আর চরিত্র সংজ্ঞা (`C`)।
- `engine.js` — ৩৮টা দৃশ্য; browser-এ `window.frame(t)` SVG দেয়।
- `render.js` — `node render.js stills <dir> t1 t2…` / `node render.js frames frames 30 4`।
- `mux.sh` — frames + voice → MP4।
- `render-sheet.js`, `render-thumb.js` — চরিত্র তালিকা আর thumbnail।
- `tools/align2.py` — `python3 tools/align2.py . scribe_words.json` cue timing বানায়।

## আবার render করতে
Playwright + Chromium, ffmpeg, আর Noto Sans Bengali font (`apt-get install fonts-noto-core`) লাগবে।

```
node render.js frames frames 30 4   # ~4 মিনিট, frames/ ~1.2 GB
./mux.sh
```
