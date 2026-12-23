#!/bin/bash
# renders the named stories one after another
cd "$(dirname "$0")"; while pgrep -f "[b]uild.sh stories" >/dev/null; do sleep 2; done
for d in "$@"; do ./build.sh stories/$d 4 > /tmp/b-$d.log 2>&1 || echo "FAILED $d" >> /tmp/b-$d.log; done
