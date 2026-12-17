# বুবুর চুড়ি — 2D village-drama cartoon (9:16)

বড় বোনের ত্যাগের গল্প। ১:০০ মিনিট, 1080×1920, 30 fps। Bangla Clips-এর জন্য।

| ফাইল | কী |
|---|---|
| `bubur-churi-9x16.mp4` | ফাইনাল ভিডিও |
| `character-sheet.png` | চরিত্র তালিকা (locked puppets) |
| `cues.json`, `timings.json` | ১৫টা লাইনের script আর প্রতিটার শুরু/শেষ |
| `voice.mp3` | Microsoft Edge Bangla TTS (ফ্রি) — `bn-BD-PradeepNeural`, গতি −12% |
| `QA-report.md`, `qa/` | QA রিপোর্ট আর ফাইনাল ভিডিওর still |

## কোড
- `tts.py` — `python3 tts.py bn-BD-PradeepNeural -12%` → `voice.mp3` + `timings.json` (`pip install edge-tts` লাগবে)।
- `puppets.js` — মুঠি চাল-এর puppet builder, এই গল্পের চরিত্র (`C`) আর চুড়ি/বাক্স অপশন।
- `engine.js` — ১১টা দৃশ্য; browser-এ `window.frame(t)` SVG দেয়।
- `render.js` — `node render.js stills <dir> t1 t2…` / `node render.js frames frames 30 6`।
- `mux.sh` — frames + voice (−16 LUFS) → MP4।
- `render-sheet.js` — চরিত্র তালিকা।

## আবার render করতে
```
node render.js frames frames 30 6   # ~১ মিনিট
./mux.sh
```
