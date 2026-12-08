# Align sentence cues to ElevenLabs Scribe words: DP over Scribe sentence ends.
import json, re, sys
d, wf = sys.argv[1], sys.argv[2]
cues = json.load(open(f'{d}/cues.json', encoding='utf-8'))
w = [x for x in json.load(open(wf, encoding='utf-8'))['words'] if x['type'] == 'word']
norm = lambda s: re.sub(r'[^ঀ-৿]', '', s)
digit = {'০':0}
def clen(s):  # digits are spoken longer: weight Bengali digits ~4 chars
    return len(norm(re.sub(r'[০-৯]', 'xxxx', s)).replace('x','')) + 4*len(re.findall(r'[০-৯]', s))
ends = [i for i, x in enumerate(w) if x['text'][-1] in '।?']
cumw = []; c = 0
for x in w: c += len(norm(x['text'])); cumw.append(c)
TW = cumw[-1]
cc = []; c = 0
for q in cues: c += clen(q); cc.append(c)
TC = cc[-1]
def lastw(s): t = norm(s.split()[-1]) if norm(s.split()[-1]) else norm(s); return t
N, M = len(cues), len(ends)
INF = 1e9
# dp[i][j]: cue i ends at scribe end j
dp = [[INF]*M for _ in range(N)]; bk = [[-1]*M for _ in range(N)]
def cost(i, j):
    e = abs(cc[i]/TC - cumw[ends[j]]/TW) * 100
    a, b = lastw(cues[i]), norm(w[ends[j]]['text'])
    if a[-2:] != b[-2:]: e += 1.5
    return e
for j in range(M): dp[0][j] = cost(0, j)
for i in range(1, N):
    best, bj = INF, -1
    for j in range(M):
        if j > 0 and dp[i-1][j-1] < best: best, bj = dp[i-1][j-1], j-1
        if bj >= 0: dp[i][j] = best + cost(i, j); bk[i][j] = bj
j = M-1; path = [j]
for i in range(N-1, 0, -1): j = bk[i][j]; path.append(j)
path = path[::-1]
T = []; startw = 0
for i, j in enumerate(path):
    e = ends[j]
    T.append({'s': round(max(0, w[startw]['start'] - .05), 3), 'e': round(w[e]['end'], 3)})
    seg = ' '.join(x['text'] for x in w[startw:e+1])
    ok = lastw(cues[i])[-2:] == norm(w[e]['text'])[-2:]
    print(f"{i+1:2d} {T[-1]['s']:7.2f}-{T[-1]['e']:7.2f} {'  ' if ok else '!!'} {cues[i][-18:]} || {seg[-24:]}")
    startw = e+1
json.dump(T, open(f'{d}/timings.json', 'w'), indent=0)
