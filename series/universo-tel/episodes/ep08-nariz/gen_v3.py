# EP08 "Nariz" v3, on the EP01 "Espirro" engine (commit 7e6c297): simple style. One clear image per shot, front or
# three-quarter, face whole and centred (50-70 % of the height); motion only: 100->108 % zoom, shake on TOC, nose growing.
import json, os
CAL = os.environ.get("CAL")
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
NA, CA, GA = "tel", "bia", "garcom"
NOSEY = {NA: 1192, CA: 1178, GA: 1100}   # nose height (calibrated on stills)
S = []
def shot(start, set_, main, objs=None, beats=(), tgt=None, z=2.4, extras=(), setOptions=None, grade="vela", gop=0.15):
    A = {}
    for who, x, view, emo in main:
        A[who] = {"x": x, "facing": "right" if view != "q24" else "left", "view": view, "emotion": emo, "scale": 1.0, "life": False if CAL is None and any(k.startswith("nose") for k in (objs or {})) else True}
    for i, (ch, x, emo) in enumerate(extras):  # background extras: standing still, faces visible
        A[f"ex{i}"] = {"character": ch, "x": x, "y": 1330, "z": -0.5, "scale": 0.55, "facing": "right" if x < 540 else "left", "view": "q64", "emotion": emo, "life": False}
    cam = [{"at": "+0", "move": "cut", "target": tgt, "zoom": z, "lag": 0}, {"at": "+0.05", "move": "track", "target": tgt, "zoom": round(z * 1.08, 2)}]
    bs = [B("+0", "grade", grade=grade, until="end", opacity=gop), *beats]
    sc = {"id": f"v{len(S)+1:02d}", "start": start, "end": None, "set": set_, "actors": A, "objects": objs or {}, "beats": bs, "camera": cam, "captions": "low"}
    if setOptions: sc["setOptions"] = setOptions
    S.append(sc)
def TOC(who, at, px, cm, x, big=False):
    y = NOSEY[who]
    o = {"nose": O("nariz", x, y, 0.02, z=8, label=px),
         "toc": O("onoma", x + (40 if not big else 150), y - (95 if not big else 160), 0.38 if not big else 0.5, z=9.5, label="TOC!" if not big else "TOC! GIGANTE", hidden=True),
         "est": O("estrelas", x + 30, y - 10, 0.3 if not big else 0.45, z=9.3, hidden=True),
         "reg": O("regua", x - 150 if not big else x - 170, y + 200, 0.27 if not big else 0.34, z=9, label=cm, hidden=True)}
    b = [B(at, "obj", object="nose", scale=1.0, dur=0.27, ease="outBack"), sfx(at, "nariz_toc", 0.85), {"at": at, "do": "fx", "actor": who, "fx": "impact"}]
    for k in ("toc", "est", "reg"): b.append(B(at, "obj", object=k, opacity=1, dur=0.01))
    return (o if not CAL else {}), (b if not CAL else [])
SH = lambda at: {"at": at, "shake": 8, "frames": 8}
NOSE = lambda who, x, px: {"nose": O("nariz", x, NOSEY[who], 1, z=8, label=px)} if not CAL else {}
CART = lambda x=1300: {"cart": O("cartazM", x, 1000, 0.5, z=-0.7)}
HEAD = lambda who, x: [x + 20, NOSEY[who] + 40]
R = "restaurante"
# N01 hook: frame 0 the wooden tip already cracking the skin, TOC!, stars (restaurant, by the window)
o, b = TOC(NA, "+0", 110, "3 cm", 540)
if o: o["nose"]["scale"] = 0.3; o["toc"]["hidden"] = False; o["est"]["hidden"] = False
shot("start", R, [(NA, 540, "front", "scared")], o, b + [{"at": "+0.1", "do": "fx", "actor": NA, "fx": "impact"}], tgt=HEAD(NA, 540), z=3.6)
S[-1]["camera"].insert(1, SH("+0.05"))
shot("c1+1.7", R, [(NA, 1350, "q64", "nervous")], {**NOSE(NA, 1350, 110), **CART(1560)}, [{"at": "+0.1", "do": "fx", "actor": NA, "fx": "sweat", "frames": 40}], tgt=[1370, 1260], z=2.4)
# N02 the table for two, both three-quarter, standing still extras in the back
shot("c2", R, [(NA, 380, "q64", "happy"), (CA, 720, "q24", "happy")], {"mesa": O("mesaDois", 550, 1560, 0.9, z=7), "vela": O("vela", 550, 1520, 0.7, z=8), "t1": O("taca", 440, 1525, 0.5, z=8), "t2": O("taca", 660, 1525, 0.5, z=8)},
     tgt=[550, 1250], z=1.55, extras=[("senhora", 120, "happy"), ("senhor", 980, "happy")])
# N03 Camila three-quarter, smiling; a glass beside her (not over the face); Pãozin on the table
shot("c3", R, [(CA, -200, "q24", "happy")], {"t": O("taca", -20, 1500, 0.6, z=8), "mesa": O("mesaDois", -200, 1600, 0.6, z=7), "pz": O("paozin", -330, 1555, 0.3, z=8)}, tgt=[-190, 1240], z=2.6)
# N04 "sempre." 2 cm; the clock 21:40 behind
o, b = TOC(NA, 8.72, 40, "2 cm", 1350)
shot("c4", R, [(NA, 1350, "front", "nervous")], {**o, "rel": O("relogioP", 1560, 960, 0.45, z=-0.6, label="21:40")}, b + [{"at": "+0.1", "do": "fx", "actor": NA, "fx": "sweat", "frames": 40}], tgt=HEAD(NA, 1350), z=3.2)
S[-1]["camera"].append(SH(8.75))
# N05 Camila curious (by the window)
shot("c5", R, [(CA, 540, "q24", "surprised")], {**CART(780)}, tgt=HEAD(CA, 540), z=3.0)
# N06 "diretor da empresa": 10 cm, the menu falls off the table (kitchen of the restaurant behind him)
o, b = TOC(NA, 13.36, 110, "10 cm", 540)
shot("c6", "cozinha", [(NA, 540, "front", "scared")], {**o, "mesa": O("mesaDois", 540, 1640, 0.7, z=7), "menu": O("cardapio", 760, 1560, 0.5, z=8)},
     b + [B(13.5, "obj", object="menu", to=[820, 1900], rotation=-70, dur=0.45, ease="inQuad")], tgt=HEAD(NA, 540), z=3.0, setOptions={"tile": "#f0e0c8", "accent": "#8e2f3e"})
S[-1]["camera"].append(SH(13.4))
# N07 the street in front: Camila points at the plain APP car
shot("c7", "praca_d", [(CA, 420, "q64", "surprised")], {"car": O("carroApp", 820, 1600, 0.6, z=-0.3)}, tgt=[560, 1230], z=2.0)
# N08 "é meu." TOC GIGANTE 40 cm, strong shake; clients standing behind
o, b = TOC(NA, 17.12, 420, "40 cm", 420, big=True)
shot("c8", R, [(NA, 420, "front", "scared")], {**o, **CART(780)}, b, tgt=[560, 1240], z=2.2, extras=[("pai", 960, "surprised"), ("mae", 1080, "surprised")])
S[-1]["camera"].append({"at": 17.15, "shake": 12, "frames": 10})
# N09 the vase falls (Pãozin in the vase), the candle rolls; then the waiter runs in with the extinguisher (kitchen)
shot("c9", R, [(NA, 380, "q64", "scared")], {**NOSE(NA, 380, 420), "mesa": O("mesaDois", 760, 1580, 0.8, z=7), "vela": O("vela", 700, 1540, 0.7, z=8), "vaso": O("vasoFlor", 820, 1540, 0.5, z=8), "caco": O("vasoCaco", 860, 1650, 0.9, z=8, hidden=True)},
     [B(18.0, "obj", object="vela", to=[760, 1700], rotation=100, dur=0.35, ease="inQuad"), sfx(18.05, "nariz_taca", 0.5), B(18.3, "obj", object="vaso", to=[860, 1650], rotation=80, dur=0.3, ease="inQuad"),
      B(18.62, "obj", object="vaso", opacity=0, dur=0.02), B(18.62, "obj", object="caco", opacity=1, dur=0.02), sfx(18.6, "nariz_taca", 0.8)], tgt=[600, 1250], z=1.9)
shot(19.9, "cozinha", [(GA, 900, "q24", "scared")], {"ext": O("extintor", 760, 1480, 0.55, z=8)}, [B("+0", "walk", GA, to=560, dur=1.2), B("+0", "obj", object="ext", to=[420, 1480], dur=1.2)],
     tgt=[600, 1230], z=2.0, setOptions={"tile": "#f0e0c8", "accent": "#8e2f3e"})
# N10 he wants to vanish: head down
shot("c10", R, [(NA, -200, "q64", "sad")], {**NOSE(NA, -200, 420)}, [{"at": "+0.1", "do": "fx", "actor": NA, "fx": "blush", "frames": 40}], tgt=[-20, 1240], z=2.4)
# N11 Camila lowers the napkin
shot("c11", R, [(CA, 1350, "front", "nervous")], {"guard": O("guardanapo", 1355, NOSEY[CA] + 160, 0.5, z=9), **CART(1560)}, [B(24.3, "obj", object="guard", to=[1355, 1700], dur=0.5, ease="outQuad")], tgt=HEAD(CA, 1350), z=3.0)
# N12 her nose is bigger: TOC GIGANTE, ruler past 1 m, laughter
o, b = TOC(CA, 26.0, 520, "1 m+", 420, big=True)
shot("c12", "praca_d", [(CA, 420, "front", "happy")], o, b + [sfx(26.3, "nariz_risada", 0.4)], tgt=[600, 1240], z=2.1, extras=[("senhora", 960, "happy")])
S[-1]["camera"].append({"at": 26.05, "shake": 10, "frames": 8})
# N13 both three-quarter, noses, final flash
shot("c13", R, [(NA, 380, "q64", "happy"), (CA, 720, "q24", "happy")], {**NOSE(NA, 380, 120), "n2": O("nariz", 720, NOSEY[CA], 1, z=8, label=200) if not CAL else O("vela", 3000, 1500), "mesa": O("mesaDois", 550, 1560, 0.9, z=7), **CART(860)},
     [{"at": "c13.end-0.3", "do": "fx", "actor": NA, "fx": "shine"}, sfx("+0.1", "nariz_risada", 0.3)], tgt=[550, 1250], z=1.6, extras=[("senhor", 120, "happy"), ("noiva", 990, "happy")])
S[-1]["objects"]["n2"]["z"] = 6
for i, sc in enumerate(S): sc["end"] = S[i + 1]["start"] if i + 1 < len(S) else "end"
d = {"episode": "ep08-nariz", "title": "Nariz", "fps": 30, "narration": "narracao.mp3", "subtitles": "narracao.srt", "words": "palavras.json",
     "music": [{"file": "musica.wav", "from": 0, "to": "end", "volume": 0.14, "duck": 0.25, "fadeIn": 0, "fadeOut": 0.3}],
     "captions": {"enabled": True, "prefer": "low", "style": {"maxWords": 3, "minWords": 2}}, "scenes": S}
json.dump(d, open('roteiro.json', 'w'), ensure_ascii=False, indent=1)
print(len(S), "shots")
