"""EP04 — "O Garoto que Nunca Acerta" (c1-c34) on the narration clock.

Grammar (research/EDITING.md + the EP03 lessons): starts on the magic, an event every 2-4 s, the
EPIC world (gold light, wind, the epica cue, slow pushes) against the EVERYDAY world (flat light,
comic bed, snaps), the cinematic voice always on a dark mood backdrop, silences before the
punchlines (c16 "e...", c17, c27), the audience laugh as the comedy's signature, end on the despair.
"""
import json, os, sys
here = os.path.dirname(os.path.abspath(__file__))
M = "../../assets/music/"; S = "../../assets/sfx/"
def mu(f,a,b,v=0.5,fi=0.15,fo=0.3): return {"file":M+f+".wav","from":a,"to":b,"volume":v,"fadeIn":fi,"fadeOut":fo,"loop":True}
def amb(f,a,b,v=0.25): return {"file":S+f+".wav","from":a,"to":b,"volume":v,"fadeIn":0.3,"fadeOut":0.4,"loop":True}
def B(at,do,actor=None,**k):
    d={"at":at,"do":do}
    if actor: d["actor"]=actor
    d.update(k); return d
def sfx(at,s,v=0.8): return B(at,"sfx",sound=s,volume=v)
def cam(at,move,target,zoom,**k): d={"at":at,"move":move,"target":target,"zoom":zoom}; d.update(k); return d
def cutk(at,target,zoom,**k): d={"at":at,"move":"cut","target":target,"zoom":zoom,"hold":True,"keepZoom":True}; d.update(k); return d
def keep(c): c["hold"]=True; return c
def show(o,at,dur=0.05): return B(at,"obj",object=o,opacity=1,dur=dur)
def hide(o,at,dur=0.05): return B(at,"obj",object=o,opacity=0,dur=dur)
def pop(o,at,s=1.0,snd="bubble_pop"): return [show(o,at,0.08), B(at,"obj",object=o,scale=s,dur=0.18,ease="easeOut")] + ([sfx(at,snd,0.6)] if snd else [])
def say(a,at,until=None): return B(at,"talk",a,**({"until":until} if until else {}))
FX=lambda a,at,fx,fr=12,**k: B(at,"fx",a,fx=fx,frames=fr,**k)
SFX_=lambda at,fx,fr=30: B(at,"fx",fx=fx,frames=fr)
def run(a,at,to,dur): return B(at,"walk",a,to=to,dur=dur,clip="run")
def word(text,x,y,s=1.0,z=9.4,col="#f2c94c"): return {"kind":"word","label":text+"|"+col,"x":x,"y":y,"scale":s,"z":z,"hidden":True}
def crowd(ids, y=1450, s=0.74, z=-3, face=None, emo="happy"):
    return {k:{"x":x,"y":y,"scale":s,"z":z,"facing":face or ("left" if x>540 else "right"),"view":"q24","emotion":emo} for k,x in ids.items()}
def laughs(ids, at, dur=1.6):
    c,o=(at.split("+")+["0"])[:2]
    return [B("%s+%.2f"%(c,float(o)+0.07*i),"clip",a,clip="laugh",dur=dur) for i,a in enumerate(ids)]

# ================= CENA 1 — o desejo: a praça, o portal mágico, a fila dos 18 anos (c1)
s01={"id":"s01","start":"start","end":"c1.end+0.1","set":"praca","setOptions":{"frontBushes":[]},"pacing":False,
 "note":"V5 hook: o 1º quadro já é loucura — dragão de um desejo cruza o céu, garota brilha no portal, praça cheia vibrando; ela some e o próximo já corre pra dentro",
 "actors":{"extra70":{"x":540,"facing":"right","view":"q24","emotion":"happy"},
  "extra72":{"x":-140,"facing":"right","view":"q24","emotion":"happy"},
  **crowd({"extra71":130,"extra73":300,"extra74":800,"extra76":960},y=1500,s=0.82,z=-1)},
 "objects":{"portal":{"kind":"portal","x":560,"y":1600,"scale":0.9,"z":-0.5},"dragon":{"kind":"dragon","x":-250,"y":420,"scale":0.7,"z":-1},"w18":word("18 ANOS",540,520,1.2)},
 "beats":[sfx("+0","magic",0.9), sfx("+0","whoosh_up",0.6), B("+0","obj",object="dragon",to=[1500,300],dur=2.8,ease="linear"), FX("extra70","+0","goldAura",80), FX("extra70","+0","confetti",50),
  B("+0","react","extra70",name="alegria"),
  *[B("+0.05","clip",a,clip="cheer",dur=1.6) for a in ("extra71","extra76")], B("+0.1","clip","extra73",clip="point",dur=1.4), B("+0.15","clip","extra74",clip="cheer",dur=1.4),
  *pop("w18","c1+2.0",1.2,"whoosh_up"), hide("w18","c1+3.6",0.2), B("c1+2.9","vanish","extra70"), sfx("c1+2.9","teleport",0.7),
  B("c1+3.0","react","extra74",name="susto"), run("extra72","c1+3.1",540,0.7), FX("extra72","c1+3.8","goldAura",50), FX("extra72","c1+3.9","shine"), sfx("c1+3.8","magic",0.7),
  B("c1+3.9","react","extra72",name="alegria"), B("c1+4.0","clip","extra71",clip="cheer",dur=1.4)],
 "camera":[cutk("+0",[540,1080],1.0), cutk("c1+1.1","extra70.head",1.9,offset=[0,170]), cutk("c1+2.0",[540,1000],1.15),
  cutk("c1+2.9","extra74.head",1.8,offset=[0,150]), cutk("c1+3.6",[540,1150],1.25)]}

# ================= CENA 2 — Douglas: a pizza infinita (c2-c3)
P=[(330,1080,-20),(730,1060,25),(250,860,40),(820,840,-35),(420,720,10),(660,700,-15)]
s02={"id":"s02","start":"s01.end","end":"c3.end+0.1","set":"praca","setOptions":{"frontBushes":[]},"pacing":False,
 "note":"V5: Douglas no portal; a pizza surge FLUTUANDO na frente dele (nada preso na mão); ele pega uma fatia e duas pulam pra fora — chuva de fatias",
 "actors":{"douglas":{"x":540,"facing":"right","view":"q24","emotion":"happy"}, **crowd({"extra71":130,"extra74":950},y=1500,s=0.82,z=-1,emo="surprised")},
 "objects":{"portal":{"kind":"portal","x":560,"y":1600,"scale":0.9,"z":-0.5},"pz":{"kind":"pizzaWhole","x":540,"y":1330,"scale":0.62,"z":3,"hidden":True},
  **{"p%d"%i:{"kind":"pizza","x":x,"y":y,"scale":0.9,"rotation":r,"z":5,"hidden":True} for i,(x,y,r) in enumerate(P)}},
 "beats":[FX("douglas","+0","goldAura",40), B("+0.1","clip","douglas",clip="cheer",dur=1.2), sfx("c2+1.5","magic",0.7), *pop("pz","c2+1.6",0.62,None), B("c2+1.7","react","douglas",name="alegria"), FX("douglas","c2+1.8","shine"),
  B("c2+1.6","obj",object="pz",to=[540,1300],dur=1.4,ease="easeInOut"), B("c3+0.2","clip","douglas",clip="offerItem",dur=1.3), sfx("c3+0.9","pop",0.6),
  *sum([pop("p%d"%i,"c3+%.2f"%(1.1+0.2*i),0.9,"pop") for i in range(6)],[]), FX("douglas","c3+1.3","wideEyes",20), sfx("c3+2.5","ding",0.6),
  B("c3+1.0","clip","extra71",clip="point",dur=1.2), B("c3+1.2","react","extra74",name="susto")],
 "camera":[cutk("+0","douglas.head",1.9,offset=[0,160]), cutk("c2+1.6",[540,1200],1.7), cutk("c3+0.2","douglas.head",1.8,offset=[0,200]), cutk("c3+1.1",[540,1050],1.05)]}

# ================= CENA 3 — a pizzaria em dez minutos (c4)
s03={"id":"s03","start":"s02.end","end":"c4.end+0.15","set":"pizzaria","pacing":False,
 "note":"V5: close no Douglas de avental girando a massa; a câmera ABRE pra trás e revela 'PIZZARIA DO DOUGLAS', fila de clientes, fatias voando, caixa tilintando",
 "actors":{"douglas":{"x":540,"facing":"right","view":"q24","emotion":"smug"},
  **crowd({"extra75":780,"extra76":900,"extra77":1010},y=1560,s=0.86,z=0.5,face="left",emo="happy"), **crowd({"extra78":120,"extra79":250},y=1560,s=0.86,z=0.5,face="right",emo="happy")},
 "objects":{"pile":{"kind":"pizzaPile","x":540,"y":1990,"scale":0.8,"z":8.5},"w10":word("10 MIN",820,480,1.1),
  **{"f%d"%i:{"kind":"pizza","x":540,"y":1200,"scale":0.7,"z":6,"hidden":True} for i in range(4)}},
 "beats":[sfx("+0","whoosh_short",0.6), sfx("+0.1","cash",0.8), B("+0.05","clip","douglas",clip="present",dur=1.0), FX("douglas","+0.1","shine"),
  *sum([[show("f%d"%i,"c4+%.2f"%(0.9+0.25*i)), B("c4+%.2f"%(0.9+0.25*i),"obj",object="f%d"%i,to=[[870,1000],[180,1020],[990,1100],[90,1080]][i],dur=0.5,ease="easeOut"), sfx("c4+%.2f"%(0.9+0.25*i),"whoosh_short",0.4)] for i in range(4)],[]),
  *[B("c4+%.2f"%(1.0+0.1*i),"clip",a,clip="cheer",dur=1.2) for i,a in enumerate(("extra75","extra78","extra77"))], B("c4+1.1","clip","extra76",clip="point",dur=1.2),
  B("c4+1.0","clip","douglas",clip="offerItem",dur=1.2), sfx("c4+1.6","cash",0.7), *pop("w10","c4+1.2",1.1,None), hide("w10","c4.end",0.15), FX("douglas","c4+2.0","shine")],
 "camera":[cutk("+0","douglas.head",2.3,offset=[0,120]), dict(cam("c4+0.7","reveal",[540,720],0.9,frames=22),keepZoom=True,hold=True)]}

# ================= CENA 4 — a minha vez (c5-c6)
s04={"id":"s04","start":"s03.end","end":"c6.end+0.2","set":"praca","setOptions":{"frontBushes":[]},"pacing":False,
 "note":"V5: Tel entra CORRENDO e fura a fila, Douglas gira; estala os dedos, ajeita o cabelo; grita o desejo de braço pra cima; cortes, nada parado",
 "actors":{"tel":{"x":-160,"facing":"right","view":"q24","emotion":"smug"}, "douglas":{"x":250,"facing":"right","view":"q24","emotion":"happy","z":-0.5},
  **crowd({"extra71":900,"extra74":110},y=1500,s=0.82,z=-1,emo="calm")},
 "objects":{"portal":{"kind":"portal","x":560,"y":1600,"scale":0.9,"z":-0.5}},
 "beats":[run("tel","+0",540,0.8), sfx("+0","whoosh_short",0.7), B("+0.35","clip","douglas",clip="flinch",dur=0.8), FX("douglas","+0.4","confusion",30), sfx("+0.4","squeak",0.6),
  B("+0.9","emotion","tel",value="smug"), B("+1.0","clip","tel",clip="handsHips",dur=1.3), FX("tel","c5+1.3","shine"), B("c5+1.2","look","extra71",target="tel"),
  B("c5+2.4","clip","tel",clip="scratchHead",dur=0.6),
  say("tel","c6"), B("c6","clip","tel",clip="pointUp",dur=2.6), SFX_("c6","focusLines",50), FX("tel","c6","goldAura",80), sfx("c6","whoosh_up",0.7),
  B("c6+0.6","clip","douglas",clip="cheer",dur=1.6), B("c6+0.8","clip","extra71",clip="cheer",dur=1.4), sfx("c6.end","magic",0.9)],
 "camera":[cutk("+0",[540,1120],1.1), cutk("+1.0","tel.head",1.8,offset=[0,170]), cutk("c5+1.9","douglas.head",1.9,offset=[170,150]), cutk("c5+2.4","tel.head",2.2,offset=[0,110]),
  cutk("c6","tel.head",2.4,offset=[0,80]), cutk("c6+1.4",[540,1080],1.2), cutk("c6.end-0.4","tel",1.35)]}

# ================= CENA 5 — o épico: música, vento, dragões (c7-c9)
s05={"id":"s05","start":"s04.end","end":"c9.end+0.2","set":"fantasia",
 "note":"mundo do filme: luz dourada, vento no cabelo, partículas; o dragão cruza o céu cuspindo fogo; Tel herói",
 "actors":{"tel":{"x":380,"facing":"right","view":"q24","emotion":"smug"}},
 "objects":{"dragon":{"kind":"dragon","x":-500,"y":520,"scale":0.9,"z":-1}},
 "beats":[FX("tel","+0","goldAura",200), FX("tel","+0","confetti",60), sfx("c8","wind",0.8), run("tel","c8",760,1.1), FX("tel","c8","trail",30), B("c8+1.2","clip","tel",clip="telLookUp",dur=1.0),
  B("c9","obj",object="dragon",to=[1500,420],dur=3.2,ease="linear"), sfx("c9","whoosh_up",0.7), B("c9+0.8","react","tel",name="alegria"),
  B("c9+1.6","clip","tel",clip="pointUp",dur=1.6), SFX_("c9+1.6","speedLines",30)],
 "camera":[keep(cam("+0","cut","tel",1.6,offset=[0,-60])), keep(cam("c8","emotional","tel.head",2.3,lag=14)), keep(cam("c9","reveal",[540,800],1.0,frames=30))]}

# ================= CENA 6 — o pão: a padaria comum e a voz de cinema (c10-c14)
# ================= CENA 6 (V5) — a padaria comum e a voz de cinema (c10-c14)
VIT={"kind":"vitrine","label":"520","x":770,"y":1600,"scale":1.0,"z":1}
s06={"id":"s06","start":"s05.end","end":"c14.end+0.15","set":"padaria","pacing":False,
 "note":"record scratch: luz chapada; o Tel entra andando com 3 moedas; olha em volta procurando a voz; a voz de cinema (fundo escuro), as moedas em inserto; o padeiro encara (contraplano); 'era o narrador!' apontando pro teto",
 "actors":{"tel":{"x":-160,"facing":"right","view":"q24","emotion":"happy","z":2},"padeiro":{"x":820,"facing":"left","view":"q24","emotion":"calm","z":-1},
  "extra83":{"x":130,"y":1440,"scale":0.76,"z":-3,"facing":"right","view":"q24","emotion":"calm"},"extra84":{"x":250,"y":1440,"scale":0.76,"z":-3,"facing":"left","view":"q24","emotion":"happy"}},
 "objects":{"vit":VIT,"coins":{"kind":"coins","heldBy":"tel","anchor":"hand","hidden":True},"w3":word("R$ 3,00",420,760,1.0,col="#ffffff")},
 "beats":[sfx("+0","record_scratch",0.9), sfx("+0.3","ding",0.5), B("+0.15","walk","tel",to=460,dur=2.1),
  B("c11+1.6","clip","tel",clip="lookAround",dur=1.5), B("c11+1.8","look","padeiro",target=[540,700]), FX("padeiro","c11+1.9","question",30),
  show("coins","c12+0.2"), B("c12+0.2","clip","tel",clip="present",dur=2.4), FX("tel","c12","bgDark",150), *pop("w3","c12+1.3",1.0,None), hide("w3","c12+2.9",0.2),
  B("c12+3.0","clip","tel",clip="handsHips",dur=2.0), B("c12+3.0","emotion","tel",value="smug"), FX("tel","c12+3.2","shine"),
  B("c13","look","padeiro",target="tel"), B("c13","emotion","padeiro",value="annoyed"), B("c13+0.1","clip","padeiro",clip="handsHips",dur=1.8), sfx("c13+0.3","plip",0.5),
  B("c13+0.9","look","tel",target="padeiro"), B("c13+1.0","emotion","tel",value="nervous"), FX("tel","c13+1.1","faceSweat"),
  B("c14","react","tel",name="susto"), B("c14+0.4","clip","tel",clip="pointUp",dur=1.4), FX("tel","c14+0.3","exclaim",24), sfx("c14+0.3","reveal_sting",0.7)],
 "camera":[cutk("+0",[540,1180],1.05), cutk("c10+2.3",[640,1150],1.45),
  cutk("c11",[620,1160],1.3), cutk("c11+1.6","tel.head",2.2,offset=[0,110]),
  cutk("c12","tel.head",1.75,offset=[0,200]), cutk("c12+1.2","prop:coins",2.8), cutk("c12+2.9","tel.head",1.75,offset=[0,200]),
  cutk("c13","padeiro.head",1.9,offset=[-170,150]), cutk("c13+0.9","tel.head",2.25,offset=[0,110]), cutk("c14","tel.head",1.65,offset=[0,230])]}

# ================= CENAS 7-8 (V5) — Júlia, o sorriso de galã, a vitrine (c15-c19): a cena da demo aprovada
_demo=json.load(open(os.path.join(here,"../demo-v5/roteiro.json")))["scenes"][0]
DEMO0=47.35
def _sh(v): return round(v+DEMO0,3) if isinstance(v,(int,float)) and not isinstance(v,bool) else v
for _b in _demo["beats"]:
    _b["at"]=_sh(_b["at"])
    if "until" in _b: _b["until"]=_sh(_b["until"])
for _c in _demo["camera"]: _c["at"]=_sh(_c["at"])
s07=dict(_demo, id="s07", start="s06.end", end="c19.end+0.15")
s07.pop("pacing",None); s07["pacing"]=False

# ================= CENA 9 (V5) — o telão (c20-c22)
s09={"id":"s09","start":"s07.end","end":"c22.end+0.2","set":"rua","pacing":False,
 "note":"o Tel corre pra rua (speed lines); o telão à direita, longe dele; pedestres apontam e riem; o título inteiro em quadro; mãos na cabeça",
 "actors":{"tel":{"x":-140,"facing":"right","view":"q24","emotion":"nervous","z":2},
  "extra78":{"x":90,"y":1470,"scale":0.8,"z":-3,"facing":"right","view":"q24","emotion":"happy"},
  "extra79":{"x":230,"y":1470,"scale":0.8,"z":-3,"facing":"right","view":"q24","emotion":"happy"},
  "extra80":{"x":360,"y":1470,"scale":0.8,"z":-3,"facing":"right","view":"q24","emotion":"happy"}},
 "objects":{"tv":{"kind":"telao","label":"O GAROTO QUE|NUNCA ACERTA","x":720,"y":1500,"scale":0.6,"z":-2,"hidden":True}},
 "beats":[run("tel","+0",540,1.1), SFX_("+0","speedLines",24), sfx("+0","whoosh_short",0.8), FX("tel","+0.9","dust"),
  show("tv","c20+1.5",0.1), sfx("c20+1.5","plip",0.7), B("c20+2.0","look","tel",target=[720,820]), B("c20+2.1","react","tel",name="susto"),
  B("c20+1.2","clip","extra79",clip="point",dur=2.0), B("c20+2.6","emotion","extra78",value="joy"), B("c20+2.6","clip","extra78",clip="pointLaugh",dur=4.0,loop=True),
  sfx("c21+2.0","reveal_sting",0.9),
  B("c22","clip","tel",clip="handsOnHead",dur=2.3), B("c22","emotion","tel",value="crying"), FX("tel","c22+0.1","cry"), sfx("c22","wahwah",0.6),
  B("c22","emotion","extra79",value="joy"), B("c22","clip","extra79",clip="laughBend",dur=3.0,loop=True), B("c22+0.2","emotion","extra80",value="joy"), B("c22+0.2","clip","extra80",clip="pointLaugh",dur=3.0,loop=True),
  sfx("c22+0.3","audience_laugh",0.7)],
 "camera":[cutk("+0",[540,1150],1.05), cutk("c20+1.9","tel.head",2.0,offset=[0,150]), cutk("c20+2.8",[680,920],1.45),
  cutk("c21+1.9",[720,850],1.7), cutk("c22","tel.head",1.75,offset=[0,200]), cutk("c22+1.3",[540,1150],1.05)]}

s10={"id":"s10","start":"s09.end","end":"c23.end+0.15","set":"cinema","setOptions":{"lights":"off","seats":True},
 "note":"Tel entra correndo no cinema escuro e se agacha; a lanterna; o lanterninha pede autógrafo com um sorrisão",
 "actors":{"tel":{"x":-100,"facing":"right","view":"q24","emotion":"nervous"},"lanterninha":{"x":820,"facing":"left","view":"q24","emotion":"happy","hidden":True}},
 "objects":{"aut":{"kind":"autograph","heldBy":"lanterninha","anchor":"hand"}},
 "beats":[run("tel","+0",420,0.8), SFX_("+0","speedLines",20), B("+0.9","clip","tel",clip="crouchDown",dur=1.6), FX("tel","+1.0","faceSweat"),
  B("c23+2.2","appear","lanterninha",x=740), FX("lanterninha","c23+2.4","shine"), B("c23+2.5","clip","lanterninha",clip="present",dur=1.2), sfx("c23+2.5","ding",0.6),
  B("c23+2.8","react","tel",name="susto")],
 "camera":[cam("+0","cut","tel",1.5), keep(cam("c23+2.2","whip","lanterninha.head",2.3)), cam("c23+3.0","snap","tel.head",2.5)]}

# ================= CENA 11 — o plano do Douglas (c24-c25)
s11={"id":"s11","start":"s10.end","end":"c25.end+0.15","set":"cinema","setOptions":{"lights":"off","seats":True},
 "note":"POF: Douglas surge com a caixa de pizza; lâmpada de ideia; explica o plano; Tel desconfiado",
 "actors":{"tel":{"x":330,"facing":"right","view":"q24","emotion":"nervous"},"douglas":{"x":760,"facing":"left","view":"q24","emotion":"smug","hidden":True}},
 "objects":{"box":{"kind":"pizzaBox","label":"closed","heldBy":"douglas","anchor":"hand"}},
 "beats":[B("c24+0.3","appear","douglas"), sfx("c24+0.3","pop",0.8), FX("douglas","c24+0.9","bulb",40), sfx("c24+0.9","idea_ding",0.8),
  say("douglas","c25"), B("c25+0.6","clip","douglas",clip="point",dur=1.0), B("c25+1.5","emotion","tel",value="annoyed"), FX("tel","c25+2.6","question",24)],
 "camera":[cam("+0","cut","tel.head",2.2), keep(cam("c24+0.3","punch","douglas.head",2.5)), cam("c25+1.5","snap","tel.head",2.4)]}

# ================= CENA 12 — o palco e a caixa (c26-c27)
s12={"id":"s12","start":"s11.end","end":"c27.end+0.4","set":"cinema","setOptions":{"lights":"on","seats":True,"screen":"O GAROTO QUE|NUNCA ACERTA"},
 "note":"no palco: Tel apresenta a pizza infinita; Douglas segura a caixa; a caixa escorrega e cai ABERTA — silêncio",
 "actors":{"tel":{"x":280,"facing":"right","view":"q24","emotion":"smug"},"douglas":{"x":700,"facing":"left","view":"q24","emotion":"happy"}},
 "objects":{"box":{"kind":"pizzaBox","label":"open","heldBy":"douglas","anchor":"hand","scale":0.6}},
 "beats":[sfx("+0","cheer",0.5), B("+0.1","walk","tel",to=360,dur=0.8), B("c26+0.4","clip","douglas",clip="cheer",dur=1.0), B("c26+1.6","clip","tel",clip="present",dur=1.8), FX("tel","c26+1.6","shine"),
  B("c27","look","tel",target="douglas"), B("c27+0.2","clip","douglas",clip="offerItem",dur=1.2), say("douglas","c27+0.2","c27+1.4"),
  B("c27+1.6","drop","douglas",object="box",velocity=[120,-300]), sfx("c27+1.6","whoosh_down",0.7), sfx("c27+2.2","box_thud",0.9),
  B("c27+2.0","react","douglas",name="susto"), FX("douglas","c27+2.1","wideEyes",20), sfx("c27.end+0.1","record_scratch",0.8)],
 "camera":[cutk("+0",[540,1100],1.1), cutk("c26+0.4","douglas.head",1.9,offset=[-170,150]), cutk("c26+1.6","tel.head",1.8,offset=[0,200]), cutk("c26+3.0",[530,1150],1.4),
  cutk("c27","douglas.head",1.7,offset=[0,200]), cutk("c27+1.6","prop:box",2.0), cutk("c27+2.4","douglas.head",2.5,offset=[0,100]), cutk("c27+3.0","tel.head",2.3,offset=[0,100])]}

# ================= CENA 13 — o soterramento (c28-c29)
s13={"id":"s13","start":"s12.end","end":"c29.end+0.1","set":"cinema","setOptions":{"lights":"on","seats":True,"screen":"O GAROTO QUE|NUNCA ACERTA"},
 "note":"o maior momento: as fatias jorram, a montanha cresce até cobrir o palco e as poltronas; só as cabeças pra fora; a plateia gargalha",
 "actors":{"tel":{"x":360,"facing":"right","view":"q24","emotion":"surprised"},"douglas":{"x":720,"facing":"left","view":"q24","emotion":"surprised"}},
 "objects":{"pile":{"kind":"pizzaPile","x":540,"y":2300,"scale":0.4,"z":8.6},
  **{"f%d"%i:{"kind":"pizza","x":540,"y":1500,"scale":0.9,"z":7,"hidden":True} for i in range(8)}},
 "beats":[sfx("c28","avalanche",1.0), sfx("c28+2.0","avalanche",0.9),
  *sum([[show("f%d"%i,"c28+%.2f"%(0.18*i)), B("c28+%.2f"%(0.18*i+0.02),"drop",object="f%d"%i,velocity=[(-1)**i*(300+90*i),-1500-60*i])] for i in range(8)],[]),
  B("c28+0.3","obj",object="pile",to=[540,1960],scale=1.25,dur=3.2,ease="easeOut"), B("c28+0.4","react","tel",name="desespero"), B("c28+0.5","react","douglas",name="susto"),
  sfx("c29","audience_laugh",1.0), sfx("c29+1.2","audience_laugh",0.7), SFX_("c29","focusLines",24)],
 "camera":[keep(cam("+0","cut",[540,1100],1.2)), {"at":"c28+0.3","shake":12,"frames":40}, keep(cam("c28+2.6","reveal",[540,1100],1.0,frames=20)), cam("c29+0.8","snap","tel.head",2.3)]}

# ================= CENA 14 — os créditos (c30)
s14={"id":"s14","start":"s13.end","end":"c30.end+0.2","set":"cinema","setOptions":{"lights":"off","seats":True},
 "note":"tela preta, créditos sobem; Tel aliviado, suspira",
 "actors":{"tel":{"x":540,"facing":"right","view":"q24","emotion":"calm"}},
 "objects":{"cr1":word("FIM",540,700,1.6,col="#ffffff"),"cr2":word("Elenco: TEL",540,1180,0.9,col="#f2c94c")},
 "beats":[show("cr1","+0.05",0.3), show("cr2","+0.05",0.3), B("+0.1","obj",object="cr1",to=[540,260],dur=2.4,ease="linear"),
  B("+0.1","obj",object="cr2",to=[540,760],dur=2.4,ease="linear"), FX("tel","c30+1.0","faceClear"), B("c30+0.8","react","tel",name="alivio")],
 "camera":[dict(cam("+0","cut",[540,960],1.0),keepZoom=True,hold=True)]}

# ================= CENA 15 — o outro dia e a reviravolta (c31-c34)
s15={"id":"s15","start":"s14.end","end":"end","set":"quarto","setOptions":{"morning":True},
 "note":"o quarto de manhã: Tel acorda feliz, se espreguiça; a MESMA música; congela; 'O Garoto que Nunca Acerta 2. Agora em três D.' — o 3D pipoca; desespero; FIM imediato",
 "actors":{"tel":{"x":540,"facing":"right","view":"q24","emotion":"happy"}},
 "objects":{"tv2":{"kind":"telao","label":"O GAROTO QUE|NUNCA ACERTA 2","x":540,"y":1520,"scale":0.62,"z":-1.5,"hidden":True},"g3d":{"kind":"sign3d","x":540,"y":470,"scale":0.8,"z":9.4,"hidden":True}},
 "beats":[sfx("+0","ding",0.4), B("+0.2","clip","tel",clip="cheer",dur=1.4), FX("tel","c31+2.4","shine"),
  B("c32+1.0","emotion","tel",value="surprised"), FX("tel","c32+1.0","wideEyes",20), FX("tel","c32+1.4","bgDark",120),
  *pop("tv2","c34",0.62,"reveal_sting"), *pop("g3d","c34+3.6",0.8,"stamp"),
  B("c34+3.8","react","tel",name="desespero"), FX("tel","c34+3.8","bgBlue",60), sfx("c34+3.9","wahwah",0.9), B("c34.end-0.05","freeze",frames=10)],
 "camera":[cam("+0","cut","tel",1.5), keep(cam("c32+1.0","emotional","tel.head",2.5,lag=10)), dict(cam("c34","reveal",[540,900],1.05,frames=16),keepZoom=True,hold=True),
  keep(cam("c34+3.8","punch","tel.head",2.3,offset=[0,-60]))]}

SC=[s01,s02,s03,s04,s05,s06,s07,s09,s10,s11,s12,s13,s14,s15]
for sc in SC:
    sc.setdefault("focus","tel" if "tel" in sc["actors"] else next(iter(sc["actors"])))
    for c in sc["camera"]:
        t=c.get("target")
        if isinstance(t,dict) and "mix" in t and not any(str(x).startswith("prop:") for x in t["mix"]):
            c["target"]=t["mix"][0]; c["zoom"]=max(1.3,min(c["zoom"],2.0)); c["offset"]=[0,max(60,(c.get("offset") or [0,0])[1])]
    for b in sc["beats"]:
        if b.get("until") == "end" and b["do"] != "grade": b["until"] = sc["id"] + ".end"
d={"episode":"ep04-garoto-nunca-acerta","title":"O Garoto que Nunca Acerta","fps":30,"acting":"v5",
 "narration":"narracao.mp3","subtitles":"narracao.srt","words":"palavras.json",
 "captions":{"enabled":True,"prefer":"low","zones":[{"from":0,"to":"end","zone":"bottom"}],"style":{"size":84,"minSize":84,"maxWords":3,"pop":1.1,"upper":False}},"pacing":{"maxShot":2.6,"minShot":1.2,"grammar":"cine"},
 "music":[mu("comica",0,"c4.end+0.2",0.32,0.05,0.1), mu("montagem","c5","c6.end",0.3,0.1,0.1), mu("epica","c6.end","c9.end+0.1",0.5,0.05,0.05),
  mu("comica","c10+0.4","c11.end",0.3,0.2,0.1), mu("epica","c12-0.1","c12.end+0.1",0.32,0.1,0.2), mu("comica","c13","c14.end",0.3,0.05,0.1),
  mu("romance","c15","c16+1.4",0.34,0.1,0.05), mu("comica","c19","c22.end",0.32,0.05,0.1), mu("suspense","c23","c25.end",0.32,0.1,0.1),
  mu("festa","c26","c27+1.5",0.3,0.1,0.05), mu("montagem","c28","c29.end",0.34,0.05,0.2), mu("piano","c30","c31.end+0.2",0.36,0.2,0.3),
  mu("epica","c32+0.3","end",0.5,0.05,0.05)],
 "ambience":[amb("amb_praca",0,"c6.end",0.14), amb("murmur","c10","c19.end",0.12), amb("amb_praca","c20","c22.end",0.14), amb("murmur","c26","c29.end",0.18)],
 "scenes":SC}
json.dump(d,open(os.path.join(here,"roteiro.json"),"w"),ensure_ascii=False,indent=1)
print("roteiro.json written")
