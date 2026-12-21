# EP07 "Nariz", VITINHO mode (same engine mode as EP06 A Senha): fixed camera, one character per shot, centred,
# one big clear object, hard cuts. Tadeu = padeiro look, Bia = liaKid, Prefeito, moradores = guest cast.
import json
def B(at, do, actor=None, **k):
    b = {"at": at, "do": do, **k}
    if actor: b["actor"] = actor
    return b
def sfx(at, s, v=0.6): return {"at": at, "do": "sfx", "sound": s, "volume": v}
def O(kind, x, y=1600, scale=1.0, z=-1, label=None):
    o = {"kind": kind, "x": x, "y": y, "scale": scale, "z": z}
    if label is not None: o["label"] = str(label)
    return o
NOSE_DY = 0  # set by calibration: nose y relative to the head centre
HEADY = {"padeiro": 1125, "prefeito": 1125, "pai": 1122, "maeMenino": 1140, "multado": 1125, "douglas": 1174, "senhor": 1192, "senhora": 1192}
import os
CAL = os.environ.get("CAL")
def NOSE(who, l, x=548, s=1.0):
    if CAL: return {"nose": O("nariz", x, 1100, 0.01, z=8, label=1)}
    return {"nose": O("nariz", x + (1 if who != "douglas" else 0), HEADY.get(who, 1140) + NOSE_DY, s, z=8, label=l)}
BODY = ([540, 1270], 1.85); HALF = ([540, 1150], 2.4); WIDE = ([540, 1150], 1.5)
def HEAD(who, z=3.6): return (f"{who}.head", z)
S = []
def shot(start, set_, who, emo, objs=None, beats=(), frame=BODY, push=None, view="front", grade=None, gop=0.25, react=False, x=540):
    actors = {} if not who else {who: {"x": x, "facing": "right", "view": view, "emotion": emo, "scale": 1.0, "life": not (objs and "nose" in objs)}}
    tgt, z = frame
    if x != 540 and isinstance(tgt, list): tgt = [x + 230, tgt[1]]
    cam = [{"at": "+0", "move": "cut", "target": tgt, "zoom": z, "lag": 0}]
    if push: cam.append({"at": "+0.1", "move": "emotional", "target": tgt, "zoom": round(z * push, 2)})
    bs = [sfx("+0", "syn_whoosh", 0.12), *beats]
    if grade: bs.insert(0, B("+0", "grade", grade=grade, until="end", opacity=gop))
    if react: bs += [{"at": "+0.05", "do": "fx", "fx": "flash2"}, sfx("+0.05", "syn_pop", 0.5)]
    S.append({"id": f"v{len(S)+1:02d}", "start": start, "end": None, "set": set_, "pacing": False, "actors": actors, "objects": objs or {}, "beats": bs, "camera": cam})
T, BIA, PR = "padeiro", "liaKid", "prefeito"
TOC = lambda at: [sfx(at, "nariz_toc", 0.7)]
SERRA = lambda at: [sfx(at, "nariz_serra", 0.5)]
CRACK = lambda at: [sfx(at, "nariz_quebra", 0.6), {"at": at, "do": "fx", "fx": "flash2"}]
H = "quente"
# F01-F27 warm/saturated
shot("start", "prefeituraV", PR, "scared", {**NOSE(PR, 520), "porta": O("portaTrinca", 900, 1600, 0.9, z=-0.5)}, [{"at": "+0.05", "do": "fx", "fx": "flash2"}], frame=HALF, grade=H, gop=0.15)
shot("c1+1.8", "prefeituraV", "multado", "surprised", {"o": O("onoma", 820, 700, 1, z=9, label="PRESO!")}, frame=HEAD("multado", 3.4), push=1.07, react=True)
shot("c2", "oficina", "pai", "surprised", {**NOSE("pai", 300), "o": O("onoma", 830, 820, 0.8, z=9, label="TOC TOC")}, TOC("+0.1"), frame=HEAD("pai", 3.2), push=1.07)
shot("c3", "rua", T, "happy", {"pl": O("placaT", 540, 760, 1, z=-0.5, label="OFICINA DO TADEU"), "sw": O("serraMao", 700, 1330, 0.9, z=6)}, frame=BODY)
shot("c4", "oficina", "senhora", "nervous", {**NOSE("senhora", 110), "pz": O("paozin", 150, 760, 1, z=-0.5), "cart": O("cartazM", 880, 1000, 1, z=-0.5)}, frame=BODY)
shot("c5", "loja", T, "determined", {"tab": O("tabela", 540, 1180, 0.8, z=-0.5)}, frame=([540, 1150], 1.6))
shot("c5+2.2", "oficina", T, "surprised", NOSE(T, 160), frame=HEAD(T, 3.4), push=1.07, react=True)
shot("c6", "sala", "pai", "nervous", {**NOSE("pai", 40), "rel": O("relogioP", 860, 800, 1, z=-0.5, label="20:00")}, frame=HALF, react=True)
shot("c7", "quarto", "maeMenino", "embarrassed" if False else "nervous", {**NOSE("maeMenino", 90), "b": O("baloes", 850, 900, 0.9, z=6, label="Oi?|Tá aí??|✓✓ lida")}, frame=HALF, react=True)
shot("c8", "bar", "multado", "happy", {**NOSE("multado", 200), "cp": O("copos", 540, 1620, 1.2, z=6)}, frame=HALF, react=True)
shot("c9", "casa", "douglas", "nervous", NOSE("douglas", 420, x=300), frame=([540, 1150], 1.9), x=300, react=True)
shot("c10", "rua", "senhor", "sad", {**NOSE("senhor", 120), "pl": O("sign", 860, 1600, 1, z=-0.5, label="R. SEIS SETE|67")}, frame=BODY)
shot("c11", "oficina", "multado", "calm", {**NOSE("multado", 180), "sd": O("serragem", 540, 1600, 1, z=7)}, SERRA("+0.2"), frame=HALF)
shot("c11+2.4", "oficinaNoite", T, "determined", {"sw": O("serraMao", 700, 1330, 0.9, z=6)}, frame=BODY)
shot("c12", "rua", T, "annoyed", {}, frame=HEAD(T, 3.4), push=1.06, react=True)
shot("c13", "oficina", PR, "happy", {"tr": O("trofeu", 540, 1560, 0.9, z=6)}, frame=BODY)
shot("c14", "praca", PR, "happy", {**NOSE(PR, 700, x=300), "mq": O("maquete", 220, 1620, 0.8, z=7)}, frame=([540, 1150], 1.7), x=300, react=True)
shot("c15", "praca_d", PR, "joy", {**NOSE(PR, 760, x=250), "pal": O("palanque", 250, 1650, 1, z=7)}, frame=([540, 1150], 1.7), x=250, react=True)
shot("c16", "prefeituraV", PR, "scared", {**NOSE(PR, 620, x=330), "porta": O("portaTrinca", 860, 1600, 0.95, z=-0.5)}, CRACK("+0.3"), frame=([540, 1150], 1.75), x=330, react=True)
shot("c17", "oficinaNoite", T, "surprised", {}, frame=BODY)
shot("c17+1.6", "rua", PR, "scared", NOSE(PR, 600, x=330), frame=([540, 1150], 1.8), x=330)
shot("c18", "sala", PR, "nervous", NOSE(PR, 600, x=330), [{"at": "+0.2", "do": "fx", "actor": PR, "fx": "sweat", "frames": 40}], frame=HEAD(PR, 2.6), push=1.06)
shot("c19", "oficinaNoite", T, "scared", {"sq": O("serraQuebrada", 720, 1330, 1, z=6), "o": O("onoma", 820, 760, 0.9, z=9, label="CRAC!")}, CRACK("c19:3"), frame=BODY, react=True)
shot("c20", "oficina", T, "scared", {"ms": O("motosserra", 760, 1330, 0.9, z=6), "sd": O("serragem", 540, 1600, 1, z=7)}, CRACK("c20:4"), frame=BODY, react=True)
shot("c21", "oficinaNoite", T, "nervous", {"nz": O("nariz", 40, 900, 1.3, z=7, label="700")}, [{"at": "+0.2", "do": "fx", "actor": T, "fx": "sweat", "frames": 40}], frame=BODY, x=820)
shot("c22", "rua", PR, "sad", {"car": O("carrinho", 720, 1640, 0.9, z=6, label="500")}, frame=([540, 1150], 1.7), x=300)
shot("c22+2.4", "rua", PR, "sad", {}, frame=HEAD(PR, 3.2))
shot("c23", "praca", "douglas", "joy", {"pz": O("paozin", 930, 900, 1, z=-0.5)}, [sfx("+0.1", "nariz_risada", 0.5)], frame=HALF, react=True)
shot("c23+1.9", "feira", "senhora", "joy", {}, frame=HEAD("senhora", 3.2))
shot("c24", "oficinaFria", T, "sad", {"rel": O("relogioP", 860, 820, 1, z=-0.5, label="")}, frame=BODY)
shot("c25", "rua", None, "", {"jan": O("janelas", 540, 1650, 1, z=-0.5)}, frame=([540, 960], 1.0))
shot("c25+1.4", "casa", "maeMenino", "happy", {}, frame=HALF)
shot("c26", "oficina", T, "determined", {"sn": O("serraNova", 640, 900, 1, z=-0.6)}, frame=BODY)
shot("c27", "sala", None, "", {"rt": O("retratoTadeu", 540, 1500, 0.9, z=4)}, frame=([540, 1000], 1.6))
shot("c27+2.0", "oficina", T, "happy", {}, frame=HEAD(T, 3.4), push=1.06)
# F28-F34 cold, blue-grey
C = "frio"
shot("c28", "quarto", T, "sad", {"cal": O("calendario", 860, 1300, 0.8, z=6)}, frame=BODY, x=380, grade=C, gop=0.45)
shot("c29", "oficinaFria", T, "sad", {}, frame=HALF, grade=C, gop=0.45)
shot("c30", "casa", BIA, "worried" if False else "sad", {}, frame=([540, 1300], 2.3), grade=C, gop=0.35)
shot("c31", "oficinaFria", T, "happy", {}, [{"at": "+0.2", "do": "fx", "actor": T, "fx": "sweat", "frames": 40}], frame=HALF, grade=C, gop=0.35)
shot("c32", "oficina", T, "surprised", NOSE(T, 40), TOC("+0.1"), frame=HEAD(T, 4.4), push=1.07, grade=C, gop=0.35, react=True)
shot("c33", "oficinaFria", T, "embarrassed", NOSE(T, 90), frame=HEAD(T, 3.2), grade=C, gop=0.35)
shot("c34", "sala", BIA, "calm", {}, frame=HEAD(BIA, 3.2), push=1.06, grade=C, gop=0.35)
# F35-F41 warm, soft
W = "suave"
shot("c35", "oficina", BIA, "determined", {"sr": O("serraRosa", 680, 1430, 0.7, z=6)}, frame=([540, 1300], 2.2), grade=W, gop=0.3)
shot("c35+1.7", "oficinaNoite", T, "surprised", NOSE(T, 90), frame=HALF, grade=W, gop=0.3)
shot("c36", "oficina", T, "calm", {**NOSE(T, 90), "sr": O("serraRosa", 720, 1170, 0.6, z=9), "sd": O("serragem", 540, 1600, 1, z=7)}, SERRA("+0.2"), frame=HEAD(T, 3.4), push=1.06, grade=W, gop=0.3)
shot("c37", "sala", BIA, "happy", {"lamp": O("abajur", 160, 1600, 1, z=-0.5)} if False else {}, frame=HEAD(BIA, 3.0), grade=W, gop=0.3)
shot("c38", "oficina", T, "teary", {}, [{"at": "+0.1", "do": "fx", "actor": T, "fx": "tears"}], frame=HALF, push=1.05, grade=W, gop=0.3)
shot("c39", "praca", PR, "sad", NOSE(PR, 400), frame=WIDE, grade=W, gop=0.3)
shot("c39+2.2", "parque", T, "calm", {}, frame=BODY, grade=W, gop=0.3)
shot("c40", "casa", BIA, "happy", {}, frame=([540, 1300], 2.3), grade=W, gop=0.3)
shot("c40+1.9", "sala", T, "happy", {}, frame=HALF, grade=W, gop=0.3)
shot("c41", "oficina", T, "joy", {**NOSE(T, 20), "pz": O("paozin", 700, 1290, 0.8, z=9), "o": O("onoma", 540, 500, 0.7, z=9, label="COMENTA AÍ!")}, [{"at": "+0.05", "do": "fx", "fx": "flash2"}], frame=HALF, grade=W, gop=0.2)
for i, sc in enumerate(S): sc["end"] = S[i + 1]["start"] if i + 1 < len(S) else "end"
d = {"episode": "ep07-nariz", "title": "Nariz", "fps": 30, "narration": "narracao.mp3", "subtitles": "narracao.srt", "words": "palavras.json",
     "music": [{"file": "musica.wav", "from": 0, "to": "end", "volume": 0.12, "duck": 0.25, "fadeIn": 0, "fadeOut": 0.4}],
     "captions": {"enabled": True, "style": {"maxWords": 3, "minWords": 2}}, "scenes": S}
json.dump(d, open('roteiro.json', 'w'), ensure_ascii=False, indent=1)
print(len(S), "shots")
