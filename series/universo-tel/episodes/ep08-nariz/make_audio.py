# EP08 narration cut from the EP07 Caio Henrique take (no new generation): per line, a span of EP07 words.
import json, numpy as np, wave, csv
SR = 48000
w7 = json.load(open('../ep07-nariz/palavras.json'))
rows7 = list(csv.DictReader(open('../ep07-nariz/roteiro.csv', encoding='utf-8'), delimiter='|'))
idx, k = [], 0
for i, r in enumerate(rows7):
    n = len(r['narracao'].split()); idx.append(list(range(k, k + n))); k += n
with wave.open('../../fabrica_vitinho/episodios/ep07-nariz/voz.wav') as f: V = np.frombuffer(f.readframes(f.getnframes()), np.int16).astype(np.float32) / 32768
# (EP07 line 1-based, words slice(s)) -> EP08 line
PLAN = [[(1, 0, None)], [(2, 0, None)], [(3, 0, 6)], [(5, 0, None)], [(6, 0, 3)], [(7, 0, 4)], [(8, 0, 4)], [(10, 0, None)],
        [(13, 0, 3), (13, 6, 7), (13, 9, None), (15, 0, 5)], [(19, 0, None)], [(30, 0, None)], [(31, 0, None)], [(35, 0, 6)]]
out, words, t = [], [], 0.0
for li, segs in enumerate(PLAN):
    for (L, a, b) in segs:
        ws = idx[L - 1][a:b]; s0 = max(0, w7[ws[0]]['start'] - 0.04); s1 = w7[ws[-1]]['end'] + 0.1
        seg = V[int(s0 * SR):int(s1 * SR)].copy(); fl = int(0.01 * SR); seg[:fl] *= np.linspace(0, 1, fl); seg[-fl:] *= np.linspace(1, 0, fl)
        if not out: seg = seg[int(0.04 * SR):] if w7[ws[0]]['start'] >= 0.04 else seg; s0 = w7[ws[0]]['start'] if not words else s0
        for q in ws: words.append({"word": w7[q]['word'], "start": round(t + w7[q]['start'] - s0, 2), "end": round(t + w7[q]['end'] - s0, 2), "line": li})
        out.append(seg); t += len(seg) / SR
        gap = 0.12 if (L, a) != segs[-1][:2] else 0.3; out.append(np.zeros(int(gap * SR))); t += gap
a = np.concatenate(out)
with wave.open('voz.wav', 'wb') as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((a * 32767).astype(np.int16).tobytes())
lines = []
for li in range(len(PLAN)):
    ws = [x for x in words if x['line'] == li]; lines.append(' '.join(x['word'] for x in ws))
fm = lambda x: '%02d:%02d:%02d,%03d' % (x // 3600, x % 3600 // 60, int(x % 60), round(x % 1 * 1000) % 1000)
srt = []
for li in range(len(PLAN)):
    ws = [x for x in words if x['line'] == li]; srt.append(f"{li+1}\n{fm(0 if li == 0 else ws[0]['start'])} --> {fm(ws[-1]['end'])}\n{lines[li]}\n")
open('narracao.srt', 'w').write('\n'.join(srt))
json.dump([{k: v for k, v in x.items() if k != 'line'} for x in words], open('palavras.json', 'w'), ensure_ascii=False, indent=0)
print(round(t, 2), 's'); print('\n'.join(lines))
