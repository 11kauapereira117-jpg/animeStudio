# narracao.srt from Whisper word times (wh.json) + the 25 script lines (line starts found by anchors)
import json, re, sys
w = json.load(open(sys.argv[1]))
lines = [l for l in open('falas.txt').read().strip().split('\n')]
anch = ["Nessa", "Todo", "Meu nome", "Era", "Embaixo", "Eu sei", "Às", "Ela dizia", "Eu quase", "Aí", "O Gui não", "11h48", "A sala", "Ela levava", "Eu tive", "Peguei", "A rua", "O relógio da torre", "Pendurei", "O sino", "Na casa", "Feliz", "Meu presente", "Só que", "Ano"]
nm = lambda s: re.sub(r'[^\w ]', '', s.lower())
st, i = [], 0
for a in anch:
    t = nm(a).split()
    while not all(nm(w[i + k]['word']) == t[k] for k in range(len(t))): i += 1
    st.append(i)
S = [w[s]['start'] for s in st]; E = [w[e - 1]['end'] for e in st[1:]] + [w[-1]['end']]
f = lambda t: '%02d:%02d:%02d,%03d' % (t // 3600, t % 3600 // 60, int(t % 60), round(t % 1 * 1000) % 1000)
open('narracao.srt', 'w').write('\n'.join(f"{k+1}\n{f(S[k])} --> {f(E[k])}\n{lines[k]}\n" for k in range(25)))
