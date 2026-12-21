# palavras.json + narracao.srt from the ElevenLabs word alignment of the real audio (Caio, eleven_v4, 31.2 s).
import json
W = """Nessa 0 .24|cidade, .32 1.04|mentira 1.12 1.68|vira 1.76 1.92|nariz 2 2.32|de 2.4 2.44|madeira. 2.48 3.04|E 3.44 3.52|eu 3.56 3.6|estava 3.68 4|no 4.08 4.16|primeiro 4.32 4.56|encontro. 4.64 5.28|Ela 5.44 5.6|perguntou: 5.68 6.24|você 6.56 6.8|é 6.84 6.88|pontual? 6.96 7.76|Eu 7.84 8|disse: 8.08 8.64|sempre. 8.72 9.44|Ela: 9.52 9.92|e 10.16 10.32|trabalha 10.48 10.8|com 10.88 10.96|o 10.987 11.013|quê? 11.04 11.44|Eu 11.6 11.76|disse: 11.84 12.32|sou 12.4 12.56|diretor 12.68 13.04|da 13.08 13.12|empresa. 13.36 13.92|Ela: 14 14.48|e 14.64 14.72|aquele 14.8 15.04|carro 15.12 15.28|lá 15.36 15.44|fora? 15.52 16.08|Eu 16.16 16.32|disse: 16.44 16.88|é 16.96 17.04|meu. 17.12 17.68|O 17.76 17.8|vaso 17.84 18.16|caiu, 18.24 18.8|a 18.84 18.88|vela 19.04 19.28|rolou 19.4 19.68|e 19.84 19.88|o 19.92 19.96|garçom 20 20.4|veio 20.44 20.64|correndo. 20.76 21.52|Eu 21.6 21.68|só 21.76 21.84|queria 21.92 22.24|sumir. 22.4 23.12|Aí 23.2 23.52|a 23.6 23.64|Camila 23.68 24.08|tirou 24.12 24.32|o 24.36 24.4|guardanapo 24.52 24.96|do 25 25.04|rosto. 25.12 25.76|O 25.8 25.84|nariz 25.92 26.24|dela 26.32 26.72|era 26.84 26.96|maior 27.04 27.36|que 27.44 27.52|o 27.56 27.6|meu. 27.68 28.32|Qual 28.4 28.48|a 28.56 28.6|maior 28.64 28.88|mentira 28.96 29.44|que 29.52 29.6|você 29.68 29.84|já 29.92 30|contou 30.12 30.4|num 30.48 30.56|encontro? 30.64 31.28"""
w = [dict(word=a, start=float(b), end=float(c)) for a, b, c in (x.split() for x in W.split('|'))]
json.dump(w, open('palavras.json', 'w'), ensure_ascii=False, indent=0)
LEN = [7, 6, 5, 3, 6, 6, 6, 4, 11, 4, 8, 8, 10]  # words per script line N01..N13
f = lambda t: '%02d:%02d:%02d,%03d' % (t // 3600, t % 3600 // 60, int(t % 60), round(t % 1 * 1000) % 1000)
srt, k = [], 0
for i, n in enumerate(LEN):
    ws = w[k:k + n]; k += n
    srt.append(f"{i+1}\n{f(0 if i == 0 else ws[0]['start'])} --> {f(ws[-1]['end'])}\n{' '.join(x['word'] for x in ws)}\n")
assert k == len(w), (k, len(w))
open('narracao.srt', 'w').write('\n'.join(srt)); print('\n'.join(s.split('\n')[1] + ' ' + s.split('\n')[2] for s in srt))
