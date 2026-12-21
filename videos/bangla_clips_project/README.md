# ছয় বছর পর মায়ের জন্য শাড়ি নিয়ে ফিরল ছেলে… — Bangla Clips

৫ মিনিটের বাংলা 2D অ্যানিমেশন (1920x1080, 24 fps)। সব ছবি, নড়াচড়া, মিউজিক ও সাউন্ড ইফেক্ট এই ফোল্ডারের কোড থেকে তৈরি। রেন্ডার করতে কোনো paid API লাগে না।

ফাইনাল ভিডিও: `output/final_video.mp4`

## একবারের সেটআপ (Ubuntu / Debian)

```bash
sudo apt install ffmpeg fluidsynth fluid-soundfont-gm nodejs npm python3-venv
cd videos/bangla_clips_project
npm install --no-save playwright && npx playwright install chromium
python3 -m venv .venv && .venv/bin/pip install numpy edge-tts certifi
```

## চালানো

```bash
.venv/bin/python render.py                      # পুরো ভিডিও -> output/final_video.mp4
.venv/bin/python render.py --preview            # প্রথম ৩০ সেকেন্ড -> output/preview.mp4
.venv/bin/python render.py --from 60 --to 85    # যেকোনো অংশ -> output/range_60_85.mp4
.venv/bin/python render.py --no-subs            # সাবটাইটেল ও স্পিচ বাবল ছাড়া
.venv/bin/python render.py --audio-only         # শুধু অডিও
.venv/bin/python src/rendering/qc.py output/final_video.mp4 0 300   # শুধু যাচাই
```

`--skip-plates` দিলে আগের তৈরি ব্যাকগ্রাউন্ড ব্যবহার হয়, `--workers N` দিয়ে কতগুলো CPU কোর কাজ করবে ঠিক করা যায়। প্রতিবার রেন্ডারের শেষে `qc.py` নিজে থেকেই চলে।

## ভয়েস

ভয়েসগুলো ElevenLabs (Eleven v4) দিয়ে তৈরি: বর্ণনাকারী ও রাশেদ — Ali Hossain, মা — Farzana, রহিমা — Sharmin। mp3 ফাইলগুলো `audio/narration` ও `audio/dialogue`-এ আছে, তাই আবার রেন্ডার করলে নতুন ক্রেডিট খরচ হয় না। কোনো সংলাপ বদলালে সেই লাইনটি ElevenLabs-এ আবার তৈরি করতে হবে; না করলে `render.py` কোন ফাইল লাগবে তা জানিয়ে থামে।

বিনামূল্যের ভয়েসে ফিরতে `scripts/storyboard.json`-এ চরিত্রের `"provider"` লাইনটি মুছে দিন; তখন `edge-tts` (ইন্টারনেট লাগে) ব্যবহার হবে। আগের বিনামূল্যের ভয়েসগুলো `audio/edge_backup`-এ রাখা আছে।

## কোথায় কী আছে

| কী বদলাবেন | ফাইল |
|---|---|
| সংলাপ, সময়, ভয়েস | `scripts/storyboard.json` |
| পড়ার মতো স্ক্রিপ্ট | `scripts/voiceover_script.txt` |
| প্রতিটি লাইনের আসল সময় ও ঠোঁট নড়া | `scripts/scene_timing.json` (নিজে তৈরি হয়) |
| সাউন্ড ইফেক্ট ও মিউজিকের সময় | `scripts/sound_design.json` |
| ১২টি দৃশ্য | `scenes/scene_01` … `scenes/scene_12`, সাধারণ অংশ `scenes/common.js` |
| চরিত্র (চেহারা, পোশাক, নড়াচড়া) | `src/characters/rig.js` |
| জিনিসপত্র ও পরিবেশ | `src/animation/props.js`, `src/animation/sets.js`, `src/rendering/backgrounds.js` |
| চরিত্র রেফারেন্স | `assets/characters/character_sheet.png` |
| সাবটাইটেল | `subtitles/bengali.srt` |
| আলাদা অডিও স্টেম | `audio/stems/` (রেন্ডারের সময় তৈরি হয়, git-এ নেই) |

## চরিত্রের নিয়ম

`rig.js`-এর `CAST` ও `HEADS`-এ প্রতিটি চরিত্রের রং ও মাপ এক জায়গায় লক করা, তাই দৃশ্যভেদে চেহারা বা পোশাক বদলায় না। শৈশবের রাশেদ আলাদা চরিত্র (`child`): হলুদ-লাল ডোরাকাটা হাফহাতা গেঞ্জি, নীল হাফপ্যান্ট, খালি পা। শৈশবের স্মৃতিতে মা তরুণী (`young`)।
