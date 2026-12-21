"""Original score, written as MIDI at 60 bpm (1 beat = 1 s) so every cue lands on picture. Rendered by FluidSynth + FluidR3 GM (free)."""
import pathlib, shutil, struct, subprocess
ROOT = pathlib.Path(__file__).resolve().parents[2]
SF = ["/usr/share/sounds/sf2/FluidR3_GM.sf2", "/usr/share/sounds/sf2/default-GM.sf2"]
N = {"C":0,"C#":1,"D":2,"Eb":3,"E":4,"F":5,"F#":6,"G":7,"A":9,"Bb":10,"B":11}
CH = {"Dm":["D","F","A"],"Bb":["Bb","D","F"],"F":["F","A","C"],"C":["C","E","G"],"Gm":["G","Bb","D"],"A7":["A","C#","G"],"Am":["A","C","E"]}
p = lambda s: N[s[:-1]] + 12 * (int(s[-1]) + 1)
PIANO, STR, VLN, FLT, CEL = range(5)
PROG = {PIANO: 0, STR: 48, VLN: 40, FLT: 73, CEL: 42}
ev = []
def note(ch, t, d, n, v):
    ev.append((t, 1, ch, n, max(1, min(127, int(v))))); ev.append((t + d, 0, ch, n, 0))
def tri(c, o): # close voicing rising from octave o
    out, last = [], 0
    for k in CH[c]:
        n = N[k] + 12 * (o + 1)
        while n < last: n += 12
        out.append(n); last = n
    return out
def arp(t, c, bar, v, o=3, sparse=False):
    r, th, fi = tri(c, o); pat = [r, fi, r + 12, th + 12, fi + 12, th + 12, r + 12, fi]
    if sparse:
        for i, n in enumerate([r, fi, th + 12]): note(PIANO, t + i * .5, bar - i * .5, n, v * (1 - .1 * i))
    else:
        for i in range(int(bar * 2)): note(PIANO, t + i * .5 + (.012 if i % 2 else 0), .95, pat[i % 8], v * (1 if i % 4 == 0 else .8))
def pad(t, c, bar, v, o=3):
    note(CEL, t, bar + .25, tri(c, 2)[0], v)
    for n in tri(c, o): note(STR, t, bar + .3, n, v * .85)
def mel(ch, t, seq, v):
    for d, n in seq:
        if n: note(ch, t, d * 1.02, p(n), v)
        t += d
TH = [(1.5,"D5"),(.5,"F5"),(1,"E5"),(1,"D5"),(2,"D5"),(1,"C5"),(1,"Bb4"),(2,"A4"),(1,"C5"),(1,"A4"),(3,"G4"),(1,"E4"),(1.5,"G4"),(.5,"Bb4"),(1,"D5"),(1,"C5"),(2,"A4"),(2,"F4"),(1,"E4"),(1,"G4"),(2,"C#5"),(4,"D5")]
TC = ["Dm","Bb","F","C","Gm","Dm","A7","Dm"]
MA = [(1.5,"C5"),(.5,"A4"),(1,"F5"),(1,"E5"),(2,"D5"),(1,"C5"),(1,"A4"),(2,"Bb4"),(1,"D5"),(1,"C5"),(3,"G4"),(1,"A4"),(1.5,"C5"),(.5,"D5"),(1,"F5"),(1,"A5"),(2,"G5"),(2,"E5"),(1,"D5"),(1,"C5"),(2,"Bb4"),(4,"A4")]
MC = ["F","Dm","Bb","C","F","C","Bb","F"]
def prog(t, cs, bar, v, arpv=0, sparse=False, padv=0):
    for i, c in enumerate(cs):
        if arpv: arp(t + i * bar, c, bar, arpv, sparse=sparse)
        if padv: pad(t + i * bar, c, bar, padv)
def compose():
    # 1 hook
    prog(1, ["Dm"], 4, 0, 34, True, 26); prog(5, ["Bb"], 3.4, 0, 40, True, 30)
    prog(8.6, ["F"], 4.6, 0, 46, False, 26); mel(PIANO, 10, [(1,"C5"),(1,"D5"),(1.4,"F5")], 50)
    note(PIANO, 13.5, 4, p("D2"), 44); note(PIANO, 16, 3, p("A4"), 36); note(PIANO, 18.3, 2.6, p("F4"), 40); note(PIANO, 18.8, 2.4, p("D5"), 36)
    pad(20.8, "Gm", 2.4, 38); pad(23.2, "A7", 2.4, 46); pad(25.6, "Dm", 2, 54); pad(27.6, "A7", 2, 62); mel(VLN, 25.6, [(1,"A4"),(1,"D5"),(2,"E5")], 56)
    # 2 home, 3 promise
    prog(30, MC, 4, 0, 44, False, 24); mel(FLT, 30.5, MA[:7], 60); mel(FLT, 52, [(1,"F5"),(1,"E5"),(1,"D5"),(3,"C5")], 48)
    prog(62, ["F","C","Dm","Bb","F","C"], 4, 0, 42, False, 34); mel(VLN, 74.5, [(1.5,"A4"),(.5,"C5"),(2,"F5"),(1.5,"E5"),(.5,"D5"),(2.5,"C5")], 52)
    # 4 abroad
    for i in range(16):
        c = ["Dm","Dm","Bb","Bb","Gm","Gm","A7","A7"][i % 8]; r = tri(c, 2)[0]
        for k in range(2): note(CEL, 85.4 + i + k * .5, .4, r + (12 if k else 0), 52); note(PIANO, 85.4 + i + k * .5, .5, tri(c, 4)[(i + k) % 3], 38)
    pad(101.4, "Bb", 4, 22); pad(105.4, "F", 5, 20); mel(PIANO, 110.6, [(1,"A4"),(1,"G4"),(2.4,"D4")], 40)
    # 5 waiting
    prog(115, ["Dm","Bb","F","C","Gm","Dm"], 4, 0, 36, False, 22); mel(FLT, 121, [(1,"A4"),(1.4,"C5")], 40); mel(PIANO, 133.6, [(1,"D5"),(1,"C5"),(1,"A4"),(2,"F4")], 46)
    # 6 illness
    for i, c in enumerate(["Dm","Gm","Bb","A7","Dm","A7"]): pad(140 + i * 3.6, c, 3.6, 34 + i * 4)
    for i in range(20): note(PIANO, 146 + i * .5, .5, p("D3") if i % 4 else p("D2"), 34 + i)
    note(PIANO, 157, 6, p("D2"), 36); pad(161.4, "Gm", 3, 26)
    # 7 news: a thin held note, then nothing at all
    note(STR, 165.6, 9.6, p("A4"), 26); note(STR, 168, 7.2, p("Bb3"), 22)
    # 8 return
    note(CEL, 184, 5, p("D3"), 46); mel(CEL, 187.5, [(3,"A3"),(1.5,"G3"),(2.5,"F3"),(3,"E3"),(3,"D3")], 50); pad(201, "Bb", 4, 26); prog(203, ["Bb","F","Gm"], 4, 0, 34, True, 26)
    # 9 letter
    prog(215.4, ["Dm","Bb"], 4, 0, 32, True, 20); prog(223.6, ["Gm","A7"], 3.2, 0, 34, True, 28)
    # 10 revelation: theme complete, builds
    prog(230, TC[:4], 4, 0, 38, False, 22); prog(246, ["Gm","Dm"], 4, 0, 42, False, 34); prog(254, ["Bb","F","C","Dm"], 4, 0, 46, False, 44)
    mel(VLN, 246, [(1.5,"G4"),(.5,"Bb4"),(2,"D5"),(2,"A4"),(2,"F4")], 38); mel(VLN, 254, [(2,"D5"),(2,"F5"),(2,"A5"),(2,"G5"),(3,"E5"),(1,"C5"),(4,"D5")], 50)
    # 11 payoff
    prog(270, ["Dm","Gm","A7"], 5, 0, 0, True, 46); mel(VLN, 270, TH[:4], 58); mel(VLN, 279.8, [(1.5,"D5"),(1.2,"C#5"),(2.6,"D5")], 60)
    # 12 message: resolves to major
    prog(285, ["F","C","Bb"], 3.4, 0, 40, False, 28); mel(FLT, 290.6, [(1.4,"D5"),(1.2,"C5"),(1.6,"Bb4")], 40)
    for i, n in enumerate(["F2","C3","A3","F4","C5","F5"]): note(PIANO, 295.2 + i * .09, 4.6, p(n), 52)
    pad(295.2, "F", 3.4, 34)
def vlq(n):
    b = [n & 127]; n >>= 7
    while n: b.insert(0, (n & 127) | 128); n >>= 7
    return bytes(b)
def run():
    out = ROOT / "audio/music/score.mp3"; mid = ROOT / "assets/music/score.mid"
    ev.clear(); compose()
    trk, last = b"\x00\xff\x51\x03" + (1000000).to_bytes(3, "big"), 0
    for c, g in PROG.items(): trk += bytes([0, 0xC0 | c, g]) + bytes([0, 0xB0 | c, 91, 88]) + bytes([0, 0xB0 | c, 7, {PIANO:112, STR:82, VLN:84, FLT:84, CEL:98}[c]]) + bytes([0, 0xB0 | c, 10, {PIANO:60, STR:74, VLN:46, FLT:80, CEL:58}[c]])
    for t, on, c, n, v in sorted(ev, key=lambda e: (round(e[0] * 480), e[1])):
        k = round(t * 480); trk += vlq(k - last) + bytes([(0x90 if on else 0x80) | c, n, v]); last = k
    trk += b"\x00\xff\x2f\x00"
    mid.write_bytes(b"MThd" + struct.pack(">IHHH", 6, 0, 1, 480) + b"MTrk" + struct.pack(">I", len(trk)) + trk)
    sf = next((s for s in SF if pathlib.Path(s).exists()), None)
    if not (shutil.which("fluidsynth") and sf):
        if out.exists(): print("music: fluidsynth not installed, using the already rendered audio/music/score.mp3"); return out
        raise SystemExit("Install the free score renderer: sudo apt-get install fluidsynth fluid-soundfont-gm")
    wav = out.with_suffix(".tmp.wav")
    subprocess.run(["fluidsynth", "-ni", "-q", "-g", "0.7", "-r", "48000", "-o", "synth.reverb.room-size=0.75", "-o", "synth.reverb.level=0.7", "-F", str(wav), sf, str(mid)], check=True, stdout=subprocess.DEVNULL)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(wav), "-b:a", "256k", str(out)], check=True); wav.unlink(); return out
if __name__ == "__main__": print(run())
