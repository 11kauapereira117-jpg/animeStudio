# EP09 "O Filho do Futuro" — full episode. Times hang on the narration cues (cN = start of line N, cN.end),
# so the picture follows whatever takes land in falas/ (python3 audio.py; python3 gen.py).
import json
L, T, J, M, R, C, E, G = "lucasJ", "theo", "juliaP", "manu", "arbitro", "treinador", "empresarioS", "goleiro"
def B(at, do, actor=None, **k):
    b = {"at": at, "do": do, **k}
    if actor: b["actor"] = actor
    return b
def sfx(at, s, v=0.45): return {"at": at, "do": "sfx", "sound": s, "volume": v}
def talk(n, who): return B(f"c{n}", "talk", who, until=f"c{n}.end")
def O(kind, x, y, scale=1.0, z=-1, label=None, hidden=False, **k):
    o = {"kind": kind, "x": x, "y": y, "scale": scale, "z": z, **k}
    if label is not None: o["label"] = label
    if hidden: o["hidden"] = True
    return o
def H(kind, who, scale=0.8): return {"kind": kind, "heldBy": who, "scale": scale, "z": 9}
def A(x, facing="right", view="q24", emo="neutral", **k): return {"x": x, "facing": facing, "view": view, "emotion": emo, "life": True, **k}
FANS = ["extra04", "extra13", "extra22", "extra31", "extra07", "extra18", "extra26", "extra35", "extra09", "extra44", "extra51", "extra60"]
FCL = ["cheer", "pointLaugh", "chatGesture", "handsOnHead", "cheer", "lookAround", "talkA", "cheer", "laughBend", "talkB", "cheer", "scratchHead"]
S = []
def shot(start, set_, actors, objs=None, beats=(), cam=None, fans=0, mood=None, grade="sol", gop=0.12, fanClip=None, fx0=None):
    acts, bs, objs = {}, [B("+0", "grade", grade=grade, until="end", opacity=gop)], dict(objs or {})
    if fans:  # real people in the front row behind the ad boards (legs hidden), each with its own reaction
        objs["placas"] = O("placas", 540, 1392, 1.0, z=-0.55)
        xs = [-420 + i * (1900 / max(1, fans - 1)) for i in range(fans)] if fans > 1 else [900]
        for i, x in enumerate(xs):
            c = FANS[(i + len(S)) % len(FANS)]
            acts[c] = A(round(x), "right" if x < 540 else "left", "front", "happy" if not mood else mood, y=1372, z=-0.6, scale=0.5, cam=False, character=c)
            bs.append(B(f"+{0.04 + (i * 0.13) % 0.5:.2f}", "clip", c, clip=fanClip or FCL[(i + len(S)) % len(FCL)], until="end"))
    acts.update(actors); bs += list(beats)
    S.append({"id": f"p{len(S)+1:02d}", "start": start, "end": None, "set": set_, "pacing": False, "actors": acts, "objects": objs, "beats": bs, "camera": cam, "captions": "low"})
def cut(tg, z, z1=None, dx=0, dy=0):
    return [{"at": "+0", "move": "cut", "target": tg, "zoom": z, "lag": 0}, {"at": "+0.05", "move": "track", "target": [tg[0] + dx, tg[1] + dy], "zoom": z1 or round(z * 1.06, 2)}]
def close(x, z=2.7, kid=False): return cut([x + 20, 1315 if kid else 1205], z)
def punch(who, z): return {"at": "+0.4", "move": "punch", "target": f"{who}.head", "zoom": z}
def shake(at="+0", n=6): return {"at": at, "shake": n, "frames": 8}
BALL = lambda x, y=1600, **k: {"bola": O("bola", x, y, 0.45, z=1, **k)}
# ═════ CENA 01 — o gancho
shot("c1-0.5", "estadioGol", {L: A(-60, emo="determined"), T: A(1250, "left", emo="scared")}, BALL(560),
     [B("+0", "walk", L, to=330, dur=0.75, clip="run"), B("+0.15", "walk", T, to=700, dur=0.6, clip="scaredRun"), B("+0", "fx", L, fx="speedLines", frames=20),
      sfx("+0", "cheer", 0.3), sfx("+0.05", "step", 0.4), sfx("+0.2", "step_light", 0.4)], cut([420, 1290], 1.3, 1.35, dx=120), fans=6)
shot("c1", "estadioGol", {T: A(620, "left", emo="angry"), L: A(300, emo="surprised")}, BALL(520),
     [B("+0", "clip", T, clip="cheer", until="end"), talk(1, T), sfx("+0", "record_scratch", 0.4)], cut([600, 1320], 2.1) + [shake()])
shot("c1.end", "estadioGol", {L: A(420, emo="surprised")}, BALL(600), [B("+0", "clip", L, clip="trip", until="end"), B("+0.05", "fx", L, fx="dust", frames=16), sfx("+0", "scuff", 0.5)], cut([460, 1340], 1.9))
shot("c2", "estadioGol", {L: A(540, emo="surprised")}, None, [talk(2, L), B("+0.05", "fx", L, fx="wideEyes", frames=12), B("+0.5", "clip", L, clip="handsOnHead", until="end")], close(540, 2.4) + [punch(L, 3.0)])
shot("c2.end", "estadioGol", {G: A(540, "right", "front", "blank")}, None, [B("+0", "clip", G, clip="scratchHead", until="end"), B("+0.1", "fx", G, fx="question", frames=24), sfx("+0.1", "gasp_crowd", 0.25)], cut([540, 1240], 1.8))
# ═════ CENA 02 — a regra do mundo
shot("start", "praca", {"cid1": A(150, "right", "q24", "happy", character="extra21"), "cid2": A(860, "left", "q24", "neutral", character="extra33"), "cid3": A(520, "right", "front", "happy", character="extra40", scale=0.8, y=1500)}, None,
     [B("+0", "walk", "cid1", to=460, dur=2.2), B("+0", "walk", "cid2", to=640, dur=2.2), B("+0.2", "clip", "cid3", clip="wave", until="end"), sfx("+0", "whoosh_up", 0.4)],
     [{"at": "+0", "move": "cut", "target": [540, 1050], "zoom": 1.0, "lag": 0}, {"at": "+0.05", "move": "track", "target": [600, 1220], "zoom": 1.2}], grade="sol", gop=0.1)
shot("c3+2.4", "praca", {"pai1": A(380, "right", "q24", "surprised", character="extra15"), "fil1": A(700, "left", "q24", "happy", character="liaKid", hidden=True)},
     {"portal": O("portal", 720, 1600, 0.05, z=-0.2)}, [B("+0", "obj", object="portal", scale=0.7, dur=0.3, ease="outBack"), sfx("+0", "teleport", 0.4), B("+0.3", "appear", "fil1"), B("+0.45", "clip", "fil1", clip="wave", until="end"), B("+1.2", "obj", object="portal", scale=0.01, dur=0.2)],
     cut([560, 1290], 1.7))
shot("c3.end-0.3", "loja", {"tat": A(380, "right", "q24", "happy", character="extra08"), "fil2": A(690, "left", "q24", "angry", character="menino")},
     {"tt": H("tatuagem", "tat", 0.9), "no": O("onomaF", 640, 980, 0.6, z=9, label="NÃÃÃO!")}, [B("+0.1", "clip", "fil2", clip="push", until="end"), B("+0.3", "emotion", "tat", emotion="scared"), sfx("+0.1", "swish", 0.4)], cut([540, 1270], 1.8) + [shake("+0.3", 4)])
shot("c4-1.3", "sala", {"bar": A(380, "right", "q24", "happy", character="extra12"), "fil3": A(690, "left", "q24", "angry", character="liaKid")},
     {"mq": H("maquina", "bar", 0.9)}, [B("+0.05", "clip", "fil3", clip="push", until="end"), B("+0.35", "emotion", "bar", emotion="surprised"), sfx("+0.1", "whirr", 0.3)], cut([540, 1270], 1.9))
shot("c4", "escritorio", {"amigo": A(420, "right", "q24", "excited")}, {"gr": O("grafico", 760, 1330, 0.9, z=-0.3)},
     [B("+0.1", "clip", "amigo", clip="cheer", until="end"), B("+0.3", "fx", "amigo", fx="confetti", frames=40), sfx("+0.3", "cash", 0.4)], cut([560, 1250], 1.75))
shot("c5", "sala", {"careca": A(470, "right", "q24", "sad")}, {"esp": O("espelho", 800, 1480, 0.9, z=-0.3)},
     [B("+0.6", "clip", "careca", clip="handsOnHead", until="end"), B("+0.6", "fx", "careca", fx="gloom", frames=40), sfx("+0.7", "wahwah", 0.35)], cut([520, 1220], 2.2))
# ═════ CENA 03 — a grande final
shot("c6", "estadio", {L: A(540, emo="determined")}, BALL(660), [B("+0.1", "clip", L, clip="weightShift", until="end"), sfx("+0", "cheer", 0.3)],
     [{"at": "+0", "move": "cut", "target": [540, 1000], "zoom": 1.0, "lag": 0}, {"at": "+0.05", "move": "track", "target": [560, 1280], "zoom": 1.45}], fans=12)
shot("c7", "estadio", {}, {"placar": O("placar", 540, 1300, 0.8, z=0, label="2ºT • 45+4'")}, [sfx("+0", "heartbeat", 0.35)], cut([540, 1150], 1.3), fans=8)
shot("c7+2.3", "estadio", {E: A(560, "right", "front", "smug", y=1372, z=-0.6, scale=0.6)}, {"pr": H("prancheta", E, 0.7)}, [B("+0.2", "look", E, target=None) if False else sfx("+0", "murmur", 0.2)],
     cut([560, 1150], 2.2), fans=6, fanClip="cheer")
shot("c8", "estadio", {E: A(540, "right", "q24", "smug")}, {"pr": H("prancheta", E, 0.7)}, [talk(8, E), B("+0.3", "fx", E, fx="shine", frames=20)], close(540, 2.6))
shot("c9", "fantasia", {L: A(360, "right", "q24", "starry")}, {"lambo": O("lambo", 680, 1600, 0.7, z=0.5), "mans": O("mansao", 640, 1360, 0.55, z=-0.5)},
     [B("+0.1", "clip", L, clip="cheer", until="end"), B("+0.2", "fx", L, fx="hearts", frames=40), sfx("+0", "magic", 0.35), sfx("+1.0", "cash", 0.3)], cut([520, 1280], 1.6), grade="warm", gop=0.15)
# ═════ CENA 04 — o portal (pistas: Júlia e o carrinho no fundo, brilho perto do carrinho)
shot("c10-3.0", "estadio", {J: A(1080, "left", "q24", "neutral", scale=0.75, y=1520)}, {"car": O("carrinho", 1250, 1520, 0.55, z=-0.3), "portal": O("portal", 620, 1600, 0.05, z=-0.2), "fx": O("faiscas", 620, 1560, 0.2, z=9, hidden=True)},
     [B("+0.2", "obj", object="portal", scale=1.0, dur=0.35, ease="outBack"), sfx("+0.2", "teleport", 0.5), B("+0.25", "obj", object="fx", opacity=1, dur=0.05), B("+0.25", "obj", object="fx", scale=1.3, dur=1.2), B("+0.3", "clip", J, clip="lookAround", until="end")],
     cut([700, 1260], 1.25) + [shake("+0.25", 5)], grade="portal", gop=0.18)
shot("c10-1.6", "estadio", {T: A(600, "left", "q24", "scared")}, {"portal": O("portal", 700, 1600, 1.0, z=-0.2)},
     [B("+0.05", "clip", T, clip="fallBack", until="+0.8"), sfx("+0.4", "body_fall", 0.45), B("+0.9", "clip", T, clip="scareJump", until="end"), B("+1.0", "obj", object="portal", scale=0.01, dur=0.25)], cut([620, 1330], 2.0), grade="portal", gop=0.12)
shot("c10", "estadio", {T: A(540, "left", "q24", "nervous")}, {"br": O("faiscas", 900, 1500, 0.15, z=-0.3)}, [talk(10, T), B("+0", "clip", T, clip="lookAround", until="end"), B("+0.6", "fx", T, fx="sweat", frames=30)], close(540, 2.4, kid=True))
shot("c10.end", "estadio", {T: A(700, "left", "q24", "neutral"), L: A(200, emo="determined")}, BALL(330), [B("+0.1", "look", T, target=L), B("+0.3", "emotion", T, emotion="surprised"), B("+0.3", "fx", T, fx="exclaim", frames=18)], cut([460, 1290], 1.6), fans=5)
shot("c11", "estadio", {T: A(1000, "left", "q24", "scared")}, None, [B("+0", "walk", T, to=200, dur=1.6, clip="scaredRun"), talk(11, T), B("+0", "fx", T, fx="speedLines", frames=30), sfx("+0", "step_light", 0.4)],
     cut([900, 1310], 1.7, 1.75, dx=-620), fans=6)
shot("c12-0.7", "estadioGol", {L: A(760, "left", emo="surprised"), T: A(420, "right", emo="angry")}, BALL(600),
     [B("+0", "clip", T, clip="cheer", until="+0.7"), B("+0", "clip", L, clip="trip", until="+0.7"), B("+0.75", "clip", L, clip="handOnShoulder", until="end"), sfx("+0", "scuff", 0.4)], cut([600, 1320], 1.7) + [shake("+0.1", 4)])
# ═════ CENA 05 — a descoberta
shot("c12", "estadioGol", {L: A(400, emo="surprised"), T: A(680, "left", emo="annoyed")}, None, [talk(12, L), B("+0", "clip", L, clip="handOnShoulder", until="end")], cut([540, 1300], 1.9))
shot("c13", "estadioGol", {T: A(540, "left", "q24", "smug")}, None, [talk(13, T), B("+0.1", "clip", T, clip="crossArms", until="end")], close(540, 2.5, kid=True))
shot("c13.end", "estadioGol", {L: A(540, emo="fuming")}, None, [B("+0.05", "fx", L, fx="vein", frames=30), talk(14, L), B("+0.3", "clip", L, clip="point", until="end")], close(540, 2.4) + [punch(L, 2.9)])
shot("c15", "estadio", {T: A(420, "right", "q24", "smug"), M: A(830, "left", "front", "neutral", y=1372, z=-0.6, scale=0.5)}, {"placas": O("placas", 540, 1392, 1.0, z=-0.55)},
     [talk(15, T), B("+0.2", "clip", T, clip="talkA", until="end"), B("+0.3", "clip", M, clip="lookAround", until="end")], cut([560, 1300], 1.6))
shot("c16-0.5", "estadio", {L: A(540, emo="nervous")}, None, [B("+0", "clip", L, clip="lookAround", until="+0.5"), B("+0.5", "clip", L, clip="coverMouth", until="end"), talk(16, L), B("+0.1", "fx", L, fx="faceSweat", frames=30)], close(540, 2.6), fans=3, fanClip="lookAround")
shot("c16.end", "quarto", {L: A(520, "right", "front", "sleep")}, {"trav": O("travesseiro", 560, 1330, 0.7, z=8), "zz": O("onomaF", 760, 1000, 0.5, z=9, label="Zzz")},
     [B("+0", "clip", L, clip="hug", until="end"), sfx("+0", "plip", 0.3)], cut([540, 1250], 2.0), grade="night", gop=0.25)
shot("c17-1.0", "estadio", {C: A(540, "right", "q24", "nervous")}, None, [B("+0", "clip", C, clip="scratchHead", until="end"), B("+0.2", "fx", C, fx="question", frames=24)], cut([560, 1240], 1.9), fans=4)
# ═════ CENA 06 — o problema (piano, clima de viagem no tempo)
shot("c17", "estadioGol", {T: A(540, "left", "q24", "sad")}, {"br": O("faiscas", 540, 1500, 0.4, z=9)}, [talk(17, T), B("+0.1", "clip", T, clip="talkB", until="end")], close(540, 2.3, kid=True), grade="memory", gop=0.3)
shot("c18", "estadioGol", {L: A(540, emo="smug")}, None, [talk(18, L), B("+0", "clip", L, clip="shrug", until="end")], close(540, 2.4), grade="memory", gop=0.2)
shot("c19", "estadioGol", {T: A(600, "left", "q24", "sad"), L: A(300, emo="neutral")}, None, [talk(19, T), B("+0.2", "clip", T, clip="chatGesture", until="end")], cut([460, 1300], 1.8), grade="memory", gop=0.3)
shot("c19+2.6", "fantasia", {}, {"lt": O("linhaTempo", 540, 1250, 1.0, z=0), "pt": O("faiscas", 540, 1300, 0.6, z=1)}, [sfx("+0", "magic", 0.35)], cut([560, 1250], 1.15), grade="memory", gop=0.25)
shot("c20-0.8", "estadioGol", {L: A(540, emo="smug")}, None, [B("+0", "clip", L, clip="think", until="+0.8"), talk(20, L), B("+0.8", "clip", L, clip="chatGesture", until="end")], close(540, 2.5))
shot("c21-1.0", "estadioGol", {T: A(540, "left", "q24", "annoyed")}, None, [B("+0", "clip", T, clip="facepalm", until="end"), talk(21, T), sfx("+0.2", "inhale", 0.35)], close(540, 2.3, kid=True) + [punch(T, 2.7)])
# ═════ CENA 07 — a decisão
shot("c22", "estadioGol", {R: A(540, "left", "q24", "fuming")}, None, [talk(22, R), B("+0", "clip", R, clip="point", until="end"), sfx("+0", "apito", 0.4)], close(540, 2.5) + [punch(R, 3.0)])
shot("c22.end", "estadio", {}, None, [sfx("+0", "audience_laugh", 0.35)], cut([540, 1300], 1.05), fans=10, fanClip="laughBend")
shot("c23", "estadio", {C: A(540, "right", "q24", "fuming")}, None, [talk(23, C), B("+0", "clip", C, clip="handsOnHead", until="end")], close(540, 2.4), fans=3, fanClip="pointLaugh")
shot("c23.end", "estadio", {E: A(540, "left", "q24", "annoyed", y=1372, z=-0.6, scale=0.6)}, {"pr": H("prancheta", E, 0.7)}, [B("+0.1", "clip", E, clip="crossArms", until="end")], cut([540, 1160], 2.3), fans=4)
shot("c24", "fantasia", {L: A(360, "right", "q24", "starry")}, {"ct": O("contrato", 720, 1350, 0.7, z=0.2), "ps": O("passagem", 760, 1540, 0.6, z=0.4)},
     [B("+0", "clip", L, clip="cheer", until="end"), B("+0.2", "fx", L, fx="goldAura", frames=60), sfx("+0", "cash", 0.35)], cut([540, 1290], 1.6), grade="warm", gop=0.18)
shot("c25", "estadioGol", {T: A(560, "left", "q24", "annoyed")}, {"bx": O("onomaF", 780, 1080, 0.55, z=9, label="BURRO x3", hidden=True)},
     [B("+0", "clip", T, clip="crossArms", until="end"), B("c25.end-1.6", "obj", object="bx", opacity=1, dur=0.05), sfx("c25.end-1.6", "ding", 0.35)], cut([560, 1300], 2.0))
shot("c26", "estadioGol", {L: A(420, emo="neutral"), T: A(600, "left", emo="teary")}, None, [talk(26, T), B("+0", "look", T, target=L), B("+0.3", "look", L, target=T), B("+0.2", "fx", T, fx="teary", frames=40)], cut([520, 1300], 2.0), grade="memory", gop=0.2)
# ═════ CENA 08 — o pênalti
shot("c27-1.8", "estadioGol", {L: A(540, emo="determined")}, None, [sfx("+0", "heartbeat", 0.45)], cut([560, 1180], 4.4, 4.6))
shot("c27-1.2", "estadioGol", {}, BALL(540), [sfx("+0", "heartbeat", 0.45)], cut([540, 1560], 4.0))
shot("c27-0.6", "estadioGol", {G: A(540, "right", "front", "determined")}, None, [B("+0", "clip", G, clip="crouch", until="end")], cut([540, 1280], 2.0))
shot("c27", "estadioGol", {L: A(540, emo="determined")}, None, [talk(27, L), sfx("+0", "inhale", 0.35)], close(540, 2.6))
shot("c27.end", "estadioGol", {L: A(-80, emo="angry"), T: A(1050, "left", emo="nervous", scale=0.95)}, BALL(560), [B("+0", "walk", L, to=430, dur=1.1, clip="run"), sfx("+0.1", "step", 0.4), sfx("+0.5", "step", 0.4)],
     cut([100, 1300], 1.5, 1.55, dx=360), fans=5)
shot("c27.end+1.2", "estadioGol", {L: A(450, emo="angry")}, BALL(560), [B("+0.1", "clip", L, clip="kick", until="end"), B("+0.5", "obj", object="bola", to=[2200, 700], rotation=900, dur=0.8, ease="outQuad"), sfx("+0.5", "box_thud", 0.6)],
     cut([500, 1420], 2.0, 2.05) + [shake("+0.5", 6)])
shot("c28-1.6", "estadioGol", {G: A(540, "right", "front", "blank")}, BALL(300, y=900), [B("+0", "obj", object="bola", to=[2400, -400], rotation=720, dur=1.4), B("+0.1", "look", G, target="bola"), sfx("+0", "whoosh_down", 0.35)],
     cut([540, 1240], 1.35))
shot("c28-0.2", "estadioGol", {G: A(540, "right", "front", "blank")}, None, [talk(28, G), B("+0", "look", G, target=None) if False else B("+0", "emotion", G, emotion="blank")], close(540, 2.4))
# ═════ CENA 09 — a tragédia da pipoca
shot("c29-3.0", "estadio", {J: A(980, "left", "q24", "neutral")}, {"car": O("carrinho", 760, 1600, 0.9, z=0.3), "pip": O("pipocas", 760, 1300, 0.2, z=9, hidden=True), **BALL(-300, y=1100)},
     [B("+0", "obj", object="bola", to=[740, 1250], dur=0.35, ease="inQuad"), B("+0.35", "obj", object="pip", opacity=1, dur=0.02), B("+0.35", "obj", object="pip", scale=1.6, dur=1.4, ease="outQuad"),
      B("+0.36", "obj", object="bola", opacity=0, dur=0.02), sfx("+0.35", "glass_break", 0.35), sfx("+0.4", "bubble_pop", 0.5), sfx("+0.7", "pop", 0.4), B("+0.4", "emotion", J, emotion="scared"), B("+0.4", "clip", J, clip="crouch", until="end")],
     cut([760, 1300], 1.6) + [shake("+0.35", 7)])
shot("c29-1.6", "estadio", {C: A(540, "right", "q24", "crying")}, None, [B("+0", "clip", C, clip="crouchDown", until="end"), B("+0.3", "fx", C, fx="tears", frames=40), sfx("+0.2", "wahwah", 0.35)], cut([560, 1300], 2.0), fans=3, mood="sad", fanClip="handsOnHead")
shot("c29", "estadio", {E: A(540, "right", "q24", "annoyed")}, {"pr": H("prancheta", E, 0.7)}, [talk(29, E), B("+0.1", "clip", E, clip="crossArms", until="end")], close(540, 2.5))
shot("c30", "estadio", {"fan": A(560, "right", "front", "fuming", character="extra20")}, {"cz": O("cartaz", 800, 1300, 0.45, z=8), "czr": O("cartazRasgado", 800, 1300, 0.45, z=8, hidden=True)},
     [B("+2.0", "obj", object="cz", opacity=0, dur=0.02), B("+2.0", "obj", object="czr", opacity=1, dur=0.02), sfx("+2.0", "rustle", 0.5), B("+2.0", "fx", "fan", fx="anger", frames=30)], cut([560, 1250], 1.8), fans=4, mood="annoyed", fanClip="pointLaugh")
shot("c30+3.6", "estadio", {L: A(540, emo="sad")}, {"pip": O("pipocas", 540, 1100, 1.0, z=9)}, [B("+0", "clip", L, clip="headDown", until="end"), B("+0", "obj", object="pip", to=[540, 1700], dur=2.5), B("+0.2", "fx", L, fx="gloom", frames=50)], cut([540, 1280], 1.7))
# ═════ CENA 10 — a futura mãe
shot("c31-1.6", "estadio", {J: A(620, "left", "q24", "fuming")}, {"car": O("carrinho", 820, 1600, 0.9, z=-0.2), "pip": O("pipocas", 620, 1380, 0.35, z=9), "bl": H("bola", J, 0.45)},
     [B("+0", "clip", J, clip="scareJump", until="+0.8"), sfx("+0.1", "pop", 0.35)], cut([640, 1300], 1.9), fans=3, mood="surprised")
shot("c31", "estadio", {J: A(540, "left", "q24", "fuming")}, {"pip": O("pipocas", 560, 1640, 0.3, z=9)}, [talk(31, J), B("+0", "clip", J, clip="point", until="end"), B("+0.2", "fx", J, fx="vein", frames=30)], close(540, 2.4) + [punch(J, 2.9)])
shot("c32", "estadio", {T: A(540, "left", "q24", "teary")}, None, [talk(32, T), B("+0", "fx", T, fx="hearts", frames=50), B("+0", "clip", T, clip="touchMouth", until="end")], close(540, 2.3, kid=True), grade="memory", gop=0.2)
shot("c33", "estadio", {L: A(400, emo="surprised"), T: A(660, "left", emo="happy")}, None, [talk(33, L), B("+0", "look", L, target=T), B("c33.end", "clip", T, clip="cheer", until="end")], cut([540, 1300], 1.9))
shot("c34-1.2", "estadio", {L: A(540, emo="smug")}, None, [B("+0", "clip", L, clip="handsHips", until="end"), B("+0.3", "fx", L, fx="shine", frames=30), sfx("+0.3", "swish", 0.35), talk(34, L)], close(540, 2.3) + [punch(L, 2.7)])
# ═════ CENA 11 — o pior flerte da história
shot("c35", "estadio", {T: A(420, "right", "q24", "annoyed"), L: A(660, "right", emo="smug")}, None, [talk(35, T), B("+0", "clip", T, clip="push", until="+0.8"), B("+0.9", "clip", T, clip="chatGesture", until="end")], cut([540, 1300], 1.8))
shot("c36-1.8", "estadio", {L: A(200, emo="smug"), J: A(820, "left", "q24", "annoyed")}, {"car": O("carrinho", 1020, 1600, 0.85, z=-0.2)},
     [B("+0", "walk", L, to=560, dur=1.4, clip="strut"), B("+0.1", "clip", J, clip="crossArms", until="end"), B("+0.3", "fx", L, fx="hearts", frames=40)], cut([520, 1290], 1.6, 1.7), grade="warm", gop=0.2)
shot("c36", "estadio", {L: A(540, emo="happy")}, None, [talk(36, L), B("+0", "clip", L, clip="chatGesture", until="end")], close(540, 2.5), grade="warm", gop=0.2)
shot("c36.end", "estadio", {J: A(540, "left", "q24", "blank")}, {"gr": O("grilo", 760, 1600, 0.6, z=1)}, [B("+0.1", "fx", J, fx="wideEyes", frames=14), sfx("+0.4", "grilo", 0.5)], close(540, 2.4))
shot("c37-1.4", "estadio", {T: A(540, "left", "q24", "scared")}, None, [B("+0", "clip", T, clip="hold", until="+1.4"), B("+0.1", "fade", T, opacity=0.35, dur=1.2), sfx("+0.1", "magic", 0.35), B("+1.4", "clip", T, clip="handsOnHead", until="end"), talk(37, T)],
     close(540, 2.2, kid=True), grade="memory", gop=0.2)
for k in ("+0",): S[-1]["actors"][T]["opacity"] = 1
# ═════ CENA 12 — a primeira reviravolta
shot("c38", "estadio", {J: A(540, "left", "q24", "happy")}, None, [talk(38, J), B("+0", "clip", J, clip="laughBend", until="end")], close(540, 2.4))
shot("c39", "estadio", {L: A(540, emo="dizzy")}, None, [talk(39, L), B("+0", "clip", L, clip="scratchHead", until="end"), B("+0.1", "fx", L, fx="question", frames=24)], close(540, 2.4))
shot("c40-1.6", "estadio", {J: A(380, "right", "q24", "happy"), M: A(760, "left", "q24", "excited", hidden=True)}, {"portal": O("portal", 760, 1600, 0.05, z=-0.2)},
     [B("+0", "obj", object="portal", scale=0.9, dur=0.35, ease="outBack"), sfx("+0", "teleport", 0.45), B("+0.4", "appear", M), B("+0.5", "clip", M, clip="scareJump", until="end"), B("+1.4", "obj", object="portal", scale=0.01, dur=0.2)],
     cut([560, 1310], 1.8) + [shake("+0.1", 4)], grade="portal", gop=0.15)
shot("c40", "estadio", {M: A(540, "left", "q24", "excited")}, None, [talk(40, M), B("+0", "clip", M, clip="point", until="end")], close(540, 2.3, kid=True))
shot("c41", "estadio", {T: A(540, "left", "q24", "surprised", opacity=0.35)}, None, [B("+0", "fade", T, opacity=1, dur=0.4), talk(41, T), B("+0.1", "fx", T, fx="wideEyes", frames=12)], close(540, 2.3, kid=True))
shot("c42", "estadio", {L: A(540, emo="gape"), T: A(200, "right", emo="happy", scale=0.95), M: A(880, "left", emo="happy", scale=0.95)}, None,
     [talk(42, L), B("+0", "clip", L, clip="handsOnHead", until="end"), B("+0.1", "look", L, target=T), B("+0.6", "look", L, target=M)], cut([540, 1300], 1.6) + [punch(L, 2.6)])
# ═════ CENA 13 — a última piada
shot("c43", "estadio", {J: A(540, "left", "q24", "smug")}, None, [talk(43, J), B("+0", "clip", J, clip="handsHips", until="end")], close(540, 2.4))
shot("c44", "estadio", {L: A(540, emo="smug")}, None, [talk(44, L), B("+0", "clip", L, clip="chatGesture", until="end"), B("+0.3", "fx", L, fx="shine", frames=20)], close(540, 2.4))
shot("c45", "estadio", {J: A(540, "left", "q24", "annoyed")}, None, [talk(45, J), B("+0", "clip", J, clip="crossArms", until="end")], close(540, 2.4) + [punch(J, 2.8)])
shot("c46", "estadio", {M: A(620, "left", "q24", "smug"), T: A(380, "right", "q24", "smug")}, None,
     [talk(46, M), B("+0", "clip", M, clip="point", until="end"), B("+0.4", "clip", T, clip="crossArms", until="end")], cut([500, 1320], 1.9))
shot("c46.end", "estadio", {L: A(540, emo="blank")}, None, [B("+0.3", "freeze", L, frames=36), sfx("+0.2", "rimshot", 0.5)], close(540, 2.6) + [punch(L, 3.4)])
import re
from lines import ORDER
NEW = {o: k for k, o in enumerate(ORDER, 1)}
CUE = {}
for blk in open("narracao.srt").read().strip().split("\n\n"):
    n, tl = blk.split("\n")[:2]; a, b = [sum(float(x) * m for x, m in zip(p.replace(",", ".").split(":"), (3600, 60, 1))) for p in tl.split(" --> ")]
    CUE[int(n)] = (a, b)
def remap(v): return re.sub(r"\bc(\d+)", lambda m: f"c{NEW[int(m.group(1))]}", v) if isinstance(v, str) else v
def walk(o):
    if isinstance(o, dict): return {k: walk(v) if k != "label" else v for k, v in o.items()}
    if isinstance(o, list): return [walk(x) for x in o]
    return remap(o)
S[:] = [walk(sc) for sc in S]
def tnum(v):
    if v == "start": return 0.0
    m = re.match(r"c(\d+)(\.end)?([+-][\d.]+)?$", v); a, b = CUE[int(m.group(1))]
    return (b if m.group(2) else a) + float(m.group(3) or 0)
S.sort(key=lambda sc: tnum(sc["start"]))
for i, sc in enumerate(S):
    sc["id"] = f"p{i+1:02d}"
    t0 = tnum(sc["start"]); t1 = tnum(S[i + 1]["start"]) if i + 1 < len(S) else CUE[len(CUE)][1] + 1.0
    cam = sc["camera"] or []; z = next((c.get("zoom", 1) for c in cam if c.get("move") == "cut"), 1.2); tg = next((c["target"] for c in cam if c.get("move") == "cut"), [540, 1200])
    if isinstance(tg, list):  # re-cut long shots every ~1.6 s: alternate push-in close / pull-out, plus a slow drift so it is never still
        k, t = 0, 1.6
        while t1 - t0 - t > 0.9:
            zz = round(z * (1.35 if k % 2 == 0 else 0.85), 2); dx = 60 if k % 2 == 0 else -60
            cam += [{"at": f"+{t:.2f}", "move": "cut", "target": [tg[0] + dx, tg[1] - (40 if k % 2 == 0 else 0)], "zoom": zz, "lag": 0},
                    {"at": f"+{t + 0.05:.2f}", "move": "track", "target": [tg[0] + dx // 2, tg[1]], "zoom": round(zz * 1.08, 2)}]
            k += 1; t += 1.6
        sc["camera"] = cam
for i, sc in enumerate(S): sc["end"] = S[i + 1]["start"] if i + 1 < len(S) else "end"
MUS = [("comica.wav", "start", "c10-3.0", 0.24), ("noite.wav", "c10-3.0", "c17", 0.22), ("piano.wav", "c17", "c22", 0.24),
       ("drama.wav", "c22", "c27-1.8", 0.26), ("epica.wav", "c27-1.8", "c28-1.6", 0.3), ("comica.wav", "c29-3.0", "c35", 0.2), ("casamento.wav", "c35", "c36.end", 0.26),
       ("drama.wav", "c37", "c43", 0.22), ("comica.wav", "c43", "end", 0.22)]
MUS = [tuple(remap(x) for x in m) for m in MUS]
d = {"episode": "ep09-filho-futuro", "title": "O Filho do Futuro", "fps": 30, "narration": "narracao.mp3", "subtitles": "narracao.srt", "words": "palavras.json",
     "music": [{"file": f"../../assets/music/{f}", "from": a, "to": b, "volume": v, "duck": 0.25, "fadeIn": 0.15, "fadeOut": 0.2} for f, a, b, v in MUS],
     "captions": {"enabled": True, "prefer": "low", "style": {"maxWords": 4, "minWords": 2}}, "scenes": S}
json.dump(d, open("roteiro.json", "w"), ensure_ascii=False, indent=1); print(len(S), "shots")
