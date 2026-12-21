# EP06 "O Presente": 25 narration lines → 26 scenes. Moods: C comedy (warm red/gold), S suspense
# (dark blue + vignette), A action (orange). Average shot ~2 s, wide shots ≤ 1 s, first cut < 1 s.
import json, subprocess, re
srt = open('narracao.srt').read().strip().split('\n\n')
T = []
for b in srt:
    a, z = re.findall(r'(\d+):(\d+):(\d+),(\d+)', b.split('\n')[1])
    f = lambda m: int(m[0])*3600+int(m[1])*60+int(m[2])+int(m[3])/1000
    T.append((f(a), f(z)))
MOOD = "A S C C S S S S S C C A A A C A C A A A C C C S S".split()
moods = []
for i, m in enumerate(MOOD):
    a = T[i][0] if i else 0; b = T[i+1][0] if i < 24 else T[i][1] + 1.2
    if moods and moods[-1][2] == m: moods[-1][1] = b
    else: moods.append([a, b, m])
subprocess.run(['npx', 'tsx', 'audio.ts', json.dumps(moods)], check=True)
W = json.load(open('/tmp/claude-0/s/955142155581/scratchpad/wh.json'))
lines_txt = [b.split('\n', 2)[2] for b in srt]
out = []
for k, (a, z) in enumerate(T):
    ws = [w for w in W if a - 0.05 <= w['start'] < z + 0.05]
    sw = lines_txt[k].split()
    if len(ws) == len(sw): out += [{"word": t, "start": w['start'], "end": w['end']} for t, w in zip(sw, ws)]
    else:  # spread by letters over the voiced span of the line
        L = sum(len(t) + 2 for t in sw); t0 = ws[0]['start'] if ws else a; t1 = ws[-1]['end'] if ws else z; c = 0
        for t in sw:
            s0 = t0 + (t1 - t0) * c / L; c += len(t) + 2; out.append({"word": t, "start": round(s0, 2), "end": round(t0 + (t1 - t0) * c / L, 2)})
json.dump(out, open('palavras.json', 'w'), ensure_ascii=False, indent=0)
GR = {"C": "natalC", "S": "natalS", "A": "natalA"}

def B(at, do, actor=None, **k):
    b = {"at": at, "do": do, **k}
    if actor: b["actor"] = actor
    return b
def sfx(at, s, v=0.7): return {"at": at, "do": "sfx", "sound": s, "volume": v}
def take(at, actor, name, pop=True):
    r = [B(at, "react", actor, name=name), {"at": at, "do": "fx", "fx": "flash2"}]
    return r + ([sfx(at, "syn_pop", 0.6)] if pop else [])
def cut(at, tgt, z, mv="cut", **k): return {"at": at, "move": mv, "target": tgt, "zoom": z, **k}
def push(at, tgt, z): return {"at": at, "move": "punch", "target": tgt, "zoom": z}
def breathe(obj, t0, t1, amp=0.07, base=1.0, per=0.9):
    r, t, up = [], t0, True
    while t < t1:
        r.append(B(f"+{round(t, 2)}", "obj", object=obj, scale=round(base*(1+amp) if up else base, 3), dur=per/2, ease="easeInOut")); t += per/2; up = not up
    return r
def P(x, y=1600, label="c", scale=1.0, z=3, hidden=False):
    o = {"kind": "presente", "x": x, "y": y, "label": label, "scale": scale, "z": z}
    if hidden: o["hidden"] = True
    return o
def O(kind, x, y=1600, scale=1.0, z=3, label=None, hidden=False, **k):
    o = {"kind": kind, "x": x, "y": y, "scale": scale, "z": z, **k}
    if label is not None: o["label"] = label
    if hidden: o["hidden"] = True
    return o
VIG = {"vig": O("vinheta", 540, 960+1000, 1.0, z=9)}
SALA = {"tree": O("arvore", 1250, 1560, 1.25, z=-1), "plet": O("letreiro", 540, 250, 1.0, z=-3, label="PADARIA PÃO DE ALHO &amp; FILHOS")}

S = []
def scene(sid, n, start, end, set_, mood, actors, objects, beats, camera, vig=None, opts=None):
    vig = (mood == "S") if vig is None else vig
    sc = {"id": sid, "start": start, "end": end, "set": set_, "pacing": False, "note": f"L{n} [{mood}]",
          "actors": actors, "objects": {**objects, **(VIG if vig else {})},
          "beats": [B("+0", "grade", grade=GR[mood], until=end, opacity=0.7 if mood != "S" else 0.75), sfx("+0", "syn_whoosh", 0.22)] + beats,
          "camera": camera}
    if opts: sc["setOptions"] = opts
    S.append(sc)
def A(x, facing="right", view="q64", emotion=None, scale=1.0, **k):
    a = {"x": x, "facing": facing, "view": view, "scale": scale, **k}
    if emotion: a["emotion"] = emotion
    return a

# L1 [A] new hook (0-4 s): extreme close of Gui tearing the paper, red 23:48 blinking, shake, flash;
# the box's mouth closes on him (gulp + whoosh); only the bow is left on the floor
blink = [B(f"+{round(1.0 + k * 0.25, 2)}", "obj", object="rel", opacity=(0 if k % 2 == 0 else 1), dur=0.02) for k in range(4)]
scene("s01", 1, "start", "c2", "padaria", "A", {"menino": A(560, "right", "q64", "scared", scale=0.85)},
      {**SALA, "pg": P(660, 1640, "gap", 1.0), "rel": O("relogio", 1800, 1500, 1.0, label="23:48!"),
       "pb": P(560, 1660, "open", 0.9, hidden=True), "pc": P(560, 1660, "c", 1.5, hidden=True), "laco": O("laco", 560, 1600, 1.0, hidden=True)},
      [sfx(0, "ep06_rasga", 0.9), B("+0", "clip", "menino", clip="flinch", dur=0.8), *take("+0.1", "menino", "olhosSaltando", pop=False),
       *blink, {"at": "+2.0", "do": "fx", "fx": "flash2"},
       B("+2.1", "obj", object="pg", opacity=0, dur=0.02), B("+2.1", "obj", object="pb", opacity=1, dur=0.02), B("+2.1", "obj", object="pb", scale=2.8, dur=0.4, ease="easeOut"),
       B("+2.9", "vanish", "menino", sound=False), B("+2.9", "obj", object="pb", opacity=0, dur=0.02), B("+2.9", "obj", object="pc", opacity=1, dur=0.02),
       sfx("+2.9", "ep06_gulp", 0.9), sfx("+3.0", "syn_whoosh", 0.5), *breathe("pc", 3.0, 4.2, 0.06, 1.5, 0.5),
       B("+4.2", "obj", object="pc", opacity=0, dur=0.05), B("+4.2", "obj", object="laco", opacity=1, dur=0.05)],
      [cut("+0", "menino.head", 2.6), push("+0.05", "menino.head", 2.8), {"at": "+0.1", "shake": 0.35, "frames": 20},
       cut("+0.95", [1800, 1330], 2.6), {"at": "+1.0", "shake": 0.5, "frames": 24},
       cut("+2.05", [560, 1250], 1.15), {"at": "+2.9", "shake": 0.6, "frames": 10},
       cut("+3.6", [560, 1480], 2.4), cut("+4.2", [560, 1540], 2.0), push("+4.3", [560, 1540], 2.15)])
# L2 [S] the bow alone on the floor; a silhouette fading away
scene("s02", 2, "c2", "c3", "rua", "S", {"extra05": A(900, "right", "back", scale=1.0)},
      {"laco": O("laco", 540, 1590, 1.2), "pz": O("paozin", -400, 1600, 0.6)},
      [B("+0", "walk", "extra05", to=1500, dur=3.0), B("+3.0", "vanish", "extra05", sound=False)],
      [cut("+0", [560, 1520], 2.2), push("+0.2", [560, 1520], 2.35), cut("+2.0", [1150, 1300], 1.0), cut("+2.9", [560, 1540], 2.6)])
# L3 [C] Lucas to camera (take), Gui beside with a goofy smile
scene("s03", 3, "c3", "c3.end", "padaria", "C",
      {"lucas": A(460, "right", "front", "neutral"), "menino": A(720, "left", "q64", "happy", scale=0.85)},
      {**SALA},
      [*take("+0.15", "lucas", "olharCamera"), B("c3:8", "emotion", "menino", value="happy"), *take("c3:8", "menino", "sorrisoSemGraca", pop=False)],
      [cut("+0", "lucas.head", 2.6), push("+0.15", "lucas.head", 2.8), cut("c3:8-0.25", "menino.head", 2.2), push("c3:8", "menino.head", 2.35)])
# L4 [C] mãe with the panettone, the baker with garlic bread, clock 23:00; sign + poster behind, Pãozin hidden
scene("s04", 4, "c4", "c4.end", "padaria", "C",
      {"mae": A(380, "right", "q64", "happy"), "padeiro": A(820, "left", "q64", "happy")},
      {**SALA, "pan": O("panetone", 380, 1300, 0.7, heldBy="mae", z=4), "pa": O("paoAlho", 820, 1300, 0.6, heldBy="padeiro", z=4),
       "cart": O("cartaz", 60, 1180, 0.9, z=-1), "rel": O("relogio", 1500, 900, 1.0, z=-1, label="23:00"), "pz": O("paozin", 1180, 1610, 0.45, z=-1)},
      [B("+0.2", "clip", "mae", clip="offerItem", dur=1.2), B("c4:9", "clip", "padeiro", clip="offerItem", dur=1.2)],
      [cut("+0", "mae", 1.55), cut("c4:9-0.2", "padeiro", 1.55), cut("c4:15", [1500, 730], 2.6), push("c4:15+0.1", [1500, 730], 2.8)])
# L5 [S] the tree with boxes under it; close of a breathing box, slow zoom
scene("s05", 5, "c5", "c5.end", "padaria", "S", {},
      {**SALA, "p1": P(1080, 1620, "c", 0.9), "p2": P(1300, 1640, "c", 1.1), "p3": P(1500, 1610, "c", 0.8), "pl": P(540, 1650, "c", 1.4)},
      [*breathe("pl", 0, 4.8, 0.07, 1.4, 1.1), *breathe("p2", 0.3, 4.8, 0.05, 1.1, 1.0), sfx("c5:10", "ep06_respira", 0.7)],
      [cut("+0", [1250, 1150], 1.0), cut("+0.9", [1250, 1450], 1.8), cut("c5:10-0.1", [540, 1450], 2.4), {"at": "c5:10", "move": "discovery", "target": [540, 1470], "zoom": 3.0}])
# L6 [S] Lucas suspicious close, then the box really breathes
scene("s06", 6, "c6", "c6.end", "padaria", "S", {"lucas": A(500, "right", "q64", "desconfianca")},
      {**SALA, "pl": P(860, 1650, "c", 1.3)},
      [*take("+0.1", "lucas", "julgamento", pop=False), *breathe("pl", 0, 2.6, 0.09, 1.3, 0.8)],
      [cut("+0", "lucas.head", 2.7), push("+0.1", "lucas.head", 2.9), cut("c6:6-0.1", [860, 1470], 2.6)])
# L7 [S] clock 23:20, then Lucas's box opening its eyes
scene("s07", 7, "c7", "c7.end", "padaria", "S", {},
      {**SALA, "rel": O("relogio", 1500, 900, 1.0, z=-1, label="23:20"), "pc": P(540, 1650, "c", 1.5), "pe": P(540, 1650, "eye", 1.5, hidden=True)},
      [B("c7:6", "obj", object="pc", opacity=0, dur=0.05), B("c7:6", "obj", object="pe", opacity=1, dur=0.05), sfx("c7:6", "syn_pop", 0.4)],
      [cut("+0", [1500, 730], 2.6), cut("c7:5", [540, 1480], 2.8), push("c7:6", [540, 1480], 3.0)])
# L8 [S] the box's mouth whispering in close; Lucas sweating
scene("s08", 8, "c8", "c8.end", "padaria", "S", {"lucas": A(380, "right", "q64", "susto")},
      {**SALA, "pm": P(820, 1650, "mouth", 1.4)},
      [*breathe("pm", 0, 2.6, 0.04, 1.4, 0.3), *take("c8:5", "lucas", "suorJorrando", pop=False)],
      [cut("+0", [820, 1520], 3.0), cut("c8:5-0.1", "lucas.head", 2.7), push("c8:5", "lucas.head", 2.9)])
# L9 [S] the finger on the bow, then wide eyes
scene("s09", 9, "c9", "c9.end", "padaria", "S", {"lucas": A(420, "right", "q64", "susto")},
      {**SALA, "pc": P(720, 1650, "c", 1.4)},
      [B("+0", "clip", "lucas", clip="offerItem", dur=1.4), *take("c9:6", "lucas", "olhosSaltando")],
      [cut("+0", [700, 1410], 3.4), push("+0.2", [700, 1410], 3.6), cut("c9:6-0.1", "lucas.head", 3.0), push("c9:6", "lucas.head", 3.2)])
# L10 [C] mãe at the kitchen door shouting (pop + push-in)…
scene("s10", 10, "c10", "c10:9", "cozinha", "C", {"mae": A(540, "right", "front", "raiva")},
      {}, [*take("c10:6", "mae", "indignado"), {"at": "c10:6", "do": "fx", "actor": "mae", "fx": "anger", "frames": 30}],
      [cut("+0", "mae", 1.5), cut("c10:6-0.15", "mae.head", 2.2), push("c10:6", "mae.head", 2.4)])
# …and Lucas lets go with an exaggerated fright
scene("s10b", 10, "c10:9", "c10.end", "padaria", "C", {"lucas": A(500, "right", "q64", "susto")},
      {**SALA, "pc": P(800, 1650, "c", 1.3)}, [*take("+0.05", "lucas", "sustoPulo")],
      [cut("+0", "lucas", 1.5), push("+0.05", "lucas", 1.62)])
# L11 [C] Gui from behind, humming, box in his lap; Pãozin hidden
scene("s11", 11, "c11", "c11.end", "padaria", "C", {"menino": A(700, "right", "back", "happy", scale=0.85)},
      {**SALA, "pg": P(760, 1440, "c", 0.6, z=4), "pz": O("paozin", 300, 1610, 0.45, z=-1)},
      [B("+0", "clip", "menino", clip="weightShift", dur=1.8), {"at": "c11:5", "do": "fx", "actor": "menino", "fx": "hearts", "frames": 30}],
      [cut("+0", [700, 1250], 1.0), cut("+0.9", "menino", 1.7)])
# L12 [A] clock 23:48 red close, paper tearing, flash
scene("s12", 12, "c12", "c12.end", "padaria", "A", {"menino": A(620, "right", "q64", "happy", scale=0.85)},
      {**SALA, "rel": O("relogio", 1500, 900, 1.0, z=-1, label="23:48!"), "pg": P(760, 1640, "gap", 1.1)},
      [sfx("c12:6", "ep06_rasga", 0.9), *take("c12:7", "menino", "olhosSaltando", pop=False), {"at": "c12:7", "do": "fx", "fx": "bgRed", "frames": 20}],
      [cut("+0", [1500, 730], 2.8), push("+0.1", [1500, 730], 3.0), cut("c12:6-0.1", [740, 1470], 2.5)])
# L13 [A] dark room, Gui in silhouette, the giant mouth opening, red rim
scene("s13", 13, "c13", "c13.end", "padaria", "A", {"menino": A(540, "right", "back", "susto", scale=0.85)},
      {**SALA, "rim": O("rimVermelho", 640, 1650, 1.6, z=2), "pb": O("presente", 640, 1660, 0.8, label="open", z=2.5), **VIG},
      [{"at": "+0", "do": "fx", "fx": "bgDark", "frames": 80}, B("c13:7", "obj", object="pb", scale=2.6, dur=0.6, ease="easeOut"),
       sfx("c13:7", "syn_boom", 0.6)],
      [cut("+0", [600, 1150], 1.0), cut("+0.9", [600, 1100], 1.3), {"at": "c13:7", "shake": 0.5, "frames": 18}])
# L14 [A] double clock 23:48 → 00:00; Lucas counting on his fingers
scene("s14", 14, "c14", "c14.end", "padaria", "A", {"lucas": A(500, "right", "front", "desespero")},
      {**SALA, "rel2": O("relogio", 540, 2600, 1.0, z=5, label="23:48|00:00")},
      [B("c14:7", "clip", "lucas", clip="scratchHead", dur=1.4), {"at": "c14:7", "do": "fx", "actor": "lucas", "fx": "sweat", "frames": 30}],
      [cut("+0", [540, 2400], 1.55), cut("c14:7-0.1", "lucas.head", 2.6), push("c14:7", "lucas.head", 2.8)])
# L15 [C] Lucas with the idea bulb, crazy face
scene("s15", 15, "c15", "c15.end", "padaria", "C", {"lucas": A(540, "right", "front", "alegria")},
      {**SALA}, [{"at": "c15:5", "do": "fx", "actor": "lucas", "fx": "bulb", "frames": 40}, *take("c15:6", "lucas", "olhosEspiral")],
      [cut("+0", "lucas", 1.6), cut("c15:6-0.15", "lucas.head", 2.6), push("c15:6", "lucas.head", 2.8)])
# L16 [A] Lucas running with the broom, perspective camera going down the street
S.append({"id": "s16", "start": "c16", "end": "c16.end", "set": "ruaP", "setOptions": {"night": True}, "pacing": False, "note": "L16 [A]",
  "actors": {"lucas": {"x": 540, "facing": "left", "view": "q24", "emotion": "determined", "scale": 1.3}},
  "objects": {"broom": {"kind": "broom", "heldBy": "lucas", "z": 4}},
  "persp": {"world": "street", "fov": 60, "cam": [[0, 40, 1200, 700, 820], [1.8, 40, 2900, 420, 820]],
            "actors": {"lucas": {"scale": 1.3, "path": [[0, 40, 2200], [1.8, 40, 4000]]}}},
  "beats": [B("+0", "grade", grade="natalA", until="c16.end", opacity=0.8), sfx("+0", "syn_whoosh", 0.4), B("+0", "clip", "lucas", clip="run", until="c16.end")],
  "camera": [{"at": "+0", "move": "cut", "target": [540, 960], "zoom": 1.0, "hold": True}]})
# L17 [C] the street in pyjamas hugging closed boxes; vampire extras; street sign; Pãozin hidden
crowd = {"extra11": A(120, "right", "q64", "susto", scale=0.9), "extra22": A(380, "right", "front", "desespero", scale=0.9),
         "maeVamp": A(700, "left", "q64", "susto", scale=0.95), "extra31": A(960, "left", "q64", "desespero", scale=0.9), "extra40": A(1250, "left", "front", "susto", scale=0.9)}
objs17 = {f"b{i}": P(x, 1330, "c", 0.55, z=4) for i, x in enumerate([120, 380, 700, 960, 1250])}
objs17.update({"placa": O("sign", 1500, 1600, 0.7, z=-1, label="R. SEIS SETE|67"), "pz": O("paozin", 1660, 1610, 0.4, z=-1)})
for i, (k, a) in enumerate(crowd.items()): objs17[f"b{i}"]["heldBy"] = k; objs17[f"b{i}"]["anchor"] = "hand"
scene("s17", 17, "c17", "c17.end", "rua", "C", crowd, objs17,
      [*take("c17:9", "maeVamp", "olharCamera", pop=False)],
      [cut("+0", [700, 1250], 1.0), cut("+0.9", [500, 1250], 1.5), cut("c17:9-0.1", "maeVamp.head", 2.4), push("c17:9", "maeVamp.head", 2.55)])
# L18 [A] the tower, tilt from the bottom up, 23:51 in close…
scene("s18", 18, "c18", "c18:11", "pracaTorre", "A", {},
      {"torre": O("torre", 540, 1600, 1.0, z=-1, label="23:51"), "arv": O("arvore", 1150, 1640, 1.2, z=4)},
      [], [cut("+0", [540, 1300], 1.6), {"at": "+0.15", "move": "track", "target": [540, 600], "zoom": 1.6}, cut("c18:7", [540, 380], 2.6), push("c18:8", [540, 380], 2.8)])
# …the 112 steps in perspective
scene("s18b", 18, "c18:11", "c18.end", "escadaTorre", "A", {"lucas": A(540, "right", "back", "determined", scale=0.9)},
      {"broom": {"kind": "broom", "heldBy": "lucas", "z": 4}},
      [B("+0", "clip", "lucas", clip="run", until="c18.end"), {"at": "+0", "do": "fx", "fx": "speedLines", "frames": 30}],
      [cut("+0", [540, 900], 1.0), cut("+0.95", "lucas", 1.6)])
# L19 [A] Lucas hanging from the broom pushing the hand; 23:58, 23:59
scene("s19", 19, "c19", "c19.end", "pracaTorre", "A", {"lucas": A(700, "left", "q64", "desespero", scale=0.45, y=560)},
      {"torre": O("torre", 540, 1600, 1.0, z=-1, label="23:51"), "broom": {"kind": "broom", "heldBy": "lucas", "z": 4},
       "r58": O("relogio", 540, 2700, 1.0, z=6, label="23:58"), "r59": O("relogio", 540, 2700, 1.0, z=6.1, label="23:59!", hidden=True)},
      [B("+0", "clip", "lucas", clip="push", dur=1.6), sfx("c19:6", "syn_ding", 0.4), B("c19:9", "obj", object="r58", opacity=0, dur=0.05), B("c19:9", "obj", object="r59", opacity=1, dur=0.05)],
      [cut("+0", [600, 450], 2.0), cut("c19:6-0.1", [540, 2530], 2.6), push("c19:9", [540, 2530], 2.85)])
# L20 [A] the bell in close ×12, white flash, camera shaking
scene("s20", 20, "c20", "c20.end", "ceuNoite", "A", {}, {"sino": O("sino", 540, 1300, 1.4)},
      [sfx("+0.2", "ep06_sino12", 0.8), {"at": "+0.2", "do": "fx", "fx": "flash2"}, {"at": "c20:6", "do": "fx", "fx": "flash2"}],
      [cut("+0", [540, 1060], 2.4), {"at": "+0.2", "shake": 0.4, "frames": 50}, cut("c20:6-0.05", [540, 1100], 1.6), {"at": "c20:6", "shake": 0.6, "frames": 20}])
# L21 [C] the box yawns and spits Gui out, covered in glitter, plim
scene("s21", 21, "c21", "c21.end", "padaria", "C", {"menino": A(760, "left", "front", "susto", scale=0.85, hidden=True)},
      {**SALA, "pb": P(500, 1660, "open", 1.6), "py": P(500, 1660, "yawn", 1.6, hidden=True), "gl": O("glitter", 760, 1600, 1.2, z=6, hidden=True)},
      [B("c21:7", "obj", object="pb", opacity=0, dur=0.1), B("c21:7", "obj", object="py", opacity=1, dur=0.1),
       B("c21:10", "appear", "menino", sound=False), B("c21:10", "obj", object="gl", opacity=1, dur=0.1), sfx("c21:10", "ep06_plim", 0.8),
       {"at": "c21:10", "do": "fx", "actor": "menino", "fx": "confetti"}],
      [cut("+0", [500, 1100], 1.0), cut("+0.9", [500, 1400], 2.0), cut("c21:10-0.1", "menino", 1.6)])
# L22 [C] close of the Presente, awkward face, crooked bow
scene("s22", 22, "c22", "c22.end", "padaria", "C", {}, {**SALA, "pa": P(540, 1650, "awk", 1.5)},
      [*take("c22:5", None, "x", pop=False)[1:], sfx("c22:5", "syn_pop", 0.5)],
      [cut("+0", [540, 1480], 2.6), push("c22:5", [540, 1480], 2.8)])
# L23 [C] Lucas happy, Gui crying with socks; the sock with an eye hanging behind
scene("s23", 23, "c23", "c23.end", "padaria", "C",
      {"lucas": A(380, "right", "q64", "alegria"), "menino": A(720, "left", "front", "tristeza", scale=0.85)},
      {**SALA, "meia": O("meia", 1060, 1100, 0.8, z=-1), "ms": O("meia", 720, 1330, 0.35, heldBy="menino", z=4)},
      [B("+0", "emotion", "lucas", value="alegria"), *take("c23:12", "menino", "choro"), {"at": "c23:12", "do": "fx", "actor": "menino", "fx": "cry"}],
      [cut("+0", "lucas.head", 2.3), cut("c23:7-0.1", "menino", 1.6), cut("c23:12-0.1", "menino.head", 2.4), push("c23:12", "menino.head", 2.55)])
# L24 [S] the town clock 12 min fast; blue fade; every box turns its eyes to camera, push-in
boxes24 = {f"q{i}": P(x, y, "side", s, z=3 + i * 0.01) for i, (x, y, s) in enumerate([(160, 1450, 0.6), (420, 1560, 0.8), (700, 1500, 0.7), (960, 1600, 0.9), (300, 1700, 1.0), (820, 1720, 1.1)])}
boxes24.update({f"e{i}": {**v, "label": "eye", "hidden": True} for i, v in enumerate(boxes24.values())})
scene("s24a", 24, "c24", "c24:13", "pracaTorre", "S", {}, {"torre": O("torre", 540, 1600, 1.0, z=-1, label="00:12")},
      [], [cut("+0", [540, 600], 1.9), push("+0.1", [540, 600], 2.1)])
scene("s24b", 24, "c24:13", "c24.end", "ceuNoite", "S", {}, boxes24,
      [{"at": "+0", "do": "fx", "fx": "bgBlue", "frames": 60}] + [B("c24:17", "obj", object=f"q{i}", opacity=0, dur=0.05) for i in range(6)] +
      [B("c24:17", "obj", object=f"e{i}", opacity=1, dur=0.05) for i in range(6)] + [sfx("c24:17", "ep06_respira", 0.6)],
      [cut("+0", [560, 1500], 1.2), {"at": "c24:17", "move": "discovery", "target": [560, 1500], "zoom": 1.45}])
# L25 [S] Lucas to camera; closes on the box winking
scene("s25", 25, "c25", "end", "padaria", "S", {"lucas": A(540, "right", "front", "desconfianca")},
      {**SALA, "pc": P(1500, 1650, "c", 1.4), "pw": P(1500, 1650, "wink", 1.4, hidden=True)},
      [*take("c25:10", "lucas", "olharCamera", pop=False), B("c25:15", "obj", object="pc", opacity=0, dur=0.05), B("c25:15", "obj", object="pw", opacity=1, dur=0.05), sfx("c25:15", "syn_ding", 0.4)],
      [cut("+0", "lucas.head", 2.5), push("c25:10", "lucas.head", 2.7), cut("c25:14", [1500, 1480], 2.7), push("c25:15", [1500, 1480], 2.9)])

EM={"susto":"scared","desespero":"nervous","alegria":"joy","tristeza":"sad","desconfianca":"annoyed","raiva":"angry"}
for i, sc in enumerate(S[:-1]): sc["end"] = S[i+1]["start"]
for sc in S:
    for a in sc["actors"].values():
        if a.get("emotion") in EM: a["emotion"] = EM[a["emotion"]]
    for b in sc["beats"]:
        if b.get("do") == "emotion" and b.get("value") in EM: b["value"] = EM[b["value"]]
for sc in S:  # actor framing: a head close needs ~4.5x, a body medium ~2.3x at this scale
    for c in sc["camera"]:
        t = c.get("target")
        if isinstance(t, str) and t.endswith(".head"): c["zoom"] = round(c["zoom"] * 1.75, 2); c["offset"] = [0, 40]
        elif isinstance(t, str) and "." not in t and ":" not in t: c["zoom"] = round(c["zoom"] * 1.45, 2)
    sc["beats"] = [b for b in sc["beats"] if not (b.get("fx") == "bgBlue")]
for sc in S:  # drop the actor-less react artefacts
    sc["beats"] = [b for b in sc["beats"] if not (b.get("do") == "react" and not b.get("actor"))]
d = {"episode": "ep06-o-presente", "title": "O Presente", "fps": 30, "narration": "narracao.mp3", "subtitles": "narracao.srt", "words": "palavras.json",
     "music": [{"file": "musica.wav", "from": 0, "to": "end", "volume": 0.13, "duck": 0.6, "fadeIn": 0, "fadeOut": 0.8}],
     "ambience": [{"file": "../../assets/sfx/amb_noite.wav", "from": 0, "to": "end", "volume": 0.06, "loop": True}],
     "captions": {"enabled": True, "style": {"maxWords": 4}}, "acting": "v5", "scenes": S}
json.dump(d, open('roteiro.json', 'w'), ensure_ascii=False, indent=1)
print(len(S), "scenes")
