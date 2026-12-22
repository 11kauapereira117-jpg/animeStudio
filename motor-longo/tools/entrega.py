"""Legenda .srt e descrição com os capítulos nos tempos reais. uso: python3 tools/entrega.py <pasta>"""
import json, re, sys
O = sys.argv[1]; F = json.load(open("public/curupira/frases.json"))["frases"]; T = json.load(open("public/curupira/planos.json"))
h = lambda t: "%02d:%02d:%02d,%03d" % (t // 3600, t % 3600 // 60, t % 60, round(t % 1 * 1000) % 1000)
L = []
for f in F:  # blocos de até ~76 letras, cortados na vírgula ou no espaço, com tempo proporcional às letras
    w, bl, cur = f["t"].split(), [], ""
    for x in w:
        if cur and (len(cur) + len(x) + 1 > 76 or (len(cur) > 42 and cur[-1] in ",:;")): bl.append(cur); cur = x
        else: cur = (cur + " " + x).strip()
    if bl and len(cur) < 14: bl[-1] += " " + cur
    else: bl.append(cur)
    n = sum(map(len, bl)); a = f["s"]
    for b in bl: d = (f["e"] - f["s"]) * len(b) / n; L.append((a, a + d, b)); a += d
def dobra(b):
    if len(b) <= 42: return b
    m = min((i for i, c in enumerate(b) if c == " "), key=lambda i: abs(i - len(b) / 2)); return b[:m] + "\n" + b[m + 1:]
open(f"{O}/curupira.srt", "w").write("\n".join(f"{i}\n{h(a)} --> {h(b)}\n{dobra(t)}\n" for i, (a, b, t) in enumerate(L, 1)))
N = ["Prólogo", "A mata", "Os pés", "Os outros", "A lei da caça", "Os padres", "O tempo do machado", "O caçador", "Hoje", "Epílogo"]
cap = "\n".join("%d:%02d %s%s" % (int(c["s"]) // 60, int(c["s"]) % 60, c["n"] + " · " if c["n"] else "", n) for c, n in zip(T["caps"], N))
open(f"{O}/descricao.txt", "w").write(f"""TÍTULO
E se você nascesse como o Curupira? | Lenda do folclore brasileiro

DESCRIÇÃO
Você nasceu com os pés virados pra trás. Nenhum caçador consegue te seguir pelas pegadas. Esta é a vida inteira do Curupira, protetor das matas do folclore brasileiro, contada como se fosse a sua.
Se um caçador se perdesse na sua floresta e deixasse tudo no chão pra ser perdoado, você deixaria ele sair? Conta nos comentários. E diga qual lenda deve nascer depois do Saci.

{cap}

Fontes: o Curupira é uma lenda de origem tupi. O primeiro registro escrito está em uma carta do padre José de Anchieta, escrita em São Vicente em 1560, que cita os indígenas deixando penas, abanos e flechas no alto do caminho. A oferenda de fumo e cachaça e as três cruzes de madeira são tradições do folclore.
Nota: os episódios do madeireiro e do caçador são ficcionais, criados por nós. O roteiro, as ilustrações, a animação e a música são originais. A narração usa voz sintética.

#curupira #folclorebrasileiro #lendasbrasileiras #vocênasceucomo #animacao #historia

COMENTÁRIO PARA FIXAR
Se o caçador deixasse tudo no chão pra ser perdoado, você deixaria ele sair da floresta? Responde aí 👇 E diz qual lenda vem depois do Saci.
""")
P = {p["id"]: p for p in T["planos"]}; m = lambda i: "%d:%02d" % (int(P[i]["a"]) // 60, int(P[i]["a"]) % 60)
E = [("lua", "Par de olhos amarelos minúsculos entre as folhas, no alto à esquerda"), ("costa", "No mapa, a marca não é um X: é uma pegada vermelha"), ("avisa", "Todos os bichos ouvem o aviso; o passarinho olha para o lado errado"), ("iara", "O reflexo vermelho no rio tem forma de gorro"), ("carta", "Pena de papagaio ao lado do pergaminho"), ("acampamento", "Rolo de fumo esquecido no chão, perto do madeireiro"), ("mesmotronco", "O tronco, o toco e a pedra são os mesmos do capítulo IV, com os mesmos números"), ("gorro", "O gorro do Saci pendurado no galho: o próximo vídeo")]
open(f"{O}/easter_eggs.md", "w").write("# Easter eggs\n\n" + "\n".join(f"- {m(i)}: {t}" for i, t in E) + "\n")
print(cap, "\n", len(L), "legendas, maior:", max(len(x[2]) for x in L)); print(open(f"{O}/easter_eggs.md").read())
