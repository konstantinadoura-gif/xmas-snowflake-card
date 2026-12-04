# Synthesises the card music: a music-box / celesta waltz of "We Wish You a Merry Christmas"
# (traditional English carol, public domain) with soft sleigh bells, played three times.
import os, subprocess
import numpy as np
from scipy.io import wavfile
from scipy.signal import fftconvolve
import imageio_ffmpeg

SR = 44100
OUT = os.path.join(os.path.dirname(__file__), '..', 'audio')
rng = np.random.default_rng(11)
B = 0.43            # seconds per beat (gentle waltz)
START = 0.5
N = {'G4': 67, 'A4': 69, 'B4': 71, 'C5': 72, 'D5': 74, 'E5': 76, 'F5': 77, 'G5': 79}
def mtof(m): return 440.0 * 2 ** ((m - 69) / 12)

# melody: (note, beats); the first G4 is the pickup
A = [('G4',1),
     ('C5',1),('C5',.5),('D5',.5),('C5',.5),('B4',.5), ('A4',1),('A4',1),('A4',1),
     ('D5',1),('D5',.5),('E5',.5),('D5',.5),('C5',.5), ('B4',1),('G4',1),('G4',1),
     ('E5',1),('E5',.5),('F5',.5),('E5',.5),('D5',.5), ('C5',1),('A4',1),('G4',.5),('G4',.5),
     ('A4',1),('D5',1),('B4',1), ('C5',2),
     ('G4',1),
     ('C5',1),('C5',1),('C5',1), ('B4',2),('B4',1),
     ('C5',1),('B4',1),('A4',1), ('G4',2),('D5',1),
     ('E5',1),('D5',1),('C5',1), ('G5',1),('G4',1),('G4',.5),('G4',.5),
     ('A4',1),('D5',1),('B4',1), ('C5',3)]
# one chord per bar (bars start after the pickup)
CH = ['C','F','D7','G','E7','Am','FG','C', 'C','G','Am','C','C','C','FG','C']
CHORD = {'C':(48,[60,64,67]), 'F':(53,[60,65,69]), 'G':(55,[59,62,67]), 'D7':(50,[60,62,66]),
         'E7':(52,[59,62,68]), 'Am':(57,[60,64,69])}
pass_beats = sum(u for _, u in A)
PASS = pass_beats * B
DUR = START + 3 * PASS + 4.5
L = np.zeros(int(SR * DUR)); R = np.zeros_like(L)

def add(sig, t0, gain=1.0, pan=0.0):
    i = int(t0 * SR); n = min(len(sig), len(L) - i)
    if n <= 0: return
    l = np.cos((pan + 1) * np.pi / 4); r = np.sin((pan + 1) * np.pi / 4)
    L[i:i+n] += sig[:n] * gain * l * 1.41; R[i:i+n] += sig[:n] * gain * r * 1.41

def celesta(f, dur=2.4, bright=1.0):
    t = np.arange(int(SR * dur)) / SR
    env = np.exp(-t * 2.2) * np.minimum(1, t / 0.002)
    s = (np.sin(2*np.pi*f*t) + 0.28*bright*np.sin(2*np.pi*4.0*f*t)*np.exp(-t*9)
         + 0.18*bright*np.sin(2*np.pi*2.0*f*t)*np.exp(-t*5)
         + 0.05*bright*np.sin(2*np.pi*6.8*f*t)*np.exp(-t*18))
    return s * env

def jingle(dur=0.35):
    t = np.arange(int(SR * dur)) / SR
    s = np.zeros_like(t)
    for _ in range(5):
        f = rng.uniform(4200, 7600); d = rng.uniform(0, 0.025)
        tt = np.clip(t - d, 0, None)
        s += np.sin(2*np.pi*f*tt) * np.exp(-tt*rng.uniform(18, 30)) * (t >= d)
    s += rng.standard_normal(len(t)) * np.exp(-t*45) * 0.25
    return s / 5

def pad(freqs, dur):
    t = np.arange(int(SR * dur)) / SR
    env = np.minimum(1, t / 0.8) * np.minimum(1, np.clip(dur - t, 0, None) / 0.8)
    return sum(np.sin(2*np.pi*f*t + k) for k, f in enumerate(freqs)) * env / len(freqs)

for rep in range(3):
    t0 = START + rep * PASS
    oct_up = 12 if rep == 1 else 0          # second time an octave higher, like a music box
    t = t0
    for nm, u in A:
        m = N[nm] + oct_up
        add(celesta(mtof(m), 2.6), t, 0.30 if not oct_up else 0.22, pan=0.08)
        if rep == 2: add(celesta(mtof(m - 12), 2.0, 0.4), t, 0.08, pan=-0.1)   # warmer last pass
        t += B * u
    # waltz accompaniment: bass on 1, soft chord on 2 and 3, sleigh bells on 2 and 3
    for bar, c in enumerate(CH):
        tb = t0 + B * (1 + bar * 3)
        parts = [(c, 0, 3)] if c != 'FG' else [('F', 0, 2), ('G', 2, 1)]
        for name, off, ln in parts:
            root, ch = CHORD[name]
            for k in range(ln):
                beat = off + k; tt = tb + beat * B
                if beat == 0 or (name == 'G' and k == 0):
                    add(celesta(mtof(root), 2.4, 0.5), tt, 0.16, pan=-0.3)
                else:
                    for j, n in enumerate(ch):
                        add(celesta(mtof(n), 1.6, 0.4), tt + j * 0.006, 0.055, pan=-0.2 + j * 0.15)
                if beat > 0: add(jingle(), tt, 0.05 if rep == 0 else 0.07, pan=0.45)
            add(pad([mtof(root), mtof(ch[0]), mtof(ch[2])], ln * B + 0.8), tb + off * B, 0.035)
# final ringing chord + little glissando
tend = START + 3 * PASS
for k, m in enumerate([72, 76, 79, 84, 88, 91, 96]):
    add(celesta(mtof(m), 3.5, 0.7), tend - 0.6 + k * 0.07, 0.1, pan=(k - 3) * 0.12)
for k, m in enumerate([48, 60, 64, 67, 72]):
    add(celesta(mtof(m), 4.2, 0.6), tend + 0.1, 0.13)

# room
n = int(SR * 2.2); it = np.arange(n) / SR
irL = rng.standard_normal(n) * np.exp(-it / 0.5); irR = rng.standard_normal(n) * np.exp(-it / 0.5)
irL /= np.sqrt((irL**2).sum()); irR /= np.sqrt((irR**2).sum())
L2 = L * 0.82 + fftconvolve(L, irL)[:len(L)] * 0.32; R2 = R * 0.82 + fftconvolve(R, irR)[:len(R)] * 0.32
fade = np.ones_like(L2); fi = int(SR * (DUR - 2.5)); fade[fi:] = np.linspace(1, 0, len(fade) - fi) ** 1.5
fade[:int(SR*.03)] = np.linspace(0, 1, int(SR*.03))
st = np.stack([L2 * fade, R2 * fade], 1); st *= 0.89 / np.abs(st).max()
wav = os.path.join(OUT, 'music.wav')
wavfile.write(wav, SR, (st * 32767).astype(np.int16))
subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), '-y', '-loglevel', 'error', '-i', wav,
                '-c:a', 'aac', '-b:a', '160k', os.path.join(OUT, 'music.m4a')], check=True)
os.remove(wav)
print('ok', round(DUR, 1), 's')
