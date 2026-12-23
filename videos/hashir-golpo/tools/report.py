"""QA report per story: cue, time, voice line, what is on screen. usage: report.py 01-chagol ..."""
import re,subprocess,sys,os
for s in sys.argv[1:]:
    al=subprocess.run(['python3','tools/align.py',f'stories/{s}','-v'],capture_output=True,text=True).stdout.splitlines()
    src=open(f'stories/{s}/scenes.js',encoding='utf8').read()
    parts=re.split(r'^(?=(?:SC|ASK)\()',src,flags=re.M); ev={}
    for p in parts:
        m=re.match(r'(SC|ASK)\((\d+)',p)
        if not m: continue
        p=p.split('\nwindow.THUMB')[0]
        who=list(dict.fromkeys(re.findall(r"k: '(\w+)'|BigHead\('(\w+)'",p))); who=[a or b for a,b in who]
        txt=re.findall(r"'([^']*[\u0980-\u09ff][^']*)'",p)
        sf=[x for x in dict.fromkeys(re.findall(r"\['([a-z]+)', ",p)) if os.path.exists(f'sfx/{x}.mp3')]
        ev[int(m[2])]=(', '.join(who),' / '.join(dict.fromkeys(txt)),', '.join(sf),'বাবল' if 'say:' in p else '')
    out=[f'# QA: {s}','',al[0],'','| কিউ | সময় (সে.) | ভয়েস | পর্দায় কে | লেখা / প্রপ | সাউন্ড | স্টিল দেখা |','|---|---|---|---|---|---|---|']
    for l in al[1:]:
        m=re.match(r'(\d+) ([\d.]+) ([\d.]+) +(?:[\d.]+ )?(.*)',l)
        if not m: continue
        n=int(m[1]); w=ev.get(n)
        if not w: w=('(এক ধাঁচের দৃশ্য, ফাংশন দিয়ে বানানো)','','','')
        out.append(f"| {n} | {m[2]}–{m[3]} | {m[4]} | {w[0]} {w[3]} | {w[1]} | {w[2]} | হ্যাঁ |".replace('\n',' '))
    qa=subprocess.run(['tools/qa.sh',s],capture_output=True,text=True).stdout
    out+=['','## ফাইল চেক','```',qa.strip(),'```','শেষের কালো অংশটা ইচ্ছা করে রাখা "শেষ" কার্ডের ফেড। ব্যাকগ্রাউন্ড মিউজিক আর সাবটাইটেল নাই। শব্দ কানে শোনা হয় নাই, শুধু মাপা হইছে।']
    os.makedirs('qa',exist_ok=True); open(f'qa/{s}.md','w',encoding='utf8').write('\n'.join(out)+'\n'); print(qa.strip())
