# narracao.srt + palavras.json from Whisper word times + falas.txt (script words spread over each line's voiced span)
import json, re, sys
w = json.load(open(sys.argv[1]))
lines = open('falas.txt').read().strip().split('\n')
anch = ["Nessa", "E ninguém", "Meu nome", "Toda", "A nossa", "Naquela", "Oito e cinquenta", "Eu ensaiava", "Oito e cinquenta e", "Era a voz", "Eu perguntei", "E a voz", "Mas", "Eu não", "Nove", "Um minuto", "Minha mãe entrou", "Ela olhou", "Desde", "Por isso", "Você"]
nm = lambda s: re.sub(r'[^\w ]', '', s.lower())
st, i = [], 0
for a in anch:
    t = nm(a).split()
    while not all(nm(w[i + k]['word']) == t[k] for k in range(len(t))): i += 1
    st.append(i); i += 1
st.append(len(w))
f = lambda t: '%02d:%02d:%02d,%03d' % (t // 3600, t % 3600 // 60, int(t % 60), round(t % 1 * 1000) % 1000)
srt, out = [], []
for k in range(len(lines)):
    ws = w[st[k]:st[k + 1]]; a, z = ws[0]['start'], ws[-1]['end']
    if k == 0: a = 0.0
    srt.append(f"{k+1}\n{f(a)} --> {f(z)}\n{lines[k]}\n")
    sw = lines[k].split()
    if len(sw) == len(ws): out += [{"word": t, "start": x['start'], "end": x['end']} for t, x in zip(sw, ws)]
    else:
        L = sum(len(t) + 2 for t in sw); c = 0
        for t in sw:
            s0 = a + (z - a) * c / L; c += len(t) + 2; out.append({"word": t, "start": round(s0, 2), "end": round(a + (z - a) * c / L, 2)})
open('narracao.srt', 'w').write('\n'.join(srt))
json.dump(out, open('palavras.json', 'w'), ensure_ascii=False, indent=0)
