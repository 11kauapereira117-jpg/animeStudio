# EP08 "Nariz" v4 (built on v2): life on every actor, lip flap on the speaker, whip-in on every cut, mood grades.
# was v2: same audio (Caio), new direction. Every shot: blurred foreground piece, posed main character,
# background extras reacting; camera always moving (push 100->112%, whip+shake on each TOC); nose grows in 8 frames.
import json
def B(at, do, actor=None, **k):
    b = {"at": at, "do": do, **k}
    if actor: b["actor"] = actor
    return b
def sfx(at, s, v=0.6): return {"at": at, "do": "sfx", "sound": s, "volume": v}
def O(kind, x, y=1600, scale=1.0, z=-1, label=None, hidden=False, rotation=None):
    o = {"kind": kind, "x": x, "y": y, "scale": scale, "z": z}
    if label is not None: o["label"] = str(label)
    if hidden: o["hidden"] = True
    if rotation is not None: o["rotation"] = rotation
    return o
NA, CA, GA = "namorado", "namorada", "garcom"
NOSEY = {NA: 1212, CA: 1200, GA: 1100}
S = []
def EX(n, x, char, clip=None, at="+0.3", facing="left", view="q64", y=1330, s=0.58, emo="surprised"):
    """A background extra (small, far behind, scenery for the camera) with a reaction clip."""
    return (f"ex{n}", {"x": x, "y": y, "z": -0.5, "scale": s, "character": char, "facing": facing, "view": view, "emotion": emo, "cam": False, "life": True}, clip, at)
def shot(start, set_, main, objs, beats=(), cam=None, extras=(), grade="vela", gop=0.2, setOptions=None):
    A, bs = {}, [B("+0", "grade", grade=grade, until="end", opacity=gop), sfx("+0", "syn_whoosh", 0.1)]
    for who, x, facing, view, emo, clip, life in main:
        A[who] = {"x": x, "facing": facing, "view": view, "emotion": emo, "scale": 1.0, "life": True}
        if who == main[0][0]: bs.append(B("+0", "talk", who))
        if clip: bs.append(B("+0.05", "clip", who, clip=clip, until="+6"))
    for n, a, clip, at in extras:
        A[n] = a
        if clip: bs.append(B(at, "clip", n, clip=clip, until="+6"))
    bs += list(beats)
    if cam and cam[0].get("move") == "cut":
        c0 = dict(cam[0]); tg = c0["target"]; c0["target"] = [tg[0] + 420, tg[1]]
        cam = [c0, {"at": "+0", "move": "whip", "target": tg, "zoom": c0["zoom"]}] + cam[1:]
    sc = {"id": f"m{len(S)+1:02d}", "start": start, "end": None, "set": set_, "pacing": False, "actors": A, "objects": objs, "beats": bs, "camera": cam, "captions": "low"}
    if setOptions: sc["setOptions"] = setOptions
    S.append(sc)
def PUSH(tgt, z0, z1=None, tilt=0):  # continuous push-in 100 -> 112 %
    c = [{"at": "+0", "move": "cut", "target": tgt, "zoom": z0, "lag": 0}]
    if tilt: c.append({"at": "+0", "tilt": tilt, "frames": 1})
    c.append({"at": "+0.05", "move": "track", "target": tgt, "zoom": round(z1 or z0 * 1.12, 2)})
    return c
def TOC(who, at, px, cm, x, tgt, z, big=False, ruler_xy=None):
    """Nose grows 0->px in 8 frames; TOC!, sawdust, stars, impact lines; whip pan (6-frame blur) + 8 px shake; ruler."""
    y = NOSEY[who]; rx, ry = ruler_xy or (x + 100, y + 180)
    o = {"nose": O("nariz", x, y, 0.02, z=8, label=px),
         "toc": O("onoma", x + (60 if not big else 170), y - (90 if not big else 150), 0.4 if not big else 0.55, z=9.5, label="TOC!" if not big else "TOC! GIGANTE", hidden=True),
         "lin": O("linhas", x + 40, y, 0.35 if not big else 0.6, z=9.2, hidden=True), "est": O("estrelas", x + 40, y, 0.35 if not big else 0.55, z=9.3, hidden=True),
         "pó": O("serragemToc", x + 30, y, 0.4 if not big else 0.7, z=9.1, hidden=True),
         "reg": O("regua", rx, ry, 0.27 if not big else 0.36, z=9, label=cm, hidden=True)}
    b = [B(at, "obj", object="nose", scale=1.0, dur=0.27, ease="outBack"), sfx(at, "nariz_toc", 0.85), {"at": at, "do": "fx", "fx": "flash2"}]
    for k in ("toc", "lin", "est", "pó", "reg"): b.append(B(at, "obj", object=k, opacity=1, dur=0.01))
    b += [B(f"{at}+0.35", "obj", object="lin", opacity=0, dur=0.1), B(f"{at}+0.5", "obj", object="pó", opacity=0, dur=0.3)]
    c = [{"at": at, "move": "whip", "target": tgt, "zoom": z}, {"at": f"{at}+0.2", "shake": 8, "frames": 8}]
    return o, b, c
FG = lambda kind, x, y=1960, s=1.0: {"fg": O(kind, x, y, s, z=12)}
CART = {"cart": O("cartazM", 760, 1000, 0.5, z=-0.7)}
COUPLES = lambda: [EX(1, 90, "extra05", "talkA", facing="right"), EX(2, 250, "extra12", "chatGesture"), EX(3, 830, "extra21", "talkB", facing="right"), EX(4, 990, "extra33", "talkA")]
# ---- N01 extreme close, hand over the mouth, the tip cracks the skin (frame 0), sawdust, fast push + shake
o, b, c = TOC(NA, "+0", 110, "3 cm", 540, [560, 1200], 4.6)
o["nose"]["scale"] = 0.3
for k in ("toc", "pó", "est"): o[k]["hidden"] = False
b = [x for x in b if x.get("fx") != "flash2"] + [{"at": "+0.12", "do": "fx", "fx": "flash2"}]
shot("start", "restaurante", [(NA, 540, "right", "front", "scared", "coverMouth", False)], {**o, **CART},
     b, cam=[{"at": "+0", "move": "cut", "target": [560, 1195], "zoom": 4.4, "lag": 0}, {"at": "+0.05", "move": "punch", "target": [560, 1195], "zoom": 5.0}, {"at": "+0.15", "shake": 8, "frames": 8}])
# N01b extreme close on the eyes, three-quarter, candle in front
shot("c1+1.7", "cafe", [(NA, 540, "right", "q64", "scared", "flinch", False)], {"nose": O("nariz", 545, NOSEY[NA], 1, z=8, label=110), **FG("velaFg", 860, 1700, 0.9)},
     [{"at": "+0.1", "do": "fx", "actor": NA, "fx": "sweat", "frames": 40}], cam=PUSH([545, 1185], 4.4, 4.9))
# ---- N02 wide, both seated three-quarter, 4 couples behind, big glass and candle in front, slow dolly
shot("c2", "rua", [(NA, 150, "right", "q64", "happy", None, True)], {"rest": O("portaRest", 900, 1330, 0.8, z=-0.6), "car": O("carroApp", 1250, 1380, 0.5, z=-0.4)},
     [B("+0", "walk", NA, to=540, dur=1.6)],
     cam=[{"at": "+0", "move": "cut", "target": [250, 1150], "zoom": 1.5, "lag": 0}, {"at": "+0.05", "move": "track", "target": [560, 1180], "zoom": 1.65}])
# ---- N03 Camila three-quarter close, hand to the chin, glass in front, a couple behind, Pãozin in the table vase
shot("c3", "cafe", [(CA, 540, "left", "q64", "happy", "touchMouth", True)],
     {**FG("tacaFg", 300, 1980, 0.9), "vaso": O("vasoFlor", 820, 1420, 0.45, z=-0.4)}, cam=PUSH([540, 1200], 3.6),
     extras=[EX(1, 860, "extra08", "talkA", facing="left", y=1300, s=0.5), EX(2, 1000, "extra17", "chatGesture", y=1300, s=0.5)])
# ---- N04 high angle on him (tilt), hand on chest + forced smile; TOC 2 cm at "sempre"; clock 21:40; waiter passing with a tray
o, b, c = TOC(NA, 8.72, 40, "2 cm", 540, [560, 1250], 3.4)
shot("c4", "restaurante", [(NA, 540, "right", "q64", "happy", "offerItem", False), (GA, 980, "left", "profile", "neutral", None, True)],
     {**o, "rel": O("relogioP", 300, 980, 0.45, z=-0.6, label="21:40"), **FG("cardapioFg", 900, 1980, 0.8), "band": O("bandeja", 940, 1150, 0.6, z=-0.3)},
     b + [B("+0", "walk", GA, to=1300, dur=1.6), B("+0", "obj", object="band", to=[1260, 1150], dur=1.6)],
     cam=PUSH([560, 1250], 3.0, 3.36, tilt=-4) + c)
S[-1]["actors"][GA].update({"y": 1330, "scale": 0.6, "z": -0.5, "cam": False})
# ---- N05 counter-shot: Camila leaning forward, curious; menu blurred in front; a woman whispering behind
shot("c5", "cafe", [(CA, 540, "left", "q64", "surprised", "galaLean", True)], {**FG("cardapioFg", 250, 1980, 0.9)}, cam=PUSH([520, 1210], 3.2),
     extras=[EX(1, 860, "extra41", "touchMouth", facing="left", y=1300, s=0.52), EX(2, 980, "extra14", "lookAround", facing="left", y=1300, s=0.52)])
# ---- N06 close, recoiling, sweat; whip + TOC 10 cm; the menu falls through the foreground; a couple staring
o, b, c = TOC(NA, 13.36, 110, "10 cm", 520, [560, 1220], 3.6)
shot("c6", "restaurante", [(NA, 520, "right", "front", "scared", "recoil", False)], {**o, "menu": O("cardapioFg", 880, 1700, 0.8, z=12), **CART},
     b + [B(13.5, "obj", object="menu", to=[700, 2500], rotation=-60, dur=0.5, ease="inQuad"), {"at": "+0.1", "do": "fx", "actor": NA, "fx": "sweat", "frames": 50}],
     cam=PUSH([560, 1220], 3.2, 3.5) + c, extras=[EX(1, 120, "extra22", "lookAround", facing="right", y=1300, s=0.5), EX(2, 250, "extra29", "coverMouth", facing="right", y=1300, s=0.5)])
# ---- N07 Camila three-quarter by the window, pointing outside; blurred window frame; the street and a plain APP car
shot("c7", "rua", [(CA, 540, "right", "q64", "surprised", "point", True)], {"car": O("carroApp", 880, 1380, 0.5, z=-0.4), **FG("janelaFg", 540, 1900, 1.0)},
     cam=[{"at": "+0", "move": "cut", "target": [560, 1220], "zoom": 2.3, "lag": 0}, {"at": "+0.05", "move": "track", "target": [600, 1220], "zoom": 2.45}])
# ---- N08 low angle (tilt) on him, open hands, eyes shut; TOC GIGANTE 40 cm, the nose comes at the camera; standing clients
o, b, c = TOC(NA, 17.12, 420, "40 cm", 440, [600, 1230], 2.3, big=True, ruler_xy=(820, 1560))
o["nfg"] = O("narizFg", 300, 1500, 1.0, z=12.5, label=900, hidden=True)
shot("c8", "restaurante", [(NA, 440, "right", "front", "calm", "shrug", False)], {**o, **CART},
     b + [B(17.3, "obj", object="nfg", opacity=1, dur=0.01), B(17.3, "obj", object="nfg", to=[-200, 1500], dur=0.25)],
     cam=PUSH([600, 1230], 2.1, 2.3, tilt=5) + c, extras=[EX(1, 860, "extra03", "pointLaugh", facing="left"), EX(2, 1000, "extra19", "coverMouth", facing="left"), EX(3, 120, "extra27", "scareJump", facing="right")])
# ---- N09 side wide: he recoils, nose across the table, candle falls, vase breaks (Pãozin), waiter runs with the extinguisher
shot("c9", "restaurante", [(NA, 540, "right", "q64", "scared", "flinch", False)],
     {"nose": O("nariz", 542, NOSEY[NA], 1, z=8, label=420), "mesa": O("mesaDois", 720, 1560, 1, z=7), "vela": O("vela", 650, 1520, 0.8, z=8), "vaso": O("vasoFlor", 760, 1520, 0.55, z=8),
      "caco": O("vasoCaco", 790, 1640, 1, z=8, hidden=True), **FG("florFg", 240, 1990, 0.9)},
     [B(17.9, "obj", object="vela", to=[700, 1700], rotation=100, dur=0.35, ease="inQuad"), sfx(18.0, "nariz_taca", 0.5),
      B(18.3, "obj", object="vaso", to=[790, 1640], rotation=80, dur=0.3, ease="inQuad"), B(18.62, "obj", object="vaso", opacity=0, dur=0.02), B(18.62, "obj", object="caco", opacity=1, dur=0.02), sfx(18.6, "nariz_taca", 0.8)],
     cam=[{"at": "+0", "move": "cut", "target": [580, 1230], "zoom": 1.9, "lag": 0}, {"at": "+0.05", "move": "track", "target": [620, 1230], "zoom": 2.05}, {"at": 18.62, "shake": 8, "frames": 8}],
     extras=[EX(1, 1000, "extra11", "scareJump", facing="left")])
shot(19.9, "cozinha", [(GA, 860, "left", "profile", "scared", "run", True)], {"ext": O("extintor", 0, 0, 0.6, z=9), **FG("tacaFg", 200, 1980, 0.9)},
     [B("+0", "walk", GA, to=560, dur=1.6)],
     cam=[{"at": "+0", "move": "cut", "target": [760, 1220], "zoom": 2.0, "lag": 0}, {"at": "+0.05", "move": "track", "target": [580, 1220], "zoom": 2.15}],
     extras=[EX(1, 220, "extra06", "coverMouth", facing="right"), EX(2, 980, "extra31", "lookAround", facing="left")])
S[-1]["objects"]["ext"] = {"kind": "extintor", "heldBy": GA, "scale": 0.5, "z": 9}
# ---- N10 close, head down, hand on the forehead; giant nose blurred in front; extras with mouths open
shot("c10", "cafe", [(NA, 540, "right", "q64", "sad", "facepalm", False)], {"nose": O("nariz", 545, NOSEY[NA], 1, z=8, label=420), **FG("narizFg", 200, 1700, 0.7)},
     [{"at": "+0.1", "do": "fx", "actor": NA, "fx": "blush", "frames": 40}], cam=PUSH([560, 1220], 3.0, 3.36),
     extras=[EX(1, 880, "extra09", "coverMouth", facing="left", y=1300, s=0.5), EX(2, 1000, "extra24", "handsOnHead", facing="left", y=1300, s=0.5)])
# ---- N11 Camila close pulling the napkin from her face; big napkin in front; silent room
shot("c11", "restaurante", [(CA, 540, "left", "front", "nervous", "touchMouth", False)],
     {"guard": O("guardanapo", 545, 1330, 0.5, z=9), **FG("guardanapoFg", 360, 2150, 0.8), **CART},
     [B(24.3, "obj", object="guard", to=[545, 1700], dur=0.5, ease="outQuad")], cam=PUSH([540, 1210], 3.4),
     extras=[EX(1, 120, "extra15", None, facing="right", y=1300, s=0.5, emo="neutral"), EX(2, 960, "extra38", None, facing="left", y=1300, s=0.5, emo="neutral")])
# ---- N12 wide, both: her nose (bigger) crosses the frame, she shrugs; pan follows the nose; ruler past 1 m; applause
o, b, c = TOC(CA, 26.0, 520, "1 m+", 540, [640, 1230], 1.9, big=True, ruler_xy=(940, 1560))
shot("c12", "cafe", [(CA, 540, "right", "q64", "happy", "shrug", False), (NA, 1180, "left", "q64", "surprised", None, False)], {**o, "nf": O("nariz", 1182, NOSEY[NA], 1, z=8, label=30)},
     b + [sfx(26.3, "nariz_risada", 0.4)],
     cam=[{"at": "+0", "move": "cut", "target": [560, 1230], "zoom": 1.9, "lag": 0}, {"at": "+0.05", "move": "track", "target": [600, 1230], "zoom": 1.95}] + c +
         [{"at": 26.5, "move": "track", "target": [760, 1230], "zoom": 1.6}],
     extras=[EX(1, 640, "extra02", "cheer", facing="left", y=1300, s=0.5), EX(2, 760, "extra36", "cheer", facing="right", y=1300, s=0.5)])
S[-1]["actors"][NA]["scale"] = 1.0
# ---- N13 both three-quarter: he points at the viewer, she crosses her arms; zoom out + final flash; clients raise glasses
shot("c13", "restaurante", [(NA, 330, "right", "q64", "happy", "point", False), (CA, 760, "left", "q64", "annoyed", "crossArms", False)],
     {"n1": O("nariz", 332, NOSEY[NA], 1, z=8, label=120), "n2": O("nariz", 758, NOSEY[CA], 1, z=8, label=200), "mesa": O("mesaDois", 545, 1560, 1, z=7), **FG("tacaFg", 960, 1980, 0.9), **CART},
     [{"at": "c13.end-0.15", "do": "fx", "fx": "flash2"}, sfx("+0.1", "nariz_risada", 0.3)],
     cam=[{"at": "+0", "move": "cut", "target": [545, 1210], "zoom": 2.0, "lag": 0}, {"at": "+0.05", "move": "track", "target": [545, 1220], "zoom": 1.55}],
     extras=[EX(1, 100, "extra07", "cheer", facing="right"), EX(2, 990, "extra28", "cheer", facing="left")])
GR = {"rua": ("frio", 0.55), "cozinha": ("desastre", 0.3)}
for sc in S:
    g = GR.get(sc["set"]) or (("desastre", 0.3) if sc["start"] in ("c9",) else None)
    if g: sc["beats"][0].update(grade=g[0], opacity=g[1])
for sc in S:  # front/tilted closes: nose sits higher on screen (checked per shot)
    if sc["id"] in ("m01", "m05", "m09"):
        for o in sc["objects"].values():
            if o.get("kind") == "nariz": o["y"] -= 22
for sc in S:  # every wooden nose rides the face's nose anchor (follows blinks, breath, head turns)
    for o in sc["objects"].values():
        if o.get("kind") == "nariz":
            who = min((a for a in sc["actors"] if not a.startswith("ex")), key=lambda a: abs(sc["actors"][a]["x"] - o["x"]))
            o["heldBy"], o["anchor"] = who, "nose"
            o.pop("x"); o.pop("y")
for i, sc in enumerate(S): sc["end"] = S[i + 1]["start"] if i + 1 < len(S) else "end"
d = {"episode": "ep08-nariz", "title": "Nariz", "fps": 30, "narration": "narracao.mp3", "subtitles": "narracao.srt", "words": "palavras.json",
     "music": [{"file": "musica.wav", "from": 0, "to": "end", "volume": 0.14, "duck": 0.25, "fadeIn": 0, "fadeOut": 0.3}],
     "captions": {"enabled": True, "prefer": "low", "style": {"maxWords": 3, "minWords": 2}}, "scenes": S}
json.dump(d, open('roteiro.json', 'w'), ensure_ascii=False, indent=1)
print(len(S), "shots")
