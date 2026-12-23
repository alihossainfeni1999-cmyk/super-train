#!/bin/bash
# ./build.sh stories/xx  -> renders both cuts, mixes the sound, writes out/<story>-youtube.mp4 and -facebook.mp4
set -e
cd "$(dirname "$0")"; D=${1%/}; B=$(basename $D); F=/tmp/hg-frames/$B; W=${2:-4}; mkdir -p out; rm -rf $F; mkdir -p $F/y $F/f
export STORY=$D
for V in youtube facebook; do VARIANT=$V node render.js sfx $D/sfx-$V.json; python3 tools/mix.py $D $V > $D/mix-$V.log; done
node render.js frames $F/y 30 $W > /dev/null
SEAM=$(python3 -c "import json;J=json.load(open('$D/timings-youtube.json'));print(int((J['T'][J['n']]['s']-.6)*30))")
for i in $(seq 0 $((SEAM-1))); do n=$(printf 'f_%06d.jpg' $i); ln $F/y/$n $F/f/$n; done
VARIANT=facebook node render.js frames $F/f 30 $W $SEAM > /dev/null
node render.js thumb thumbnails/$B.png
for V in youtube facebook; do ffmpeg -v error -y -framerate 30 -i $F/${V:0:1}/f_%06d.jpg -i $D/audio-$V.wav -map 0:v -map 1:a -shortest -c:v libx264 -preset fast -crf 19 -pix_fmt yuv420p -r 30 -movflags +faststart -c:a aac -b:a 192k -ar 48000 $F/$B-$V.mp4 & done; wait; mv $F/$B-*.mp4 out/
rm -rf $F; ls -la out/$B-*
