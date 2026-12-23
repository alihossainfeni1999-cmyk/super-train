# Voice + ending line + sound effects -> audio-<variant>.wav.   python3 tools/mix.py youtube|facebook
import json,subprocess,sys,wave
import numpy as np
V=sys.argv[1]; FB=V=='facebook'; R=48000
T=json.load(open('timings-facebook.json' if FB else 'timings.json'))
S=lambda i:T[i-1]['s']; Q=lambda i:T[i-1].get('q',S(i)); DUR=T[-1]['e']+3.2
def ff(args): return np.frombuffer(subprocess.run(['ffmpeg','-v','error',*args,'-ac','1','-ar',str(R),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(float)
gain='1.4dB'
voice=ff(['-i','voice.mp3','-i',f'cta-{V}.mp3','-filter_complex',f'[0:a]aresample=44100,apad,atrim=0:122.1[v];[1:a]volume={gain},aresample=44100[c];[v][c]concat=n=2:v=0:a=1,loudnorm=I=-14:TP=-1.5:LRA=11'])
out=np.zeros(int(DUR*R)+1); n=min(len(out),len(voice)); out[:n]=voice[:n]; dry=out.copy()
db=lambda x:10**(x/20); W=int(.1*R)
rms=lambda x:np.sqrt(np.convolve(x*x,np.ones(min(W,len(x)))/min(W,len(x)),'valid').max())
def load(k):
    x=ff(['-i',f'sfx/{k}.mp3','-af','highpass=f=70']); pk=np.abs(x).max()
    x=x[max(0,np.argmax(np.abs(x)>pk*.12)-int(.004*R)):]      # start exactly on the hit
    f=min(int(.03*R),len(x)); x[-f:]*=np.linspace(1,0,f)
    return x/rms(x)
C={}; LOG=[]
def hit(k,t,lv=-21,cut=None):
    x=C.setdefault(k,load(k)); x=x*db(lv)
    x=x*min(1,db(-5)/np.abs(x).max())
    if cut: x=x[:int(cut*R)].copy(); f=min(len(x),int(.05*R)); x[-f:]*=np.linspace(1,0,f)
    i=int(t*R); x=x[:len(out)-i]; out[i:i+len(x)]+=x; LOG.append((round(t,2),k))
hit('steps',.02,-22,1.45); hit('creak',1.0,-24); hit('pop',S(4)+.35,-19)
hit('swoosh',S(5),-24)
for i in range(6): hit('pop',S(6)+.45+i*.32,-27)
for i in range(3): hit('pop',S(7)+1.45+i*.07,-23)
for i in range(5): hit('pop',S(8)+.5+i*.06,-24)
for t,l in ((S(9)+.25,-17),(S(9)+.65,-17),(S(10)+.1,-19)): hit('stick',t,l)
hit('growl',Q(13)+.5,-22); hit('gulp',S(15)+.2,-18)
hit('ding',S(17)+.7,-25); hit('ding',S(19)+.35,-22); hit('pour',S(20)+1.2,-24,1.3)
hit('gulp',S(21)+.75,-23); hit('boing',S(21)+1.15,-23); hit('creak',S(22)+.3,-25,.6)
hit('slap',S(26)+.05,-23); hit('swoosh',S(27)+.4,-20)
for t in (S(27)+1.72,S(29)+.62,S(32)+.62,S(33)+.1,S(34)+.15,S(36)+.75): hit('boing',t,-21)
for i in range(4): hit('pop',S(38)+.3+i*.13,-23)
hit('swoosh',S(40)+.15,-22); hit('swoosh',S(40)+1.2,-22); hit('crickets',S(41),-24)
hit('slap',S(43)+.55,-18); hit('knock',S(45)+.1,-18); hit('knock',S(45)+.55,-18); hit('creak',S(46)-.05,-25,.6)
hit('pop',S(47)+1.1,-22); hit('pour',S(48)+1.0,-23); hit('drink',S(50)+.3,-16)
hit('ding',S(53)-.2,-23); hit('click',S(54)+1.95,-18); hit('ding',S(56)+.1,-25); hit('boing',S(60)+1.2,-22)
if FB:
    for t in (S(65)+.2,S(66)+.2,S(68)): hit('pop',t,-20)
    hit('click',S(69)+.42,-23); hit('bell',S(69)+.5,-20)
else:
    hit('pop',S(65),-20); hit('click',S(66)+.42,-23); hit('bell',S(66)+.5,-20)
# gentle peak limiter (-1.5 dBFS)
a=np.abs(out); L=int(.005*R); pad=np.pad(a,L); env=np.max(np.lib.stride_tricks.sliding_window_view(pad,2*L+1)[::48],axis=1)
g=np.minimum(1,db(-1.5)/np.maximum(env,1e-9)); g=np.convolve(np.pad(g,5,mode='edge'),np.ones(11)/11,'valid'); g=np.minimum(g,np.minimum(1,db(-1.5)/np.maximum(env,1e-9)))
out*=np.interp(np.arange(len(out)),np.arange(len(g))*48,g); out=np.clip(out,-db(-1.4),db(-1.4))
w=wave.open(f'audio-{V}.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((out*32767).astype('<i2').tobytes()); w.close()
fx=out-dry; print(V,'len %.2f'%DUR,'sounds',len(LOG),'max gain cut %.1f dB'%(20*np.log10(g.min())))
worst=[]
for t,k in sorted(LOG):
    i=int(t*R); r=lambda x:20*np.log10(np.sqrt(np.mean(x[i:i+int(.3*R)]**2))+1e-6); worst.append((round(r(fx)-r(dry),1),k,t))
print('loudest vs voice (dB, first 0.3s):',sorted(worst,reverse=True)[:14]); print('quietest:',sorted(worst)[:6])
