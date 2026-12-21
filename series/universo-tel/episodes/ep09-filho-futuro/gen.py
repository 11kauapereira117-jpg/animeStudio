# EP09 "O Filho do Futuro" — 15 s cold-open preview v2 (silent voice track until ElevenLabs credits reset; planned word times).
import json
LINES = [(0.1, 1.7, "PAI! NÃO CHUTA ESSA BOLA!"), (2.2, 3.8, "PAI?! EU TENHO DEZOITO ANOS!"),
         (4.6, 6.2, "Nessa cidade, quando você completa dezoito anos,"), (6.25, 8.0, "seu filho do futuro aparece pra te dar um conselho."),
         (8.3, 11.0, "Só que o meu apareceu na final do campeonato..."), (12.2, 14.7, "E queria acabar com a minha carreira.")]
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
def sfx(at, s, v=0.5): return {"at": at, "do": "sfx", "sound": s, "volume": v}
def O(kind, x, y, scale=1.0, z=-1, label=None, hidden=False):
    o = {"kind": kind, "x": x, "y": y, "scale": scale, "z": z}
    if label is not None: o["label"] = label
    if hidden: o["hidden"] = True
    return o
def A(x, facing="right", view="q64", emo="neutral", **k): return {"x": x, "facing": facing, "view": view, "emotion": emo, "life": True, **k}
CROWD = [(-300, "extra04"), (-120, "extra13"), (60, "extra22"), (240, "extra31"), (820, "extra07"), (1000, "extra18"), (1180, "extra26"), (1360, "extra35")]
CL = ["cheer", "pointLaugh", "handsOnHead", "cheer", "chatGesture", "lookAround", "cheer", "talkA"]
S = []
def shot(start, set_, actors, objs, beats, cam, fans=0, grade="sol", gop=0.15):
    acts, bs = {}, [B("+0", "grade", grade=grade, until="end", opacity=gop)]
    for i, (x, c) in enumerate(CROWD[:fans]):  # fans behind the boards, each with its own reaction and offset
        acts[c] = A(x, "right" if x < 540 else "left", "front", "happy", y=1395, z=-0.6, scale=0.5, cam=False, character=c)
        bs.append(B(f"+{0.03 + (i * 0.11) % 0.4:.2f}", "clip", c, clip=CL[(i + len(S)) % len(CL)], until="end"))
    acts.update(actors); bs += beats
    S.append({"id": f"a{len(S)+1:02d}", "start": start, "end": None, "set": set_, "pacing": False, "actors": acts, "objects": objs, "beats": bs, "camera": cam, "captions": "low"})
def cut(tg, z, z1=None, dx=0, dy=0):
    return [{"at": "+0", "move": "cut", "target": tg, "zoom": z, "lag": 0}, {"at": "+0.05", "move": "track", "target": [tg[0] + dx, tg[1] + dy], "zoom": z1 or round(z * 1.06, 2)}]
BALL = lambda x=600: {"bola": O("bola", x, 1600, 0.45, z=1)}
# a01 0.0 — Lucas running up to the ball (real walk cycle), camera tracking, speed lines
shot("start", "estadioGol", {L: A(-200, emo="angry")}, BALL(560),
     [B("+0", "walk", L, to=300, dur=1.0), B("+0", "fx", L, fx="speedLines", frames=24), sfx("+0", "cheer", 0.35), sfx("+0.1", "step", 0.4)],
     cut([-80, 1300], 1.5, 1.55, dx=360), fans=4)
# a02 1.0 — Theo sprints in from the side, nearly trips, throws himself in front of the ball, arms open, screaming
shot(1.0, "estadioGol", {F: A(1100, "left", "q64", "angry"), L: A(300, emo="surprised")}, BALL(560),
     [B("+0", "walk", F, to=680, dur=0.45), B("+0.45", "clip", F, clip="trip", until="+0.3"), B("+0.75", "clip", F, clip="cheer", until="end"), B("+0", "talk", F, until="+1.0"),
      sfx("+0.45", "scuff", 0.5)],
     cut([520, 1330], 1.6, 1.68) + [{"at": "+0.75", "shake": 5, "frames": 6}])
# a03 1.95 — Lucas brakes hard, loses balance, almost falls
shot(1.95, "estadioGol", {L: A(400, emo="surprised")}, BALL(620),
     [B("+0", "clip", L, clip="trip", until="+0.5"), sfx("+0", "record_scratch", 0.5), B("+0.05", "fx", L, fx="dust", frames=16)],
     cut([470, 1360], 2.0, 2.1))
# a04 2.5 — quick close: eyes wide, brows up — "PAI?! EU TENHO DEZOITO ANOS!"
shot(2.5, "estadioGol", {L: A(540, emo="surprised")}, {},
     [B("+0", "talk", L, until="+1.3"), B("+0.05", "fx", L, fx="wideEyes", frames=12), B("+0.6", "clip", L, clip="handsOnHead", until="end")],
     [{"at": "+0", "move": "cut", "target": [560, 1210], "zoom": 2.6, "lag": 0}, {"at": "+0.05", "move": "punch", "target": [560, 1200], "zoom": 3.1}])
# a05 3.85 — the goalkeeper, completely lost
shot(3.85, "estadioGol", {"gk": A(540, "right", "front", "blank", character="extra41")}, {},
     [B("+0.05", "clip", "gk", clip="scratchHead", until="end"), B("+0.1", "fx", "gk", fx="question", frames=20)], cut([540, 1250], 1.9, 2.0))
# a06 4.6 — rewind: cold grade, ◀◀, crane over the stadium
shot(4.6, "estadio", {}, {"rw": O("onomaF", 540, 760, 0.8, z=9, label="◀◀ REBOBINANDO")},
     [sfx("+0", "whoosh_up", 0.5)], [{"at": "+0", "move": "cut", "target": [540, 1000], "zoom": 1.0, "lag": 0}, {"at": "+0.05", "move": "track", "target": [600, 1220], "zoom": 1.25}],
     fans=8, grade="flashback", gop=0.5)
# a07 6.25 — the portal tears open on the pitch (small shake, particles)
shot(6.25, "estadio", {L: A(330, emo="calm")}, {**BALL(440), "portal": O("portal", 720, 1600, 0.05, z=-0.2), "fx": O("faiscas", 720, 1560, 0.2, z=9, hidden=True)},
     [B("+0.2", "obj", object="portal", scale=1.0, dur=0.35, ease="outBack"), sfx("+0.2", "teleport", 0.6), B("+0.25", "obj", object="fx", opacity=1, dur=0.05), B("+0.25", "obj", object="fx", scale=1.2, dur=1.4),
      B("+0.4", "look", L, target="portal"), B("+0.5", "emotion", L, emotion="scared")],
     cut([540, 1280], 1.45, 1.52) + [{"at": "+0.25", "shake": 5, "frames": 8}], grade="portal", gop=0.2)
# a08 8.1 — Theo tumbles out, lands on his bottom, springs up
shot(8.1, "estadio", {F: A(620, "left", "q64", "scared")}, {"portal": O("portal", 720, 1600, 1.0, z=-0.2)},
     [B("+0.05", "clip", F, clip="fallBack", until="+0.8"), sfx("+0.45", "body_fall", 0.5), B("+0.85", "clip", F, clip="scareJump", until="+0.5"), B("+1.2", "obj", object="portal", scale=0.01, dur=0.25)],
     cut([620, 1330], 2.0, 2.1), grade="portal", gop=0.15)
# a09 9.6 — Theo spots Lucas getting ready: pupils snap, brows up
shot(9.6, "estadio", {F: A(560, "left", "q64", "neutral"), L: A(-80, emo="calm")}, BALL(80),
     [B("+0.1", "look", F, target=L), B("+0.35", "emotion", F, emotion="surprised"), B("+0.35", "fx", F, fx="exclaim", frames=18), sfx("+0.35", "syn_pop", 0.4)],
     cut([480, 1230], 2.4, 2.5))
# a10 11.0 — scoreboard 1x1, 90+4'
shot(11.0, "estadio", {}, {"placar": O("placar", 540, 1300, 0.8, z=0, label="FINAL • 90+4'")}, [], cut([540, 1150], 1.3, 1.38), fans=8)
# a11 12.0 — the businessman in the stands (with a contract) and the coach squeezing his hands
shot(12.0, "estadio", {"emp": A(380, "right", "q64", "nervous", character="empresario"), "coach": A(760, "left", "q64", "scared", character="pai")}, {},
     [B("+0.05", "clip", "emp", clip="crossArms", until="end"), B("+0.1", "clip", "coach", clip="handsOnHead", until="end"), B("+0.4", "look", "emp", target="coach")],
     cut([570, 1240], 1.7, 1.78), fans=2)
# a12 13.6 — Theo runs at the ball (joins the opening)
shot(13.6, "estadio", {F: A(900, "left", "q64", "angry")}, BALL(300),
     [B("+0", "walk", F, to=380, dur=1.3), B("+0.05", "fx", F, fx="speedLines", frames=30), sfx("+0", "step_light", 0.4)],
     cut([880, 1300], 1.7, 1.75, dx=-500))
for i, sc in enumerate(S): sc["end"] = S[i + 1]["start"] if i + 1 < len(S) else "end"
d = {"episode": "ep09-filho-futuro", "title": "O Filho do Futuro", "fps": 30, "narration": "narracao.mp3", "subtitles": "narracao.srt", "words": "palavras.json",
     "music": [{"file": "musica.wav", "from": 1.9, "to": "end", "volume": 0.3, "duck": 0.25, "fadeIn": 0.2, "fadeOut": 0.3}],
     "captions": {"enabled": True, "prefer": "low", "style": {"maxWords": 4, "minWords": 2}}, "scenes": S}
json.dump(d, open("roteiro.json", "w"), ensure_ascii=False, indent=1); print(len(S), "shots")
