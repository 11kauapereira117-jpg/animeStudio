# EP08 "Nariz" (new story, ~31 s): first date at a candle-lit restaurant. Shot/counter-shot closes, every shot moves:
# nose grows 0->final in 8 frames with TOC! + 6 px shake, a 100->110% push, or a falling object. Yellow ruler in cm.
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
NA, CA, GA = "namorado", "namorada", "garcom"
NOSE = {NA: (0, 0), CA: (0, 0), GA: (0, 0)}  # nose offset from the head-close target point (calibrated)
HEADP = {NA: [540, 1190], CA: [540, 1182], GA: [540, 1100]}  # nose point, measured on stills
S = []
def shot(start, set_, actors, objs=None, beats=(), cam=None, push=1.1, grade="vela", gop=0.22, react=False):
    A = {}
    for who, (x, emo, view, life) in actors.items():
        A[who] = {"x": x, "facing": "right" if x < 540 or len(actors) == 1 else "left", "view": view, "emotion": emo, "scale": 1.0, "life": life}
    tgt, z = cam
    c = [{"at": "+0", "move": "cut", "target": tgt, "zoom": z, "lag": 0}]
    if push: c.append({"at": "+0.05", "move": "emotional", "target": tgt, "zoom": round(z * push, 2)})
    bs = [B("+0", "grade", grade=grade, until="end", opacity=gop), sfx("+0", "syn_whoosh", 0.1), *beats]
    if react: bs += [{"at": "+0.05", "do": "fx", "fx": "flash2"}, sfx("+0.05", "syn_pop", 0.4)]
    S.append({"id": f"n{len(S)+1:02d}", "start": start, "end": None, "set": set_, "pacing": False, "actors": A, "objects": objs or {},
              "beats": bs, "camera": c, "captions": "low"})
def LIE(who, px, cm, at="+0.1", big=False, x=540, start=0.0):
    """Nose grows from 0 to px in 8 frames (0.27 s), TOC!, wood knock, flash, 6 px shake; ruler in cm beside the face."""
    hx, hy = HEADP[who]; hx = x; nx, ny = hx + NOSE[who][0], hy + NOSE[who][1]
    o = {"toc": O("onoma", hx + (40 if not big else 170), hy - (85 if not big else 140), 0.38 if not big else 0.5, z=9, label="TOC!" if not big else "TOC! GIGANTE", hidden=True),
         "reg": O("regua", hx + (95 if not big else 230), hy + (175 if not big else 260), 0.26 if not big else 0.36, z=9, label=cm, hidden=True)}
    if not CAL: o["nose"] = O("nariz", nx, ny, max(0.02, start), z=8, label=px)
    b = [B(at, "obj", object="toc", opacity=1, dur=0.01), B(at, "obj", object="reg", opacity=1, dur=0.01), sfx(at, "nariz_toc", 0.85),
         {"at": at, "do": "fx", "fx": "flash2"}]
    if not CAL: b.insert(0, B(at, "obj", object="nose", scale=1.0, dur=0.27, ease="outBack"))
    return o, b, [{"at": at, "shake": 6, "frames": 8}]
def close(who, x=540, z=4.0): return ([x, HEADP[who][1] + 20], z)
def add_cam(extra): S[-1]["camera"] += extra
R, CF = "restaurante", "cafe"
TABLE_FG = lambda: {"mesa": O("mesaDois", 540, 1560, 1, z=7)}
# N01 hook: frame 0 already the wooden tip cracking his skin, TOC!, flash, shake
o, b, cb = LIE(NA, 110, "3 cm", at="+0", start=0.3); o["toc"]["hidden"] = False; o["reg"]["hidden"] = False
b = [x for x in b if x.get("fx") != "flash2"] + [{"at": "+0.12", "do": "fx", "fx": "flash2"}]
shot("start", R, {NA: (540, "scared", "front", False)}, {**o, "cart": O("cartazM", 860, 1060, 0.7, z=-0.6)}, b, cam=close(NA, 560, 4.0), push=None); add_cam(cb + [{"at": "+0.3", "move": "emotional", "target": [560, 1210], "zoom": 4.4}])
shot("c1+1.6", CF, {NA: (540, "nervous", "front", False)}, {"nose": O("nariz", 540, HEADP[NA][1], 1, z=8, label=110), **TABLE_FG(), "vela": O("vela", 800, 1540, 0.8, z=8)}, [{"at": "+0.1", "do": "fx", "actor": NA, "fx": "sweat", "frames": 40}], cam=([580, 1250], 3.2))
# N02 the table for two, side view, both faces visible
shot("c2", R, {NA: (330, "happy", "q64", True), CA: (760, "happy", "q64", True)}, {**TABLE_FG(), "vela": O("vela", 545, 1520, 0.8, z=8), "t1": O("taca", 420, 1530, 0.6, z=8), "t2": O("taca", 670, 1530, 0.6, z=8), "cart": O("cartazM", 545, 900, 0.6, z=-0.6)}, cam=([545, 1220], 1.55))
# N03 Camila, smiling, glass in hand-height; Pãozin on the table
shot("c3", CF, {CA: (540, "happy", "front", True)}, {**TABLE_FG(), "t": O("taca", 720, 1520, 0.7, z=8), "pz": O("paozin", 380, 1530, 0.35, z=8)}, cam=close(CA, 560, 4.2), push=1.1)
# N04 "sempre." lie 1: 2 cm, clock 21:40 behind
o, b, cb = LIE(NA, 40, "2 cm", at=16 * 0 + 8.72)
shot("c4", R, {NA: (540, "nervous", "front", False)}, {**o, "rel": O("relogioP", 830, 980, 0.55, z=-0.6, label="21:40")}, b + [{"at": "+0.05", "do": "fx", "actor": NA, "fx": "sweat", "frames": 40}], cam=close(NA), push=1.08); add_cam(cb)
# N05 Camila curious
shot("c5", CF, {CA: (540, "surprised", "front", True)}, {"vaso": O("vasoFlor", 830, 1500, 0.6, z=-0.5)}, cam=close(CA, 540, 4.4), push=1.1)
# N06 "diretor da empresa": lie 2, 10 cm, the menu falls off the table
o, b, cb = LIE(NA, 110, "10 cm", at=13.36)
shot("c6", R, {NA: (540, "nervous", "front", False)}, {**o, **TABLE_FG(), "menu": O("cardapio", 300, 1540, 0.6, z=8)},
     b + [B(13.5, "obj", object="menu", to=[230, 1900], rotation=-70, dur=0.45, ease="inQuad"), sfx(13.6, "nariz_quebra", 0.25)], cam=close(NA), push=1.06); add_cam(cb)
# N07 Camila looks out of the window: a plain little car outside
shot("c7", "rua", {CA: (420, "surprised", "q64", True)}, {"jan": O("janela", 690, 1500, 0.6, z=-0.5), "car": O("carro", 700, 1390, 0.42, z=-0.4)}, cam=([540, 1220], 2.4), push=1.1)
# N08 "é meu.": lie 3, TOC! GIGANTE, 40 cm across the table, the candle falls
o, b, cb = LIE(NA, 420, "40 cm", at=17.12, big=True, x=440)
shot("c8", R, {NA: (440, "scared", "front", False)}, {**o, **TABLE_FG(), "vela": O("vela", 800, 1540, 0.8, z=8)},
     b + [B(17.4, "obj", object="vela", to=[880, 1700], rotation=90, dur=0.3, ease="inQuad"), sfx(17.45, "nariz_taca", 0.6)], cam=([620, 1230], 2.0), push=None); add_cam(cb)
# N09 the vase falls (Pãozin in the vase), then the waiter with an extinguisher
shot("c9", CF, {NA: (420, "scared", "front", False)}, {"nose": O("nariz", 420, HEADP[NA][1], 1, z=8, label=420), **TABLE_FG(), "vaso": O("vasoFlor", 690, 1540, 0.6, z=8)},
     [B(18.0, "obj", object="vaso", to=[760, 1820], rotation=95, dur=0.4, ease="inQuad"), sfx(18.25, "nariz_taca", 0.7)], cam=([540, 1230], 2.2))
shot(19.9, "restaurante", {GA: (540, "surprised", "front", True)}, {"ext": O("extintor", 720, 1560, 0.7, z=6)}, [{"at": "+0.05", "do": "fx", "actor": GA, "fx": "wideEyes", "frames": 30}], cam=([560, 1150], 3.2), push=1.1, react=True)
# N10 he wants to vanish: head down, giant nose
shot("c10", R, {NA: (440, "sad", "front", False)}, {"nose": O("nariz", 440, HEADP[NA][1], 1, z=8, label=420), "door": O("portaRest", 870, 1600, 0.6, z=-0.6)}, [{"at": "+0.1", "do": "fx", "actor": NA, "fx": "blush", "frames": 40}], cam=([510, 1220], 2.6), push=1.1)
# N11 Camila lowers the napkin from her face
shot("c11", CF, {CA: (540, "nervous", "front", False)}, {"guard": O("guardanapo", 545, 1345, 0.5, z=9)}, [B(24.3, "obj", object="guard", to=[545, 1650], dur=0.5, ease="outQuad")], cam=close(CA, 540, 4.0), push=1.08)
# N12 her nose is bigger: grows past 1 m on the ruler, embarrassed smile
o, b, cb = LIE(CA, 520, "1 m+", at=26.0, big=True, x=440)
shot("c12", R, {CA: (440, "happy", "front", False)}, {**o, "nose0": O("nariz", 440, HEADP[CA][1], 0.2, z=7.9, label=520) if not CAL else O("vela", 2000, 1500)}, b + [sfx(26.2, "nariz_risada", 0.35)], cam=([620, 1230], 2.0), push=None); add_cam(cb)
# N13 both facing the viewer (half body), question to camera, flash
shot("c13", "restaurante", {NA: (330, "happy", "front", False), CA: (760, "happy", "front", False)},
     {"n1": O("nariz", 330, HEADP[NA][1], 1, z=8, label=160), "n2": O("nariz", 760, HEADP[CA][1], 1, z=8, label=300), **TABLE_FG()} if not CAL else TABLE_FG(),
     [{"at": "+0.05", "do": "fx", "fx": "flash2"}, sfx("+0.05", "syn_pop", 0.4)], cam=([545, 1220], 1.5), push=1.1)
for i, sc in enumerate(S): sc["end"] = S[i + 1]["start"] if i + 1 < len(S) else "end"
d = {"episode": "ep08-nariz", "title": "Nariz", "fps": 30, "narration": "narracao.mp3", "subtitles": "narracao.srt", "words": "palavras.json",
     "music": [{"file": "musica.wav", "from": 0, "to": "end", "volume": 0.14, "duck": 0.25, "fadeIn": 0, "fadeOut": 0.3}],
     "captions": {"enabled": True, "prefer": "low", "style": {"maxWords": 3, "minWords": 2}}, "scenes": S}
json.dump(d, open('roteiro.json', 'w'), ensure_ascii=False, indent=1)
print(len(S), "shots")
