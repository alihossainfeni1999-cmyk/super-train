#!/bin/bash
# contact.sh outfile cols img...
out=$1; cols=$2; shift 2
n=$#; rows=$(( (n + cols - 1) / cols ))
ffmpeg -v error -y $(for f in "$@"; do echo -n "-i $f "; done) -filter_complex "$(i=0; for f in "$@"; do echo -n "[$i:v]scale=360:640[v$i];"; i=$((i+1)); done; for ((j=0;j<n;j++)); do echo -n "[v$j]"; done; echo -n "xstack=inputs=$n:layout=$(for ((j=0;j<n;j++)); do c=$((j%cols)); r=$((j/cols)); x=$([ $c -eq 0 ] && echo 0 || echo $(for ((k=0;k<c;k++)); do echo -n "w0+"; done | sed 's/+$//')); y=$([ $r -eq 0 ] && echo 0 || echo $(for ((k=0;k<r;k++)); do echo -n "h0+"; done | sed 's/+$//')); echo -n "${x}_${y}|"; done | sed 's/|$//'):fill=black")" -frames:v 1 "$out"
