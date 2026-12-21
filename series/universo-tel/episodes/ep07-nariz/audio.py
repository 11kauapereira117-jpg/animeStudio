# EP07 sfx (assets/sfx/nariz_*.wav) + continuous synthesized ukulele-like music (musica.wav), moods by line.
import numpy as np, wave, json
SR = 48000; rng = np.random.default_rng(7)
def save(p, x):
    x = x / (np.abs(x).max() + 1e-9) * 0.9
    with wave.open(p, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
def env(n, a, r): x = np.arange(n) / SR; return np.minimum(1, x / a) * np.exp(-x / r)
n = int(SR * .5); x = np.zeros(n)
for o in (0, int(SR * .22)): m = int(SR * .12); t = np.arange(m) / SR; x[o:o + m] += (np.sin(2*np.pi*820*t) + .6*np.sin(2*np.pi*1340*t) + .5*rng.standard_normal(m)) * np.exp(-t/.025)
save('../../assets/sfx/nariz_toc.wav', x)
n = int(SR * 1.2); t = np.arange(n) / SR; z = np.convolve(rng.standard_normal(n), np.ones(6)/6, 'same')
save('../../assets/sfx/nariz_serra.wav', z * (.5 + .5*np.abs(np.sin(2*np.pi*3.2*t))) * np.minimum(1, (1.2 - t)*8))
n = int(SR * .7); t = np.arange(n) / SR
save('../../assets/sfx/nariz_quebra.wav', rng.standard_normal(n)*np.exp(-t/.12) + np.sin(2*np.pi*90*t)*np.exp(-t/.2))
n = int(SR * 1.6); x = np.zeros(n)
for k in range(7):
    o = int(k*.2*SR); m = int(.13*SR); y = np.arange(m)/SR; f = 260 - k*12
    x[o:o+m] += (np.sign(np.sin(2*np.pi*f*y))*.3 + np.sin(2*np.pi*f*3*y)) * np.sin(np.pi*y/.13)
save('../../assets/sfx/nariz_risada.wav', np.convolve(x, np.ones(4)/4, 'same'))
# music
w = json.load(open('palavras.json')); total = w[-1]['end'] + 1.0
import csv; rows = list(csv.DictReader(open('roteiro.csv', encoding='utf-8'), delimiter='|'))
srt = open('narracao.srt').read().strip().split('\n\n'); starts = []
for b in srt:
    a = b.split('\n')[1].split(' --> ')[0]; h, m, s = a.split(':'); starts.append(int(h)*3600 + int(m)*60 + float(s.replace(',', '.')))
mood = lambda tt: (lambda i: 'cold' if 27 <= i <= 33 else 'warm' if i >= 34 else 'hot')(max(i for i, s in enumerate(starts) if s <= tt))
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
