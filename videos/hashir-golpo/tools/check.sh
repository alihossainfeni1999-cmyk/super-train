#!/bin/bash
# tools/check.sh <story> <sheet.jpg>
cd "$(dirname "$0")/.."; python3 tools/report.py $1 & ffmpeg -v error -y -i out/$1-youtube.mp4 -vf "fps=1/2,scale=160:-1,tile=20x3" -frames:v 1 $2; wait
