"""Lycéena Academy — 15 s original track, synthesised from scratch with numpy.
120 BPM, key of C major / A minor. Progression: Am | F | C | G | Am | F | G(½) | C (final).
"""
import numpy as np, wave, sys

SR = 48000
DUR = 15.0
N = int(SR * DUR)
t_all = np.arange(N) / SR
rng = np.random.default_rng(7)
L = np.zeros(N); R = np.zeros(N)

def midi(n): return 440.0 * 2 ** ((n - 69) / 12)
NOTE = {'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11}
def n(name):  # 'A4' -> midi
    return 12 * (int(name[-1]) + 1) + NOTE[name[:-1]]

def add(sig, start, pan=0.0, gain=1.0):
    i = int(start * SR)
    if i >= N: return
    sig = sig[: N - i]
    gl = np.cos((pan + 1) * np.pi / 4) * gain; gr = np.sin((pan + 1) * np.pi / 4) * gain
    L[i:i + len(sig)] += sig * gl; R[i:i + len(sig)] += sig * gr

def onepole_lp(x, fc):
    """fc: scalar or per-sample array"""
    fc = np.broadcast_to(np.asarray(fc, float), x.shape)
    a = 1 - np.exp(-2 * np.pi * fc / SR)
    y = np.empty_like(x); s = 0.0
    for i in range(len(x)):
        s += a[i] * (x[i] - s); y[i] = s
    return y

def saw_additive(freq, tt, cutoff, maxh=60):
    """band-limited saw, harmonics weighted by a soft low-pass at `cutoff` (array or scalar)"""
    out = np.zeros_like(tt)
    ph = rng.uniform(0, 2 * np.pi)
    for k in range(1, maxh + 1):
        fk = freq * k
        if fk > 16000: break
        w = 1.0 / (1 + (fk / cutoff) ** 4)
        out += np.sin(2 * np.pi * fk * tt + ph * k) * w / k
    return out

# ---------------------------------------------------------------- arrangement
BEAT = 0.5; BAR = 2.0
chords = [  # (start, end, notes)
    (0.0, 2.0, ['A3', 'C4', 'E4', 'A4']),
    (2.0, 4.0, ['F3', 'A3', 'C4', 'F4']),
    (4.0, 6.0, ['C4', 'E4', 'G4', 'C5']),
    (6.0, 8.0, ['G3', 'B3', 'D4', 'G4']),
    (8.0, 10.0, ['A3', 'C4', 'E4', 'A4']),
    (10.0, 12.0, ['F3', 'A3', 'C4', 'F4']),
    (12.0, 13.0, ['G3', 'B3', 'D4', 'F4']),
    (13.0, 15.0, ['C4', 'E4', 'G4', 'C5', 'E5']),
]
roots = {0.0: 'A1', 2.0: 'F1', 4.0: 'C2', 6.0: 'G1', 8.0: 'A1', 10.0: 'F1', 12.0: 'G1', 13.0: 'C2'}

# sidechain envelope (kick from 2.0 to 12.0 every beat)
kick_times = [2.0 + i * BEAT for i in range(int((12.0 - 2.0) / BEAT))]
duck = np.ones(N)
for kt in kick_times:
    i = int(kt * SR); m = int(0.4 * SR)
    seg = 1 - 0.75 * np.exp(-np.arange(m) / SR / 0.09)
    duck[i:i + m] = np.minimum(duck[i:i + m], seg[: N - i])

# ---- PAD (detuned supersaw, filter opening in the intro)
for (s, e, notes) in chords:
    final = s >= 13.0
    length = (DUR - s) if final else (e - s) + 0.25
    tt = np.arange(int(length * SR)) / SR
    gt = t_all[int(s * SR): int(s * SR) + len(tt)]
    if s == 0.0:
        cutoff = 300 + 2600 * (tt / 2.0) ** 2
    elif final:
        cutoff = 3800 * np.exp(-tt / 1.4) + 500
    else:
        cutoff = 2400 + 0 * tt
    seg = np.zeros((2, len(tt)))
    for nm in notes:
        f0 = midi(n(nm))
        for v, det in enumerate([-0.12, -0.05, 0.0, 0.06, 0.13]):
            f = f0 * 2 ** (det / 12)
            pan = [-0.8, -0.35, 0, 0.35, 0.8][v]
            sig = saw_additive(f, tt, cutoff, maxh=40)
            seg[0] += sig * np.cos((pan + 1) * np.pi / 4)
            seg[1] += sig * np.sin((pan + 1) * np.pi / 4)
    att = np.minimum(1, tt / (0.6 if s == 0 else 0.02))
    rel_len = (e - s) if not final else length
    rel = np.clip((rel_len + 0.25 - tt) / 0.25, 0, 1) if not final else np.exp(-tt / 0.9)
    env = att * rel
    d = duck[int(s * SR): int(s * SR) + len(tt)]
    g = 0.022 if not final else 0.055
    i = int(s * SR)
    L[i:i + len(tt)] += seg[0] * env * d * g
    R[i:i + len(tt)] += seg[1] * env * d * g

# ---- BASS (offbeat 8ths, sub + filtered saw)
for (s, e, _notes) in chords:
    if s < 2.0 or s >= 13.0: continue
    f = midi(n(roots[s]))
    step = 0.25
    k = 0
    while s + k * step < e - 1e-6:
        st = s + k * step
        dur = 0.22
        tt = np.arange(int(dur * SR)) / SR
        env = np.minimum(1, tt / 0.004) * np.exp(-tt / 0.16)
        sub = np.sin(2 * np.pi * f * tt)
        grit = saw_additive(f * 2, tt, 900 * np.exp(-tt / 0.08) + 200, maxh=20)
        vel = 1.0 if k % 2 else 0.55
        add((sub * 0.55 + grit * 0.35) * env * vel, st, 0, 0.55)
        k += 1

# ---- KICK
def kick(gain=1.0):
    dur = 0.45; tt = np.arange(int(dur * SR)) / SR
    fr = 45 + 120 * np.exp(-tt / 0.035)
    ph = 2 * np.pi * np.cumsum(fr) / SR
    body = np.sin(ph) * np.exp(-tt / 0.17)
    click = rng.standard_normal(len(tt)) * np.exp(-tt / 0.003) * 0.3
    return np.tanh((body + click) * 1.6) * gain
for kt in kick_times:
    add(kick(), kt, 0, 0.75)

# ---- CLAP on 2 & 4, snare roll 12.0-13.0
def clap(dur=0.3, decay=0.08):
    tt = np.arange(int(dur * SR)) / SR
    nz = rng.standard_normal(len(tt))
    nz = nz - onepole_lp(nz, 900)            # high-pass
    nz = onepole_lp(nz, 7000)
    env = np.zeros_like(tt)
    for off in (0, 0.011, 0.022):
        env += (tt >= off) * np.exp(-np.clip(tt - off, 0, None) / (0.006 if off < 0.02 else decay))
    return nz * env
for i in range(int((12.0 - 2.0) / 1.0)):
    add(clap(), 2.5 + i * 1.0, 0.05, 0.38)
roll = [12.0 + i * 0.125 for i in range(4)] + [12.5 + i * 0.0625 for i in range(8)]
for j, rt in enumerate(roll):
    add(clap(0.12, 0.04), rt, (-0.3 if j % 2 else 0.3), 0.12 + 0.28 * j / len(roll))

# ---- HATS (offbeat open-ish + 16th ticks from 6.0)
def hat(dur, decay):
    tt = np.arange(int(dur * SR)) / SR
    nz = rng.standard_normal(len(tt))
    nz = nz - onepole_lp(nz, 6000)
    return nz * np.exp(-tt / decay)
for i in range(20):
    add(hat(0.15, 0.04), 2.25 + i * 0.5, 0.25, 0.22)
for i in range(int((12.0 - 6.0) / 0.25)):
    if i % 2 == 1: continue
    add(hat(0.05, 0.012), 6.0 + i * 0.25 + 0.125, -0.35, 0.10)

# ---- ARP pluck (16ths, ping-pong)
arp_pat = [0, 1, 2, 3, 2, 1, 2, 3]
for (s, e, notes) in chords:
    if s < 2.0 or s >= 13.0: continue
    k = 0
    while s + k * 0.125 < e - 1e-6:
        st = s + k * 0.125
        nm = notes[arp_pat[k % 8]]
        f = midi(n(nm) + 12)
        dur = 0.3; tt = np.arange(int(dur * SR)) / SR
        sig = saw_additive(f, tt, 300 + 3500 * np.exp(-tt / 0.045), maxh=25)
        sig += 0.4 * np.sin(2 * np.pi * f * 2 * tt)
        env = np.minimum(1, tt / 0.002) * np.exp(-tt / 0.09)
        acc = 1.0 if k % 4 == 0 else 0.7
        dk = duck[int(st * SR)]
        add(sig * env * acc * (0.5 + 0.5 * dk), st, (-0.45 if k % 2 else 0.45), 0.075)
        k += 1

# ---- LEAD hook (FM bell) 6.0 – 15
lead = [  # (start, dur, note)
    (6.0, 0.5, 'D5'), (6.5, 0.25, 'B4'), (6.75, 0.25, 'D5'), (7.0, 0.75, 'G5'), (7.75, 0.25, 'A5'),
    (8.0, 0.5, 'C6'), (8.5, 0.25, 'B5'), (8.75, 0.25, 'A5'), (9.0, 1.0, 'E5'),
    (10.0, 0.25, 'F5'), (10.25, 0.25, 'A5'), (10.5, 0.5, 'C6'), (11.0, 0.5, 'A5'), (11.5, 0.5, 'G5'),
    (12.0, 0.25, 'B5'), (12.25, 0.25, 'D6'), (12.5, 0.5, 'F6'),
    (13.0, 2.0, 'E6'), (13.0, 2.0, 'C6'),
]
for st, d, nm in lead:
    f = midi(n(nm))
    dur = d + 0.6; tt = np.arange(int(dur * SR)) / SR
    idx = 2.2 * np.exp(-tt / 0.25)
    sig = np.sin(2 * np.pi * f * tt + idx * np.sin(2 * np.pi * f * 2 * tt))
    sig += 0.25 * np.sin(2 * np.pi * f * 3.01 * tt) * np.exp(-tt / 0.15)
    env = np.minimum(1, tt / 0.004) * np.exp(-tt / (0.45 if d < 1.5 else 1.0))
    env *= np.clip((d + 0.6 - tt) / 0.3, 0, 1)
    add(sig * env, st, 0.1, 0.10)

# ---- UI blips synced to visual pops (year-2 cards, bac nodes)
penta = ['C6', 'D6', 'E6', 'G6', 'A6', 'C7', 'D7']
def blip(f):
    tt = np.arange(int(0.12 * SR)) / SR
    fr = f * (1 + 0.5 * np.exp(-tt / 0.01))
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-tt / 0.035)
for i in range(6):   # feature cards
    add(blip(midi(n(penta[i]))), 2.0 + i * 0.25, -0.6 + 0.24 * i, 0.10)
for i in range(4):   # offer nodes
    add(blip(midi(n(penta[i + 1]))), 6.0 + i * 0.5, 0.6 - 0.4 * i, 0.10)
for i in range(3):   # Diamond checklist ticks
    add(blip(midi(n(['E6', 'G6', 'C7'][i]))), 10.4 + i * 0.5, 0, 0.11)
for i in range(7):   # level chips
    add(blip(midi(n(penta[i]))) * 0.6, 11.5 + i * 0.15, -0.5 + i * 0.16, 0.07)

# ---- RISERS + IMPACTS
def riser(start, dur, gain):
    tt = np.arange(int(dur * SR)) / SR
    nz = rng.standard_normal(len(tt))
    fc = 300 + 5500 * (tt / dur) ** 2.5
    nz = onepole_lp(nz, fc); nz = nz - onepole_lp(nz, fc * 0.4)
    sweep = np.sin(2 * np.pi * np.cumsum(220 * 2 ** (3 * tt / dur)) / SR) * 0.25
    env = (tt / dur) ** 2
    add((nz * 1.2 + sweep) * env, start, 0, gain)
riser(0.3, 1.7, 0.35)
riser(11.8, 1.2, 0.30)

def impact(start, gain):
    dur = 1.8; tt = np.arange(int(dur * SR)) / SR
    fr = 30 + 70 * np.exp(-tt / 0.12)
    boom = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-tt / 0.6)
    nz = rng.standard_normal(len(tt)); nz = onepole_lp(nz, 4000) * np.exp(-tt / 0.25)
    add(np.tanh(boom * 1.4) * 0.9 + nz * 0.35, start, 0, gain)
impact(2.0, 0.55)
impact(13.0, 0.65)

# ---------------------------------------------------------------- reverb (FFT convolution)
def reverb(x, seed):
    r = np.random.default_rng(seed)
    ir_len = int(2.0 * SR); tt = np.arange(ir_len) / SR
    ir = r.standard_normal(ir_len) * np.exp(-tt / 0.45)
    ir = onepole_lp(ir, 5000); ir[: int(0.012 * SR)] = 0
    ir /= np.sqrt(np.sum(ir ** 2))
    size = 1 << int(np.ceil(np.log2(len(x) + ir_len)))
    y = np.fft.irfft(np.fft.rfft(x, size) * np.fft.rfft(ir, size), size)[: len(x)]
    return y
wetL = reverb(L, 1); wetR = reverb(R, 2)
L2 = L + wetL * 0.22; R2 = R + wetR * 0.22

# master: gentle glue, soft clip, fade, normalise
mix = np.stack([L2, R2])
mix /= np.max(np.abs(mix)) + 1e-9
mix = np.tanh(mix * 1.5) / np.tanh(1.5)
fade_in = np.minimum(1, t_all / 0.05)
fade_out = np.clip((DUR - t_all) / 0.6, 0, 1) ** 1.5
mix *= fade_in * fade_out
mix *= 0.89 / np.max(np.abs(mix))

out = sys.argv[1] if len(sys.argv) > 1 else 'music.wav'
pcm = (mix.T * 32767).astype('<i2')
with wave.open(out, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('wrote', out, mix.shape)
