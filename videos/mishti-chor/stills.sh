#!/bin/bash
# one still per cue (75% through) + contact sheets in qa/
cd "$(dirname "$0")"; rm -rf qa/tmp; mkdir -p qa/tmp
mapfile -t TS < <(node -e "require('./timings.json').forEach(c=>console.log((c.s+(c.e-c.s)*${1:-.75}).toFixed(2)))")
for k in 0 1 2; do a=(); for i in "${!TS[@]}"; do ((i%3==k)) && a+=("${TS[$i]}"); done; node render.js stills qa/tmp "${a[@]}" & done; wait
ls qa/tmp/*.png | sort -t_ -k2 -V > qa/tmp/l; i=0; while read f; do printf -v n "%02d" $((++i)); mv "$f" qa/tmp/c$n.png; done < qa/tmp/l
for s in 0 1 2 3; do ffmpeg -v error -y -start_number $((s*16+1)) -i qa/tmp/c%02d.png -frames:v 1 -vf "scale=270:-1,tile=8x2" qa/sheet$((s+1)).jpg & done; wait
