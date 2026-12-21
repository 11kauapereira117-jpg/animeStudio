# EP07 sfx (assets/sfx/nariz_*.wav) + continuous synthesized ukulele-like music (musica.wav), moods by line.
import numpy as np, wave, json
SR = 48000; rng = np.random.default_rng(7)
def save(p, x):
    x = x / (np.abs(x).max() + 1e-9) * 0.9
    with wave.open(p, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
def env(n, a, r): x = np.arange(n) / SR; return np.minimum(1, x / a) * np.exp(-x / r)
# music
w = json.load(open('palavras.json')); total = w[-1]['end'] + 1.0
srt = open('narracao.srt').read().strip().split('\n\n'); starts = []
for b in srt:
    a = b.split('\n')[1].split(' --> ')[0]; h, m, s = a.split(':'); starts.append(int(h)*3600 + int(m)*60 + float(s.replace(',', '.')))
mood = lambda tt: (lambda i: 'cold' if i == 11 else 'warm' if i >= 12 else 'hot')(max(i for i, s in enumerate(starts) if s <= tt))
N = int(total * SR); t = np.arange(N) / SR; mus = np.zeros(N); beat = 60 / 104
CH = {'hot': [(261.6, 329.6, 392), (349.2, 440, 523.3), (392, 493.9, 587.3), (261.6, 329.6, 392)], 'cold': [(220, 261.6, 329.6), (174.6, 220, 261.6), (196, 246.9, 293.7), (220, 261.6, 329.6)], 'warm': [(349.2, 440, 523.3), (261.6, 329.6, 392), (293.7, 349.2, 440), (233.1, 293.7, 349.2)]}
def pluck(f, n, r): y = np.arange(n)/SR; return (np.sin(2*np.pi*f*y) + .4*np.sin(4*np.pi*f*y) + .15*np.sin(6*np.pi*f*y)) * env(n, .004, r)
for k in range(int(total / beat * 2)):
    t0 = k * beat / 2; i0 = int(t0 * SR); md = mood(t0); ch = CH[md][(k // 8) % 4]; n = min(int(SR*.6), N - i0); v = .5 if md == 'cold' else 1
    if n <= 0: break
    if k % 2 == 0: mus[i0:i0+n] += .9*v*pluck(ch[0]/2, n, .5)
    mus[i0:i0+n] += .35*v*pluck(ch[k % 3], n, .18 if md == 'hot' else .4)
for f in (130.8, 196, 261.6): mus += .12*np.sin(2*np.pi*f*t + np.sin(2*np.pi*.2*t))
save('musica.wav', mus)
