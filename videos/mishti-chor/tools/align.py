# Exact word-count alignment: cues.json + Scribe words -> timings.json ({s,e,q}; q = start of the quoted line after "কইল,")
import json,re
r=json.load(open('words.json',encoding='utf8')); r=r['words'] if isinstance(r,dict) else r
n=lambda s:re.sub(r'[^\u0980-\u09ff]','',s)
W=[]
for x in r:
    if x.get('type')!='word' or x['text'].startswith('['): continue
    ps=[p for p in x['text'].split('—') if n(p)]; L=sum(len(n(p)) for p in ps); a=x['start']
    for p in ps:
        b=a+(x['end']-x['start'])*len(n(p))/L; W.append((n(p),a,b,p)); a=b
T=[];i=0;bad=0
for c in json.load(open('cues.json',encoding='utf8')):
    ws=[n(w) for w in c.split() if n(w)]; seg=W[i:i+len(ws)]; i+=len(ws)
    if [s[0] for s in seg]!=ws: bad+=1; print('MISMATCH',c,[s[0] for s in seg])
    d=dict(s=round(seg[0][1],3),e=round(seg[-1][2],3))
    for k,s in enumerate(seg[:-1]):
        if s[0] in('কইল','কইলাম') and s[3].endswith(','): d['q']=round(seg[k+1][1],3)
    T.append(d)
print('cues',len(T),'words used',i,'of',len(W),'mismatches',bad); json.dump(T,open('timings.json','w'))
