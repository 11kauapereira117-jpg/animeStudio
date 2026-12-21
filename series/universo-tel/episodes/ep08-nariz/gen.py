# EP08 "Nariz" (~37 s): same Vitinho engine mode as EP07. Each lie: face close, TOC!, wood sfx, nose grows in 7 frames, ruler.
import json
def B(at, do, actor=None, **k):
    b = {"at": at, "do": do, **k}
    if actor: b["actor"] = actor
    return b
def sfx(at, s, v=0.6): return {"at": at, "do": "sfx", "sound": s, "volume": v}
def O(kind, x, y=1600, scale=1.0, z=-1, label=None, hidden=False):
    o = {"kind": kind, "x": x, "y": y, "scale": scale, "z": z}
    if label is not None: o["label"] = str(label)
    if hidden: o["hidden"] = True
    return o
W = json.load(open('palavras.json'))
def at_word(w, n=1):  # absolute time of the n-th occurrence of a word
    c = 0
    for x in W:
        if x['word'].strip('.,?!:').lower() == w.strip('.,?!:').lower():
            c += 1
            if c == n: return round(x['start'], 2)
    raise KeyError(w)
HEADY = {"padeiro": 1125, "prefeito": 1125, "pai": 1122, "maeMenino": 1140, "multado": 1125, "senhora": 1192, "senhor": 1192}
T, BIA, PR = "padeiro", "liaKid", "prefeito"
BODY = ([540, 1270], 1.85); HALF = ([540, 1150], 2.4)
def HEAD(who, z=3.2): return (f"{who}.head", z)
S = []
def shot(start, set_, who, emo, objs=None, beats=(), frame=BODY, push=None, grade=None, gop=0.25, x=540, life=True):
    actors = {} if not who else {who: {"x": x, "facing": "right", "view": "front", "emotion": emo, "scale": 1.0, "life": life}}
    tgt, z = frame
    cam = [{"at": "+0", "move": "cut", "target": tgt, "zoom": z, "lag": 0}]
    if push: cam.append({"at": "+0.1", "move": "emotional", "target": tgt, "zoom": round(z * push, 2)})
    bs = [sfx("+0", "syn_whoosh", 0.12), *beats]
    if grade: bs.insert(0, B("+0", "grade", grade=grade, until="end", opacity=gop))
    S.append({"id": f"n{len(S)+1:02d}", "start": start, "end": None, "set": set_, "pacing": False, "actors": actors, "objects": objs or {}, "beats": bs, "camera": cam, "captions": "low"})
def LIE(who, length, ruler, at="+0.25", x=540, toc_xy=None, big=False):
    """The gag: wooden nose grows from a stub in 7 frames, TOC!, wood knock, flash, ruler beside the face."""
    y = HEADY.get(who, 1140)
    toc_xy = toc_xy or (x + 120, y - 150)
    objs = {"nose": O("nariz", x + 1, y, 0.12, z=8, label=length),
            "toc": O("onoma", *toc_xy, 0.6 if big else 0.55, z=9, label="TOC!" if not big else "TOC GIGANTE!", hidden=True),
            "reg": O("regua", min(x + 250, 900) if not big else 860, y + 300 if not big else 1720, 0.4 if not big else 0.7, z=6, label=ruler, hidden=True)}
    beats = [B(at, "obj", object="nose", scale=1.0, dur=0.23, ease="outBack"), B(at, "appear", object="toc") if False else B(at, "obj", object="toc", opacity=1, dur=0.01),
             B(at, "obj", object="reg", opacity=1, dur=0.01), sfx(at, "nariz_toc", 0.8), {"at": at, "do": "fx", "fx": "flash2"}, sfx(at, "syn_pop", 0.35)]
    return objs, beats
H = "quente"
# N01 hook: the mayor stuck in the door (nose already giant), then a shocked resident
shot("start", "prefeituraV", PR, "scared", {"nose": O("nariz", 441, 1125, 1, z=8, label=480), "porta": O("portaTrinca", 900, 1600, 0.95, z=-0.5)}, [{"at": "+0.05", "do": "fx", "fx": "flash2"}, sfx("+0.05", "nariz_toc", 0.7)], frame=([680, 1180], 1.35), x=440, life=False, grade=H, gop=0.15)
shot("c1+1.7", "praca", "multado", "surprised", {"o": O("onoma", 800, 740, 0.9, z=9, label="PRESO!")}, [{"at": "+0.05", "do": "fx", "fx": "flash2"}, sfx("+0.05", "syn_pop", 0.4)], frame=HEAD("multado", 3.0), push=1.07)
# N02 knock-knock on a nose (no hands): a resident with a medium nose, TOC TOC
o, b = LIE("pai", 260, "M", at="+0.1"); o["toc"]["label"] = "TOC TOC"
shot("c2", "oficina", "pai", "surprised", o, b + [sfx("+0.5", "nariz_toc", 0.7)], frame=([660, 1150], 2.4), life=False)
# N03 Tadeu in front of the workshop, saw on the shoulder, strawberry poster behind
shot("c3", "rua", T, "happy", {"pl": O("placaT", 540, 760, 1, z=-0.5, label="OFICINA DO TADEU"), "cart": O("cartazM", 880, 1180, 0.9, z=-0.6), "sw": O("serraMao", 700, 1330, 0.9, z=6)}, frame=BODY)
# N04 the lie chart (Pãozin on the shelf), then Tadeu pointing
shot("c4", "loja", None, "", {"tab": O("tabela", 540, 1480, 0.78, z=-0.5), "pz": O("paozin", 830, 700, 0.7, z=-0.4)}, frame=([540, 1060], 1.5))
o, b = LIE(T, 150, "P → G", at="+0.3")
shot("c4+2.3", "oficina", T, "surprised", o, b, frame=([640, 1150], 2.4), life=False)
# N05-N07 the three lies, each its own face, nose, ruler
o, b = LIE("pai", 40, "2 cm"); o["rel"] = O("relogioP", 220, 760, 0.8, z=-0.5, label="20:00")
shot("c5", "sala", "pai", "nervous", o, b, frame=([640, 1150], 2.4), life=False)
o, b = LIE("maeMenino", 90, "5 cm"); o["bal"] = O("baloes", 220, 900, 0.7, z=-0.4, label="Oi?|Tá aí??|✓✓ lida")
shot("c6", "quarto", "maeMenino", "nervous", o, b, frame=([640, 1150], 2.4), life=False)
o, b = LIE("multado", 200, "10 cm"); o["cp"] = O("copos", 540, 1640, 1.2, z=6); o["cop"] = O("copos", 742, 1180, 0.25, z=9)
shot("c7", "bar", "multado", "happy", o, b, frame=([660, 1150], 2.4), life=False)
# N08 the queue: a resident in line under the street sign, then another one waiting
shot("c8", "rua", "senhor", "sad", {"nose": O("nariz", 541, 1192, 1, z=8, label=120), "pl": O("sign", 860, 1600, 1, z=-0.5, label="R. SEIS SETE|67")}, frame=BODY, life=False)
shot("c8+2.2", "feira", "senhora", "nervous", {"nose": O("nariz", 541, 1192, 1, z=8, label=110)}, frame=([600, 1250], 1.9), life=False)
# N09 the champion: the mayor on the stage, then "asfalto": the giant nose across the square
shot("c9", "praca_d", PR, "happy", {"pal": O("palanque", 540, 1700, 1, z=7), "tr": O("trofeu", 860, 1500, 0.6, z=6)}, frame=([540, 1200], 1.85))
o, b = LIE(PR, 520, "4 m", x=360, toc_xy=(640, 900), big=True)
shot(at_word("Prometeu"), "praca", PR, "happy", o, b + [sfx("+0.3", "nariz_quebra", 0.3)], frame=([620, 1150], 1.4), x=360, life=False)
# N10 the saw breaks
shot("c10", "oficinaNoite", T, "scared", {"sq": O("serraQuebrada", 720, 1330, 1, z=6), "o": O("onoma", 800, 760, 0.9, z=9, label="CRAC!", hidden=True)},
     [sfx("+0.2", "nariz_serra", 0.5), B(at_word('quebrou'), "obj", object="o", opacity=1, dur=0.01), sfx(at_word('quebrou'), "nariz_quebra", 0.7), {"at": at_word('quebrou'), "do": "fx", "fx": "flash2"}], frame=BODY)
# N11 Bia at the door (Pãozin in the plant pot), then her worried face
shot("c11", "casa", BIA, "sad", {"vaso": O("vaso", 860, 1600, 1, z=-0.4)}, frame=([540, 1330], 2.2))
shot(at_word("pai,"), "sala", BIA, "sad", {}, frame=HEAD(BIA, 2.8), push=1.06)
# N12 the lie: Tadeu's forced smile, sweat, TOC!, a wooden tip comes out
o, b = LIE(T, 40, "1 dedo", at=at_word('ótimo'))
shot("c12", "oficinaFria", T, "happy", o, b + [{"at": "+0.2", "do": "fx", "actor": T, "fx": "sweat", "frames": 50}], frame=([600, 1130], 3.0), life=False, grade="frio", gop=0.3)
# N13 Bia, serious, with her pink toy saw; cut to black
shot("c13", "oficina", BIA, "determined", {"sr": O("serraRosa", 700, 1400, 0.45, z=6)}, [sfx("+0.4", "nariz_serra", 0.25)], frame=([560, 1300], 2.2), grade="suave", gop=0.25)
shot("c13.end-0.1", "oficina", None, "", {"p": O("preto", 540, 1900, 1, z=10)}, frame=([540, 960], 1.0))
for i, sc in enumerate(S): sc["end"] = S[i + 1]["start"] if i + 1 < len(S) else "end"
d = {"episode": "ep08-nariz", "title": "Nariz", "fps": 30, "narration": "narracao.mp3", "subtitles": "narracao.srt", "words": "palavras.json",
     "music": [{"file": "musica.wav", "from": 0, "to": "end", "volume": 0.14, "duck": 0.25, "fadeIn": 0, "fadeOut": 0.3}],
     "captions": {"enabled": True, "prefer": "low", "style": {"maxWords": 3, "minWords": 2}}, "scenes": S}
json.dump(d, open('roteiro.json', 'w'), ensure_ascii=False, indent=1)
print(len(S), "shots")
