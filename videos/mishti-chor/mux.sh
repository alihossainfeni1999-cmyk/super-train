#!/bin/bash
# ./mux.sh youtube|facebook   (frames/ = YouTube cut, frames-facebook/ = Facebook cut)
set -e
cd "$(dirname "$0")"; V=${1:-youtube}; F=frames; [ "$V" = facebook ] && F=frames-facebook
python3 tools/mix.py "$V"
ffmpeg -v error -y -framerate 30 -i $F/f_%06d.jpg -i audio-$V.wav -map 0:v -map 1:a -shortest \
  -c:v libx264 -preset fast -crf 18 -pix_fmt yuv420p -r 30 -movflags +faststart \
  -c:a aac -b:a 192k -ar 48000 mishti-chor-$V.mp4
