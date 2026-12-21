# EP05 v2 scenes (director's notes after the first render): bigger cast (global x1.3 in gen.py),
# a cut every ~0.6-2 s, the hook is a real bike chase, the clock says 21:00, and the house scenes
# happen at Lucas's house (set "casa": door + lit window are holes, inside actors use z -3.3).
K = 1.3
INSIDE = -3.3
HOUSE = {"dark": 0.45}

def bike_rig(x0, x1, dur, at="+0", y=1600):
    """Bike + spinning wheels moving with the rider (scale for the x1.3 cast)."""
    bs = 0.62 * K; wx = 170 * bs; by = y + 60 * K; wy = by - 95 * bs
    objs = {"bike": obj("bike", x0 - 10, by, bs, 5), "w1": obj("wheel", x0 - 10 - wx, wy, bs, 5.1), "w2": obj("wheel", x0 - 10 + wx, wy, bs, 5.1)}
    spin = 360 * dur * 2.2
    beats = [B(at, "obj", object="bike", to=[x1 - 10, by], dur=dur, ease="linear"),
             B(at, "obj", object="w1", to=[x1 - 10 - wx, wy], rotation=spin, dur=dur, ease="linear"),
             B(at, "obj", object="w2", to=[x1 - 10 + wx, wy], rotation=spin, dur=dur, ease="linear")]
    return objs, beats

# ================= CENA 01 — GANCHO: perseguição de bike, 6 cortes em 3 s (c1)
_bo, _bb = bike_rig(-200, 1500, 3.2)
s01 = {"id": "s01", "start": "start", "end": "c1.end+0.1", "set": "rua", "setOptions": {"night": True},
 "note": "abre na ação: vampiro corre olhando pra trás, Lucas pedalando com alho; close da roda; o vampiro vira morcego; close do Lucas furioso",
 "actors": {"lucas": {"x": -200, "facing": "right", "view": "q24", "emotion": "angry"},
  "extra201": {"x": 380, "facing": "right", "view": "q24", "emotion": "scared"},
  **crowd({"extra203": 1150, "extra12": 1350}, y=1420, s=0.7, z=-3, emo="surprised")},
 "objects": {"moon": obj("moon", 820, 330, 1.6, -4.6), "g": garlic("lucas"), **_bo,
  "bat": obj("bat", 1250, 1100, 0.8, 6, hidden=True), "puff": obj("smoke", 1250, 1200, 1.0, 6.5, hidden=True)},
 "beats": [sfx("+0", "whoosh_short", 0.8), sfx("+0", "bike_chain", 0.8), sfx("+1.4", "bike_chain", 0.6), SFX_("+0", "speedLines", 96),
  B("+0", "clip", "lucas", clip="bikeRide", until="end"), B("+0", "walk", "lucas", to=1500, dur=3.2, clip="bikeRide"), *_bb,
  run("extra201", "+0", 1250, 1.6), B("+0.1", "look", "extra201", target="lucas"), FX("extra201", "+0.5", "sweat", 20),
  B("+0.6", "clip", "extra201", clip="trip", dur=0.5), B("+1.7", "vanish", "extra201"), show("puff", "+1.7", 0.05), sfx("+1.7", "teleport", 0.8), B("+1.7", "obj", object="puff", scale=1.6, opacity=0, dur=0.6),
  show("bat", "+1.75"), sfx("+1.75", "flap", 0.9), B("+1.75", "obj", object="bat", to=[1900, 450], dur=1.4, arc=-200, ease="easeIn"),
  B("+0.95", "clip", "extra203", clip="scareJump", dur=0.9), B("+1.0", "react", "extra203", name="susto"), B("+1.2", "clip", "extra12", clip="point", dur=1.2), FX("lucas", "+2.3", "anger", 20)],
 "camera": [cam("+0", "track", "lucas.head", 1.7, offset=[0, 330], lag=3),
  cutk("+0.55", "extra201.head", 2.1, offset=[0, 140]),
  cutk("+1.0", "lucas.head", 1.4, offset=[0, 380]),
  cutk("+1.7", [1250, 1050], 1.6), {"at": "+1.7", "shake": 10, "frames": 8},
  cutk("+2.2", "lucas.head", 2.4, offset=[0, 120]),
  keep(cam("+2.7", "track", "lucas.head", 1.5, offset=[0, 300], lag=2))]}

# ================= CENA 02b — EM CASA ANTES DAS 9 (c3-c4) na casa do Lucas
s02b = {"id": "s02b", "start": "s02a.end", "end": "c4.end+0.15", "set": "casa", "setOptions": HOUSE,
 "note": "Lucas chega de bike na frente de casa e faz pose heroica; a mãe abre a janela apontando o relógio 21:00 e grita LUCAS!; música corta; ele murcha e entra",
 "actors": {"lucas": {"x": -350, "facing": "right", "view": "q24", "emotion": "smug"},
  "mae5": {"x": 860, "z": INSIDE, "behindGround": True, "facing": "left", "view": "q24", "emotion": "angry", "hidden": True}},
 "objects": {"g": garlic("lucas"), "broom": {"kind": "broom", "heldBy": "lucas", "z": 4},
  "clock": obj("clock", 1180, 700, 0.0, 6, label="21:00", hidden=True), "nome": word("LUCAS!", 860, 720, 0.8, col="#ffffff")},
 "beats": [walk("lucas", "+0", 420, 0.9), sfx("+0", "bike_chain", 0.6), FX("lucas", "+0", "speedLines", 14), FX("lucas", "+0.9", "dust", 12),
  B("+1.0", "clip", "lucas", clip="pointUp", dur=1.6), FX("lucas", "+1.0", "goldAura", 50), sfx("+1.0", "whoosh_up", 0.6), FX("lucas", "+1.4", "shine"),
  B(9.0, "appear", "mae5", sound=False), sfx(9.0, "door_creak", 0.6), B(9.1, "clip", "mae5", clip="point", dur=1.6), B(9.1, "look", "mae5", target=[1180, 700]),
  *pop("clock", 9.5, 0.75, "ding"),
  sfx(10.3, "record_scratch", 0.9), B(10.35, "react", "lucas", name="vergonha"), FX("lucas", 10.4, "gloom", 30),
  B(11.9, "look", "mae5", target="lucas"), say("mae5", 11.9, 12.4), B(11.9, "clip", "mae5", clip="handsHips", dur=1.0), *pop("nome", 11.95, 0.8, "stamp"),
  FX("mae5", 11.95, "anger", 20), B(11.95, "clip", "lucas", clip="scareJump", dur=0.9), B(12.0, "react", "lucas", name="susto"), {"at": 11.95, "do": "fx", "fx": "focusLines", "frames": 10}],
 "camera": [cam("+0", "track", "lucas.head", 1.6, offset=[0, 280], lag=4),
  cutk("+1.0", "lucas.head", 1.9, offset=[0, 330]),
  cutk(8.4, "lucas.head", 2.3, offset=[0, 140]),
  cutk(9.0, [690, 1050], 1.3), cutk(9.6, [1000, 860], 2.0),
  cutk(10.35, "lucas.head", 2.2, offset=[0, 130]), cutk(11.0, [560, 1100], 1.25),
  keep(cam(11.9, "punch", "mae5.head", 1.9, offset=[0, -30])), cutk(12.4, "lucas.head", 2.3, offset=[0, 120])]}

# ================= CENA 03 — EQUIPAMENTOS (c5-c6): quarto às 21:00, inventário de videogame
CARDS = [("ca", "ALHO|epica|garlic::0.75:-30", 17.0), ("cb", "BICICLETA|comum|wheel::0.55:0", 21.05), ("cc", "VASSOURA|rara|broom::0.35:0", 22.87), ("cd", "ÁGUA BENTA|lendaria|bottle::0.6:0", 24.6)]
GAR = [(170 + 90 * i, 15.97 + 0.22 * i) for i in range(5)]
s03 = {"id": "s03", "start": "s02b.end", "end": "c6.end+0.2", "set": "quarto", "setOptions": {"dark": 0.35, "clock": "21:00"},
 "note": "quarto: crianças com figurinhas (álbum) vs Lucas com fileira de alhos; cartas de raridade pipocam; Lucas mostra cada item; cortes a cada 1-2 s",
 "actors": {"lucas": {"x": 760, "facing": "left", "view": "q24", "emotion": "determined"}},
 "objects": {"g": garlic("lucas"), "bottle": {"kind": "bottle", "heldBy": "lucas", "z": 4, "scale": 0.7, "hidden": True},
  "album": obj("card", 300, 800, 0.0, 9.3, label="FIGURINHAS|comum|photo::0.35:0", hidden=True),
  **{"ga%d" % i: obj("garlic", x, 1180, 0.0, 6, label="0", hidden=True) for i, (x, _) in enumerate(GAR)},
  **{k: obj("card", [290, 790, 290, 790][i], [640, 640, 1080, 1080][i], 0.0, 9.3, label=l, hidden=True) for i, (k, l, _) in enumerate(CARDS)}},
 "beats": [walk("lucas", "+0", 560, 0.8), B("+0.8", "clip", "lucas", clip="present", dur=1.0), sfx("+0", "game_blips", 0.6),
  *pop("album", 14.3, 0.8, "flip"), B(14.4, "react", "lucas", name="desconfianca"), hide("album", 15.6, 0.15),
  B(15.0, "clip", "lucas", clip="crouchDown", dur=0.8), B(15.9, "clip", "lucas", clip="present", dur=1.4), B(15.9, "emotion", "lucas", value="smug"),
  *sum([[show("ga%d" % i, t, 0.05), B(t, "obj", object="ga%d" % i, scale=0.55, dur=0.15, ease="easeOut"), sfx(t, "pop", 0.5)] for i, (_, t) in enumerate(GAR)], []),
  FX("lucas", 17.0, "shine"),
  *[hide("ga%d" % i, 18.5, 0.15) for i in range(len(GAR))],
  B(18.64, "clip", "lucas", clip="handsHips", dur=1.4), FX("lucas", 18.7, "goldAura", 40), sfx(18.64, "whoosh_up", 0.6),
  B(19.9, "clip", "lucas", clip="lookAround", dur=1.2),
  *sum([[show(k, t, 0.06), B(t, "obj", object=k, scale=0.85, dur=0.22, ease="easeOut"), sfx(t, "equip", 0.6), SFX_(t, "focusLines", 8)] for k, _, t in CARDS], []),
  B(21.2, "clip", "lucas", clip="pointUp", dur=1.2), B(22.9, "clip", "lucas", clip="cheer", dur=1.0),
  show("bottle", 24.5, 0.1), B(24.6, "clip", "lucas", clip="offerItem", dur=1.0), FX("lucas", 24.7, "shine")],
 "camera": [cutk("+0", [560, 1050], 1.45), cutk(13.0, "lucas.head", 2.0, offset=[0, 200]), cutk(14.3, [430, 950], 1.4),
  cutk(15.9, "lucas.head", 1.9, offset=[0, 260]), cutk(16.9, [400, 1100], 1.5), cutk(18.64, "lucas.head", 1.6, offset=[0, 330]),
  cutk(19.9, [540, 1000], 1.4), cutk(21.6, "lucas.head", 2.1, offset=[0, 180]), cutk(22.87, [540, 1000], 1.4),
  cutk(23.8, "lucas.head", 1.8, offset=[0, 260]), cutk(24.6, "lucas.hand", 2.2)]}

s03b = {"id": "s03b", "start": "s03.end", "end": "c7.end+0.2", "set": "cozinha", "setOptions": {"dark": 0.45},
 "note": "corte seco: a mãe enchendo a MESMA garrafa na torneira, revira os olhos e balança a cabeça",
 "actors": {"mae5": {"x": 620, "facing": "left", "view": "q24", "emotion": "annoyed"}},
 "objects": {"bottle": {"kind": "bottle", "heldBy": "mae5", "z": 4, "scale": 0.7}},
 "beats": [sfx("+0", "plip", 0.7), sfx("+0.3", "plip", 0.6), sfx("+0.6", "plip", 0.6), B("+0", "clip", "mae5", clip="drink", dur=0.9),
  B(26.6, "look", "mae5", target=[540, 700]), B(26.8, "clip", "mae5", clip="shrug", dur=1.0), B(27.6, "clip", "mae5", clip="facepalm", dur=1.0), FX("mae5", 27.6, "sweat", 20)],
 "camera": [cutk("+0", "mae5.hand", 2.1), cutk(26.6, "mae5.head", 1.9, offset=[0, 180]), cutk(27.6, [620, 1000], 1.4)]}

# ================= CENA 05 — O VAMPIRO NA PORTA (c13-c18): Antônio FORA da porta, Lucas DENTRO na janela
s05 = {"id": "s05", "start": "s04.end", "end": "c18.end+0.3", "set": "casa", "setOptions": HOUSE,
 "note": "seu Antônio chega na porta (fora); a barreira acende; Lucas provoca de dentro da janela; time-lapse 21:00 -> 23:00; a mãe surge atrás do Lucas e convida; barreira some; Lucas dispara casa adentro",
 "actors": {"antonio": {"x": -450, "facing": "right", "view": "q24", "emotion": "happy", "z": 0.5},
  "lucas": {"x": 860, "z": INSIDE, "behindGround": True, "facing": "left", "view": "q24", "emotion": "smug"},
  "mae5": {"x": 1010, "z": INSIDE - 0.1, "behindGround": True, "facing": "left", "view": "q24", "emotion": "happy", "hidden": True}},
 "objects": {"barrier": obj("barrier", 330, 1680, 1.15, 6, hidden=True), "g": garlic("lucas"),
  "c21": obj("clock", 540, 560, 0.0, 9.2, label="21:00", hidden=True), "c23": obj("clock", 540, 560, 0.0, 9.25, label="23:00", hidden=True),
  "t2h": word("2 HORAS DEPOIS", 540, 380, 1.0), "moon": obj("moon", 200, 330, 1.2, -4.55),
  "cup": {"kind": "cup", "heldBy": "mae5", "z": 4, "hidden": True}},
 "beats": [walk("antonio", "+0", 250, 2.4), *[sfx("+%.1f" % (0.4 * i), "step", 0.45) for i in range(6)], B(44.6, "clip", "antonio", clip="wave", dur=0.8),
  sfx(45.8, "doorbell", 0.8), B(45.9, "look", "antonio", target="lucas"),
  B(46.7, "look", "lucas", target="antonio"), B(46.8, "react", "lucas", name="desconfianca"),
  walk("antonio", 47.8, 330, 0.3), show("barrier", 48.05, 0.05), sfx(48.05, "barrier", 0.9), FX("antonio", 48.1, "shock", 12), B(48.15, "react", "antonio", name="indignado"),
  walk("antonio", 48.4, 230, 0.25), hide("barrier", 48.6, 0.25),
  B(49.0, "clip", "antonio", clip="offerItem", dur=0.8), show("barrier", 49.3, 0.05), sfx(49.3, "barrier", 0.9), FX("antonio", 49.35, "shock", 12), hide("barrier", 49.8, 0.3),
  B(50.0, "clip", "lucas", clip="handsHips", dur=1.6), B(50.0, "emotion", "lucas", value="smug"), B(50.3, "clip", "antonio", clip="crossArms", until=55.0), B(50.3, "emotion", "antonio", value="annoyed"),
  B(51.3, "clip", "lucas", clip="pointLaugh", dur=1.4), sfx(51.5, "kids_laugh", 0.5), FX("antonio", 51.9, "vein", 20),
  *pop("t2h", 52.7, 1.0, "whoosh_up"), *pop("c21", 52.7, 0.7, None), B(52.7, "obj", object="moon", to=[880, 300], dur=1.3, arc=-160, ease="easeInOut"),
  hide("c21", 53.3, 0.05), show("c23", 53.3, 0.05), sfx(53.3, "ding", 0.6), hide("t2h", 54.0, 0.2), hide("c23", 54.0, 0.2),
  B(54.0, "clip", "lucas", clip="pointLaugh", dur=1.2), B(54.0, "emotion", "antonio", value="sad"), FX("antonio", 54.2, "gloom", 30),
  B(56.2, "appear", "mae5", sound=False), show("cup", 56.2), sfx(56.3, "step", 0.5),
  say("mae5", 57.74, 63.06), B(57.8, "clip", "mae5", clip="wave", dur=1.4), B(57.8, "look", "mae5", target="antonio"),
  B(58.0, "look", "lucas", target="mae5"), B(58.1, "react", "lucas", name="susto"), FX("lucas", 58.1, "wideEyes", 20),
  B(59.6, "emotion", "antonio", value="joy"), FX("antonio", 59.7, "hearts", 30),
  show("barrier", 61.0), B(61.1, "obj", object="barrier", opacity=0, scale=1.6, dur=0.35), sfx(61.1, "magic", 0.8),
  B(61.3, "clip", "mae5", clip="present", dur=1.2), walk("antonio", 61.5, 330, 0.9), sfx(61.6, "door_creak", 0.6),
  B(62.4, "vanish", "antonio"), B(62.3, "react", "lucas", name="desespero"), FX("lucas", 62.3, "sweat", 30),
  B(63.7, "face", "lucas", dir="right"), run("lucas", 63.8, 1900, 0.9), FX("lucas", 63.8, "dust"), FX("lucas", 63.85, "speedLines", 12), sfx(63.8, "whoosh_short", 0.8),
  B(64.6, "clip", "mae5", clip="shrug", dur=1.0)],
 "camera": [cam("+0", "track", "antonio.head", 1.5, offset=[0, 320], lag=5),
  cutk(45.8, "antonio.head", 2.2, offset=[0, 120]),
  cutk(46.7, "lucas.head", 2.1, offset=[0, 160]),
  cutk(47.7, [560, 1100], 1.2), {"at": 48.05, "shake": 10, "frames": 8},
  cutk(48.6, "antonio.head", 2.3, offset=[0, 120]), cutk(49.2, [330, 1150], 1.5), {"at": 49.3, "shake": 12, "frames": 8},
  cutk(50.0, [600, 1100], 1.2), cutk(51.3, "lucas.head", 2.1, offset=[0, 150]), cutk(51.9, "antonio.head", 2.2, offset=[0, 130]),
  cutk(52.7, [540, 1000], 1.1), cutk(54.0, "lucas.head", 2.0, offset=[0, 170]), cutk(54.8, "antonio.head", 2.0, offset=[0, 150]),
  cutk(56.2, [930, 1050], 1.6), cutk(57.74, "mae5.head", 2.2, offset=[0, 120]), cutk(59.5, "antonio.head", 2.2, offset=[0, 130]),
  cutk(60.6, [600, 1100], 1.2), cutk(62.3, "lucas.head", 2.3, offset=[0, 110]),
  cutk(63.7, [900, 1100], 1.3), cutk(64.6, "mae5.head", 1.9, offset=[0, 180])]}
