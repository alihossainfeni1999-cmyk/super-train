# script.txt + words.json -> timings-youtube.json, timings-facebook.json
import json,re,sys,os
d=sys.argv[1]; n=lambda s:re.sub(r'[^\u0980-\u09ff]','',s)
W=[w for w in json.load(open(d+'/words.json',encoding='utf8')) if w.get('type','word')=='word' and n(w['text'])]
L=[l for l in (re.sub(r'\[[a-z ]+\]\s*','',x).strip() for x in open(d+'/script.txt',encoding='utf8')) if l]
T=[];i=0;bad=0
for l in L:
    ws=[w for w in l.split() if n(w)]; seg=W[i:i+len(ws)]; i+=len(ws); inq=False; q=[]
    for w,s in zip(ws,seg):
        if n(w)!=n(s['text']): bad+=1; print('MISMATCH',w,s['text'])
        if w.startswith('"') or '"' in w[:2]: inq=True
        if inq: q.append(s)
        if w.rstrip('।,').endswith('"'): inq=False
    c=dict(s=round(seg[0]['start'],3),e=round(seg[-1]['end'],3),t=l)
    m=re.search(r'"(.+?)"',l)
    if m: c.update(q=round(q[0]['start'],3),qe=round(q[-1]['end'],3),say=m[1])
    T.append(c)
off=round(T[-1]['e']+.35,3)
CTA={'youtube':[(.08,2.88),(2.96,4.2),(4.24,5.5)],'facebook':[(.16,1.44),(1.52,2.24),(2.32,3.28),(3.36,5.44),(5.52,6.64),(6.72,7.76)]}
for v,c in CTA.items(): json.dump(dict(n=len(T),off=off,T=T+[dict(s=round(off+a,3),e=round(off+b,3)) for a,b in c]),open(f'{d}/timings-{v}.json','w'),ensure_ascii=False)
print(d,'cues',len(T),'words',i,'of',len(W),'mismatch',bad,'end',T[-1]['e'])
if '-v' in sys.argv: [print(k+1,c['s'],c['e'],c.get('q',''),c['t']) for k,c in enumerate(T)]
