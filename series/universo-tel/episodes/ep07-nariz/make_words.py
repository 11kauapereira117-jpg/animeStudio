# palavras.json + narracao.srt: script words (roteiro.csv) aligned to Whisper word times of the real audio (difflib).
import csv, json, re, unicodedata, difflib, sys
rows = list(csv.DictReader(open('roteiro.csv', encoding='utf-8'), delimiter='|'))
wh = json.load(open(sys.argv[1])); adur = float(sys.argv[2])
norm = lambda s: re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFKD', s.lower()).encode('ascii', 'ignore').decode())
NUM = {'2': 'dois', '4': 'quatro', '5': 'cinco', '10': 'dez', '40': 'quarenta'}
wn = [NUM.get(norm(w['word']), norm(w['word'])) for w in wh]
toks = [(i, t) for i, r in enumerate(rows) for t in r['narracao'].split()]
sm = difflib.SequenceMatcher(None, [norm(t) for _, t in toks], wn, autojunk=False)
T = [None] * len(toks)
for a, b, n in sm.get_matching_blocks():
    for k in range(n): T[a + k] = (wh[b + k]['start'], wh[b + k]['end'])
K = [k for k in range(len(toks)) if T[k]]
for k in range(len(toks)):
    if T[k]: continue
    p = max([q for q in K if q < k], default=None); n = min([q for q in K if q > k], default=None)
    t0 = T[p][1] if p is not None else 0.0; t1 = T[n][0] if n is not None else adur
    a = [q for q in range(len(toks)) if (p is None or q > p) and (n is None or q < n)]; d = (t1 - t0) / len(a)
    T[k] = (t0 + a.index(k) * d, t0 + (a.index(k) + 1) * d)
print(len(K), '/', len(toks), 'matched')
json.dump([{"word": t, "start": round(T[k][0], 2), "end": round(T[k][1], 2)} for k, (_, t) in enumerate(toks)], open('palavras.json', 'w'), ensure_ascii=False, indent=0)
f = lambda t: '%02d:%02d:%02d,%03d' % (t // 3600, t % 3600 // 60, int(t % 60), round(t % 1 * 1000) % 1000)
srt = []
for i, r in enumerate(rows):
    ks = [k for k in range(len(toks)) if toks[k][0] == i]; a = 0.0 if i == 0 else T[ks[0]][0]
    srt.append(f"{i+1}\n{f(a)} --> {f(T[ks[-1]][1])}\n{r['narracao']}\n")
open('narracao.srt', 'w').write('\n'.join(srt))
