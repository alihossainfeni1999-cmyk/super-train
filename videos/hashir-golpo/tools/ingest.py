# One-off: pull voices, sfx and Scribe words out of the saved ElevenLabs status files.
import json,sys,subprocess,os
from concurrent.futures import ThreadPoolExecutor as X
SL={'pq0f':'01-chagol','mDLS':'02-morog','A6W0':'03-bhut','U8lF':'04-tiranobboi','SKPZ':'05-protarok','Xd7b':'06-online','5A26':'07-pa','PRjg':'08-atash','YF2e':'09-wifi','ivJd':'10-mehman'}
TR=dict(zip(['91Lv','OhGv','1yRG','3nDv','nK03','Mh8S','PtDe','CKIL','fviP','iFHX'],SL.values()))
FX={'VpZ2':'goat','EQ30':'rooster','NkMI':'phone','RFGb':'snore','25X2':'wahwah','Nv49':'splash','7V4H':'scramble','K9Vb':'cash','rxEy':'spooky','3vlU':'thud','utiW':'paper','YjWr':'cheer','OpR1':'munch','uHHx':'sting'}
def load(p):
    r=open(p,encoding='utf8').read(); return json.JSONDecoder().raw_decode(r[r.index('{'):])[0]
v,fx,tr=map(load,sys.argv[1:4]); jobs=[]
print('voices',v['status_counts'],'fx',fx['status_counts'],'tr',tr['status_counts'])
for d in(v,fx):
    for m in d['media']:
        k=m['url'].split('/content_generation/')[1][:4]
        if k in SL:
            os.makedirs('stories/'+SL[k],exist_ok=True); open(f'stories/{SL[k]}/script.txt','w',encoding='utf8').write(m['prompt']+'\n'); jobs.append((m['url'],f'stories/{SL[k]}/voice.mp3'))
        elif k in FX: jobs.append((m['url'],f'sfx/{FX[k]}.mp3'))
list(X(8).map(lambda j:subprocess.run(['curl','-sSf','-m','60','-o',j[1],j[0]],check=True),jobs)); print('files',len(jobs))
for t in tr.get('transcripts') or []:
    g=next(l['download_url'] for l in tr['generation_links'] if l['generation_id']==t['generation_id'])
    k=TR[g.split('/content_generation/')[1][:4]]
    w=t['words'] if len(t['words'])>=t['word_count'] else None
    if not w: w=json.loads(subprocess.run(['curl','-sSf','-m','60',t['words_download_url']],check=True,capture_output=True).stdout)
    json.dump(w,open(f'stories/{k}/words.json','w'),ensure_ascii=False); print(k,t['source'],t['word_count'],len(w),str(w)[:90])
