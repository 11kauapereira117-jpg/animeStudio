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
s01={"id":"s01","start":"start","end":"c1.end+0.1","set":"praca","setOptions":{"frontBushes":[]},"dof":True,"pacing":False,
 "note":"começa já na magia: o portal acende, uma garota de 18 entra na luz; a praça cheia; 'Nessa cidade' puxa a câmera pra trás",
 "actors":{"extra70":{"x":540,"facing":"right","view":"q24","emotion":"happy"},
  **crowd({"extra71":150,"extra72":330,"extra73":760,"extra74":940})},
 "objects":{"portal":{"kind":"portal","x":560,"y":1600,"scale":0.9,"z":-0.5},"w18":word("18 ANOS",540,520,1.2)},
 "beats":[sfx("+0","magic",0.9), FX("extra70","+0","goldAura",60), FX("extra70","+0.1","shine"), B("+0.2","react","extra70",name="alegria"),
  *[B("+0.3","clip",a,clip="cheer",dur=1.4) for a in ("extra71","extra74")], B("+0.5","clip","extra72",clip="point",dur=1.2),
  *pop("w18","c1+2.4",1.2,"whoosh_up"), hide("w18","c1+4.4",0.2), B("c1+3.0","vanish","extra70"), sfx("c1+3.0","teleport",0.7)],
 "camera":[dict(cam("+0","cut","extra70.head",2.6,offset=[0,80]),keepZoom=True), dict(cam("+0.1","reveal",[540,1000],1.0,lag=2,frames=36),keepZoom=True),
  dict(cam("c1+3.0","punch","prop:portal",1.4,offset=[0,-200]),keepZoom=True)]}

# ================= CENA 2 — Douglas: a pizza infinita (c2-c3)
P=[(330,1080,-20),(730,1060,25),(250,860,40),(820,840,-35),(420,720,10),(660,700,-15)]
s02={"id":"s02","start":"s01.end","end":"c3.end+0.1","set":"praca","setOptions":{"frontBushes":[]},
 "note":"Douglas na luz do portal; a pizza aparece nas mãos; cada fatia que ele pega vira duas — as fatias pipocam em volta",
 "actors":{"douglas":{"x":540,"facing":"right","view":"q24","emotion":"happy"}, **crowd({"extra71":140,"extra74":950},emo="surprised")},
 "objects":{"portal":{"kind":"portal","x":560,"y":1600,"scale":0.9,"z":-0.5},"pz":{"kind":"pizzaWhole","heldBy":"douglas","anchor":"hand","hidden":True},
  **{"p%d"%i:{"kind":"pizza","x":x,"y":y,"scale":0.9,"rotation":r,"z":5,"hidden":True} for i,(x,y,r) in enumerate(P)}},
 "beats":[FX("douglas","+0","goldAura",40), sfx("c2+1.6","magic",0.7), *pop("pz","c2+1.8",1.0,None), B("c2+1.9","react","douglas",name="alegria"), FX("douglas","c2+2.0","shine"),
  *sum([pop("p%d"%i,"c3+%.2f"%(1.3+0.22*i),0.9,"pop") for i in range(6)],[]), FX("douglas","c3+1.4","wideEyes",20), sfx("c3+2.6","ding",0.6),
  B("c3+1.0","clip","extra71",clip="point",dur=1.2), B("c3+1.2","react","extra74",name="susto")],
 "camera":[cam("+0","cut","douglas.head",2.2,offset=[0,120]), keep(cam("c2+1.8","punch","prop:pz",2.4)), keep(cam("c3+1.2","reveal","douglas",1.25,offset=[0,-60],frames=24))]}

# ================= CENA 3 — a pizzaria em dez minutos (c4)
s03={"id":"s03","start":"s02.end","end":"c4.end+0.15","set":"pizzaria",
 "note":"corte seco: Douglas dono da pizzaria, avental, clientes na fila, montanha de pizza; 'cash!'",
 "actors":{"douglas":{"x":420,"facing":"right","view":"q24","emotion":"smug"}, **crowd({"extra75":760,"extra76":930},y=1480,s=0.8,emo="happy")},
 "objects":{"pile":{"kind":"pizzaPile","x":540,"y":1960,"scale":0.8,"z":8.5},"w10":word("10 MIN",780,560,1.1)},
 "beats":[sfx("+0","whoosh_short",0.6), sfx("+0.1","cash",0.8), B("+0.1","clip","douglas",clip="present",dur=1.2), *pop("w10","+0.15",1.1,None), hide("w10","c4.end",0.15),
  B("+0.4","clip","extra75",clip="cheer",dur=1.2), FX("douglas","c4+1.4","shine")],
 "camera":[cam("+0","cut","douglas",1.5,offset=[0,-40]), cam("c4+1.2","snap","douglas.head",2.2)]}

# ================= CENA 4 — a minha vez (c5-c6)
s04={"id":"s04","start":"s03.end","end":"c6.end+0.2","set":"praca","setOptions":{"frontBushes":[]},"dof":True,
 "note":"Tel na frente do portal, confiante; grita o desejo de braço pra cima; linhas de foco e aura dourada",
 "actors":{"tel":{"x":540,"facing":"right","view":"q24","emotion":"smug"}, "douglas":{"x":200,"y":1480,"scale":0.8,"z":-2,"facing":"right","view":"q24","emotion":"happy"},
  **crowd({"extra71":900},emo="calm")},
 "objects":{"portal":{"kind":"portal","x":560,"y":1600,"scale":0.9,"z":-0.5}},
 "beats":[B("+0","walk","tel",to=560,dur=0.6), FX("tel","c5+1.5","shine"), B("c5+1.6","emotion","tel",value="smug"),
  say("tel","c6"), B("c6","clip","tel",clip="pointUp",dur=2.6), SFX_("c6","focusLines",50), FX("tel","c6","goldAura",80), sfx("c6","whoosh_up",0.7),
  B("c6+0.8","clip","douglas",clip="cheer",dur=1.6), sfx("c6.end","magic",0.9)],
 "camera":[cam("+0","cut","tel",1.5,offset=[0,-40]), keep(cam("c6","punch","tel.head",2.5,offset=[0,60])), keep(cam("c6.end-0.4","reveal","tel",1.3,frames=18))]}

# ================= CENA 5 — o épico: música, vento, dragões (c7-c9)
s05={"id":"s05","start":"s04.end","end":"c9.end+0.2","set":"fantasia",
 "note":"mundo do filme: luz dourada, vento no cabelo, partículas; o dragão cruza o céu cuspindo fogo; Tel herói",
 "actors":{"tel":{"x":540,"facing":"right","view":"q24","emotion":"smug"}},
 "objects":{"dragon":{"kind":"dragon","x":-500,"y":520,"scale":0.9,"z":-1}},
 "beats":[FX("tel","+0","goldAura",200), FX("tel","+0","confetti",60), sfx("c8","wind",0.8), FX("tel","c8","trail",30), B("c8+0.3","clip","tel",clip="telLookUp",dur=1.2),
  B("c9","obj",object="dragon",to=[1500,420],dur=3.2,ease="linear"), sfx("c9","whoosh_up",0.7), B("c9+0.8","react","tel",name="alegria"),
  B("c9+1.6","clip","tel",clip="pointUp",dur=1.6), SFX_("c9+1.6","speedLines",30)],
 "camera":[keep(cam("+0","cut","tel",1.6,offset=[0,-60])), keep(cam("c8","emotional","tel.head",2.3,lag=14)), keep(cam("c9","reveal",[540,800],1.0,frames=30))]}

# ================= CENA 6 — o pão: a padaria comum e a voz de cinema (c10-c14)
s06={"id":"s06","start":"s05.end","end":"c14.end+0.15","set":"padaria","setOptions":{"vitrine":{"x":760,"w":560}},
 "note":"corte seco da música (record scratch): luz chapada; Tel com 3 moedas; a voz de cinema (fundo escuro); o padeiro encara; 'era o narrador!'",
 "actors":{"tel":{"x":120,"facing":"right","view":"q24","emotion":"happy"},"padeiro":{"x":820,"facing":"left","view":"q24","emotion":"calm","z":-1},
  **crowd({"extra77":1000},y=1470,s=0.78,emo="calm")},
 "objects":{"coins":{"kind":"coins","heldBy":"tel","anchor":"hand","hidden":True},"w3":word("R$ 3,00",360,640,1.0,col="#ffffff")},
 "beats":[sfx("+0","record_scratch",0.9), B("+0.1","walk","tel",to=420,dur=1.4), sfx("c11","ding",0.5),
  show("coins","c12"), B("c12","clip","tel",clip="present",dur=1.6), FX("tel","c12","bgDark",150), *pop("w3","c12+1.2",1.0,None), hide("w3","c12.end",0.2),
  B("c13","look","padeiro",target="tel"), B("c13","emotion","padeiro",value="annoyed"), FX("padeiro","c13+0.2","bgRed",50), FX("tel","c13+0.6","faceSweat"),
  B("c14","react","tel",name="susto"), FX("tel","c14","exclaim",24), sfx("c14","reveal_sting",0.7)],
 "camera":[cam("+0","cut","tel",1.5), keep(cam("c12","emotional","tel.head",2.4,lag=10)), keep(cam("c13","punch","padeiro.head",2.7)), cam("c14","snap","tel.head",2.4)]}

# ================= CENA 7 — Júlia entra (c15-c16)
s07={"id":"s07","start":"s06.end","end":"c16.end+0.45","set":"padaria","setOptions":{"vitrine":{"x":760,"w":560}},
 "note":"entrada exagerada: fundo rosa, vento no cabelo dela, câmera lenta; corações no Tel; ele se encosta no balcão, sorriso de galã... silêncio",
 "actors":{"julia":{"x":120,"facing":"right","view":"q24","emotion":"calm"},"tel":{"x":480,"facing":"left","view":"q24","emotion":"surprised"},
  "padeiro":{"x":880,"facing":"left","view":"q24","emotion":"annoyed","z":-1}},
 "beats":[B("+0","walk","julia",to=260,dur=1.6), FX("julia","+0","bgPink",80), sfx("+0","wind",0.6), FX("julia","+0.3","shine"),
  FX("tel","c15+1.2","hearts",40), B("c15+1.2","react","tel",name="paixao"),
  B("c16","face","tel",dir="left"), B("c16+0.3","emotion","tel",value="smug"), FX("tel","c16+1.6","shine"), sfx("c16+1.6","ding",0.6)],
 "camera":[keep(cam("+0","emotional","julia.head",2.3,lag=12)), cam("c15+1.2","punch","tel.head",2.6), keep(cam("c16","cut",{"mix":["tel","julia"]},1.4,offset=[0,-40])),
  keep(cam("c16+1.5","punch","tel.head",2.7))]}

# ================= CENA 8 — a vitrine de vidro (c17-c19)
s08={"id":"s08","start":"s07.end","end":"c19.end+0.15","set":"padaria","setOptions":{"vitrine":{"x":760,"w":560}},"pacing":False,
 "note":"o cotovelo escorrega (squeak), câmera lenta, a cara no vidro (glass thud), o pão voa da mão do padeiro; a plateia ri; reações individuais",
 "actors":{"tel":{"x":560,"facing":"left","view":"q24","emotion":"smug"},"julia":{"x":220,"facing":"right","view":"q24","emotion":"calm"},
  "padeiro":{"x":900,"facing":"left","view":"q24","emotion":"annoyed","z":-1}},
 "objects":{"bread":{"kind":"bread","heldBy":"padeiro","anchor":"hand"}},
 "beats":[sfx("c17+0.4","glass_thud",0.25),
  sfx("c18","squeak",0.9), FX("tel","c18","smear",8), B("c18+0.15","react","tel",name="susto"), B("c18+0.5","freeze",frames=8), B("c18+0.8","emotion","tel",value="dizzy"), FX("tel","c18+0.9","confusion",40),
  sfx("c18+0.75","glass_thud",1.0), FX("tel","c18+0.75","impact"), FX("tel","c18+0.8","squash",10),
  B("c18+2.2","drop","padeiro",object="bread",velocity=[-700,-1300]), sfx("c18+2.2","swish",0.8), FX("padeiro","c18+2.2","wideEyes",20),
  sfx("c19","audience_laugh",1.0), *laughs(["julia","padeiro"],"c19+0.3",2.2), B("c19+0.9","emotion","tel",value="embarrassed"), FX("tel","c19+1.0","blush"), FX("tel","c19+2.4","gloom",30)],
 "camera":[cam("+0","cut","tel",1.35), cam("c17+1.2","snap","tel.head",2.3), keep(cam("c18","punch","tel.head",2.7,lag=2)),
  {"at":"c18+0.75","shake":14,"frames":10}, keep(cam("c18+2.2","whip","padeiro.head",2.2)), keep(cam("c19+0.3","snap","julia.head",2.3)),
  keep(cam("c19+1.2","snap","padeiro.head",2.3)), keep(cam("c19+2.0","cut","tel",1.3))]}

# ================= CENA 9 — o telão (c20-c22)
s09={"id":"s09","start":"s08.end","end":"c22.end+0.2","set":"rua",
 "note":"Tel corre pra rua (speed lines), pedestres apontam e riem; o telão: O GAROTO QUE NUNCA ACERTA; fundo azul de desespero",
 "actors":{"tel":{"x":-120,"facing":"right","view":"q24","emotion":"nervous"},
  **crowd({"extra78":180,"extra79":860,"extra80":1000},y=1480,s=0.8)},
 "objects":{"tv":{"kind":"telao","label":"O GAROTO QUE|NUNCA ACERTA","x":560,"y":1500,"scale":0.6,"z":-1.5,"hidden":True}},
 "beats":[run("tel","+0",420,0.9), SFX_("+0","speedLines",24), sfx("+0","whoosh_short",0.8), FX("tel","+0.9","dust"), B("+1.0","face","tel",dir="right"),
  *pop("tv","c20+1.5",0.6,"plip"), B("c20+2.4","look","tel",target=[560,700]), B("c20+2.4","react","tel",name="susto"),
  B("c20+1.0","clip","extra79",clip="point",dur=2.0), *laughs(["extra78","extra80"],"c20+2.6",2.0),
  sfx("c21+2.0","reveal_sting",0.9), SFX_("c21+2.0","focusLines",30), B("c22","react","tel",name="desespero"), FX("tel","c22","bgBlue",70), sfx("c22","wahwah",0.6)],
 "camera":[cam("+0","cut","tel",1.6), dict(cam("c20+1.5","reveal",[560,900],1.05,frames=20),keepZoom=True,hold=True), dict(cam("c21+2.0","punch",[560,840],1.6),keepZoom=True,hold=True),
  keep(cam("c22","punch","tel.head",2.6))]}

# ================= CENA 10 — o cinema e o lanterninha (c23)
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
 "actors":{"tel":{"x":360,"facing":"right","view":"q24","emotion":"smug"},"douglas":{"x":700,"facing":"left","view":"q24","emotion":"happy"}},
 "objects":{"box":{"kind":"pizzaBox","label":"open","heldBy":"douglas","anchor":"hand"}},
 "beats":[sfx("+0","cheer",0.5), B("c26+1.6","clip","tel",clip="present",dur=1.8), FX("tel","c26+1.6","shine"),
  B("c27+1.6","drop","douglas",object="box",velocity=[120,-300]), sfx("c27+1.6","whoosh_down",0.7), sfx("c27+2.2","box_thud",0.9),
  B("c27+2.0","react","douglas",name="susto"), FX("douglas","c27+2.1","wideEyes",20), sfx("c27.end+0.1","record_scratch",0.8)],
 "camera":[cam("+0","cut",{"mix":["tel","douglas"]},1.3,offset=[0,-60]), keep(cam("c26+1.6","punch","tel.head",2.4)),
  keep(cam("c27+1.6","punch","prop:box",2.2)), keep(cam("c27+2.4","snap","douglas.head",2.6))]}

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
 "objects":{"tv2":{"kind":"telao","label":"O GAROTO QUE|NUNCA ACERTA 2","x":540,"y":1520,"scale":0.62,"z":-1.5,"hidden":True},"g3d":{"kind":"sign3d","x":540,"y":860,"scale":0.8,"z":9.4,"hidden":True}},
 "beats":[sfx("+0","ding",0.4), B("+0.2","clip","tel",clip="cheer",dur=1.4), FX("tel","c31+2.4","shine"),
  B("c32+1.0","emotion","tel",value="surprised"), FX("tel","c32+1.0","wideEyes",20), FX("tel","c32+1.4","bgDark",120),
  *pop("tv2","c34",0.62,"reveal_sting"), *pop("g3d","c34+3.6",0.8,"stamp"),
  B("c34+3.8","react","tel",name="desespero"), FX("tel","c34+3.8","bgBlue",60), sfx("c34+3.9","wahwah",0.9), B("c34.end-0.05","freeze",frames=10)],
 "camera":[cam("+0","cut","tel",1.5), keep(cam("c32+1.0","emotional","tel.head",2.5,lag=10)), dict(cam("c34","reveal",[540,900],1.05,frames=16),keepZoom=True,hold=True),
  keep(cam("c34+3.8","punch","tel.head",2.3,offset=[0,-60]))]}

SC=[s01,s02,s03,s04,s05,s06,s07,s08,s09,s10,s11,s12,s13,s14,s15]
for sc in SC:
    sc.setdefault("focus","tel" if "tel" in sc["actors"] else next(iter(sc["actors"])))
    for c in sc["camera"]:
        t=c.get("target")
        if isinstance(t,dict) and "mix" in t and not any(str(x).startswith("prop:") for x in t["mix"]):
            c["target"]=t["mix"][0]; c["zoom"]=max(1.3,min(c["zoom"],2.0)); c["offset"]=[0,max(60,(c.get("offset") or [0,0])[1])]
    for b in sc["beats"]:
        if b.get("until") == "end" and b["do"] != "grade": b["until"] = sc["id"] + ".end"
d={"episode":"ep04-garoto-nunca-acerta","title":"O Garoto que Nunca Acerta","fps":30,
 "narration":"narracao.mp3","subtitles":"narracao.srt","words":"palavras.json",
 "captions":{"enabled":True,"prefer":"low","zones":[{"from":0,"to":"end","zone":"bottom"}],"style":{"size":84,"minSize":84,"maxWords":3,"pop":1.1,"upper":False}},"pacing":{"maxShot":0.85,"minShot":0.33},
 "music":[mu("comica",0,"c4.end+0.2",0.32,0.05,0.1), mu("montagem","c5","c6.end",0.3,0.1,0.1), mu("epica","c6.end","c9.end+0.1",0.5,0.05,0.05),
  mu("comica","c10+0.4","c11.end",0.3,0.2,0.1), mu("epica","c12-0.1","c12.end+0.1",0.32,0.1,0.2), mu("comica","c13","c14.end",0.3,0.05,0.1),
  mu("romance","c15","c16+1.4",0.34,0.1,0.05), mu("comica","c19","c22.end",0.32,0.05,0.1), mu("suspense","c23","c25.end",0.32,0.1,0.1),
  mu("festa","c26","c27+1.5",0.3,0.1,0.05), mu("montagem","c28","c29.end",0.34,0.05,0.2), mu("piano","c30","c31.end+0.2",0.36,0.2,0.3),
  mu("epica","c32+0.3","end",0.5,0.05,0.05)],
 "ambience":[amb("amb_praca",0,"c6.end",0.14), amb("murmur","c10","c19.end",0.12), amb("amb_praca","c20","c22.end",0.14), amb("murmur","c26","c29.end",0.18)],
 "scenes":SC}
json.dump(d,open(os.path.join(here,"roteiro.json"),"w"),ensure_ascii=False,indent=1)
print("roteiro.json written")
