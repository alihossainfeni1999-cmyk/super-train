# বুবুর চুড়ি — 2D village-drama cartoon (9:16)

বড় বোনের ত্যাগের গল্প। ০:৫৯ মিনিট, 1080×1920, 30 fps। Bangla Clips-এর জন্য।

| ফাইল | কী |
|---|---|
| `bubur-churi-9x16.mp4` | ফাইনাল ভিডিও |
| `character-sheet.png` | চরিত্র তালিকা (locked puppets) |
| `cues.json`, `timings.json` | ১৫টা লাইনের script আর প্রতিটার শুরু/শেষ |
| `voice.mp3` | ElevenLabs — নিজের clone করা ভয়েস **Ali Hossain** (`RGRmTlg4QWVAoKVserEh`), model `eleven_v4`, এক টেক (৩৭৬ credit) |
| `el/raw.mp3`, `el/split.py` | ElevenLabs-এর আসল টেক; লাইনের মাঝের নীরবতায় কাইটা বিরতি দিয়া `voice.mp3` + `timings.json` বানায় |
| `QA-report.md`, `qa/` | QA রিপোর্ট আর ফাইনাল ভিডিওর still |

## কোড
- `el/split.py` — `python3 el/split.py` → ElevenLabs টেক থেইকা `voice.mp3` + `timings.json`।
- `tts.py` — পুরান ফ্রি ভয়েস (Microsoft Edge TTS) বানানোর স্ক্রিপ্ট, এখন ব্যবহার হয় না।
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

## থাম্বনেইল

- `thumbnail-16x9.png` (1280×720): YouTube-এর জন্য
- `thumbnail-9x16.png` (1080×1920): Shorts / Facebook Reels কভারের জন্য
- আবার বানাতে: `node render-thumb.js`
