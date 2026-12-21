# EP06 "A Senha", VITINHO mode: fixed camera, one character per shot, centred (50-70% of the frame height),
# one big clear object in each shot, 2-3 simple moves, cuts every 2-3 s, slow push-in only on emotional closes.
import json
def B(at, do, actor=None, **k):
    b = {"at": at, "do": do, **k}
    if actor: b["actor"] = actor
    return b
def sfx(at, s, v=0.7): return {"at": at, "do": "sfx", "sound": s, "volume": v}
def O(kind, x, y=1600, scale=1.0, z=-1, label=None, hidden=False):
    o = {"kind": kind, "x": x, "y": y, "scale": scale, "z": z}
    if label is not None: o["label"] = label
    if hidden: o["hidden"] = True
    return o
VIG = {"vig": O("vinheta", 540, 1960, 1.0, z=9)}
BODY = ([540, 1270], 1.85)          # full figure ~ 55% of the frame
HALF = ([540, 1150], 2.4)           # waist up ~ 65%
def HEAD(z=3.6): return ("lucas.head", z)
S = []
def shot(start, set_, who, view, emo, objs, beats=(), frame=BODY, push=None, life=True, extra=None, grade="petroleo", gop=0.35):
    actors = {} if not who else {who: {"x": 540, "facing": "right", "view": view, "emotion": emo, "scale": 1.0, "life": life}}
    tgt, z = frame
    if isinstance(tgt, str) and who and who != "lucas": tgt = tgt.replace("lucas", who)
    cam = [{"at": "+0", "move": "cut", "target": tgt, "zoom": z, "lag": 0}]
    if push: cam.append({"at": "+0.1", "move": "emotional", "target": tgt, "zoom": round(z * push, 2)})
    sc = {"id": f"v{len(S)+1:02d}", "start": start, "end": None, "set": set_, "pacing": False, "actors": actors,
          "objects": {**objs, **VIG}, "beats": [B("+0", "grade", grade=grade, until="end", opacity=gop), sfx("+0", "syn_whoosh", 0.15), *beats], "camera": cam}
    if extra: sc.update(extra)
    S.append(sc)
DOOR = lambda l="pes": {"door": O("porta", 540, 1480, 0.95, label=l)}
CLOCK = lambda t, y=640: {"rel": O("relogio", 540, y, 0.75, z=-0.8, label=t)}
LAMP = {"lamp": O("abajur", 130, 1600, 1.1, z=-0.5), "glow": O("luzQuente", 260, 1600, 1.3, z=5)}
BOARD = {"quadro": O("quadro", 540, 1060, 1.1), "ret": O("retrato", 960, 1000, 0.9)}
knock = lambda at: [sfx(at, "senha_batidas", 0.95), sfx(at, "senha_stinger", 0.3)] + [{"at": f"{at}+{k*0.32:.2f}", "do": "fx", "fx": "flash2"} for k in range(3)]
talk = lambda at, until: [B(at, "talk", "lucas", until=until)]

# L1 0-6.3: the door, three knocks, feet shadow (Lucas from behind on purpose) / 20:58 / his face
shot("start", "corredor", "lucas", "back", "scared", DOOR(), knock("+0.2"), frame=([540, 1200], 1.6))
shot("c1+2.2", "corredor", "lucas", "front", "scared", {**DOOR(), **CLOCK("20:58!", 860)}, frame=HALF)
shot("c1+4.3", "corredor", "lucas", "front", "scared", DOOR(), frame=HEAD(3.4), push=1.07)
# L2 Lucas, contained fear, lamp light
shot("c2", "salaEscura", "lucas", "q64", "scared", {**LAMP, **CLOCK("20:58", 760)}, [{"at": "+0.4", "do": "fx", "actor": "lucas", "fx": "sweat", "frames": 30}], frame=HEAD(3.4), push=1.07)
# L3 the forearm insert with MÃE already written, then Lucas's face (to camera)
shot("c3", "salaEscura", None, "", "", {"arm": O("braco", 540, 1260, 0.75, z=4, label="MÃE")}, frame=([540, 1200], 1.9))
shot("c3+2.0", "salaEscura", "lucas", "front", "calm", {**LAMP, **CLOCK("20:58", 760)}, talk("+0.2", "+1.4"), frame=HALF)
# L4 the residents' board (blank photo, Pãozin in a frame) behind Lucas
shot("c4", "salaEscura", "lucas", "front", "nervous", BOARD, frame=([540, 1150], 1.75))
shot("c4+2.4", "salaEscura", None, "", "", BOARD, frame=([700, 1000], 2.4))
# L5 the mirror with the password in lipstick / mom whispering, on her own
shot("c5", "salaEscura", "lucas", "front", "nervous", {"esp": O("espelho", 540, 1180, 1.1)}, frame=BODY)
shot("c5+2.0", "salaEscura", "mae", "q64", "calm", {**LAMP, "esp": O("espelho", 540, 1180, 1.1)}, [B("+0.2", "talk", "mae", until="+1.6")], frame=([540, 1150], 2.2))
# L6 mom leaving, from behind on purpose, the street at night (fixed perspective camera); poster + street sign
S.append({"id": f"v{len(S)+1:02d}", "start": "c6", "end": None, "set": "ruaP", "setOptions": {"night": True}, "pacing": False,
  "actors": {"mae": {"x": 540, "facing": "left", "view": "back", "emotion": "calm", "scale": 1.3}},
  "objects": {"placa": {"kind": "sign", "x": 0, "y": 1600, "label": "R. SEIS SETE|67", "z": 1}, "cart": {"kind": "cartaz", "x": 0, "y": 1600, "z": 1}},
  "persp": {"world": "street", "fov": 60, "cam": [[0, 0, 900, 560, 880], [4.1, 0, 900, 560, 880]],
            "actors": {"mae": {"scale": 1.3, "path": [[0, 0, 1700], [4.1, 0, 2600]]}},
            "objects": {"placa": {"X": -620, "Y": 0, "Z": 2100, "scale": 1.0}, "cart": {"X": 640, "Y": 300, "Z": 2300, "scale": 1.1}}},
  "beats": [B("+0", "grade", grade="petroleo", until="end", opacity=0.3), sfx("+0", "syn_whoosh", 0.15), B("+0", "clip", "mae", clip="walk", until="c7")],
  "camera": [{"at": "+0", "move": "cut", "target": [540, 960], "zoom": 1.0, "hold": True}]})
# L7 20:50, the chair beside Lucas waiting
shot("c7", "salaEscura", "lucas", "front", "nervous", {**CLOCK("20:50", 700), "cad": O("cadeira", 860, 1610, 1.0, z=-0.5), **LAMP}, frame=HALF)
# L8 his mouth rehearsing / the feet shadow under the door
shot("c8", "salaEscura", "lucas", "front", "nervous", LAMP, talk("+0", "+1.6"), frame=HEAD(3.8), push=1.06)
shot("c8+1.9", "corredor", "lucas", "back", "nervous", DOOR(), frame=([540, 1200], 1.6))
# L9 20:58 red above the door, three knocks, flash
shot("c9", "corredor", "lucas", "front", "scared", {**DOOR(), **CLOCK("20:58!", 860)}, [*knock("c9:7")], frame=HALF)
# L10 the ear against the door
shot("c10", "corredor", "lucas", "profile", "scared", DOOR(), frame=HEAD(3.2), push=1.06)
# L11 the hand only holding the knob / "qual é a senha?"
shot("c11", "corredor", None, "", "", {"knob": O("macaneta", 540, 1450, 1.0, z=4, label="mao")}, frame=([540, 1200], 2.0))
shot("c11:3", "corredor", "lucas", "front", "scared", DOOR(), talk("+0", "c11.end"), frame=HEAD(3.6))
# L12 silence; the feet shadow, Lucas from behind on purpose
shot("c12", "corredor", "lucas", "back", "scared", DOOR(), frame=([540, 1200], 1.6))
shot("c12+1.6", "corredor", "lucas", "front", "scared", DOOR(), frame=HEAD(3.4), push=1.07)
# L13 mom's key on the side table in front of Lucas / his wide eyes
shot("c13", "salaEscura", "lucas", "front", "scared", {"mesa": O("mesinha", 540, 1700, 1.3, z=4), "chave": O("chave", 540, 1360, 1.4, z=4.5), **LAMP}, frame=([540, 1250], 1.9))
shot("c13:8", "salaEscura", "lucas", "front", "scared", LAMP, [{"at": "+0.1", "do": "fx", "actor": "lucas", "fx": "wideEyes", "frames": 18}], frame=HEAD(3.8), push=1.07)
# L14 "Eu não abri": Lucas in front of the closed door
shot("c14", "corredor", "lucas", "front", "scared", DOOR(), frame=HALF)
# L15 the siren on the tower, red / the knocks stop
shot("c15", "torreNoite", None, "", "", {"sir": O("sirene", 540, 1700, 1.0)}, [sfx("+0", "syn_siren", 0.7), {"at": "+0.05", "do": "fx", "fx": "flash2"}], frame=([540, 600], 1.4), grade="sirene", gop=0.5)
shot("c15:5", "corredor", "lucas", "front", "scared", DOOR(""), frame=HALF)
# L16 the key turns, a shadow comes in through the door / Lucas
shot("c16", "corredor", None, "", "", {"door": O("porta", 540, 1480, 0.95, label="aberta")}, [sfx("+0.5", "senha_chave", 0.9)], frame=([540, 1150], 1.6))
shot("c16+1.4", "corredor", "lucas", "front", "scared", DOOR(""), frame=HEAD(3.4), push=1.06)
# L17 mom standing, smiling, bluish and cold, alone / Lucas wide-eyed
shot("c17", "salaEscura", "mae", "front", "happy", BOARD, frame=([540, 1250], 1.85), grade="frio", gop=0.55)
shot("c17+2.0", "salaEscura", "lucas", "front", "scared", LAMP, [{"at": "+0.1", "do": "fx", "actor": "lucas", "fx": "wideEyes", "frames": 18}], frame=HEAD(3.8), push=1.07)
# L18 mom from behind on purpose, in front of the board, whispering; a red glint 0.3 s
shot("c18", "salaEscura", "mae", "back", "calm", {**BOARD, "eyes": O("olhosVermelhos", 540, 1120, 1.0, z=6, hidden=True)},
     [B("c18:9", "obj", object="eyes", opacity=1, dur=0.02), B("c18:9+0.3", "obj", object="eyes", opacity=0, dur=0.02), sfx("c18:9", "senha_stinger", 0.35)], frame=([540, 1150], 1.75))
# L19 Lucas watching, slow push-in
shot("c19", "salaEscura", "lucas", "q64", "scared", {**LAMP, **CLOCK("21:01", 760)}, frame=HALF, push=1.08)
# L20 the forearm with MÃE and a tear / Lucas
shot("c20", "salaEscura", None, "", "", {"arm": O("braco", 540, 1260, 0.75, z=4, label="MÃE|tear")}, frame=([540, 1200], 1.9))
shot("c20:7", "salaEscura", "lucas", "front", "teary", LAMP, [{"at": "+0.1", "do": "fx", "actor": "lucas", "fx": "tears"}], frame=HEAD(3.6), push=1.06)
# L21 Lucas to camera, the door behind; three knocks; hard cut
shot("c21", "corredor", "lucas", "front", "scared", DOOR(), [sfx("c21.end-0.3", "senha_batidas", 0.95)], frame=HEAD(3.2), push=1.06)

for i, sc in enumerate(S): sc["end"] = S[i + 1]["start"] if i + 1 < len(S) else "end"
d = {"episode": "ep06-a-senha", "title": "A Senha", "fps": 30, "narration": "narracao.mp3", "subtitles": "narracao.srt", "words": "palavras.json",
     "music": [{"file": "musica.wav", "from": 0, "to": "end", "volume": 0.13, "duck": 0.6, "fadeIn": 0, "fadeOut": 0.05}],
     "ambience": [{"file": "../../assets/sfx/amb_noite.wav", "from": 0, "to": "end", "volume": 0.05, "loop": True}],
     "captions": {"enabled": True, "style": {"maxWords": 4, "minWords": 2}}, "scenes": S}
json.dump(d, open('roteiro.json', 'w'), ensure_ascii=False, indent=1)
print(len(S), "shots")
