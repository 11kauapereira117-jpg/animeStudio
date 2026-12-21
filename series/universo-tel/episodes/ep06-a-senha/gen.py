# EP06 "A Senha": 21 narration lines. Dark teal + black, vignette, one warm lamp. Shots ~2 s, wides <= 1 s.
import json
def B(at, do, actor=None, **k):
    b = {"at": at, "do": do, **k}
    if actor: b["actor"] = actor
    return b
def sfx(at, s, v=0.7): return {"at": at, "do": "sfx", "sound": s, "volume": v}
def cut(at, tgt, z, **k): return {"at": at, "move": "cut", "target": tgt, "zoom": z, **k}
def push(at, tgt, z, mv="discovery"): return {"at": at, "move": mv, "target": tgt, "zoom": z}
def shake(at, a=0.4, f=10): return {"at": at, "shake": a, "frames": f}
def O(kind, x, y=1600, scale=1.0, z=3, label=None, hidden=False, **k):
    o = {"kind": kind, "x": x, "y": y, "scale": scale, "z": z, **k}
    if label is not None: o["label"] = label
    if hidden: o["hidden"] = True
    return o
def A(x, facing="right", view="q64", emotion="nervous", scale=1.0, **k): return {"x": x, "facing": facing, "view": view, "emotion": emotion, "scale": scale, **k}
def knocks(at, flash=True):  # three knocks: sound + flash + shake on each
    r = [sfx(at, "senha_batidas", 0.95), sfx(at, "senha_stinger", 0.35)]
    for k in range(3):
        t = f"{at}+{round(k * 0.32, 2)}" if isinstance(at, str) else round(at + k * 0.32, 2)
        if flash: r.append({"at": t, "do": "fx", "fx": "flash2"})
    return r
def knock_cam(at): return [shake(f"{at}+{round(k * 0.32, 2)}" if isinstance(at, str) else round(at + k * 0.32, 2), 0.35, 6) for k in range(3)]
VIG = {"vig": O("vinheta", 540, 1960, 1.0, z=9)}
LAMP = {"lamp": O("abajur", 120, 1600, 1.1, z=-0.5), "glow": O("luzQuente", 300, 1600, 1.4, z=5)}
WALL = {"quadro": O("quadro", 760, 1120, 0.9, z=-1), "ret": O("retrato", 1180, 1120, 0.8, z=-1)}
DOOR = lambda label="", x=540: {"door": O("porta", x, 1462, 0.82, z=-1, label=label)}
S = []
def scene(sid, start, set_, actors, objects, beats, camera, vig=True, grade="petroleo"):
    S.append({"id": sid, "start": start, "end": None, "set": set_, "pacing": False, "actors": actors,
              "objects": {**objects, **(VIG if vig else {})},
              "beats": [B("+0", "grade", grade=grade, until="end", opacity=0.35), sfx("+0", "syn_whoosh", 0.18)] + beats, "camera": camera})

# L1 door at night (perspective hallway), 3 knocks with flash, two feet shadows under it; cut < 1 s to 20:58 red
scene("s01", "start", "corredor", {"lucas": A(300, "right", "back", "scared", scale=1.15)},
      {**DOOR("pes"), "rel": O("relogio", 2000, 1500, 1.0, label="20:58!")},
      [*knocks(0.15), B("+1.8", "clip", "lucas", clip="flinch", dur=0.8), sfx("+3.4", "ep06_respira", 0.5)],
      [cut("+0", [540, 1300], 2.0), *knock_cam(0.15), cut("+0.8", [2000, 1330], 2.6), shake("+0.8", 0.3, 8),
       cut("+1.7", [420, 1200], 1.0), push("+1.8", [420, 1200], 1.15), cut("+3.6", [540, 1440], 3.2), push("+3.7", [540, 1440], 3.45)])
# L2 Lucas close, contained fear, lamp light
scene("s02", "c2", "salaEscura", {"lucas": A(470, "right", "q64", "scared")}, {**LAMP},
      [{"at": "+0.3", "do": "fx", "actor": "lucas", "fx": "sweat", "frames": 40}],
      [cut("+0", "lucas.head", 4.6, offset=[0, 30]), push("+0.1", "lucas.head", 4.9)])
# L3 the hand writing MÃE on the arm, then Lucas to camera (medium)
scene("s03", "c3", "salaEscura", {"lucas": A(540, "right", "front", "calm")},
      {**LAMP, "arm1": O("braco", 540, 1300, 1.1, z=6, label="MÃ|pen"), "arm2": O("braco", 540, 1300, 1.1, z=6.1, label="MÃE|pen", hidden=True)},
      [B("+0.9", "obj", object="arm1", opacity=0, dur=0.02), B("+0.9", "obj", object="arm2", opacity=1, dur=0.02),
       B("c3:3-0.2", "obj", object="arm2", opacity=0, dur=0.02), B("c3:13", "emotion", "lucas", value="sad")],
      [cut("+0", [540, 1290], 2.6), push("+0.1", [540, 1290], 2.75), cut("c3:3-0.2", "lucas", 2.2), cut("c3:13-0.1", "lucas.head", 4.2)])
# L4 the residents' board, slow push-in; the blank photo beside; Pãozin in a frame
scene("s04", "c4", "salaEscura", {"lucas": A(300, "right", "back", "nervous", scale=1.1)}, {**LAMP, **WALL},
      [B("c4:7", "look", "lucas", target=[960, 1050])],
      [cut("+0", [640, 1150], 1.7), push("+0.1", [700, 1050], 2.0), cut("c4:7-0.1", [940, 950], 3.4), push("c4:7", [940, 950], 3.6)])
# L5 the mirror with the password in lipstick; mom's silhouette whispering in Lucas's ear
scene("s05", "c5", "salaEscura", {"lucas": A(480, "right", "q64", "nervous"), "mae": A(700, "left", "q64", "calm")},
      {**LAMP, "esp": O("espelho", 900, 1250, 0.9, z=-1)},
      [B("c5:7", "clip", "mae", clip="talkA", dur=1.5)],
      [cut("+0", [900, 1000], 2.4), cut("c5:5-0.1", [590, 1120], 2.6), push("c5:9", [590, 1120], 2.8)])
# L6 mom leaving, from behind, the street at night in perspective; poster + street sign in the background
S.append({"id": "s06", "start": "c6", "end": None, "set": "ruaP", "setOptions": {"night": True}, "pacing": False,
  "actors": {"mae": {"x": 540, "facing": "left", "view": "back", "emotion": "calm", "scale": 1.3}},
  "objects": {"placa": {"kind": "sign", "x": 0, "y": 1600, "label": "R. SEIS SETE|67", "z": 1}, "cart": {"kind": "cartaz", "x": 0, "y": 1600, "z": 1}},
  "persp": {"world": "street", "fov": 60, "cam": [[0, 0, 700, 600, 860], [2.0, 0, 900, 600, 860], [2.001, 150, 300, 300, 760], [4.1, 150, 420, 300, 760]],
            "actors": {"mae": {"scale": 1.3, "path": [[0, 60, 1500], [4.1, 60, 2900]]}},
            "objects": {"placa": {"X": -700, "Y": 0, "Z": 2300, "scale": 1.0}, "cart": {"X": 760, "Y": 300, "Z": 2600, "scale": 1.1}}},
  "beats": [B("+0", "grade", grade="petroleo", until="end", opacity=0.3), sfx("+0", "syn_whoosh", 0.2), B("+0", "clip", "mae", clip="walk", until="c7")],
  "camera": [{"at": "+0", "move": "cut", "target": [540, 960], "zoom": 1.0, "hold": True}]})
# L7 20:50 in close; the empty chair, Lucas waiting behind it
scene("s07", "c7", "salaEscura", {"lucas": A(860, "left", "q64", "nervous", scale=0.9)},
      {**LAMP, "rel": O("relogio", 2000, 1500, 1.0, label="20:50"), "cad": O("cadeira", 520, 1610, 1.0, z=4)},
      [], [cut("+0", [2000, 1330], 2.6), cut("+0.9", [680, 1250], 1.7), push("+1.0", [680, 1250], 1.85)])
# L8 Lucas's mouth murmuring; the feet shadow still under the door (the clue)
scene("s08", "c8", "salaEscura", {"lucas": A(520, "right", "q64", "nervous")}, {**LAMP},
      [B("+0", "talk", "lucas", until="c8.end-1.0")], [cut("+0", "lucas.head", 5.6, offset=[0, 70]), push("+0.1", "lucas.head", 5.9)])
scene("s08b", "c8.end-1.0", "corredor", {"lucas": A(240, "right", "back", "nervous", scale=1.15)}, {**DOOR("pes")},
      [], [cut("+0", [470, 1420], 2.4)])
# L9 20:58 red, three knocks, flash and shake
scene("s09", "c9", "corredor", {"lucas": A(260, "right", "back", "scared", scale=1.15)}, {**DOOR("pes"), "rel": O("relogio", 2000, 1500, 1.0, label="20:58!")},
      [*knocks("c9:7"), B("c9:7+0.1", "clip", "lucas", clip="flinch", dur=0.6)],
      [cut("+0", [2000, 1330], 2.6), cut("+0.9", [430, 1250], 1.3), *knock_cam("c9:7")])
# L10 Lucas's ear on the door
scene("s10", "c10", "corredor", {"lucas": A(420, "right", "profile", "scared")}, {**DOOR("pes", 640)},
      [{"at": "+0.4", "do": "fx", "actor": "lucas", "fx": "sweat", "frames": 30}],
      [cut("+0", "lucas.head", 4.4, offset=[40, 20]), push("+0.1", "lucas.head", 4.7)])
# L11 the knob with a trembling hand; then the mouth: "qual é a senha?"
scene("s11", "c11", "corredor", {"lucas": A(420, "right", "q64", "scared")},
      {**DOOR("pes", 640), "knob": O("macaneta", 540, 1500, 1.0, z=6, label="mao")},
      [B("c11:3-0.1", "obj", object="knob", opacity=0, dur=0.02), B("c11:3", "talk", "lucas", until="c11.end")],
      [cut("+0", [540, 1260], 2.2), shake("+0.1", 0.15, 20), cut("c11:3-0.1", "lucas.head", 5.4, offset=[0, 70])])
# L12 0.5 s of silence; the feet shadow still under the door
scene("s12", "c12", "corredor", {"lucas": A(240, "right", "back", "scared", scale=1.15)}, {**DOOR("pes")},
      [], [cut("+0", [470, 1420], 2.6), push("+0.2", [470, 1420], 2.9), cut("c12:5-0.1", "lucas", 1.9)])
# L13 mom's key on the side table, close; Lucas wide-eyed
scene("s13", "c13", "salaEscura", {"lucas": A(380, "right", "q64", "scared")},
      {**LAMP, "mesa": O("mesinha", 760, 1610, 1.0, z=2), "chave": O("chave", 760, 1352, 0.9, z=2.5)},
      [B("c13:8", "look", "lucas", target=[760, 1340]), {"at": "c13:8", "do": "fx", "actor": "lucas", "fx": "wideEyes", "frames": 20}, sfx("c13:8", "senha_stinger", 0.3)],
      [cut("+0", "lucas", 2.0), cut("c13:8-0.1", [700, 1330], 3.4), cut("c13:11", "lucas.head", 4.8)])
# L14 Lucas backs away from the door, hand on his chest
scene("s14", "c14", "corredor", {"lucas": A(460, "left", "q64", "scared", scale=1.15)}, {**DOOR("pes")},
      [B("+0", "clip", "lucas", clip="recoil", dur=0.9)], [cut("+0", "lucas", 1.9)])
# L15 the siren on the tower, red flash; the knocks stop
scene("s15", "c15", "torreNoite", {}, {"sir": O("sirene", 540, 1700, 1.0, z=-1)},
      [sfx("+0", "syn_siren", 0.7), sfx("+0", "senha_stinger", 0.35), {"at": "+0.05", "do": "fx", "fx": "flash2"}, B("+0", "grade", grade="sirene", until="c15:5", opacity=0.6)],
      [cut("+0", [540, 500], 1.4), shake("+0.05", 0.3, 12)])
scene("s15b", "c15:5", "corredor", {"lucas": A(260, "right", "back", "scared", scale=1.15)}, {**DOOR("")},
      [], [cut("+0", [430, 1250], 1.3), push("+0.1", [430, 1250], 1.45)])
# L16 the door: the key turns, a shadow comes in
scene("s16", "c16", "corredor", {"lucas": A(240, "right", "back", "scared", scale=1.15)}, {**DOOR(""), "ab": O("porta", 540, 1462, 0.82, z=-0.9, label="aberta", hidden=True)},
      [sfx("c16:6", "senha_chave", 0.9), B("c16:8", "obj", object="ab", opacity=1, dur=0.3)],
      [cut("+0", [540, 1150], 1.6), cut("c16:6-0.1", [580, 1180], 2.6), push("c16:8", [520, 1150], 2.0)])
# L17 mom in silhouette, the hug, her bluish hand in close
scene("s17", "c17", "salaEscura", {"lucas": A(470, "right", "q64", "nervous"), "mae": A(640, "left", "q64", "happy")},
      {**LAMP, "mao": O("maoGelada", 560, 1200, 1.0, z=7, hidden=True)},
      [B("c17:5", "walk", "mae", to=560, dur=0.5), B("c17:5", "walk", "lucas", to=500, dur=0.5),
       B("c17:7", "obj", object="mao", opacity=1, dur=0.05), sfx("c17:7", "senha_stinger", 0.25)],
      [cut("+0", [560, 1150], 1.9), cut("c17:5-0.1", [540, 1100], 2.6), cut("c17:7", [560, 1220], 2.8)])
# L18 mom from behind, in front of the board, whispering; red eye glint 0.3 s
scene("s18", "c18", "salaEscura", {"mae": A(760, "right", "back", "calm"), "lucas": A(120, "right", "q64", "scared", scale=0.9)},
      {**LAMP, **WALL, "eyes": O("olhosVermelhos", 760, 1120, 1.0, z=6, hidden=True)},
      [B("c18:9", "obj", object="eyes", opacity=1, dur=0.02), B("c18:9+0.3", "obj", object="eyes", opacity=0, dur=0.02), sfx("c18:9", "senha_stinger", 0.4)],
      [cut("+0", [700, 1150], 1.9), cut("c18:8-0.1", [760, 1110], 3.6)])
# L19 Lucas watching from afar, slow push-in
scene("s19", "c19", "salaEscura", {"lucas": A(160, "right", "q64", "scared", scale=0.95), "mae": A(900, "left", "back", "calm")},
      {**LAMP, **WALL}, [], [cut("+0", [420, 1250], 1.3), push("+0.1", [300, 1150], 2.0), cut("c19:6", "lucas.head", 4.2), push("c19:6+0.1", "lucas.head", 4.5)])
# L20 the arm with MÃE, a tear
scene("s20", "c20", "salaEscura", {"lucas": A(540, "right", "q64", "teary")},
      {**LAMP, "arm": O("braco", 540, 1300, 1.1, z=6, label="MÃE|tear")},
      [B("c20:7", "obj", object="arm", opacity=0, dur=0.02), {"at": "c20:7", "do": "fx", "actor": "lucas", "fx": "tears"}],
      [cut("+0", [540, 1290], 2.6), push("+0.1", [540, 1290], 2.8), cut("c20:7-0.1", "lucas.head", 4.4)])
# L21 Lucas to camera; the door behind; three knocks; hard cut
scene("s21", "c21", "corredor", {"lucas": A(540, "right", "front", "scared", scale=1.25, y=1750)}, {**DOOR("pes")},
      [*knocks("c21.end+0.05", flash=False)], [cut("+0", "lucas.head", 3.8), push("+0.1", "lucas.head", 4.1)])

for i, sc in enumerate(S): sc["end"] = S[i + 1]["start"] if i + 1 < len(S) else "end"
d = {"episode": "ep06-a-senha", "title": "A Senha", "fps": 30, "narration": "narracao.mp3", "subtitles": "narracao.srt", "words": "palavras.json",
     "music": [{"file": "musica.wav", "from": 0, "to": "end", "volume": 0.13, "duck": 0.6, "fadeIn": 0, "fadeOut": 0.05}],
     "ambience": [{"file": "../../assets/sfx/amb_noite.wav", "from": 0, "to": "end", "volume": 0.05, "loop": True}],
     "captions": {"enabled": True, "style": {"maxWords": 4}}, "acting": "v5", "scenes": S}
json.dump(d, open('roteiro.json', 'w'), ensure_ascii=False, indent=1)
print(len(S), "scenes")
