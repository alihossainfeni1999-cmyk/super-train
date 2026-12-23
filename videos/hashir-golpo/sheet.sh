#!/bin/bash
# ./sheet.sh stories/xx out.jpg [t...]  contact sheet; default = 60% through every cue
cd "$(dirname "$0")"; D=${1%/}; O=$2; shift 2; TS="$@"
[ -z "$TS" ] && TS=$(python3 -c "import json;J=json.load(open('$D/timings-youtube.json'));print(*[round(c['s']+(c['e']-c['s'])*.72,2) for c in J['T']])")
T=$(mktemp -d); STORY=$D node render.js stills $T $TS || exit 1
python3 - $T $O $TS <<'P'
import sys
from PIL import Image,ImageDraw
d,o,*ts=sys.argv[1:]; n=len(ts); c=8; w,h=270,480; r=-(-n//c); im=Image.new('RGB',(c*w,r*h))
for i,t in enumerate(ts):
    a=Image.open(f'{d}/s_{float(t):.2f}.png').convert('RGB').resize((w-4,h-4),3); ImageDraw.Draw(a).text((4,h-20),f'#{i+1} {t}',fill='white',stroke_width=2,stroke_fill='black'); im.paste(a,(i%c*w,i//c*h))
im.save(o,quality=88)
P
rm -rf $T
