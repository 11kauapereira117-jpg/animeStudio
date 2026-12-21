#!/usr/bin/env python3
"""Fábrica Vitinho: roteiro.csv + voz.wav + frames module -> vertical MP4 (720x1280@30).
usage: python3 fabrica.py episodios/<id> <frames_module.ts> <out.mp4> [--until SEC]"""
import csv, json, re, subprocess, sys, os, difflib, unicodedata
import numpy as np
from PIL import Image, ImageFilter
FPS, OW, OH, SR = 30, 720, 1280, 48000
ep, mod, outmp4 = sys.argv[1:4]
until = float(sys.argv[sys.argv.index('--until') + 1]) if '--until' in sys.argv else None
here = os.path.dirname(os.path.abspath(__file__)); work = os.path.join(here, 'out', os.path.basename(ep)); os.makedirs(work, exist_ok=True)
rows = list(csv.DictReader(open(f'{ep}/roteiro.csv', encoding='utf-8'), delimiter='|'))
voice, _ = None, None
import wave
with wave.open(f'{ep}/voz.wav') as w: assert w.getframerate() == SR; voice = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
if voice.ndim > 1: voice = voice.mean(1)
adur = len(voice) / SR; total = adur + 0.4
# ---- 1. alignment (whisper words on the real audio + difflib against the script)
norm = lambda s: re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFKD', s.lower()).encode('ascii', 'ignore').decode())
NUM = {'2': 'dois', '4': 'quatro', '5': 'cinco', '10': 'dez', '40': 'quarenta'}
wh = json.load(open(f'{ep}/palavras_whisper.json')); wn = [NUM.get(norm(w['word']), norm(w['word'])) for w in wh]
toks = []  # (line index, display word)
for i, r in enumerate(rows):
    for t in r['narracao'].split(): toks.append((i, t))
tn = [norm(t) for _, t in toks]
sm = difflib.SequenceMatcher(None, tn, wn, autojunk=False); tmap = {}
for a, b, n in sm.get_matching_blocks():
    for k in range(n): tmap[a + k] = b + k
times = [None] * len(toks)
for k, j in tmap.items(): times[k] = (wh[j]['start'], wh[j]['end'])
known = [k for k in range(len(toks)) if times[k]]
for k in range(len(toks)):  # interpolate unmatched words
    if times[k]: continue
    p = max([q for q in known if q < k], default=None); n = min([q for q in known if q > k], default=None)
    t0 = times[p][1] if p is not None else 0.0; t1 = times[n][0] if n is not None else adur
    a = [q for q in range(len(toks)) if (p is None or q > p) and (n is None or q < n)]
    d = (t1 - t0) / len(a); times[k] = (t0 + a.index(k) * d, t0 + (a.index(k) + 1) * d)
print(f'alignment: {len(known)}/{len(toks)} script words matched to whisper timestamps (rest interpolated)')
starts = [0.0] + [min(times[k][0] for k in range(len(toks)) if toks[k][0] == i) for i in range(1, len(rows))]
ends = starts[1:] + [total]
json.dump([{'quadro': r['quadro'], 'in': round(a, 3), 'out': round(b, 3)} for r, a, b in zip(rows, starts, ends)], open(f'{work}/timeline.json', 'w'), indent=1)
# ---- 2. frames
fdir = f'{work}/frames'
if not all(os.path.exists(f"{fdir}/{r['quadro']}.png") for r in rows):
    subprocess.run(['npx', 'tsx', f'{here}/render_frames.ts', mod, fdir], check=True, cwd=here)
# ---- 3. motion + mood colour, piped to ffmpeg
def mood(q):
    n = int(q[1:]); return 'cold' if 28 <= n <= 34 else 'warm' if n >= 35 else 'hot'
def grade(a, m):
    a = a.astype(np.float32); g = a.mean(2, keepdims=True)
    if m == 'hot': a = g + (a - g) * 1.15
    elif m == 'cold': a = (g + (a - g) * 0.35) * np.array([0.88, 0.95, 1.1])
    else: a = (g + (a - g) * 0.95) * np.array([1.06, 1.0, 0.9]) * 0.94 + 14
    return np.clip(a, 0, 255).astype(np.uint8)
ease = lambda x: 1 - (1 - min(max(x, 0), 1)) ** 3
vtmp = f'{work}/video.mp4'; vend = min(total, until) if until else total
ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{OW}x{OH}', '-r', str(FPS), '-i', '-',
                       '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19', '-pix_fmt', 'yuv420p', vtmp], stdin=subprocess.PIPE)
qa = {'frames_used': set(), 'short': [], 'long_extra_zoom': []}
for r, a, b in zip(rows, starts, ends):
    if a >= vend: break
    q = r['quadro']; fx = [e.strip() for e in r['efeitos'].split(',')]; d = b - a; qa['frames_used'].add(q)
    if d < 1.4: qa['short'].append(f'{q} {d:.2f}s')
    extra = 0.05 if d > 3.4 else 0.0
    if extra: qa['long_extra_zoom'].append(f'{q} {d:.2f}s')
    src = Image.open(f'{fdir}/{q}.png').convert('RGB'); SW, SH = src.size; m = mood(q)
    nf = round(min(b, vend) * FPS) - round(a * FPS)
    for f in range(nf):
        u = f / max(1, round(d * FPS) - 1); z, px = 1.0, 0.0
        if 'ZI' in fx: z = 1.0 + 0.08 * ease(u)
        if 'ZO' in fx: z = 1.10 - 0.10 * ease(u)
        if 'PL' in fx or 'PR' in fx: z, px = 1.08, (0.03 - 0.06 * u) * (1 if 'PL' in fx else -1)
        if 'P' in fx and f < 6: z *= 0.92 + 0.08 * ease(f / 5)
        z += extra * u
        cw, ch = SW / z, SH / z; cx = SW / 2 + px * SW; cy = SH / 2
        if 'S' in fx and f < 8: cx += (6 * SW / OW) * (1 if f % 2 else -1); cy += (4 * SW / OW) * (1 if f % 3 else -1)
        if z >= 1:
            img = src.resize((OW, OH), Image.BICUBIC, box=(cx - cw / 2, cy - ch / 2, cx + cw / 2, cy + ch / 2))
        else:  # pop under 100%: shrink onto the frame's own blurred background
            bg = src.resize((OW, OH), Image.BILINEAR).filter(ImageFilter.GaussianBlur(12)); sm_ = src.resize((round(OW * z), round(OH * z)), Image.BICUBIC)
            bg.paste(sm_, ((OW - sm_.width) // 2, (OH - sm_.height) // 2)); img = bg
        if 'W' in fx and f < 6: img = img.filter(ImageFilter.BoxBlur(0)).resize((OW // 12, OH), Image.BILINEAR).resize((OW, OH), Image.BILINEAR) if f < 2 else img.filter(ImageFilter.GaussianBlur(6 - f))
        arr = grade(np.asarray(img), m)
        if 'FL' in fx and f < 4: arr = np.clip(arr.astype(np.float32) + 255 * (1 - f / 4) * (0.85 if a == 0 else 1), 0, 255).astype(np.uint8) if a > 0 else (arr * 0.7 + 255 * 0.3 * (1 - f / 4)).astype(np.uint8)
        ff.stdin.write(arr.tobytes())
ff.stdin.close(); ff.wait()
# ---- 4. karaoke captions (2–3 words, current word #FFD400) + watermark
def ts(t): return f'{int(t // 3600)}:{int(t % 3600 // 60):02d}:{t % 60:05.2f}'
marca = open(f'{ep}/marca.txt', encoding='utf-8').read().strip() if os.path.exists(f'{ep}/marca.txt') else ''
ass = ['[Script Info]', 'ScriptType: v4.00+', f'PlayResX: {OW}', f'PlayResY: {OH}', '', '[V4+ Styles]',
       'Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding',
       f'Style: K,Inter Black,56,&H00FFFFFF,&H00FFFFFF,&H00142A4A,&H00000000,1,0,0,0,100,100,0,0,1,6,0,2,30,30,{int(OH * 0.28) - 28},1',
       'Style: M,Inter,26,&H99FFFFFF,&H99FFFFFF,&H66000000,&H00000000,1,0,0,0,100,100,0,0,1,2,0,8,20,20,40,1', '', '[Events]',
       'Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text']
if marca: ass.append(f'Dialogue: 1,{ts(0)},{ts(total)},M,,0,0,0,,{marca}')
for i in range(len(rows)):
    ks = [k for k in range(len(toks)) if toks[k][0] == i]; groups = []
    while ks:
        n = 3 if len(ks) in (3, 6, 7) or len(ks) > 4 else 2 if len(ks) >= 2 else 1
        if len(ks) == 4: n = 2
        groups.append(ks[:n]); ks = ks[n:]
    for g in groups:
        for j, k in enumerate(g):
            t0 = times[k][0] if j else max(times[k][0], starts[i]); t1 = times[g[j + 1]][0] if j + 1 < len(g) else min(times[k][1] + 0.25, ends[i])
            if t1 - t0 < 0.05: continue
            txt = ' '.join(('{\\c&H00D4FF&}' + toks[q][1] + '{\\c&HFFFFFF&}') if q == k else toks[q][1] for q in g)
            ass.append(f'Dialogue: 0,{ts(t0)},{ts(t1)},K,,0,0,0,,{txt}')
open(f'{work}/legendas.ass', 'w', encoding='utf-8').write('\n'.join(ass) + '\n')
# ---- 5. audio: voice on top, synthesized continuous music (-14 dB), sfx (-8 dB)
N = int(total * SR); t = np.arange(N) / SR; rng = np.random.default_rng(7)
def env(n, a=0.005, r=0.3):
    x = np.arange(n) / SR; return np.minimum(1, x / a) * np.exp(-x / r)
def pluck(f, n, r=0.35): x = np.arange(n) / SR; return (np.sin(2 * np.pi * f * x) + 0.4 * np.sin(4 * np.pi * f * x) + 0.15 * np.sin(6 * np.pi * f * x)) * env(n, 0.004, r)
music = np.zeros(N); beat = 60 / 104
CH = {'hot': [(261.6, 329.6, 392), (349.2, 440, 523.3), (392, 493.9, 587.3), (261.6, 329.6, 392)], 'cold': [(220, 261.6, 329.6), (174.6, 220, 261.6), (196, 246.9, 293.7), (220, 261.6, 329.6)], 'warm': [(349.2, 440, 523.3), (261.6, 329.6, 392), (293.7, 349.2, 440), (233.1, 293.7, 349.2)]}
def mood_at(tt):
    q = [r['quadro'] for r, a in zip(rows, starts) if a <= tt][-1]; return mood(q)
nb = int(total / beat * 2) + 2
for k in range(nb):
    t0 = k * beat / 2; i0 = int(t0 * SR)
    if i0 >= N: break
    m = mood_at(t0); ch = CH[m][(k // 8) % 4]; n = min(int(SR * 0.6), N - i0)
    vol = 0.5 if m == 'cold' else 1.0
    if k % 2 == 0: music[i0:i0 + n] += 0.9 * vol * pluck(ch[0] / 2, n, 0.5)
    music[i0:i0 + n] += 0.35 * vol * pluck(ch[(k % 3)], n, 0.18 if m == 'hot' else 0.4)
    if m == 'hot' and k % 4 == 2: nn = min(int(SR * 0.05), N - i0); music[i0:i0 + nn] += 0.25 * rng.standard_normal(nn) * env(nn, 0.001, 0.015)
pad = np.zeros(N)  # soft pad keeps the bed continuous (no silence)
for f in (130.8, 196, 261.6): pad += 0.12 * np.sin(2 * np.pi * f * t + np.sin(2 * np.pi * 0.2 * t))
music += pad
def sfx(name, n=None):
    if name == 'toc':
        n = int(SR * 0.5); x = np.zeros(n)
        for o in (0, int(SR * 0.22)): m_ = int(SR * 0.12); xx = np.arange(m_) / SR; x[o:o + m_] += (np.sin(2 * np.pi * 820 * xx) + 0.6 * np.sin(2 * np.pi * 1340 * xx) + 0.5 * rng.standard_normal(m_)) * np.exp(-xx / 0.025)
        return x
    if name == 'serra':
        n = int(SR * 1.2); xx = np.arange(n) / SR; nz = rng.standard_normal(n); nz = np.convolve(nz, np.ones(6) / 6, 'same')
        return nz * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 3.2 * xx))) * np.minimum(1, (1.2 - xx) * 8)
    if name == 'quebra':
        n = int(SR * 0.7); xx = np.arange(n) / SR; return rng.standard_normal(n) * np.exp(-xx / 0.12) + np.sin(2 * np.pi * 90 * xx) * np.exp(-xx / 0.2)
    if name == 'risada':
        n = int(SR * 1.6); xx = np.arange(n) / SR; x = np.zeros(n)
        for k in range(7):
            o = int(k * 0.2 * SR); m_ = int(0.13 * SR); y = np.arange(m_) / SR; f0 = 260 - k * 12
            x[o:o + m_] += (np.sign(np.sin(2 * np.pi * f0 * y)) * 0.3 + np.sin(2 * np.pi * f0 * 3 * y)) * np.sin(np.pi * y / 0.13) * (0.6 + 0.4 * rng.random())
        return np.convolve(x, np.ones(4) / 4, 'same')
    if name == 'whoosh':
        n = int(SR * 0.45); xx = np.arange(n) / SR; nz = rng.standard_normal(n); k = np.ones(10) / 10
        return np.convolve(nz, k, 'same') * np.sin(np.pi * xx / 0.45) ** 2
fxtrack = np.zeros(N)
for r, a in zip(rows, starts):
    for e in [e.strip() for e in r['efeitos'].split(',')]:
        name = 'whoosh' if e == 'W' else e if e in ('toc', 'serra', 'quebra', 'risada') else None
        if not name: continue
        s_ = sfx(name); i0 = int(max(0, a - (0.1 if name == 'whoosh' else -0.05)) * SR); s_ = s_[:N - i0]; fxtrack[i0:i0 + len(s_)] += s_ / (np.sqrt(np.mean(s_ ** 2)) + 1e-9)
vt = np.zeros(N); vt[:len(voice)] = voice
rms = lambda x: np.sqrt(np.mean(x[np.abs(x) > 1e-4] ** 2))
vr = rms(voice)
music *= vr / rms(music) * 10 ** (-14 / 20)
fxtrack *= vr * 10 ** (-8 / 20)
# duck music a little more under speech
envv = np.convolve(np.abs(vt), np.ones(SR // 10) / (SR // 10), 'same'); duck = 1 - 0.3 * np.clip(envv / (vr + 1e-9), 0, 1)
fade = np.ones(N); fl = int(0.4 * SR); fade[-fl:] = np.linspace(1, 0, fl)
mix = (vt + music * duck + fxtrack) * fade
# target: mean ~ -24 dB (ffmpeg volumedetect = RMS over the whole file), peak ~ -1 dB (soft limiter)
g = 10 ** (-24 / 20) / np.sqrt(np.mean(mix ** 2)); mix *= g
lim = 10 ** (-1 / 20); over = np.abs(mix) > lim * 0.8
mix = np.where(over, np.sign(mix) * (lim * 0.8 + (lim * 0.2) * np.tanh((np.abs(mix) - lim * 0.8) / (lim * 0.2))), mix)
import wave as _w
if until: mix = mix[:int(vend * SR)]
with _w.open(f'{work}/mix.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
# ---- 6. mux + burn captions
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', vtmp, '-i', f'{work}/mix.wav', '-vf', f"ass={work}/legendas.ass:fontsdir={here}/../assets/fonts", '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-r', str(FPS),
                '-c:a', 'aac', '-b:a', '160k', '-shortest', outmp4], check=True)
# ---- 7. QA
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', outmp4], capture_output=True, text=True).stdout)
vd = subprocess.run(['ffmpeg', '-i', outmp4, '-af', 'volumedetect', '-f', 'null', '-'], capture_output=True, text=True).stderr
mean = re.search(r'mean_volume: (-?[\d.]+)', vd).group(1); peak = re.search(r'max_volume: (-?[\d.]+)', vd).group(1)
first = np.asarray(Image.open(f"{fdir}/{rows[0]['quadro']}.png").convert('L')).mean()
svgcheck = subprocess.run(['npx', 'tsx', '-e', f"import('{os.path.abspath(mod)}').then(m=>{{for(const k of Object.keys(m.FRAMES)){{const s=m.svgOf(k);console.log(k, s.includes('fill=\"#ffffff\" stroke=')?'face':'NOFACE')}}}})"], capture_output=True, text=True, cwd=here).stdout.split('\n')
empty = [r['quadro'] for r in rows if np.asarray(Image.open(f"{fdir}/{r['quadro']}.png").convert('L')).std() < 15]
rep = {'frames_used': f"{len(qa['frames_used'])}/{len(rows)}", 'duration': round(dur, 2), 'expected': round(vend if until else total, 2), 'mean_volume_dB': mean, 'peak_dB': peak,
       'first_frame_mean_luma': round(float(first), 1), 'empty_frames': empty, 'no_face': [l for l in svgcheck if 'NOFACE' in l], 'short_<1.4s': qa['short'], 'extra_zoom_>3.4s': qa['long_extra_zoom'], 'alignment': 'whisper (real audio) + difflib'}
json.dump(rep, open(f'{work}/qa.json', 'w'), indent=1, ensure_ascii=False); print(json.dumps(rep, ensure_ascii=False, indent=1))
