# EP10 "Cabelo é Força" — one or more shots per narration cue (cN = start of sentence N, cN.end = its end).
import json, re
K, KU, PA, MA, EN, JU, BA, PR, PC, LO = "kevin", "kevinU", "paiK", "maeK", "enzo", "juliaC", "barbeiro", "presidente", "presCareca", "locutor"
def B(at, do, actor=None, **k):
    b = {"at": at, "do": do, **k}
    if actor: b["actor"] = actor
    return b
def sfx(at, s, v=0.45): return {"at": at, "do": "sfx", "sound": s, "volume": v}
def O(kind, x, y, scale=1.0, z=-1, label=None, hidden=False, **k):
    o = {"kind": kind, "x": x, "y": y, "scale": scale, "z": z, **k}
    if label is not None: o["label"] = label
    if hidden: o["hidden"] = True
    return o
def H(kind, who, scale=0.8): return {"kind": kind, "heldBy": who, "scale": scale, "z": 9}
def A(x, facing="right", view="q24", emo="neutral", **k): return {"x": x, "facing": facing, "view": view, "emotion": emo, "life": True, **k}
def X(n, x, facing="right", emo="happy", clip=None, **k):  # a background extra
    return (f"extra{n:02d}", A(x, facing, "q50", emo, character=f"extra{n:02d}", y=1470, scale=0.72, z=-0.5, cam=False, **k), clip)
S = []
def shot(start, set_, actors, objs=None, beats=(), cam=None, extras=(), grade=None, gop=0.12):
    acts, bs = {}, ([B("+0", "grade", grade=grade, until="end", opacity=gop)] if grade else [])
    for i, (eid, a, clip) in enumerate(extras):
        acts[eid] = a
        if clip: bs.append(B(f"+{0.05 + i * 0.11:.2f}", "clip", eid, clip=clip, until="end"))
    acts.update(actors); bs += list(beats)
    S.append({"id": "", "start": start, "end": None, "set": set_, "pacing": False, "actors": acts, "objects": dict(objs or {}), "beats": bs, "camera": cam, "captions": "low"})
def cut(tg, z, z1=None, dx=0, dy=0, ang=0):
    return [{"at": "+0", "move": "cut", "target": tg, "zoom": z, "lag": 0, **({"offset": [0, ang]} if ang else {})}, {"at": "+0.05", "move": "track", "target": [tg[0] + dx, tg[1] + dy], "zoom": z1 or round(z * 1.07, 2)}]
def close(x, z=2.6, y=1205, ang=0): return cut([x + 20, y], z, ang=ang)
def punch(who, z, at="+0.35"): return {"at": at, "move": "punch", "target": f"{who}.head", "zoom": z}
def shake(at="+0", n=6): return {"at": at, "shake": n, "frames": 8}
def talk(n, who): return B(f"c{n}", "talk", who, until=f"c{n}.end")
LIFT = lambda obj, at, dy=-520, dur=0.5: B(at, "obj", object=obj, to=None, dy=dy, dur=dur, ease="outBack")
def lift(obj, x, y, at="+0.3", dur=0.5): return B(at, "obj", object=obj, to=[x, y], dur=dur, ease="outBack")
# ═════ 01 GANCHO — payoff first: one hand under a truck, low close, hair flying (narration from frame 1)
HAIR = lambda at, n=4: [B(f"+{at + k * 0.3:.2f}", "obj", object="cas", rotation=(4 if k % 2 else -4), dur=0.3, ease="inOut") for k in range(n)]
shot("c1", "praca", {"cab": A(380, "right", "q24", "determined", character="cabeluda")}, {"cam": O("caminhao", 560, 930, 0.62, z=0.4)},
     [B("+0", "clip", "cab", clip="cheer", until="end"), B("+0", "fx", "cab", fx="speedLines", frames=16), sfx("+0", "syn_boom", 0.5), B("+0.6", "obj", object="cam", to=[560, 905], dur=0.4, ease="inOut")] + [B("+0.3", "fx", "cab", fx="shine", frames=20), sfx("+0.6", "syn_boom", 0.35), B("+1.05", "emotion", "cab", value="calm", dur=0.1)],
     [{"at": "+0", "move": "cut", "target": [460, 1180], "zoom": 2.3, "offset": [0, 140], "lag": 0}, {"at": "+0.05", "move": "track", "target": [480, 1120], "zoom": 2.45, "offset": [0, 140]},
      {"at": "+1.05", "move": "cut", "target": "cab.head", "zoom": 2.8, "lag": 0}, {"at": "+1.1", "move": "track", "target": "cab.head", "zoom": 2.95}] + [shake("+0", 5)])
# barber: the camera passes through the bars (they slide off the face in < 1 s)
shot("c2", "rua", {BA: A(560, "left", "q24", "scared")}, {"cela": O("cela", 560, 1600, 1.15, z=0.6), "ano": O("onomaF", 560, 900, 0.4, z=9, label="45 ANOS")},
     [B("+0.1", "clip", BA, clip="handsOnHead", until="end"), B("+0.3", "obj", object="cela", to=[-700, 1600], scale=1.6, dur=0.7, ease="in"), sfx("+0.1", "stamp", 0.5), sfx("+0.2", "syn_whoosh", 0.35)],
     [{"at": "+0", "move": "cut", "target": [560, 1220], "zoom": 1.6, "lag": 0}, {"at": "+0.05", "move": "track", "target": [560, 1200], "zoom": 2.2},
      {"at": "+1.2", "move": "cut", "target": [600, 1180], "zoom": 2.7, "offset": [0, 120], "lag": 0}, {"at": "+1.25", "move": "track", "target": [580, 1170], "zoom": 2.85, "offset": [0, 120]},
      {"at": "+2.3", "move": "cut", "target": [480, 1300], "zoom": 1.9, "offset": [0, -110], "lag": 0}, {"at": "+2.35", "move": "track", "target": [500, 1280], "zoom": 2.0, "offset": [0, -110]}])
# the "RÉGUA?!" close: a new face every 0.5 s
FACES = ["fuming", "gape", "surprised", "angry", "scared", "fuming"]
shot("c3", "rua", {"cli": A(540, "right", "q50", "fuming", character="extra40")}, {"rg": O("onomaF", 560, 1000, 0.4, z=9, label="RÉGUA?!")},
     [B(f"+{k * 0.5:.1f}", "emotion", "cli", value=e, dur=0.08) for k, e in enumerate(FACES)] +
     [B("+0", "fx", "cli", fx="flash2", frames=2), B("+0.5", "fx", "cli", fx="wideEyes", frames=10), B("+1.0", "fx", "cli", fx="sweat", frames=12), B("+1.5", "fx", "cli", fx="vein", frames=14), B("+2.0", "fx", "cli", fx="faceSweat", frames=14), sfx("+0.05", "syn_pop", 0.5)],
     [{"at": "+0", "move": "cut", "target": [560, 1180], "zoom": 3.0, "lag": 0}] + [{"at": f"+{k * 0.5:.1f}", "move": "punch", "target": "cli.head", "zoom": round(3.1 + 0.15 * (k % 3), 2)} for k in range(1, 6)])
shot("c4", "praca", {"cab": A(430, "right", "q24", "happy", character="cabeluda"), "cac": A(820, "left", "q24", "excited", character="cacheada"), "fan": A(640, "left", "q24", "excited", character="extra22")}, {"cam": O("caminhao", 440, 860, 0.6, z=0.4), "tz": O("shihtzu", 1000, 1600, 0.45, z=-0.4)},
     [B("+0", "clip", "cab", clip="pointUp", until="end"), B("+0", "clip", "cac", clip="cheer", until="end"), sfx("+0", "whoosh_up", 0.35)] + [B("+0.4", "clip", "fan", clip="slipFaceplant", until="end"), sfx("+0.6", "syn_pop", 0.4)],
     [{"at": "+0", "move": "cut", "target": [540, 1150], "zoom": 1.05, "offset": [0, -100], "lag": 0}, {"at": "+0.05", "move": "track", "target": [600, 1170], "zoom": 1.15, "offset": [0, -100]},
      {"at": "+1.15", "move": "cut", "target": [640, 1300], "zoom": 1.9, "lag": 0}, {"at": "+2.0", "move": "cut", "target": [440, 1100], "zoom": 1.5, "offset": [0, 120], "lag": 0}])
shot("c5", "escola", {"cac": A(420, "right", "q24", "excited", character="cacheada")}, {"par": O("parede", 720, 1600, 1.0, z=0.2), "pq": O("paredeQuebrada", 720, 1600, 1.0, z=0.2, hidden=True)},
     [B("+0.4", "clip", "cac", clip="push", until="end"), B("+0.75", "obj", object="par", opacity=0, dur=0.02), B("+0.75", "obj", object="pq", opacity=1, dur=0.02), sfx("+0.75", "box_thud", 0.6), B("+0.75", "fx", "cac", fx="dust", frames=18)],
     cut([560, 1330], 1.7) + [shake("+0.75", 7)])
shot("c6", "cozinha", {"cal": A(540, "right", "q24", "nervous", character="calvo")}, {"gf": H("garrafa", "cal", 0.8)},
     [B("+0", "clip", "cal", clip="hold", until="end"), B("+0.5", "fx", "cal", fx="faceSweat", frames=40), B("+1.4", "emotion", "cal", value="crying", dur=0.12), sfx("+1.4", "wahwah", 0.4)], close(540, 2.4) + [punch("cal", 2.9, "+1.4")])
shot("c7", "quarto", {"hom": A(480, "right", "front", "neutral", character="extra15")}, {"trav": O("travesseiro", 600, 1380, 0.8, z=8) if False else O("tresFios", 620, 1360, 0.8, z=8)},
     [B("+0.2", "clip", "hom", clip="lookAround", until="end"), sfx("+0", "door_creak", 0.3)], cut([560, 1260], 1.8), grade="night", gop=0.18)
shot("c8", "quarto", {"hom": A(540, "right", "front", "scared", character="extra15")}, {"tf": O("tresFios", 560, 1520, 1.1, z=8)},
     [B("+0", "fx", "hom", fx="shock", frames=20), B("+0", "fx", "hom", fx="flash2", frames=2), sfx("+0", "reveal_sting", 0.55)], close(540, 2.9) + [punch("hom", 3.3, "+0.05")], grade="night", gop=0.2)
# ═════ 02 KEVIN e o pai
shot("c9", "rua", {K: A(-40, "right", "q24", "neutral")}, {"pv": O("onomaF", 820, 640, 0.35, z=-0.9, label="PERUCAS ★ PRESIDENTE")},
     [B("+0", "walk", K, to=520, dur=1.6), sfx("+0", "step_light", 0.35)], cut([420, 1270], 1.4, 1.5, dx=180), extras=[X(8, 900, "left", "happy", "chatGesture")])
shot("c10", "quarto", {K: A(540, "right", "q50", "sad")}, {"esp": O("onomaF", 780, 900, 0.5, z=9, label="17 ANOS")},
     [B("+0.3", "clip", K, clip="handsOnHead", until="end"), B("+0.5", "fx", K, fx="gloom", frames=40), sfx("+0.5", "wahwah", 0.3)], close(540, 2.5, y=1180))
shot("c11", "sala", {PA: A(380, "right", "q24", "calm"), K: A(720, "left", "q24", "sad")}, None, [B("+0.2", "clip", PA, clip="handOnShoulder", until="end")], cut([540, 1300], 1.6), grade="sol", gop=0.08)
shot("c12", "sala", {PA: A(540, "right", "q24", "happy")}, None, [talk(12, PA), B("+0", "clip", PA, clip="chatGesture", until="end"), B("+0.2", "fx", PA, fx="shine", frames=20)], close(540, 2.4))
shot("c13", "sala", {K: A(540, "left", "q24", "blank")}, None, [B("+0.1", "look", K, target=None) if False else B("+0.1", "emotion", K, value="blank", dur=0.1), B("+0.6", "fx", K, fx="wideEyes", frames=12)], cut([540, 1080], 2.6, 2.8, dy=-120))
shot("c14", "sala", {K: A(540, "left", "q24", "crying")}, None, [B("+0", "fx", K, fx="tears", frames=40), B("+0", "clip", K, clip="cry", until="end"), sfx("+0", "wahwah", 0.45)], close(540, 2.6) + [punch(K, 3.0, "+0.05")])
# ═════ 03 ESCOLA — Enzo
shot("c15", "escola", {K: A(300, "right", "q24", "nervous"), EN: A(760, "left", "q24", "smug")}, {"tr": O("tranca", 760, 1590, 0.6, z=0.3)},
     [B("+0.2", "clip", EN, clip="crossArms", until="end")], cut([540, 1300], 1.3), extras=[X(44, 120, clip="lookAround"), X(51, 980, "left", clip="pointLaugh")])
shot("c16", "escola", {EN: A(540, "left", "q24", "smug", y=1600)}, {"tr": O("trancaLonga", 520, 1590, 0.9, z=0.3)},
     [B("+0.1", "clip", EN, clip="handsHips", until="end"), B("+0.4", "fx", EN, fx="shine", frames=20)], cut([560, 1260], 1.6, 1.7, ang=120))
shot("c17", "escola", {EN: A(200, "right", "q24", "smug")}, {"tr": O("trancaLonga", 240, 1590, 0.8, z=0.3), "fila": O("onomaF", 760, 1000, 0.45, z=9, label="MERENDA →")},
     [B("+0", "clip", EN, clip="point", until="end"), sfx("+0.3", "swish", 0.35)], cut([520, 1340], 1.4, 1.45, dx=240), extras=[X(9, 760, "left", "annoyed", "crossArms"), X(18, 920, "left", "annoyed", "facepalm")])
shot("c18", "escola", {EN: A(420, "right", "q24", "angry"), K: A(640, "left", "q24", "scared", y=1250)}, {"ven": O("ventilador", 640, 900, 1.0, z=0.5)},
     [B("+0.2", "clip", EN, clip="cheer", until="end"), B("+0.2", "clip", K, clip="handsOnHead", until="end"), B("+0.3", "fx", K, fx="sweat", frames=30), sfx("+0.3", "whirr", 0.35)], cut([540, 1120], 1.5, 1.6, ang=-120))
shot("c19", "escola", {JU: A(-60, "right", "q24", "determined"), K: A(700, "left", "q24", "nervous")}, None, [B("+0", "walk", JU, to=380, dur=0.9, clip="strut"), sfx("+0", "step", 0.4)], cut([460, 1300], 1.6, 1.7, dx=100))
shot("c20", "escola", {EN: A(540, "left", "q24", "smug")}, {"tr": O("tranca", 540, 1590, 0.6, z=0.3)}, [B("+0", "clip", EN, clip="laughBend", until="end"), sfx("+0", "audience_laugh", 0.3)], close(540, 2.4))
shot("c21", "escola", {JU: A(540, "right", "q24", "determined")}, None, [B("+0.2", "clip", JU, clip="pointUp", until="end"), B("+0.5", "fx", JU, fx="focusLines", frames=20), sfx("+0.5", "heartbeat", 0.4)], close(540, 2.8, y=1150))
shot("c22", "escola", {JU: A(540, "right", "q24", "determined")}, {"cas": O("cascataJulia", 540, 1600, 0.75, z=-0.05)},
     [B("+0", "fx", JU, fx="goldAura", frames=40), B("+0", "fx", JU, fx="flash2", frames=2), sfx("+0", "syn_boom", 0.55), sfx("+0.1", "magic", 0.35)], cut([540, 1260], 1.5) + [shake("+0", 6)])
shot("c23", "escola", {EN: A(540, "left", "q24", "scared")}, None, [B("+0", "clip", EN, clip="crouchDown", until="end"), B("+0", "fx", EN, fx="faceSweat", frames=40), sfx("+0.2", "gulp", 0.45)], close(540, 2.5) + [punch(EN, 2.9, "+0.05")])
# ═════ 04 O CAMPEONATO
shot("c24", "praca", {}, {"ct": O("cartaz", 540, 1250, 1.0, z=0, label="R$ 10 MI")}, [sfx("+0", "syn_siren", 0.3), sfx("+0.1", "reveal_sting", 0.4)], cut([540, 1250], 1.4, 1.55), extras=[X(4, 120, clip="cheer"), X(22, 960, "left", clip="cheer")])
shot("c25", "praca", {}, {"pr": O("premio", 540, 1450, 1.0, z=0)}, [sfx("+0", "cash", 0.5)], cut([540, 1300], 2.0, 2.2), grade="sol", gop=0.1)
shot("c26", "sala", {K: A(540, "right", "q24", "determined")}, None, [B("+0", "clip", K, clip="cheer", until="end"), B("+0.1", "fx", K, fx="speedLines", frames=20), sfx("+0", "whoosh_up", 0.4)], close(540, 2.4, ang=110))
shot("c27", "cozinha", {MA: A(540, "left", "q24", "fuming")}, None, [B("+0", "clip", MA, clip="handsOnHead", until="end"), B("+0.2", "fx", MA, fx="vein", frames=30)], close(540, 2.4))
shot("c28", "sala", {PA: A(540, "right", "q24", "smug")}, None, [B("+0", "clip", PA, clip="shrug", until="end"), B("+0.3", "fx", PA, fx="shine", frames=20), sfx("c28.end-0.3", "rimshot", 0.5)], close(540, 2.4) + [punch(PA, 2.9, "c28.end-0.3")])
# ═════ 05 O PLANO
shot("c29", "quarto", {K: A(540, "right", "q24", "smug")}, None, [B("+0", "clip", K, clip="think", until="end"), B("+0.2", "fx", K, fx="bulb", frames=24), sfx("+0.2", "idea_ding", 0.45)], close(540, 2.5))
shot("c30", "quarto", {K: A(540, "right", "q24", "excited")}, {"pe": O("cascata", 560, 1600, 0.6, z=0.1), "pe2": O("onomaF", 800, 900, 0.5, z=9, label="3 METROS")},
     [B("+0", "clip", K, clip="handsHips", until="end"), sfx("+0", "magic", 0.35)], cut([540, 1250], 1.6))
shot("c31", "quarto", {K: A(420, "right", "q24", "determined")}, {"cad": O("cadeira", 660, 1600, 0.8, z=0.4), "pe": O("cascata", 440, 1600, 0.6, z=0.1)},
     [B("+0.2", "clip", K, clip="crouch", until="end"), B("+0.5", "fx", K, fx="sweat", frames=30), sfx("+0.4", "inhale", 0.4)], cut([540, 1350], 1.7))
shot("c32", "quarto", {K: A(540, "right", "q24", "crying")}, {"cad": O("cadeira", 680, 1600, 0.8, z=0.4)}, [B("+0", "clip", K, clip="fallBack", until="end"), sfx("+0.2", "body_fall", 0.5)], cut([560, 1330], 2.0) + [shake("+0.2", 4)])
shot("c33", "sala", {K: A(540, "right", "q24", "determined")}, {"fr": H("frasco", K, 0.8)}, [B("+0", "clip", K, clip="drink", until="end"), sfx("+0.2", "gulp", 0.45)], cut([540, 1230], 1.8))
shot("c34", "sala", {K: A(540, "right", "q24", "surprised")}, {"sb": O("onomaF", 720, 1050, 0.45, z=9, label="?!")}, [B("+0", "fx", K, fx="wideEyes", frames=12), sfx("+0", "syn_pop", 0.5)], close(540, 3.0, y=1150) + [punch(K, 3.4, "+0.05")])
shot("c35", "sala", {K: A(540, "right", "front", "blank")}, None, [B("+0", "fx", K, fx="flash2", frames=2), sfx("+0", "rimshot", 0.5)], close(540, 3.3, y=1140))
# ═════ 06 O BARBEIRO CLANDESTINO
shot("c36", "rua", {K: A(-60, "right", "q24", "nervous")}, {"fa": O("farmacia", 760, 1600, 0.8, z=-0.4)}, [B("+0", "walk", K, to=420, dur=1.0, clip="run"), B("+0", "fx", K, fx="speedLines", frames=20), sfx("+0", "step", 0.4)], cut([380, 1270], 1.1, 1.2, dx=140), grade="night", gop=0.15)
shot("c37", "sala", {BA: A(540, "left", "q24", "smug")}, None, [B("+0.1", "clip", BA, clip="crossArms", until="end"), B("+0.3", "fx", BA, fx="shine", frames=20)], cut([540, 1230], 1.9), grade="night", gop=0.22)
shot("c38", "sala", {BA: A(640, "left", "q24", "happy"), K: A(380, "right", "q24", "sad")}, None, [B("+0.6", "clip", BA, clip="laughBend", until="end")], cut([520, 1300], 1.6), grade="night", gop=0.22)
shot("c39", "sala", {BA: A(540, "left", "q24", "smug")}, None, [talk(39, BA), B("+0", "clip", BA, clip="pointUp", until="end")], close(540, 2.4, ang=110), grade="night", gop=0.2)
shot("c40", "sala", {K: A(540, "right", "q24", "blank")}, None, [B("+0.2", "fx", K, fx="question", frames=24), sfx("+0.4", "grilo", 0.4)], close(540, 2.5), grade="night", gop=0.2)
shot("c41", "sala", {BA: A(540, "left", "q24", "smug")}, {"pp": O("pernaPeluda", 560, 1600, 0.6, z=0.6, hidden=True)}, [B("+0.4", "appear", None) if False else B("+0.4", "obj", object="pp", opacity=1, dur=0.1), sfx("+0.4", "reveal_sting", 0.5)], cut([540, 1450], 2.0, 2.1), grade="night", gop=0.2)
shot("c42", "sala", {}, {"pp": O("pernaPeluda", 540, 1700, 1.3, z=0.6)}, [sfx("+0", "wind", 0.3), sfx("+0.2", "bats", 0.25)], cut([540, 1250], 1.25, 1.35, dy=-160))
shot("c43", "rua", {BA: A(540, "left", "q24", "smug", y=1120)}, {"fa": O("farmacia", 540, 1600, 0.9, z=-0.2)},
     [B("+0", "clip", BA, clip="pointUp", until="end"), lift("fa", 540, 1120, "+0.2", 0.7), sfx("+0.2", "syn_boom", 0.55)], cut([540, 1150], 0.95, 1.05) + [shake("+0.2", 8)], grade="night", gop=0.15, extras=[X(26, 150, "right", "scared", "handsOnHead")])
# ═════ 07 O SEGREDO
shot("c44", "sala", {K: A(540, "right", "q24", "surprised")}, None, [B("+0", "fx", K, fx="focusLines", frames=30), sfx("+0", "heartbeat", 0.45)], cut([540, 1180], 2.6, 2.9), grade="night", gop=0.2)
shot("c45", "sala", {BA: A(540, "left", "q24", "smug")}, {"pl": O("pelos", 560, 1400, 1.0, z=9)}, [B("+0.1", "clip", BA, clip="point", until="end"), sfx("+0.1", "ding", 0.4)], close(540, 2.3), grade="night", gop=0.2)
shot("c46", "rua", {}, {"pv": O("onomaF", 540, 1000, 0.7, z=0, label="DEPILA BRASIL ®")}, [sfx("+0", "reveal_sting", 0.4)], cut([540, 1050], 1.6, 1.8), grade="night", gop=0.25)
shot("c47", "rua", {PR: A(540, "right", "front", "smug")}, None, [B("+0", "clip", PR, clip="handsHips", until="end"), B("+0", "fx", PR, fx="flash2", frames=2), B("+0.1", "fx", PR, fx="shine", frames=20), sfx("+0", "syn_pop", 0.5)], close(540, 2.6, ang=-110) + [punch(PR, 3.0, "+0.05")])
# ═════ 08 O CAMPEONATO
shot("c48", "arena", {EN: A(540, "left", "q24", "smug")}, {"tr": O("trancaLonga", 560, 1590, 1.0, z=0.3)}, [B("+0", "clip", EN, clip="strut", until="end"), sfx("+0", "cheer", 0.35)], cut([540, 1300], 1.2, 1.3))
shot("c49", "arena", {JU: A(540, "right", "q24", "determined")}, {"cas": O("cascataJulia", 540, 1600, 0.9, z=-0.05)}, [B("+0", "clip", JU, clip="handsHips", until="end"), sfx("+0", "cheer", 0.4)], cut([540, 1250], 1.4))
shot("c50", "arena", {KU: A(540, "right", "q24", "determined")}, {"mt": O("onomaF", 540, 820, 0.4, z=9, label="🏍️ ESTACIONAMENTO")}, [B("+0", "walk", KU, to=560, dur=0.6, clip="strut"), sfx("+0", "step", 0.35)], cut([540, 1100], 2.2, 2.4, dy=-40))
shot("c51", "arena", {}, None, [sfx("+0", "audience_laugh", 0.5)], cut([540, 1050], 1.15, 1.2), extras=[X(4, 120, clip="laughBend"), X(13, 350, clip="pointLaugh"), X(22, 700, "left", clip="laughBend"), X(33, 960, "left", clip="pointLaugh")])
shot("c52", "arena", {KU: A(540, "right", "q24", "smug")}, {"pl": O("pelos", 560, 1300, 1.3, z=9)}, [B("+0", "fx", KU, fx="goldAura", frames=40), B("+0", "fx", KU, fx="flash2", frames=2), sfx("+0", "syn_boom", 0.5)], cut([540, 1260], 1.7) + [shake("+0", 6)])
shot("c53", "arena", {LO: A(540, "left", "q24", "scared")}, None, [B("+0", "clip", LO, clip="handsOnHead", until="end"), B("+0.2", "fx", LO, fx="wideEyes", frames=12), sfx("c53.end-0.4", "syn_pop", 0.5)], close(540, 2.5) + [punch(LO, 2.9, "c53.end-0.4")])
# ═════ 09 A LUTA
shot("c54", "arena", {EN: A(360, "right", "q24", "angry"), KU: A(720, "left", "q24", "determined")}, {"rg": O("ringue", 540, 1640, 1.0, z=-0.3)}, [sfx("+0", "apito", 0.5), B("+0", "fx", EN, fx="speedLines", frames=16)], cut([540, 1300], 1.3, 1.4))
shot("c55", "arena", {EN: A(420, "right", "q24", "angry"), KU: A(640, "left", "q24", "smug")}, None, [B("+0", "clip", EN, clip="push", until="end"), B("+0.2", "fx", EN, fx="sweat", frames=24), sfx("+0.2", "inhale", 0.4)], cut([540, 1300], 1.9, ang=110))
shot("c56", "arena", {EN: A(540, "right", "q24", "scared")}, None, [B("+0", "fx", EN, fx="faceSweat", frames=30)], close(540, 2.6))
shot("c57", "arena", {EN: A(420, "right", "q24", "fuming"), KU: A(640, "left", "q24", "smug")}, None, [B("+0", "clip", EN, clip="push", until="end"), sfx("+0", "scuff", 0.45)], cut([540, 1250], 1.7, 1.8, ang=-110))
shot("c58", "arena", {EN: A(540, "right", "q24", "crying")}, None, [B("+0", "fx", EN, fx="tears", frames=30), sfx("+0", "wahwah", 0.35)], close(540, 2.7))
shot("c59", "arena", {KU: A(540, "left", "q24", "happy"), EN: A(760, "left", "q24", "dizzy", y=1250)}, {"tr": O("tranca", 560, 1180, 0.7, z=0.6, rotation=-20)},
     [B("+0", "clip", KU, clip="cheer", until="end"), B("+0.2", "obj", object="tr", rotation=200, dur=0.5), B("+0.7", "obj", object="tr", rotation=-20, dur=0.5), B("+1.2", "obj", object="tr", rotation=200, dur=0.5), sfx("+0.2", "syn_whoosh", 0.4), sfx("+0.9", "syn_whoosh", 0.4)],
     cut([560, 1200], 1.4, 1.45) + [shake("+0.3", 3)])
shot("c60", "arena", {}, None, [sfx("+0", "cheer", 0.55)], cut([540, 1000], 1.0, 1.1), extras=[X(4, 100, clip="cheer"), X(13, 330, clip="cheer"), X(22, 560, "left", clip="cheer"), X(33, 780, "left", clip="cheer"), X(51, 1000, "left", clip="cheer")])
# ═════ 10 O PRESIDENTE
shot("c61", "arena", {PR: A(-80, "right", "q24", "fuming"), KU: A(760, "left", "q24", "happy")}, {"pr": O("premio", 760, 1300, 0.6, z=0.5)}, [B("+0", "walk", PR, to=380, dur=1.0, clip="strut"), sfx("+0", "step_heavy", 0.45)], cut([460, 1280], 1.3, 1.4, dx=120))
shot("c62", "arena", {PR: A(540, "right", "q24", "smug")}, None, [talk(62, PR) if False else B("+0", "clip", PR, clip="point", until="end"), B("+0.2", "fx", PR, fx="anger", frames=30)], close(540, 2.4, ang=-110))
shot("c63", "arena", {BA: A(-60, "right", "q24", "determined")}, None, [B("+0", "walk", BA, to=460, dur=1.0), sfx("+0", "step", 0.4)], cut([380, 1260], 1.5, 1.6, dx=120))
shot("c64", "arena", {BA: A(540, "right", "q24", "smug")}, None, [talk(64, BA), B("+0", "clip", BA, clip="point", until="end")], close(540, 2.5))
shot("c65", "arena", {PR: A(540, "left", "q24", "scared")}, None, [B("+0", "fx", PR, fx="faceSweat", frames=30), B("+0", "fade", PR, opacity=0.85, dur=0.6), sfx("+0", "gulp", 0.45)], close(540, 2.7) + [punch(PR, 3.1, "+0.05")])
shot("c66", "arena", {BA: A(380, "right", "q24", "smug"), PC: A(660, "left", "q24", "scared")}, {"pe": O("perucaPres", 520, 1050, 0.5, z=9)}, [B("+0", "obj", object="pe", to=[300, 900], rotation=-40, dur=0.4, ease="outQuad"), sfx("+0", "swish", 0.5), B("+0.1", "fx", PC, fx="flash2", frames=2)], cut([520, 1220], 1.8) + [shake("+0.05", 5)])
shot("c67", "arena", {PC: A(540, "left", "q24", "blank")}, None, [B("+0", "fx", PC, fx="shine", frames=30), sfx("+0", "syn_ding", 0.5)], close(540, 2.9, y=1150))
shot("c68", "arena", {}, None, [sfx("+0.2", "grilo", 0.5)], cut([540, 1000], 1.05, 1.08), extras=[X(4, 120, "right", "blank"), X(13, 380, "right", "gape"), X(22, 700, "left", "blank"), X(33, 960, "left", "gape")], grade="memory", gop=0.15)
shot("c69", "arena", {KU: A(200, "right", "q24", "happy"), PC: A(780, "left", "q24", "smug")}, None, [B("+0", "walk", KU, to=560, dur=0.7, clip="run"), sfx("+0", "step", 0.45), B("+0", "fx", KU, fx="speedLines", frames=16)], cut([520, 1290], 1.5, 1.6, dx=120))
shot("c70", "arena", {PC: A(560, "left", "q24", "smug"), KU: A(560, "left", "q24", "scared", y=1250)}, None, [B("+0", "clip", PC, clip="pointUp", until="end"), sfx("+0", "squeak", 0.45)], cut([560, 1180], 2.0, ang=120))
shot("c71", "arena", {PC: A(540, "left", "q24", "fuming", y=1250)}, {"rg": O("ringue", 540, 1700, 1.0, z=0.4)}, [B("+0", "obj", object="rg", to=[540, 1150], rotation=-12, dur=0.5, ease="outBack"), sfx("+0", "syn_boom", 0.6), B("+0", "fx", PC, fx="dust", frames=20)],
     cut([540, 1150], 1.1, 1.2) + [shake("+0", 9)])
shot("c72", "arena", {BA: A(540, "right", "q24", "scared")}, None, [B("+0", "fx", BA, fx="wideEyes", frames=14), sfx("+0", "syn_pop", 0.5)], close(540, 2.7) + [punch(BA, 3.1, "+0.05")])
shot("c73", "arena", {BA: A(540, "right", "q24", "scared")}, None, [talk(73, BA), B("+0", "clip", BA, clip="handsOnHead", until="end")], close(540, 2.4, ang=110))
shot("c74", "arena", {PC: A(540, "left", "q24", "smug")}, None, [B("+0.1", "fx", PC, fx="shine", frames=20), sfx("+0", "heartbeat", 0.45)], close(540, 2.6, ang=-110), grade="night", gop=0.15)
shot("c75", "arena", {PC: A(540, "left", "front", "smug")}, {"pl": O("pelos", 560, 1330, 1.4, z=9, hidden=True)}, [B("+0.5", "obj", object="pl", opacity=1, dur=0.3), sfx("+0", "heartbeat", 0.5), sfx("+0.5", "reveal_sting", 0.5)], cut([540, 1300], 2.2, 2.6), grade="night", gop=0.18)
shot("c76", "arena", {PA: A(540, "left", "q24", "smug")}, {"bg": O("bigode", 760, 1000, 0.8, z=9)}, [B("+0", "obj", object="bg", to=[900, 700], rotation=60, dur=0.5), B("+0", "fx", PA, fx="flash2", frames=2), sfx("+0", "syn_pop", 0.5), sfx("+0.3", "gasp_crowd", 0.4)], cut([540, 1240], 1.8) + [shake("+0", 5)])
shot("c77", "arena", {KU: A(540, "right", "q24", "gape")}, None, [talk(77, KU), B("+0", "clip", KU, clip="handsOnHead", until="end"), B("+0", "fx", KU, fx="shock", frames=20)], close(540, 2.5) + [punch(KU, 2.9, "+0.05")])
shot("c78", "sala", {PA: A(540, "left", "q24", "happy")}, None, [talk(78, PA), B("+0", "clip", PA, clip="shrug", until="end"), sfx("c78.end-0.3", "rimshot", 0.5)], close(540, 2.4), grade="sol", gop=0.1)
# ═════ 11 PERGUNTA FINAL + Shih-tzu
shot("c79", "praca", {}, None, [sfx("+0", "whoosh_up", 0.35)], cut([540, 1150], 1.05, 1.15), extras=[X(8, 200, clip="lookAround"), X(40, 880, "left", clip="lookAround")])
shot("c80", "praca", {"hom": A(540, "right", "q24", "neutral", character="extra15")}, {"pl": O("pelos", 560, 1380, 1.1, z=9)}, [B("+0", "fx", "hom", fx="question", frames=24)], cut([540, 1260], 1.7))
shot("c81", "praca", {}, {"tz": O("shihtzu", 560, 1600, 0.9, z=0.5)}, [sfx("+0", "heartbeat", 0.4)], cut([540, 1450], 2.0, 2.2))
shot("c82", "praca", {"hom": A(540, "right", "q24", "smug", character="extra15")}, {"pl": O("pelos", 560, 1380, 1.4, z=9)}, [B("+0", "clip", "hom", clip="handsHips", until="end"), B("+0", "fx", "hom", fx="goldAura", frames=30)], cut([540, 1250], 1.8, ang=110))
shot("c83", "praca", {}, {"tz": O("shihtzu", 540, 1600, 0.7, z=0.5), "pd": O("predio", 600, 1500, 0.7, z=-0.2)},
     [lift("pd", 600, 900, "c83.end", 0.6), sfx("c83.end", "syn_boom", 0.6), sfx("c83.end+0.5", "audience_laugh", 0.4)], cut([540, 1250], 1.05, 1.15) + [shake("c83.end", 8)], extras=[X(21, 120, "right", "scared", "handsOnHead"), X(33, 980, "left", "gape", "handsOnHead")])
# ---- timing and assembly
CUE0 = {}
for blk in open("narracao.srt").read().strip().split("\n\n"):
    n, tl = blk.split("\n")[:2]; a, b = [sum(float(x) * m for x, m in zip(p.replace(",", ".").split(":"), (3600, 60, 1))) for p in tl.split(" --> ")]
    CUE0[int(n)] = (a, b)
ORDER = list(range(1, len(CUE0) + 1))  # narration in script order (plan: script unchanged)
CUE = {o: CUE0[k] for k, o in enumerate(ORDER, 1)}
NEW = {o: k for k, o in enumerate(ORDER, 1)}  # the engine reads cN as the N-th SRT cue: rename every reference
def remap(v): return re.sub(r"\bc(\d+)", lambda m: f"c{NEW[int(m.group(1))]}", v) if isinstance(v, str) else v
def walk(o):
    if isinstance(o, dict): return {k: walk(v) if k != "label" else v for k, v in o.items()}
    if isinstance(o, list): return [walk(x) for x in o]
    return remap(o)
def tnum(v):
    if v == "start": return 0.0
    m = re.match(r"c(\d+)(\.end)?([+-][\d.]+)?$", v); a, b = CUE[int(m.group(1))]
    return (b if m.group(2) else a) + float(m.group(3) or 0)
S.sort(key=lambda sc: tnum(sc["start"]))
S[0]["start"] = "start"  # the payoff shot opens on frame 1
for i, sc in enumerate(S):
    sc["id"] = f"s{i+1:02d}"
    t0 = tnum(sc["start"]); t1 = tnum(S[i + 1]["start"]) if i + 1 < len(S) else max(v[1] for v in CUE.values()) + 1.2
    cam = sc["camera"] or []; z = next((c.get("zoom", 1) for c in cam if c.get("move") == "cut"), 1.2); tg = next((c["target"] for c in cam if c.get("move") == "cut"), [540, 1200])
    sc.update(walk({k: sc[k] for k in ("start", "beats", "camera")}))
    k, t = 0, (99 if sum(1 for c in cam if c.get("move") == "cut") > 1 else 1.2)  # hand-cut shots keep their own cuts  # shots longer than ~2.5 s get a re-cut (alternate close / wide) so the picture never rests
    while t1 - t0 - t > 0.5:
        zz = round(z * (1.3 if k % 2 == 0 else 0.82), 2); dx = 70 if k % 2 == 0 else -70
        cam += [{"at": f"+{t:.2f}", "move": "cut", "target": [tg[0] + dx, tg[1] - (40 if k % 2 == 0 else 0)], "zoom": zz, "lag": 0},
                {"at": f"+{t + 0.05:.2f}", "move": "track", "target": [tg[0] + dx // 2, tg[1]], "zoom": round(zz * 1.07, 2)}]
        k += 1; t += 1.2
    sc["camera"] = cam

for i, sc in enumerate(S): sc["end"] = S[i + 1]["start"] if i + 1 < len(S) else "end"
MUS = [("comica.wav", "start", "c15", 0.22), ("montagem.wav", "c15", "c24", 0.2), ("festa.wav", "c24", "c29", 0.2), ("comica.wav", "c29", "c36", 0.2),
       ("suspense.wav", "c36", "c48", 0.24), ("epica.wav", "c48", "c61", 0.28), ("drama.wav", "c61", "c74", 0.24), ("suspense.wav", "c74", "c77", 0.26), ("comica.wav", "c77", "end", 0.22)]
d = {"episode": "ep10-cabelo", "title": "Cabelo é Força", "fps": 30, "narration": "narracao.mp3", "subtitles": "narracao.srt",
     "music": [{"file": f"../../assets/music/{f}", "from": a, "to": b, "volume": v, "duck": 0.25, "fadeIn": 0.15, "fadeOut": 0.2} for f, a, b, v in [tuple(remap(x) for x in m) for m in MUS]],
     "crowd": False, "captions": {"enabled": True, "prefer": "low", "style": {"maxWords": 4, "minWords": 2}}, "scenes": S}
json.dump(d, open("roteiro.json", "w"), ensure_ascii=False, indent=1); print(len(S), "shots")
