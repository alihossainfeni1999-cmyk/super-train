# Voice + ending line + sound effects -> <story>/audio-<variant>.wav.   python3 tools/mix.py <story dir> youtube|facebook
import json,subprocess,sys,wave,os
import numpy as np
D,V=sys.argv[1:3]; R=48000
J=json.load(open(f'{D}/timings-{V}.json')); F=json.load(open(f'{D}/sfx-{V}.json')); DUR=F['dur']; OFF=J['off']
def ff(args): return np.frombuffer(subprocess.run(['ffmpeg','-v','error',*args,'-ac','1','-ar',str(R),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(float)
gain='1.4dB'
voice=ff(['-i',f'{D}/voice.mp3','-i',f'lib/cta-{V}.mp3','-filter_complex',f'[0:a]aresample=44100,apad,atrim=0:{OFF}[v];[1:a]volume={gain},aresample=44100[c];[v][c]concat=n=2:v=0:a=1,loudnorm=I=-14:TP=-1.5:LRA=11'])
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
for n_,t_,l_,*c_ in F['fx']: hit(n_,max(0,t_),l_,c_[0] if c_ else None)
# gentle peak limiter (-1.5 dBFS)
a=np.abs(out); L=int(.005*R); pad=np.pad(a,L); env=np.max(np.lib.stride_tricks.sliding_window_view(pad,2*L+1)[::48],axis=1)
g=np.minimum(1,db(-1.5)/np.maximum(env,1e-9)); g=np.convolve(np.pad(g,5,mode='edge'),np.ones(11)/11,'valid'); g=np.minimum(g,np.minimum(1,db(-1.5)/np.maximum(env,1e-9)))
out*=np.interp(np.arange(len(out)),np.arange(len(g))*48,g); out=np.clip(out,-db(-1.4),db(-1.4))
w=wave.open(f'{D}/audio-{V}.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((out*32767).astype('<i2').tobytes()); w.close()
fx=out-dry; print(V,'len %.2f'%DUR,'sounds',len(LOG),'max gain cut %.1f dB'%(20*np.log10(g.min())))
worst=[]
for t,k in sorted(LOG):
    i=int(t*R); r=lambda x:20*np.log10(np.sqrt(np.mean(x[i:i+int(.3*R)]**2))+1e-6); worst.append((round(r(fx)-r(dry),1),k,t))
print('loudest vs voice (dB, first 0.3s):',sorted(worst,reverse=True)[:14]); print('quietest:',sorted(worst)[:6])
