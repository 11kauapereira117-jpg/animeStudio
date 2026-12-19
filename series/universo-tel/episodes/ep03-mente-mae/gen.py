"""EP03 — "Nessa cidade, toda vez que você mente, sua mãe aparece!" (c1-c31) on the narration clock.

Grammar (research/EDITING.md + the EP02 lessons): an event every 2-4 s, cuts motivated by actions,
mood backdrops (red indignation / blue embarrassment / dark suspense / gold glory), one teleport
signature for every mother (mom_tele, big for the grandmother, soft for the reunion), the lie seal
"MENTIRA!" on every liar, short flashbacks, music cuts on the punchlines, a calm reunion.
"""
import json, os, sys
here = os.path.dirname(os.path.abspath(__file__))
M = "../../assets/music/"; S = "../../assets/sfx/"
GUIDE = "--guide" in sys.argv or not os.path.exists(os.path.join(here, "narracao.mp3"))
def mu(f,a,b,v=0.5,fi=0.15,fo=0.3): return {"file":M+f+".wav","from":a,"to":b,"volume":v,"fadeIn":fi,"fadeOut":fo,"loop":True}
def amb(f,a,b,v=0.25): return {"file":S+f+".wav","from":a,"to":b,"volume":v,"fadeIn":0.3,"fadeOut":0.4,"loop":True}
def B(at,do,actor=None,**k):
    d={"at":at,"do":do}
    if actor: d["actor"]=actor
    d.update(k); return d
def sfx(at,s,v=0.8): return B(at,"sfx",sound=s,volume=v)
def cam(at,move,target,zoom,**k): d={"at":at,"move":move,"target":target,"zoom":zoom}; d.update(k); return d
def hold(c): return c
def keep(c): c["hold"]=True; return c
def show(o,at,dur=0.05): return B(at,"obj",object=o,opacity=1,dur=dur)
def hide(o,at,dur=0.05): return B(at,"obj",object=o,opacity=0,dur=dur)
def pop(o,at,s=1.0,snd="bubble_pop"): return [show(o,at,0.08), B(at,"obj",object=o,scale=s,dur=0.18,ease="easeOut")] + ([sfx(at,snd,0.6)] if snd else [])
def say(a,at,until=None): return B(at,"talk",a,**({"until":until} if until else {}))
FX=lambda a,at,fx,fr=12,**k: B(at,"fx",a,fx=fx,frames=fr,**k)
SFX_=lambda at,fx,fr=30: B(at,"fx",fx=fx,frames=fr)

def tele(a, at, kind="mom_tele", v=0.95, props=()):
    """A mother arrives: the poof, coloured smoke, the teleport signature, her props shown with her."""
    return [B(at,"appear",a,sound=False), FX(a,at,"teleSmoke"), FX(a,at,"shock"), sfx(at,kind,v), sfx(at,"whoosh_up",0.4)] + [show(p,at,0.06) for p in props]
def lie(key, at, until):
    """The lie seal over the liar: slams in, holds, goes."""
    return [*pop(key,at,0.9,None), sfx(at,"stamp",0.9), hide(key,until,0.15)]
def stamp(x, y=880): return {"kind":"stamp","x":x,"y":y,"scale":0.3,"z":9.6,"hidden":True}
def think(sc, key, who, x, y, at, until=None, k=1.0, act="alegria", emotion="happy", thinker="tel", zoom=1.45):
    """A thought bubble with the REAL character inside (EP02 rule), not an icon."""
    aid = key + "Fig"
    sc["objects"][key] = {"kind":"thought","label":"vazio","x":x,"y":y,"scale":1.6*k,"z":9,"hidden":True}
    sc["actors"][aid] = {"character":who,"x":x+8*k,"y":y+62*k,"scale":0.42*k,"facing":"left" if x > 540 else "right","view":"q24","emotion":emotion,"z":9.5,"hidden":True,"cam":False,"life":True}
    sc["beats"] += [*pop(key,at,1.6*k), B(at+"+0.06","appear",aid,sound=False), B(at+"+0.3","react",aid,name=act)]
    sc["camera"] = [c for c in sc["camera"] if c.get("at") != at] + [keep(cam(at,"snap",{"mix":[thinker+".head","prop:"+key]},zoom,lag=3))]
    if until: sc["beats"] += [B(until,"vanish",aid), hide(key,until,0.2)]
    return sc

KIDS = {"colegaA":80,"colegaB":470,"colegaC":720,"colegaD":1000}
def kids(face="right"):
    return {k:{"x":x,"y":1330,"scale":0.82,"z":-3,"facing":"left" if x>540 else "right","view":"q24","emotion":"calm"} for k,x in KIDS.items()}
def desks():
    return {"desk"+k[-1]:{"kind":"desk","x":x,"y":1352,"scale":0.82,"z":-2.5} for k,x in KIDS.items()}


# ================= GANCHO (c1) — começa já: três mentiras, três mães, três lugares, em 4 s
def hookScene(i, st, a, b, liar, mom, lx, mx, emo="smug", opts=None):
    sc={"id":"h%d"%i,"start":a,"end":b,"set":st,"dof":True,
     "actors":{liar:{"x":lx,"facing":"right" if lx<mx else "left","view":"q24","emotion":emo},
               mom:{"x":mx,"facing":"left" if lx<mx else "right","view":"q24","emotion":"angry","hidden":True}},
     "objects":{"lie":stamp(lx,1010)},
     "beats":[*lie("lie","+0","+0.35"), *tele(mom,"+0.12"), B("+0.18","react",liar,name="susto"), FX(mom,"+0.2","vein"),
              B("+0.25","clip",mom,clip="point",dur=0.8), FX(liar,"+0.2","faceSweat")],
     "camera":[cam("+0","punch",liar+".head",2.6,offset=[0,40]), cam("+0.12","whip",{"mix":[liar+".head",mom+".head"]},1.75,offset=[0,120]),
               cam("+0.6","snap",mom+".head",2.5,lag=2)]}
    if opts: sc["setOptions"]=opts
    return sc
h0={"id":"h0","start":"start","end":"c1:3-0.05","set":"rua","pacing":False,"dof":True,
 "actors":{"extra66":{"x":540,"facing":"right","view":"q24","emotion":"happy"},
  "extra67":{"x":180,"y":1450,"scale":0.72,"z":-3,"facing":"right","view":"q24","emotion":"calm"},
  "extra68":{"x":900,"y":1450,"scale":0.72,"z":-3,"facing":"left","view":"q24","emotion":"calm"}},
 "beats":[sfx("+0","whoosh_up",0.6), B("+0","walk","extra67",to=420,dur=1.4), B("+0","walk","extra68",to=700,dur=1.4), B("+0.2","clip","extra66",clip="wave",dur=0.8)],
 "camera":[dict(cam("+0","cut","extra66.head",2.6,offset=[0,80]),keepZoom=True), dict(cam("+0.05","reveal",[540,1000],1.0,lag=2,frames=30),keepZoom=True)]}
h1=hookScene(1,"academia","h0.end","c1:7-0.05","extra60","extra61",330,750)
h2=hookScene(2,"restaurante","h1.end","c1.end+0.05","extra62","extra63",750,330,"happy")

# ================= CENA 1 — gancho: a mentira na sala, a mãe de roupão com espuma (c1-c3)
s01={"id":"s01","start":"c1.end+0.05","end":"c3.end+0.25","set":"escola",
 "note":"Tel com o caderno vazio; a professora aponta; 'Minha mãe jogou meu dever fora!'; MENTIRA!; POF: Dona Lia de roupão, espuma e shampoo",
 "actors":{"tel":{"x":330,"facing":"right","view":"q24","emotion":"nervous"},
  "professora":{"x":860,"facing":"left","view":"q24","emotion":{"angry":0.35}},
  "maeBanho":{"x":600,"facing":"left","view":"q24","emotion":"angry","hidden":True},
  **kids()},
 "objects":{"nb":{"kind":"notebook","heldBy":"tel","anchor":"hand"},
  "foam":{"kind":"foam","x":600,"y":1090,"scale":1.0,"z":9,"hidden":True},
  "sh":{"kind":"shampoo","heldBy":"maeBanho","anchor":"hand","hidden":True},
  "lie1":stamp(330), "pencil":{"kind":"pencil","x":740,"y":1168,"scale":0.8,"z":-2.4},
  **desks()},
 "beats":[sfx("+0","whoosh_short",0.5), B("+0","clip","professora",clip="point",dur=1.6), FX("tel","+0.3","faceSweat"),
  B("+0.1","look","tel",target="professora"), B("+0.1","react","tel",name="desespero"),
  say("tel","c2"), B("c2","clip","tel",clip="shrug",dur=0.9), *lie("lie1","c2.end-0.1","c2.end+0.5"),
  B("c2:3","react","professora",name="desconfianca"),
  *tele("maeBanho","c2.end+0.2",props=("foam","sh")),
  B("c2.end+0.25","react","tel",name="susto"), FX("tel","c2.end+0.25","wideEyes",16),
  B("c2.end+0.3","look","colegaA",target="maeBanho"), B("c2.end+0.35","look","colegaB",target="maeBanho"), B("c2.end+0.4","look","colegaD",target="maeBanho"),
  B("c2.end+0.3","react","colegaC",name="alegria"), FX("colegaC","c3.end-0.35","hearts",45), B("c3.end-0.35","emotion","colegaC",value="happy"), B("c2.end+0.38","drop",object="pencil",velocity=[60,-120]), sfx("c2.end+0.5","pencil_drop",0.8),
  say("maeBanho","c3"), B("c3","react","maeBanho",name="raiva"), FX("maeBanho","c3","vein"), FX("maeBanho","c3","bgRed",34),
  B("c3:2","react","colegaB",name="susto"), *[B("c3.end-0.3","clip",k,clip="laugh",dur=1.4) for k in KIDS], sfx("c3.end-0.3","kids_laugh",0.7)],
 "camera":[cam("+0","snap","tel.head",2.4,lag=2),
  cam("c2","snap","tel.head",2.3,lag=2), hold(cam("c2.end-0.12","punch","tel.head",3.6,offset=[0,30])),
  hold(cam("c2.end+0.2","whip",{"mix":["maeBanho.head","tel.head"]},1.55,offset=[0,160])),
  cam("c3","punch","maeBanho.head",2.5,offset=[0,40]), {"at":"c3:2","shake":8,"frames":8},
  cam("c3.end-0.35","snap","colegaC.head",2.4,offset=[0,60])]}

# ================= CENA 2 — o constrangimento (c4-c5)
s02={"id":"s02","start":"s01.end","end":"c5:4","set":"escola","focus":"maeBanho","uncut":False,"pacing":{"maxShot":0.9},
 "note":"a mãe exatamente como estava: espuma escorrendo, shampoo na mão, chinelo; Tel azul de vergonha; ela aponta",
 "actors":{"tel":{"x":330,"facing":"right","view":"q24","emotion":"embarrassed"},
  "professora":{"x":860,"facing":"left","view":"q24","emotion":"surprised"},
  "maeBanho":{"x":600,"facing":"left","view":"q24","emotion":"angry"}, **kids()},
 "objects":{"nb":{"kind":"notebook","heldBy":"tel","anchor":"hand"},"foam":{"kind":"foam","x":600,"y":1090,"scale":1.0,"z":9},
  "sh":{"kind":"shampoo","heldBy":"maeBanho","anchor":"hand"}, **desks()},
 "beats":[FX("maeBanho","+0","bgPink",150), B("+0","look","maeBanho",target="tel"), B("c4:4","clip","maeBanho",clip="shrug",dur=0.8), sfx("c4:7","plip",0.6),
  FX("tel","c4:9","blush"), FX("tel","c4:9","bgBlue",40), B("c4:10","react","tel",name="vergonha"),
  B("c4:3","react","colegaD",name="alegria"),
  say("maeBanho","c5"), B("c5","clip","maeBanho",clip="point",dur=1.2), FX("maeBanho","c5","anger",30), *[B("c5:3","clip",k,clip="laugh",dur=1.2) for k in ("colegaA","colegaD")], FX("tel","c5:2","faceSweat")],
 "camera":[cam("+0","snap","maeBanho.head",2.6,offset=[0,40]), cam("c4:6","reveal","maeBanho.head",1.7,offset=[0,300],lag=5),
  cam("c4:9","reaction","tel.head",2.4), cam("c5","snap","maeBanho.head",2.2)]}

# ================= CENA 3 — flashback: Tel jogando às 2 da manhã (c5:4-c5.end)
s03={"id":"s03","start":"s02.end","end":"c5.end+0.3","set":"quarto","setOptions":{"tone":"#2a2f55"},
 "note":"flashback curto: madrugada, fone, controle, relógio 02:00, luz do monitor",
 "actors":{"tel":{"x":300,"seated":True,"facing":"right","view":"q64","emotion":"excited"}},
 "objects":{"desk":{"kind":"pcDesk","x":640,"y":1640,"scale":1.0,"z":2},
  "head":{"kind":"headset","x":300,"y":1060,"scale":0.9,"z":1},
  "pad":{"kind":"gamepad","heldBy":"tel","anchor":"hand"},
  "clk":{"kind":"clock","label":"02:00","x":860,"y":980,"scale":1.0,"z":-1}},
 "beats":[sfx("+0","whoosh_down",0.6), B("+0","grade",grade="flashback",until="end",opacity=0.3), sfx("+0","game_blips",0.6),
  B("+0","clip","tel",clip="gamepad",loop=True,dur=3), FX("tel","+0.2","goldAura",20)],
 "camera":[hold(cam("+0","object","prop:clk",2.4,lag=1)), hold(cam("+0.55","cut","tel.head",2.1,offset=[60,60]))]}

# ================= CENA 4 — a sala inteira ri (c5.end-c6:3)
s04={"id":"s04","start":"s03.end","end":"c6:6","set":"escola",
 "note":"a turma ri; Tel se esconde atrás do caderno, vermelho; professora decepcionada",
 "actors":{"tel":{"x":330,"facing":"right","view":"q24","emotion":"embarrassed"},
  "professora":{"x":860,"facing":"left","view":"q24","emotion":"sad"},
  "maeBanho":{"x":600,"facing":"left","view":"q24","emotion":"angry"}, **kids()},
 "objects":{"nb":{"kind":"notebook","heldBy":"tel","anchor":"hand"},"foam":{"kind":"foam","x":600,"y":1090,"scale":1.0,"z":9},
  "sh":{"kind":"shampoo","heldBy":"maeBanho","anchor":"hand"}, **desks()},
 "beats":[sfx("+0","whoosh_up",0.5), sfx("+0","kids_laugh",0.9), *[B("+0.05","clip",k,clip="laugh",dur=1.6) for k in KIDS],
  B("+0.1","clip","tel",clip="hideBehind",dur=1.4), FX("tel","+0.1","blush"), FX("tel","+0.15","bgBlue",30),
  B("+0.6","clip","professora",clip="facepalm",dur=1.0)],
 "camera":[cam("+0","cut",{"mix":["colegaA.head","colegaB.head","colegaD.head"]},1.5,offset=[0,120]),
  cam("+0.5","punch","tel.head",2.3), cam("+1.0","reaction","professora.head",2.1)]}

# ================= CENA 5 — a cidade virou um caos (c6)
s05={"id":"s05","start":"s04.end","end":"c6.end+0.15","set":"rua",
 "note":"vista da rua: POF aqui, POF ali — mães aparecendo do lado dos filhos mentirosos",
 "actors":{"extra41":{"x":120,"facing":"right","view":"q24","emotion":"smug"},"extra42":{"x":250,"facing":"left","view":"q24","emotion":"angry","hidden":True},
  "extra43":{"x":560,"facing":"right","view":"q24","emotion":"happy"},"extra44":{"x":690,"facing":"left","view":"q24","emotion":"angry","hidden":True},
  "extra45":{"x":930,"facing":"left","view":"q24","emotion":"calm"},"extra46":{"x":1060,"facing":"left","view":"q24","emotion":"angry","hidden":True},
  "extra47":{"x":-200,"y":1450,"scale":0.7,"z":-3,"facing":"right","view":"q24","emotion":"calm"}},
 "objects":{},
 "beats":[B("+0","walk","extra47",to=700,dur=4), *tele("extra42","c6:7"), B("c6:7+0.2","react","extra41",name="susto"),
  *tele("extra44","c6:10"), B("c6:10+0.2","react","extra43",name="susto"),
  *tele("extra46","c6.end-0.4"), B("c6.end-0.2","react","extra45",name="desespero")],
 "camera":[cam("+0","cut",[540,1150],1.5,lag=3), cam("c6:7","punch",{"mix":["extra41.head","extra42.head"]},1.9),
  cam("c6:10","whip",{"mix":["extra43.head","extra44.head"]},1.9), cam("c6.end-0.4","whip",{"mix":["extra45.head","extra46.head"]},1.8)]}

# ================= CENA 6 — o namorado na cafeteria (c7-c9)
s06={"id":"s06","start":"s05.end","end":"c9.end+0.7","set":"cafe","setOptions":{"table":{"x":545,"w":640}},
 "note":"'Você ainda conversa com sua ex?' 'Claro que não, amor!' MENTIRA; POF: a mãe dele com sacolas; ele congela; ela pousa a xícara",
 "actors":{"namorado":{"x":340,"seated":True,"facing":"right","view":"q24","emotion":"happy"},
  "namorada":{"x":760,"seated":True,"facing":"left","view":"q24","emotion":{"angry":0.3}},
  "maeNamorado":{"x":555,"y":1560,"facing":"left","view":"q24","emotion":"angry","hidden":True,"z":-0.5},
  "extra48":{"x":-260,"y":1300,"scale":0.72,"z":-3,"facing":"right","view":"q24","emotion":"calm"},
  "extra49":{"x":1010,"y":1420,"scale":0.74,"z":-3,"facing":"left","view":"q24","emotion":"calm"}},
 "objects":{"cup":{"kind":"cup","heldBy":"namorada","anchor":"hand","z":8.6},"bags":{"kind":"bags","heldBy":"maeNamorado","anchor":"hand","hidden":True},
  "lie2":stamp(340,900)},
 "beats":[B("+0","clip","namorada",clip="drink",dur=1.0), B("+0.3","clip","extra49",clip="texting",dur=3),
  say("namorada","c7"), B("c7:3","emotion","namorada",value={"angry":0.5}),
  say("namorado","c8"), B("c8","clip","namorado",clip="shrug",dur=0.8), *lie("lie2","c8.end-0.05","c8.end+0.5"),
  *tele("maeNamorado","c8.end+0.2",props=("bags",)), B("c8.end+0.25","react","namorado",name="susto"),
  say("maeNamorado","c9"), FX("maeNamorado","c9","vein"), B("c9:2","clip","maeNamorado",clip="point",dur=1.0),
  B("c9:4","emotion","namorado",value="scared"), FX("namorado","c9:4","faceSweat"), FX("namorado","c9:5","sweat",50), B("c9:6","freeze",frames=3), B("c9:5","clip","extra49",clip="laugh",dur=1.4), B("c9:5","clip","extra48",clip="laugh",dur=1.4),
  B("c9.end-0.35","release","namorada",prop="cup"), B("c9.end-0.35","obj",object="cup",to=[700,1362],dur=0.5,ease="easeInOut"),
  sfx("c9.end+0.12","cup_set",0.9), sfx("c9.end+0.1","record_scratch",0.7), FX("namorada","c9.end+0.12","bgRed",22)],
 "camera":[cam("+0","cut",{"mix":["namorado.head","namorada.head"]},1.5,offset=[0,160]), cam("c7","snap","namorada.head",2.1),
  cam("c8","snap","namorado.head",2.1), hold(cam("c8.end+0.2","whip",{"mix":["maeNamorado.head","namorado.head"]},1.7,offset=[0,120])),
  cam("c9:4","punch","namorado.head",2.8), {"at":"c9:4","pulse":0.03,"frames":8},
  hold(cam("c9.end-0.4","object","prop:cup",2.7,lag=1)), hold(cam("c9.end+0.12","emotional","namorada.head",2.4,lag=8))]}

# ================= CENA 7 — o empresário honesto (c10-c12)
s07={"id":"s07","start":"s06.end","end":"c12.end+0.6","set":"escritorio","setOptions":{"table":{"x":270,"w":500}},
 "note":"reunião; brilho dourado; 'sempre fui um homem honesto' MENTIRA; POF: a mãe idosa na cadeira de balanço, tricotando; R$ 50; o gráfico despenca; ele fecha o notebook",
 "actors":{"empresario":{"x":930,"facing":"left","view":"q24","emotion":"smug"},
  "extra50":{"x":110,"seated":True,"facing":"right","view":"q24","emotion":"calm"},"extra51":{"x":380,"seated":True,"facing":"right","view":"q24","emotion":"calm"},
  "maeEmp":{"x":690,"y":1650,"seated":True,"facing":"left","view":"q24","emotion":"smug","hidden":True,"z":0.5}},
 "objects":{"chartUp":{"kind":"chart","label":"up","x":560,"y":690,"scale":0.95,"z":-3},
  "chartDown":{"kind":"chart","label":"down","x":560,"y":690,"scale":0.95,"z":-3,"hidden":True},
  "lap":{"kind":"laptop","label":"open","x":270,"y":1362,"z":8.5},"lapC":{"kind":"laptop","label":"closed","x":270,"y":1362,"z":8.5,"hidden":True},
  "rocker":{"kind":"rocker","x":690,"y":1690,"scale":0.95,"z":1,"hidden":True},
  "knit":{"kind":"knitting","heldBy":"maeEmp","anchor":"hand","hidden":True},
  "lie3":stamp(930,860), "bubble":{"kind":"thought","label":"vazio","x":500,"y":930,"scale":1.4,"z":9,"hidden":True},
  "money":{"kind":"money","x":508,"y":905,"scale":1.0,"z":9.3,"hidden":True}},
 "beats":[B("+0","clip","empresario",clip="present",dur=2.0), B("+0.2","clip","extra51",clip="texting",dur=2.5),
  say("empresario","c11"), FX("empresario","c11","goldAura",40), FX("empresario","c11:2","bgGold",30), sfx("c11","idea_ding",0.4),
  *lie("lie3","c11.end-0.05","c11.end+0.5"),
  *tele("maeEmp","c11.end+0.25",props=("rocker","knit")), B("c11.end+0.3","react","empresario",name="susto"),
  B("c11.end+0.5","clip","maeEmp",clip="knit",loop=True,until="end"), say("maeEmp","c12"),
  B("c12:3","clip","extra50",clip="laugh",dur=1.4), B("c12:3","clip","extra51",clip="laugh",dur=1.4),
  *pop("bubble","c12:8",1.4), show("money","c12:8+0.08",0.1), sfx("c12:8","cash",0.6),
  hide("chartUp","c12.end-0.3",0.05), show("chartDown","c12.end-0.3",0.05), sfx("c12.end-0.3","wahwah",0.8),
  hide("bubble","c12.end-0.3",0.15), hide("money","c12.end-0.3",0.15),
  B("c12.end-0.2","walk","empresario",to=560,dur=0.6), B("c12.end+0.35","clip","empresario",clip="point",dur=0.4),
  hide("lap","c12.end+0.42"), show("lapC","c12.end+0.42"), sfx("c12.end+0.42","box_thud",0.6), B("c12.end+0.42","emotion","empresario",value="sad")],
 "camera":[cam("+0","cut",[560,1100],1.5,lag=3), cam("c11","snap","empresario.head",2.1),
  hold(cam("c11.end+0.25","whip",{"mix":["maeEmp.head","empresario.head"]},1.6,offset=[0,140])),
  cam("c12:2","snap","maeEmp.head",2.4), hold(cam("c12:8","snap",{"mix":["maeEmp.head","prop:bubble"]},1.7,lag=2)),
  hold(cam("c12.end-0.3","object","prop:chartDown",1.9,lag=1)), hold(cam("c12.end+0.3","punch",[420,1250],1.9))]}

# ================= CENA 8 — a ideia: chuva (c13-c16)
s08={"id":"s08","start":"s07.end","end":"c16.end+0.5","set":"parque",
 "note":"Tel andando, começa a chover; lâmpada; 'Eu adoro andar na chuva!' MENTIRA; POF: a mãe com guarda-chuva e cesto; 'Oi, mãe!'; 'aplicativo de transporte?'",
 "actors":{"tel":{"x":160,"facing":"right","view":"q24","emotion":"calm"},
  "mae":{"x":690,"facing":"left","view":"q24","emotion":"surprised","hidden":True},
  "extra52":{"x":1100,"y":1450,"scale":0.72,"z":-3,"facing":"left","view":"q24","emotion":"calm"}},
 "objects":{"umb":{"kind":"umbrella","heldBy":"mae","anchor":"hand","hidden":True},"bask":{"kind":"basket","heldBy":"mae","anchor":"handB","hidden":True},
  "lie4":stamp(470,880)},
 "beats":[B("+0","walk","tel",to=470,until="c13:6"), B("+0","walk","extra52",to=-200,dur=4.5),
  SFX_("c13:3","rain",400), B("c13:3","grade",grade="rainy",until="end",opacity=0.32), sfx("c13:3","whoosh_down",0.5),
  B("c13:6","clip","tel",clip="shiver",loop=True,until="c13.end"), FX("tel","c13:6","faceSweat"), B("c13:6","emotion","tel",value="sad"),
  FX("tel","c13.end-0.5","bulb",36), sfx("c13.end-0.5","idea_ding",0.8), B("c13.end-0.3","emotion","tel",value="smug"),
  say("tel","c14"), B("c14","clip","tel",clip="cheer",dur=0.9), *lie("lie4","c14.end-0.05","c14.end+0.45"),
  *tele("mae","c14.end+0.2",props=("umb","bask")), B("c14.end+0.25","react","mae",name="susto"),
  B("c15-0.35","walk","tel",to=600,dur=0.35), FX("tel","c15-0.35","trail",8), sfx("c15-0.35","swish",0.7),
  say("tel","c15"), B("c15","clip","tel",clip="wave",dur=0.8), B("c15","emotion","tel",value="happy"),
  say("mae","c16"), FX("mae","c16","vein"), FX("mae","c16:3","anger",36), B("c16:2","emotion","mae",value="angry")],
 "camera":[cam("+0","track","tel.head",1.35,offset=[0,240],lag=8), cam("c13:6","snap","tel.head",2.2),
  hold(cam("c13.end-0.5","punch","tel.head",2.8,offset=[0,-80])), cam("c14","snap","tel.head",2.2),
  hold(cam("c14.end+0.2","whip",{"mix":["mae.head","tel.head"]},1.5,offset=[0,120])), cam("c15","cut",{"mix":["mae.head","tel.head"]},1.8,offset=[0,60]),
  cam("c16","punch","mae.head",2.6)]}

# ================= CENA 9 — a feira; o menino chorando (c17-c19)
s09={"id":"s09","start":"s08.end","end":"c19.end+0.5","set":"feira",
 "note":"Tel e Dona Lia passam pela feira cheia; a música cômica some, entra o piano; um menino chorando perto da barraca; Tel se abaixa",
 "actors":{"tel":{"x":-120,"facing":"right","view":"q24","emotion":"calm"},"mae":{"x":-300,"facing":"right","view":"q24","emotion":"calm"},
  "menino":{"x":860,"facing":"left","view":"q24","emotion":"sad"},
  "extra53":{"x":1200,"y":1440,"scale":0.72,"z":-3,"facing":"left","view":"q24","emotion":"happy"},
  "extra54":{"x":180,"y":1380,"scale":0.66,"z":-3.2,"facing":"right","view":"q24","emotion":"calm"},
  "extra55":{"x":620,"y":1380,"scale":0.66,"z":-3.2,"facing":"left","view":"q50","emotion":"happy"}},
 "objects":{"bask":{"kind":"basket","heldBy":"mae","anchor":"handB"}},
 "beats":[B("+0","walk","tel",to=420,until="c17:9"), B("+0","walk","mae",to=200,until="c17:10"), B("+0","walk","extra53",to=-200,dur=6),
  B("+0.4","clip","extra55",clip="point",dur=2.0), B("+0","clip","menino",clip="cry",loop=True,until="c19.end"), FX("menino","+0","cry"),
  B("c17:9","look","tel",target="menino"), B("c17:10","emotion","tel",value="surprised"), B("c17:11","look","mae",target="menino"),
  B("c17.end-0.2","walk","tel",to=690,dur=0.9), say("tel","c18"), B("c18:3","clip","tel",clip="crouchDown",until="end"), B("c18","emotion","tel",value="sad"),
  say("menino","c19"), FX("menino","c19","tears")],
 "camera":[cam("+0","track",{"mix":["tel.head","mae.head"]},1.3,offset=[0,200],lag=10), hold(cam("c17:9","whip","menino.head",2.2,lag=6)),
  cam("c18","cut",{"mix":["tel.head","menino.head"]},1.8,offset=[0,80]), hold(cam("c19","emotional","menino.head",2.5,lag=10))]}

# ================= CENA 10 — a ideia (c20-c24)
s10={"id":"s10","start":"s09.end","end":"c24.end+0.2","set":"feira",
 "note":"Tel olha pra mãe; lembra das aparições (balão com a mãe de verdade); 'fala que você não tá com medo'; o menino enxuga as lágrimas, respira e mente",
 "actors":{"tel":{"x":690,"facing":"right","view":"q24","emotion":"sad"},"mae":{"x":200,"facing":"right","view":"q24","emotion":"calm"},
  "menino":{"x":860,"facing":"left","view":"q24","emotion":"sad"},
  "extra53":{"x":-150,"y":1440,"scale":0.72,"z":-3,"facing":"right","view":"q24","emotion":"calm"}},
 "objects":{"bask":{"kind":"basket","heldBy":"mae","anchor":"handB"}},
 "beats":[B("+0","clip","tel",clip="crouchDown",until="c20:6"), B("+0","walk","extra53",to=1200,dur=6),
  B("c20:3","look","tel",target="mae"), B("c20:3","face","tel",dir="left"),
  B("c20.end-0.2","face","tel",dir="right"), B("c20.end-0.1","clip","tel",clip="crouchDown",until="end"), B("c20.end","look","tel",target="menino"),
  say("tel","c21"), B("c21","emotion","tel",value="calm"), FX("tel","c21:3","shine",20),
  say("menino","c22"), FX("menino","c22","tears"), B("c22","clip","menino",clip="cry",dur=1.2),
  say("tel","c23"), B("c23","emotion","tel",value="happy"),
  B("c23.end","clip","menino",clip="wipeTears",dur=1.2), sfx("c24-0.5","inhale",0.7), FX("menino","c24-0.6","faceClear"),
  say("menino","c24"), B("c24:3","emotion","menino",value="calm")],
 "camera":[cam("+0","cut",{"mix":["tel.head","mae.head"]},1.3,offset=[0,160]), cam("c21","snap",{"mix":["tel.head","menino.head"]},2.0,offset=[0,60]),
  cam("c22","snap","menino.head",2.6), cam("c23","snap","tel.head",2.5),
  hold(cam("c23.end","emotional","menino.head",3.0,lag=10))]}
think(s10,"memo","maeBanho",420,860,"c20:6","c20.end-0.2",act="raiva",emotion="angry",zoom=1.35)

# ================= CENA 11 — o reencontro (c25-c27) — não acelerar
s11={"id":"s11","start":"s10.end","end":"c28-0.2","set":"feira","pacing":{"maxShot":1.3},
 "note":"POF suave: a mãe do menino com o ursinho; 'FILHO!' 'MÃE!'; correm e se abraçam (ela ajoelhada); luz quente; Dona Lia põe a mão no ombro do Tel",
 "actors":{"tel":{"x":640,"facing":"right","view":"q24","emotion":"happy"},"mae":{"x":200,"facing":"right","view":"q24","emotion":"calm"},
  "menino":{"x":820,"facing":"left","view":"q24","emotion":"surprised"},
  "maeMenino":{"x":1040,"facing":"left","view":"q24","emotion":"sad","hidden":True}},
 "objects":{"bask":{"kind":"basket","heldBy":"mae","anchor":"handB"},"teddy":{"kind":"teddy","heldBy":"maeMenino","anchor":"hand","hidden":True}},
 "beats":[*tele("maeMenino","+0.05","mom_tele_soft",0.7,props=("teddy",)), B("+0.2","grade",grade="warm",until="end",opacity=0.35),
  say("maeMenino","c25"), B("c25","emotion","maeMenino",value="joy"), FX("maeMenino","c25","teary"),
  say("menino","c26"), B("c26","emotion","menino",value="joy"), B("c26","face","menino",dir="right"),
  B("c26-0.1","walk","menino",to=880,dur=0.5), B("c26-0.05","walk","maeMenino",to=980,dur=0.45),
  B("c26+0.35","clip","maeMenino",clip="crouchDown",until="end"), B("c26+0.45","clip","menino",clip="hug",until="end"), B("c26+0.5","clip","maeMenino",clip="hug",layer=3,until="end"),
  FX("menino","c26+0.6","teary"), FX("maeMenino","c26+0.5","hearts",50), sfx("c26+0.5","soft_thud",0.4),
  B("c27","emotion","tel",value={"happy":0.7}), B("c27:2","walk","mae",to=500,dur=1.2), B("c27:8","clip","mae",clip="handOnShoulder",until="end"),
  B("c27:8","look","tel",target="mae"), FX("tel","c27:10","teary")],
 "camera":[hold(cam("+0","cut",{"mix":["menino.head","maeMenino.head"]},1.6,offset=[0,120])), cam("c25","snap","maeMenino.head",2.2,lag=6),
  cam("c26","snap","menino.head",2.4,lag=4), hold(cam("c26+0.5","emotional",{"mix":["menino.head","maeMenino.head"]},2.0,lag=14)),
  hold(cam("c27:4","emotional",{"mix":["tel.head","mae.head"]},1.7,lag=14))]}

# ================= CENA 12 — voltando pra casa: 'eu NUNCA menti' (c28-c30:4)
s12={"id":"s12","start":"s11.end","end":"c30:4","set":"praca","setOptions":{"frontBushes":[]},
 "note":"fim de tarde; Tel e Dona Lia andando; 'eu NUNCA menti pra minha mãe!' MENTIRA; pausa; POF forte: a avó atrás dela, braços cruzados",
 "actors":{"tel":{"x":200,"facing":"right","view":"q24","emotion":"happy"},"mae":{"x":420,"facing":"right","view":"q24","emotion":"calm"},
  "avo":{"x":800,"facing":"left","view":"q24","emotion":"smug","hidden":True,"z":-0.5}},
 "objects":{"lie5":stamp(560,850),"nunca":{"kind":"word","label":"NUNCA!|#f2c94c","x":620,"y":820,"scale":0.3,"z":9.5,"hidden":True}},
 "beats":[B("+0","grade",grade="dusk",until="end",opacity=0.3), B("+0","walk","tel",to=360,until="c28.end"), B("+0","walk","mae",to=560,until="c28.end"),
  say("tel","c28"), B("c28:3","look","tel",target="mae"),
  B("c28.end","face","mae",dir="left"), say("mae","c29"), B("c29","clip","mae",clip="crossArms",dur=1.6), FX("mae","c29","goldAura",34),
  *pop("nunca","c29:6",1.0), hide("nunca","c29.end",0.15),
  *lie("lie5","c29.end+0.05","c29.end+0.5"),
  *tele("avo","c29.end+0.6","mom_tele_big",1.0), sfx("c29.end+0.65","reveal_sting",0.8), FX("avo","c29.end+0.6","bgDark",40),
  B("c29.end+0.7","react","mae",name="susto"), B("c29.end+0.9","clip","avo",clip="crossArms",until="end"),
  say("avo","c30"), B("c30","look","mae",target="avo")],
 "camera":[cam("+0","track",{"mix":["tel.head","mae.head"]},2.0,offset=[0,90],lag=8), cam("c29","snap","mae.head",2.2),
  hold(cam("c29.end+0.1","punch","mae.head",2.8)), hold(cam("c29.end+0.6","reveal",{"mix":["avo.head","mae.head"]},1.7,offset=[0,120])),
  {"at":"c29.end+0.6","shake":10,"frames":10}, cam("c30","snap","avo.head",2.3)]}

# ================= CENA 13 — flashback: a cortina e o cachorro (c30:4-c30.end)
s13={"id":"s13","start":"s12.end","end":"c30.end+0.25","set":"casaAvo","setOptions":{"burnt":True},
 "note":"flashback rápido em sépia: Dona Lia criança com o fósforo apagado, a cortina chamuscada; o cachorro indignado",
 "actors":{"liaKid":{"x":360,"facing":"right","view":"q24","emotion":"nervous"},
  "cachorro":{"x":760,"facing":"left","emotion":"angry"}},
 "objects":{"match":{"kind":"match","heldBy":"liaKid","anchor":"hand"}},
 "beats":[sfx("+0","whoosh_down",0.6), B("+0","grade",grade="memory",until="end",opacity=0.45),
  FX("liaKid","+0.2","faceSweat"), B("c30:9","look","liaKid",target="cachorro"), B("c30:10","clip","liaKid",clip="point",dur=1.0),
  FX("cachorro","c30:13","anger",30), sfx("c30:13","wahwah",0.5)],
 "camera":[hold(cam("+0","cut",[600,1050],1.5,lag=3)), hold(cam("c30:9","snap","liaKid.head",2.0)), hold(cam("c30:12","punch","cachorro.head",2.6))]}

# ================= CENA 14 — 'Então é de família!' (c30.end-fim)
s14={"id":"s14","start":"s13.end","end":"end","set":"praca","setOptions":{"frontBushes":[]},
 "note":"Tel vira a cabeça devagar pra mãe; 'Então é de família!'; Dona Lia vermelha; a avó de braços cruzados; congela; ba-dum-tss",
 "actors":{"tel":{"x":360,"facing":"right","view":"q24","emotion":"surprised"},"mae":{"x":560,"facing":"left","view":"q24","emotion":"embarrassed"},
  "avo":{"x":800,"facing":"left","view":"q24","emotion":"smug","z":-0.5}},
 "beats":[B("+0","grade",grade="dusk",until="end",opacity=0.3), B("+0","clip","avo",clip="crossArms",until="end"),
  B("+0.2","look","tel",target="mae"), B("+0.3","emotion","tel",value="smug"),
  say("tel","c31"), B("c31","clip","tel",clip="point",dur=1.0),
  B("c31.end-0.1","emotion","mae",value="embarrassed"), FX("mae","c31.end-0.1","blush"), FX("mae","c31.end-0.05","bgRed",30), FX("mae","c31.end","sweat",30),
  B("c31.end+0.25","freeze",frames=18), sfx("c31.end+0.2","rimshot",0.9)],
 "camera":[hold(cam("+0","cut",{"mix":["tel.head","mae.head","avo.head"]},1.7,offset=[0,100])),
  hold(cam("+0.2","emotional","tel.head",2.3,lag=12)), cam("c31","snap","tel.head",2.4),
  hold(cam("c31.end-0.1","punch","mae.head",2.9)), hold(cam("c31.end+0.25","comic",{"mix":["mae.head","avo.head","tel.head"]},1.6,offset=[0,120]))]}

# someone always in the centre (EP03 note): a camera on {"mix":[a,...]} centres on a, a bit wider
for sc in [h0,h1,h2,s01,s02,s03,s04,s05,s06,s07,s08,s09,s10,s11,s12,s13,s14]:
    for c in sc["camera"]:
        t=c.get("target")
        if isinstance(t,dict) and "mix" in t and not any(str(x).startswith("prop:") for x in t["mix"]):
            c["target"]=t["mix"][0]; c["zoom"]=max(1.45,min(c["zoom"],2.0)); c["offset"]=[0,max(60,(c.get("offset") or [0,0])[1])]
# a clip held "until end" means to the end of ITS scene
for sc in [h0,h1,h2,s01,s02,s03,s04,s05,s06,s07,s08,s09,s10,s11,s12,s13,s14]:
    for b in sc["beats"]:
        if b.get("until") == "end" and b["do"] != "grade": b["until"] = sc["id"] + ".end"
d={"episode":"ep03-mente-mae","title":"Nessa cidade, toda vez que você mente, sua mãe aparece!","fps":30,
 "narration":"guia.wav" if GUIDE else "narracao.mp3","subtitles":"guia.srt" if GUIDE else "narracao.srt", **({} if GUIDE else {"words":"palavras.json"}),
 "captions":{"enabled":True,"prefer":"low","zones":[{"from":0,"to":"end","zone":"bottom"}],"style":{"size":84,"minSize":84,"maxWords":3,"pop":1.1,"upper":False}},"pacing":{"maxShot":0.85,"minShot":0.33},
 "music":[mu("comica",0,"c9.end+0.1",0.36,0.05,0.05), mu("comica","c10","c12.end+0.4",0.36,0.1,0.2),
  mu("montagem","c13","c16.end+0.3",0.36), mu("piano","c17:6","c27.end+0.5",0.4,1.2,0.8),
  mu("comica","c28","c29.end+0.4",0.34,0.4,0.05), mu("suspense","c29.end+0.7","c30.end+0.2",0.36,0.05,0.2), mu("comica","c31","end",0.34,0.05,0.05)],
 "ambience":[amb("murmur",0,"c6:3",0.12), amb("murmur","c7-0.6","c9.end+0.6",0.16), amb("rain_amb","c13:3","c16.end+0.5",0.3), amb("murmur","c17","c27.end",0.12)],
 "scenes":[h0,h1,h2,s01,s02,s03,s04,s05,s06,s07,s08,s09,s10,s11,s12,s13,s14]}
json.dump(d,open(os.path.join(here,"roteiro.json"),"w"),ensure_ascii=False,indent=1)
print("roteiro.json:", "GUIDE clock" if GUIDE else "real narration")
