"""Original sound effects, synthesised with numpy only. Each function returns mono float audio at 48 kHz."""
import numpy as np
SR = 48000
R = lambda s: np.random.default_rng(s)
T = lambda d: np.arange(int(d * SR)) / SR
def shape(x, lo, hi, sl=1.0, tilt=0): # smooth FFT band-pass with optional 1/f^tilt
    m = 1 << int(np.ceil(np.log2(len(x)))); f = np.fft.rfftfreq(m, 1 / SR) + 1e-3
    g = 1 / (1 + (lo / f) ** (4 * sl)) / (1 + (f / hi) ** (4 * sl)) * (f / 1000) ** (-tilt)
    y = np.fft.irfft(np.fft.rfft(x, m) * np.sqrt(np.minimum(g, 1e3)), m)[:len(x)]; return y / (np.abs(y).max() + 1e-9)
def slow(n, hz, seed): # smooth random modulation 0..1
    k = max(4, int(n / SR * hz) + 3); return np.interp(np.linspace(0, k - 1, n), np.arange(k), R(seed).random(k))
def verb(x, d=1.2, wet=.3, seed=9):
    ir = R(seed).standard_normal(int(d * SR)) * np.exp(-T(d) * 5 / d); ir = shape(ir, 150, 5000); n = len(x) + len(ir)
    m = 1 << int(np.ceil(np.log2(n))); y = np.fft.irfft(np.fft.rfft(x, m) * np.fft.rfft(ir, m), m)[:n]; y /= np.abs(y).max() + 1e-9
    return np.pad(x, (0, len(ir))) * (1 - wet) + y * wet * np.abs(x).max()
def put(b, x, t, g=1):
    i = int(t * SR); m = min(len(x), len(b) - i)
    if m > 0: b[i:i + m] += x[:m] * g
def rain(d, inside=False):
    n = int(d * SR); r = R(1); y = shape(r.standard_normal(n), 400, 1400 if inside else 7000, .6, .6) * (.75 + .25 * slow(n, .7, 2))
    if not inside:
        dr = np.zeros(n); i = r.integers(0, n, int(d * 60)); dr[i] = r.random(len(i)); y = y * .8 + shape(dr, 1500, 6000) * .35
    return y
def train(d):
    n = int(d * SR); y = shape(R(3).standard_normal(n), 40, 420, 1, .5) * .5; c = np.zeros(n)
    k = shape(R(4).standard_normal(int(.09 * SR)), 90, 1100) * np.exp(-T(.09) * 45)
    t = .2
    while t < d: put(c, k, t); put(c, k, t + .16, .8); t += .78
    y += c * .5; t = T(2.6); env = np.minimum(1, t / .25) * np.minimum(1, (2.6 - t) / .7)
    h = sum(np.sin(2 * np.pi * f * k * t + 1.5 * np.sin(2 * np.pi * 5 * t) * .05) / k ** 1.6 for f in (311, 370, 466) for k in (1, 2, 3)); put(y, verb(h / np.abs(h).max() * env, 2.5, .6), 1.1, .55)
    e = np.interp(np.arange(n) / n, [0, .35, 1], [.5, 1, .15]); return y * e
def _hit(freqs, d, decay, seed): # struck wood: damped modes plus a short contact noise
    t = T(d); x = sum(np.sin(2 * np.pi * f * t + i) * np.exp(-t * decay * (1 + .5 * i)) / (1 + .6 * i) for i, f in enumerate(freqs)); return x + .5 * shape(R(seed).standard_normal(len(t)), 120, 2200) * np.exp(-t * decay * 2.2)
def door(d=1.7):
    """Old wooden double door: small latch tick, one low uneven hinge creak (stick-slip pulses through wood resonances), soft stop."""
    b = np.zeros(int(d * SR)); r = R(5)
    put(b, _hit((820, 1340, 2150), .09, 70, 6), .02, .30); put(b, _hit((190, 330, 510), .2, 30, 7), .10, .45)
    n = len(b); p = np.zeros(n); t = .24
    while t < 1.18:
        k = (t - .24) / .94; rate = 62 + 46 * np.sin(np.pi * k) ** 1.5; t += (1 / rate) * r.uniform(.72, 1.34)
        p[min(n - 1, int(t * SR))] += r.uniform(.35, 1) * np.sin(np.pi * k) ** .8 * (.55 + .45 * np.sin(9 * k + 1))
    w = T(.05); ir = sum(np.sin(2 * np.pi * f * w) * np.exp(-w * q) * g for f, q, g in ((285, 85, 1), (470, 110, .8), (730, 140, .5), (1180, 190, .22)))
    m = 1 << 18; c = np.fft.irfft(np.fft.rfft(p, m) * np.fft.rfft(ir, m), m)[:n]; c = shape(c, 170, 1700); b += c * .34
    put(b, shape(r.standard_normal(int(1.0 * SR)), 120, 900) * np.sin(np.pi * T(1.0)) ** 2, .22, .10)
    put(b, _hit((92, 148, 236), .4, 17, 8), 1.16, .55); return verb(shape(b, 60, 2600), .6, .22)
def step(wet=True, seed=0):
    n = int(.2 * SR); x = shape(R(seed).standard_normal(n), 60, 380) * np.exp(-T(.2) * 34) + .35 * shape(R(seed + 50).standard_normal(n), 900, 4200 if wet else 2200) * np.exp(-np.abs(T(.2) - .035) * 42); return x
def steps(d, gap=.49, wet=True):
    b = np.zeros(int(d * SR)); t, i = .1, 0
    while t < d - .2: put(b, step(wet, i % 5), t, .8 + .2 * (i % 2)); t += gap; i += 1
    return b
def ring(d, phone=True):
    b = np.zeros(int(d * SR)); t0 = 0
    seq = [659, 784, 988, 784, 659, 784, 1175, 988]
    while t0 < d:
        for i, f in enumerate(seq):
            t = T(.24); put(b, (np.sin(2 * np.pi * f * t) + .4 * np.sin(4 * np.pi * f * t) + .15 * np.sin(6 * np.pi * f * t)) * np.exp(-t * 11), t0 + i * .15, .6)
        t0 += 2.0
    return verb(b, .5, .12)[:int(d * SR)]
def vibrate(d):
    b = np.zeros(int(d * SR)); t0 = 0
    while t0 < d:
        t = T(.75); x = np.tanh(3 * np.sin(2 * np.pi * 158 * t)) * (.8 + .2 * np.sin(2 * np.pi * 31 * t)) * np.minimum(1, np.minimum(t, .75 - t) / .03); put(b, shape(x, 110, 1400), t0, .8); t0 += 1.25
    return b
def paper(d=1.1, seed=20):
    r = R(seed); n = int(d * SR); e = np.zeros(n)
    for _ in range(int(d * 42)): i = r.integers(0, n - 2500); e[i:i + 2400] += r.random() ** 2 * np.exp(-np.arange(2400) / 420)
    return shape(r.standard_normal(n), 1400, 9000, .8) * e * np.sin(np.pi * T(d) / d) ** .4
def birds(d):
    r = R(30); b = np.zeros(int(d * SR)); t0 = .3
    while t0 < d - 1:
        base = r.uniform(2300, 4100); k = r.integers(2, 6)
        for i in range(k): t = T(r.uniform(.06, .13)); f = base * (1 + .16 * np.sin(np.pi * t / t[-1])) + r.uniform(-200, 200); put(b, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / t[-1]) ** 2, t0 + i * .15, r.uniform(.2, .7))
        t0 += r.uniform(.5, 1.9)
    return verb(b, 1.4, .4)[:len(b)] + shape(R(31).standard_normal(len(b)), 200, 1200, .6, 1) * .08
def crickets(d):
    n = int(d * SR); t = T(d)[:n]; y = 0
    for f, r_, s in ((4300, 17, 40), (4900, 21, 41), (3700, 13, 42)): y = y + np.sin(2 * np.pi * f * t) * np.maximum(0, np.sin(2 * np.pi * r_ * t)) ** 2 * (slow(n, .8, s) > .4) * .3
    return shape(y, 2500, 7000)
def wind(d):
    n = int(d * SR); return shape(R(50).standard_normal(n), 90, 700, .8, .4) * (.25 + .75 * slow(n, .35, 51))
def thunder(d=4.5):
    t = T(d); return shape(R(55).standard_normal(len(t)), 25, 240, .8, .5) * np.minimum(1, t / .15) * np.exp(-t * .9) * (.5 + .5 * slow(len(t), 5, 56))
def site(d):
    n = int(d * SR); r = R(60); y = shape(r.standard_normal(n), 50, 500, .7, .4) * .3 + .08 * np.sin(2 * np.pi * 74 * T(d)[:n]); t0 = .6
    while t0 < d - .6:
        f = r.uniform(900, 1700); c = T(.45); x = sum(np.sin(2 * np.pi * f * k * c) * np.exp(-c * (9 + 6 * j)) for j, k in enumerate((1, 2.76, 5.4)))
        for i in range(r.integers(2, 5)): put(y, x, t0 + i * .42, r.uniform(.05, .16))
        t0 += r.uniform(1.6, 3.4)
    return verb(y, 1.6, .35)[:n]
def whoosh(d=1.4):
    t = T(d); return shape(R(70).standard_normal(len(t)), 250, 2600, .6) * np.sin(np.pi * (t / d) ** 1.6) ** 2
def drop(d=.9):
    b = np.zeros(int(d * SR)); k = shape(R(80).standard_normal(int(.12 * SR)), 180, 3800) * np.exp(-T(.12) * 50)
    for t, g in ((0, 1), (.17, .45), (.27, .22)): put(b, k, t, g)
    return verb(b, .8, .25)
def cloth(d=.9): return shape(R(90).standard_normal(int(d * SR)), 500, 3800, .7) * np.sin(np.pi * T(d) / d) ** 2 * (.5 + .5 * slow(int(d * SR), 9, 91))
def tear(d=.5): t = T(d); return verb(np.sin(2 * np.pi * (900 + 700 * t) * t) * np.exp(-t * 26), .8, .35)
def heart(d):
    b = np.zeros(int(d * SR)); t0 = 0; t = T(.22); k = np.sin(2 * np.pi * (62 - 60 * t) * t) * np.exp(-t * 18)
    while t0 < d: put(b, k, t0); put(b, k, t0 + .27, .7); t0 += 1.05
    return b
def bell(d=2.4): t = T(d); return sum(np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, k in ((880, 2), (1320, 3), (1760, 4))) / 3
FX = {"rain": rain, "rain_inside": lambda d: rain(d, True), "train": train, "door": lambda d: door(), "steps_wet": lambda d: steps(d), "steps_dry": lambda d: steps(d, .5, False), "steps_slow": lambda d: steps(d, .72),
      "ring": ring, "vibrate": vibrate, "paper": paper, "birds": birds, "crickets": crickets, "wind": wind, "thunder": lambda d: thunder(), "site": site, "whoosh": lambda d: whoosh(), "drop": lambda d: drop(), "cloth": cloth, "tear": lambda d: tear(), "heart": heart, "bell": lambda d: bell()}
