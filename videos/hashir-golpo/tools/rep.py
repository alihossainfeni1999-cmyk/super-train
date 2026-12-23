# python3 tools/rep.py file <<< "old ⇒ new" lines; every old text must exist
import sys
p=sys.argv[1]; s=open(p,encoding='utf8').read(); bad=0
for l in sys.stdin.read().split('\n'):
    if ' ⇒ ' not in l: continue
    a,b=l.split(' ⇒ ')
    if a not in s: print('MISSING',a); bad=1; continue
    s=s.replace(a,b)
open(p,'w',encoding='utf8').write(s)
