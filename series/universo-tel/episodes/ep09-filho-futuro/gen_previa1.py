# EP09 "O Filho do Futuro" — 12 s preview (no voice yet: silent narration track, planned word times).
import json
LINES = [(0.0, 2.5, "Nessa cidade, quando você completa dezoito anos,"), (2.55, 4.3, "seu filho do futuro aparece"), (4.35, 5.9, "pra te dar um conselho."),
         (6.0, 8.4, "Só que o meu apareceu na final do campeonato"), (8.45, 9.7, "e falou..."), (10.0, 11.7, "PAI! ERRA ESSE PÊNALTI!")]
W, srt = [], []
def ts(t): return f"00:00:{int(t):02d},{int(round((t % 1) * 1000)):03d}"
for i, (a, b, txt) in enumerate(LINES):
    ws = txt.split(); n = sum(len(w) + 2 for w in ws); t = a
    for w in ws:
        d = (b - a) * (len(w) + 2) / n; W.append({"word": w, "start": round(t, 2), "end": round(t + d * 0.9, 2)}); t += d
    srt.append(f"{i+1}\n{ts(a)} --> {ts(b)}\n{txt}\n")
json.dump(W, open("palavras.json", "w"), ensure_ascii=False, indent=0); open("narracao.srt", "w").write("\n".join(srt))
L, F = "lucasJ", "theo"
def B(at, do, actor=None, **k):
    b = {"at": at, "do": do, **k}
    if actor: b["actor"] = actor
    return b
def sfx(at, s, v=0.6): return {"at": at, "do": "sfx", "sound": s, "volume": v}
def O(kind, x, y, scale=1.0, z=-1, label=None, hidden=False, rotation=None):
    o = {"kind": kind, "x": x, "y": y, "scale": scale, "z": z}
    if label is not None: o["label"] = label
    if hidden: o["hidden"] = True
    if rotation is not None: o["rotation"] = rotation
    return o
def A(x, facing="right", view="q64", emo="neutral", **k): return {"x": x, "facing": facing, "view": view, "emotion": emo, "life": True, **k}
def FAN(x, char, clip="cheer", facing="right", y=1395, s=0.5): return (f"{char}", A(x, facing, "front", "happy", y=y, z=-0.6, scale=s, cam=False, character=char), clip)
CROWD = [(-300, "extra04"), (-120, "extra13"), (60, "extra22"), (240, "extra31"), (820, "extra07"), (1000, "extra18"), (1180, "extra26"), (1360, "extra35")]
S = []
def shot(start, set_, actors, objs, beats, cam, fans=(), grade="sol", gop=0.15):
    acts, bs = {}, [B("+0", "grade", grade=grade, until="end", opacity=gop)]
    for k, a, clip in fans:
        acts[k] = a; bs.append(B(f"+{0.05 + (hash(k) % 5) * 0.07:.2f}", "clip", k, clip=clip, until="+4"))
    acts.update(actors); bs += beats
    S.append({"id": f"s{len(S)+1:02d}", "start": start, "end": None, "set": set_, "pacing": False, "actors": acts, "objects": objs, "beats": bs, "camera": cam, "captions": "low"})
def cut(tg, z, z1=None, dx=0):  # cut + continuous push 100->108 %, optional slide (parallax travel)
    return [{"at": "+0", "move": "cut", "target": tg, "zoom": z, "lag": 0}, {"at": "+0.05", "move": "track", "target": [tg[0] + dx, tg[1]], "zoom": z1 or round(z * 1.08, 2)}]
fans = lambda n=8: [FAN(x, c, ["cheer", "pointLaugh", "cheer", "handsOnHead"][i % 4], "right" if x < 540 else "left") for i, (x, c) in enumerate(CROWD[:n])]
# s01 0.0 — boot touching the ball (action at frame 0), crowd noise, whistle
shot("start", "estadio", {L: A(480, view="q64", emo="calm")}, {"bola": O("bola", 600, 1600, 0.9, z=1)},
     [B("+0", "clip", L, clip="weightShift", until="+2"), B("+0.1", "obj", object="bola", rotation=40, dur=0.6), sfx("+0", "cheer", 0.5), sfx("+0.3", "apito", 0.5)],
     cut([560, 1500], 3.0, 3.3))
# s02 1.0 — wide low: Lucas behind the ball, deep breath, stands full, flags
shot(1.0, "estadio", {L: A(420, emo="calm")}, {"bola": O("bola", 560, 1600, 0.9, z=1), "fg": O("bola", 980, 2050, 3.2, z=12)},
     [B("+0.1", "clip", L, clip="weightShift", until="+1.5"), sfx("+0", "murmur", 0.4)], cut([520, 1250], 1.05, 1.16, dx=60), fans())
# s03 2.55 — close on his face; a light rises behind; eyes dart, he turns scared
shot(2.55, "estadio", {L: A(540, emo="calm")}, {"luz": O("portal", 860, 1500, 0.25, z=-0.5, hidden=True)},
     [B("+0.3", "obj", object="luz", opacity=0.8, dur=0.4), sfx("+0.3", "magic", 0.5), B("+0.6", "look", L, target="luz"), B("+0.9", "emotion", L, emotion="surprised"), B("+1.0", "clip", L, clip="flinch", until="+1"), sfx("+1.0", "gasp_crowd", 0.3)],
     cut([560, 1200], 3.2, 3.5), grade="sol")
# s04 4.35 — portal opens (shake, particles), Theo stumbles out, falls on his bottom, jumps up
shot(4.35, "estadio", {F: A(560, "left", "q64", "scared", hidden=True)},
     {"portal": O("portal", 600, 1600, 0.05, z=-0.2), "fx": O("faiscas", 600, 1560, 0.2, z=9, hidden=True)},
     [B("+0", "obj", object="portal", scale=1.0, dur=0.35, ease="outBack"), sfx("+0", "teleport", 0.7), B("+0.05", "obj", object="fx", opacity=1, dur=0.05), B("+0.05", "obj", object="fx", scale=1.2, dur=1.2),
      B("+0.35", "appear", F), B("+0.4", "clip", F, clip="fallBack", until="+0.9"), sfx("+0.75", "body_fall", 0.6), B("+1.05", "clip", F, clip="scareJump", until="+0.6"),
      B("+1.3", "obj", object="portal", scale=0.01, dur=0.25), B("+1.3", "obj", object="fx", opacity=0, dur=0.25)],
     cut([480, 1250], 1.6, 1.72) + [{"at": "+0.05", "shake": 6, "frames": 10}], grade="portal", gop=0.2)
# s05 6.0 — scoreboard insert 1x1
shot(6.0, "estadio", {}, {"placar": O("placar", 540, 1250, 1.0, z=0, label="FINAL • 90+4'")}, [sfx("+0", "heartbeat", 0.5)], cut([540, 1120], 1.9, 2.1))
# s06 6.7 — nervous coach squeezing a bottle
shot(6.7, "estadio", {"coach": A(540, "left", "q64", "nervous", character="pai")}, {"garr": {"kind": "garrafa", "heldBy": "coach", "scale": 0.8, "z": 9}},
     [B("+0.1", "clip", "coach", clip="shiver", until="+0.8")], cut([540, 1220], 2.6, 2.85), fans(4))
# s07 7.45 — goalkeeper taunting in front of the goal
shot(7.45, "estadioGol", {"gk": A(540, "right", "front", "happy", character="extra41")}, {}, [B("+0.05", "clip", "gk", clip="pointLaugh", until="+1"), sfx("+0.1", "kids_laugh", 0.3)], cut([540, 1240], 1.7, 1.85))
# s08 8.45 — Theo notices Lucas will kick: eyes pop, runs
shot(8.45, "estadio", {F: A(540, "right", "q64", "scared")}, {},
     [B("+0.15", "emotion", F, emotion="surprised"), B("+0.15", "fx", F, fx="wideEyes", frames=14), sfx("+0.15", "syn_pop", 0.5), B("+0.7", "clip", F, clip="run", until="+1"), B("+0.7", "walk", F, to=980, dur=0.8), sfx("+0.7", "step_light", 0.5)],
     cut([560, 1300], 2.6, 2.75))
# s09 10.0 — Theo throws himself in front of the ball, arms open: "PAI! ERRA ESSE PÊNALTI!"; Lucas brakes, nearly trips
shot(10.0, "estadioGol", {L: A(120, emo="calm"), F: A(640, "left", "q64", "angry")}, {"bola": O("bola", 560, 1600, 0.9, z=1)},
     [B("+0", "clip", L, clip="run", until="+0.5"), B("+0", "walk", L, to=290, dur=0.5), B("+0", "clip", F, clip="cheer", until="+1.6"), B("+0", "talk", F, until="+1.7"),
      sfx("+0", "record_scratch", 0.7), B("+0.5", "clip", L, clip="trip", until="+0.8"), B("+0.55", "emotion", L, emotion="surprised"), sfx("+0.5", "scuff", 0.6), sfx("+0.2", "gasp_crowd", 0.4)],
     cut([480, 1300], 1.8, 1.85) + [{"at": "+1.0", "move": "punch", "target": "lucasJ.head", "zoom": 3.4}])
for i, sc in enumerate(S): sc["end"] = S[i + 1]["start"] if i + 1 < len(S) else "end"
d = {"episode": "ep09-filho-futuro", "title": "O Filho do Futuro", "fps": 30, "narration": "narracao.mp3", "subtitles": "narracao.srt", "words": "palavras.json",
     "music": [{"file": "musica.wav", "from": 0, "to": 10.0, "volume": 0.35, "duck": 0.25, "fadeIn": 0, "fadeOut": 0.05}],
     "captions": {"enabled": True, "prefer": "low", "style": {"maxWords": 4, "minWords": 2}}, "scenes": S}
json.dump(d, open("roteiro.json", "w"), ensure_ascii=False, indent=1); print(len(S), "shots")
