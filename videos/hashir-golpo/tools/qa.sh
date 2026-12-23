#!/bin/bash
# technical check of the finished files: tools/qa.sh 02-morog ...
cd "$(dirname "$0")/.."
for s in "$@"; do for v in youtube facebook; do f=out/$s-$v.mp4
 n=$(ffprobe -v error -select_streams v -show_entries stream=width,height,r_frame_rate,duration -of csv=p=0 $f); a=$(ffprobe -v error -select_streams a -show_entries stream=duration -of csv=p=0 $f)
 r=$(ffmpeg -hide_banner -nostats -i $f -vf blackdetect=d=0.1:pix_th=0.05,freezedetect=n=0.0001:d=1.5 -af ebur128=peak=true:framelog=quiet -f null - 2>&1 | grep -oE "black_start:[0-9.]+|freeze_start: [0-9.]+|I: +-[0-9.]+ LUFS|Peak: +-?[0-9.]+ dBFS" | tr '\n' ' ')
 echo "$s $v | v $n a $a | $(du -m $f | cut -f1)MB | $r"; done; done
