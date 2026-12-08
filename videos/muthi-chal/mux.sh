#!/bin/bash
# Mux rendered frames + voice (padded with silence to the film length) into the final 9:16 MP4.
set -e
cd "$(dirname "$0")"
DUR=$(node -e "const T=require('./timings.json');console.log((T[T.length-1].e+4.2).toFixed(3))")
ffmpeg -v error -y -framerate 30 -i frames/f_%06d.jpg -i voice.mp3 \
  -filter_complex "[1:a]apad[a]" -map 0:v -map "[a]" -t "$DUR" \
  -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -r 30 -movflags +faststart \
  -c:a aac -b:a 192k -ar 48000 muthi-chal-9x16.mp4
