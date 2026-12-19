"""EP02 — "Nessa cidade, tudo que tu pensa da tua ex sai em voz alta" (c1-c52) on the director's narration."""
import json, os
here = os.path.dirname(os.path.abspath(__file__))
M = "../../assets/music/"
def mu(f,a,b,v=0.5,fi=0.15,fo=0.3): return {"file":M+f+".wav","from":a,"to":b,"volume":v,"fadeIn":fi,"fadeOut":fo,"loop":True}
def B(at,do,actor=None,**k):
    d={"at":at,"do":do}
    if actor: d["actor"]=actor
    d.update(k); return d
def sfx(at,s,v=0.8): return B(at,"sfx",sound=s,volume=v)
def cam(at,move,target,zoom,**k): d={"at":at,"move":move,"target":target,"zoom":zoom}; d.update(k); return d
def show(o,at,dur=0.05): return B(at,"obj",object=o,opacity=1,dur=dur)
def hide(o,at,dur=0.05): return B(at,"obj",object=o,opacity=0,dur=dur)
def pop(o,at,s=1.0): return [show(o,at,0.08), B(at,"obj",object=o,scale=s,dur=0.18,ease="easeOut"), sfx(at,"bubble_pop",0.6)]
def say(a,at,until=None): return B(at,"talk",a,**({"until":until} if until else {}))
FX=lambda a,at,fx,fr=12,**k: B(at,"fx",a,fx=fx,frames=fr,**k)

def think(sc, key, who, x, y, at, until=None, k=1.0, act="julgamento", emotion="smug", thinker="tel", zoom=1.45):
    """A thought bubble with the REAL character inside (a small rig of `who`), not an icon."""
    aid = key + "Fig"
    sc["objects"][key] = {"kind":"thought","label":"vazio","x":x,"y":y,"scale":1.6*k,"z":9,"hidden":True}
    sc["actors"][aid] = {"character":who,"x":x+8*k,"y":y+62*k,"scale":0.42*k,"facing":"left" if x > 540 else "right","view":"q24","emotion":emotion,"z":9.5,"hidden":True,"cam":False,"life":True}
    sc["beats"] += [*pop(key,at,1.6*k), B(at+"+0.06","appear",aid,sound=False), B(at+"+0.3","react",aid,name=act)]
    # the camera frames the thinker AND the thought, and holds (no automatic cut hides the bubble)
    sc["camera"] = [c for c in sc["camera"] if c.get("at") != at] + [dict(cam(at,"snap",{"mix":[thinker+".head","prop:"+key]},zoom,lag=3),hold=True)]
    if until:
        sc["beats"] += [B(until,"vanish",aid), hide(key,until,0.2)]
    return sc

# ---------------- CENA 1 — gancho (c1-c2): jantar, balão com a Júlia, Tel arregala os olhos
RT={"table":{"x":540,"w":640}}
s01={"id":"s01","start":"start","end":"c2.end+0.25","set":"restaurante","setOptions":RT,
 "note":"Tel e Bia jantando; Bia enrola o macarrão; Tel prova; balão com a Júlia; Tel arregala os olhos",
 "actors":{"tel":{"x":330,"seated":True,"facing":"right","view":"q24","emotion":"happy"},
  "bia":{"x":750,"seated":True,"facing":"left","view":"q24","emotion":"happy"},
  "extra21":{"x":1000,"y":1380,"scale":0.62,"facing":"left","view":"q50","emotion":"calm","z":-3},
  "extra22":{"x":80,"y":1380,"scale":0.62,"facing":"right","view":"q50","emotion":"happy","z":-3}},
 "objects":{"fork":{"kind":"fork","heldBy":"bia","anchor":"hand"}},
 "beats":[sfx("+0","clink",0.5), B("+0","clip","bia",clip="drink",dur=0.9), sfx("+0.4","clink",0.4),
  B("+0.3","clip","tel",clip="drink",dur=0.8), B("c1:4","react","tel",name="alegria"),
  B("c1:9","look","tel",target=[250,900]),
  B("c2","emotion","tel",value="surprised",dur=0.1), FX("tel","c2","wideEyes",14), sfx("c2","gulp",0.7),
  B("c2:5","react","tel",name="alerta"), FX("tel","c2:5","exclaim",14)],
 "camera":[cam("+0","cut",{"mix":["tel.head","bia.head"]},1.55,offset=[0,230],lag=4),
  cam("c1:4","snap","tel.head",2.4,offset=[80,80],lag=3),
  cam("c1:9","snap",{"mix":["tel.head","prop:think"]},1.9,lag=3),
  cam("c2","punch","tel.head",3.4,offset=[0,30]), {"at":"c2:5","shake":6,"frames":6}]}

# ---------------- CENA 2 — o primeiro encontro (c3-c6)
s02={"id":"s02","start":"s01.end","end":"c4.end+0.3","set":"restaurante","setOptions":RT,
 "note":"'A Júlia fazia esse macarrão bem melhor.' música para (scratch); garçom congela; casal ao lado olha; Bia derruba o garfo; 'Quem é Júlia?!'",
 "actors":{"tel":{"x":330,"seated":True,"facing":"right","view":"q24","emotion":"calm"},
  "bia":{"x":750,"seated":True,"facing":"left","view":"q24","emotion":"happy"},
  "garcom":{"x":1000,"y":1520,"scale":0.86,"facing":"left","view":"q50","emotion":"calm","z":-2},
  "extra21":{"x":60,"y":1380,"scale":0.62,"facing":"right","view":"q50","emotion":"calm","z":-3},
  "extra22":{"x":200,"y":1380,"scale":0.62,"facing":"right","view":"q50","emotion":"happy","z":-3}},
 "objects":{"fork":{"kind":"fork","heldBy":"bia","anchor":"hand"},
  "gl":{"kind":"glass","heldBy":"garcom","anchor":"hand"}},
 "beats":[say("tel","c3","c3.end"), B("c3","emotion","tel",value="happy",dur=0.2),
  sfx("c3.end-0.2","record_scratch",0.8),
  B("c3.end-0.1","drop","bia",object="fork") if False else B("c3.end-0.1","release","bia",prop="fork"), sfx("c3.end+0.1","fork_drop",0.8), hide("fork","c3.end+0.35",0.1),
  B("c3.end","react","bia",name="susto"), FX("bia","c3.end","wideEyes",12),
  B("c3.end","emotion","garcom",value="gape",dur=0.1), B("c3.end","look","garcom",target="tel"),
  B("c3.end+0.15","look","extra21",target="tel"), B("c3.end+0.15","look","extra22",target="tel"),
  B("c3.end+0.65","react","extra22",name="susto"),
  say("bia","c4","c4.end"), B("c4","react","bia",name="raiva"), FX("bia","c4","gloom",30), sfx("c4","step_heavy",0.6)],
 "camera":[cam("+0","snap","tel.head",2.6,offset=[60,80],lag=3),
  cam("c3.end-0.15","cut",{"mix":["bia.head","garcom.head"]},1.6,offset=[0,220],lag=3),
  cam("c3.end+0.55","snap","extra22.head",2.6,offset=[40,60]),
  cam("c4","punch","bia.head",3.4,offset=[0,30]), {"at":"c4","shake":7,"frames":6}]}
s03={"id":"s03","start":"s02.end","end":"c6.end+0.3","set":"restaurante","setOptions":RT,
 "note":"close no Tel desesperado tampando a boca; 'Dois meses!'; Bia de braços cruzados",
 "actors":{"tel":{"x":330,"seated":True,"facing":"right","view":"q24","emotion":"nervous"},
  "bia":{"x":750,"seated":True,"facing":"left","view":"q24","emotion":"angry"},
  "extra21":{"x":60,"y":1380,"scale":0.62,"facing":"right","view":"q50","emotion":"calm","z":-3},
  "extra22":{"x":200,"y":1380,"scale":0.62,"facing":"right","view":"q50","emotion":"happy","z":-3},
  "garcom":{"x":1000,"y":1520,"scale":0.86,"facing":"left","view":"q50","emotion":"gape","z":-2}},
 "objects":{},
 "beats":[B("+0","clip","tel",clip="coverMouth",dur=1.6), FX("tel","+0","sweat",40), sfx("+0","gulp",0.6),
  B("c5:5","react","bia",name="julgamento"), sfx("c5:5","wahwah",0.4),
  B("c6","react","tel",name="vergonha"), FX("tel","c6","gloom",40)],
 "camera":[cam("+0","snap","tel.head",3.4,offset=[0,30]),
  cam("c5:5","cut","bia.head",2.6,offset=[-40,80],lag=3),
  cam("c6","return",{"mix":["tel.head","bia.head"]},1.6,offset=[0,220],lag=4)]}

# ---------------- CENA 3 — o passado (c7-c10): flashback no quarto
s04={"id":"s04","start":"s03.end","end":"c9.end+0.3","set":"quarto","setOptions":{"bed":{"x":540,"w":760}},
 "note":"oito meses; apaga as fotos; bloqueia o número; pula a música, deitado",
 "actors":{"tel":{"x":560,"y":1520,"facing":"right","view":"q24","emotion":"sad","holding":"phone"}},
 "objects":{"card":{"kind":"status","label":"Contato bloqueado","x":540,"y":760,"scale":0.95,"z":9,"hidden":True}},
 "beats":[B("+0","grade",grade="flashback",until="s04.end",opacity=0.35),
  B("+0","clip","tel",clip="telPhone",dur=1.4), sfx("c8","flip",0.5), sfx("c8:3","flip",0.5), sfx("c8:5","ding",0.5),
  *pop("card","c8:6",1.0), hide("card","c9:3",0.15),
  B("c9","clip","tel",clip="telPhone",dur=1.0), sfx("c9:4","plip",0.6), B("c9:5","react","tel",name="tristeza")],
 "camera":[cam("+0","cut","tel.head",2.2,offset=[60,160],lag=3),
  cam("c8","object",[600,1180],2.4,lag=2),
  cam("c8:6","object",[540,760],1.6),
  cam("c9:3","snap","tel.head",2.8,offset=[0,60])]}
s05={"id":"s05","start":"s04.end","end":"c10.end+0.3","set":"quarto","setOptions":{"bed":{"x":540,"w":760}},
 "note":"'Só esqueci de apagar ela da minha cabeça.' Tel fecha os olhos e a Júlia aparece no pensamento",
 "actors":{"tel":{"x":560,"y":1520,"facing":"right","view":"q24","emotion":"sad"}},
 "objects":{},
 "beats":[B("+0","grade",grade="flashback",until="s05.end",opacity=0.3), B("+0.1","clip","tel",clip="headDown",dur=1.2),
  B("c10:5","react","tel",name="vergonha")],
 "camera":[cam("+0","snap","tel.head",3.0,offset=[60,40]), cam("c10:4","return",{"mix":["tel.head","prop:think"]},1.9,lag=4)]}

# ---------------- CENA 4 — a cidade enlouquece (c11-c17)
RT2={"table":{"x":540,"w":640},"sky":"dusk"}
s06={"id":"s06","start":"s05.end","end":"c13.end+0.35","set":"restaurante","setOptions":RT2,
 "note":"aniversário de casamento: 'A Vanessa nunca reclamava do meu salário.' esposa levanta a sobrancelha devagar",
 "actors":{"marido":{"x":330,"seated":True,"facing":"right","view":"q24","emotion":"happy"},
  "esposa":{"x":750,"seated":True,"facing":"left","view":"q24","emotion":"happy"}},
 "objects":{"gl":{"kind":"glass","heldBy":"esposa","anchor":"hand"}},
 "beats":[sfx("+0","clink",0.6), B("+0.2","clip","esposa",clip="drink",dur=0.9), FX("esposa","c12","hearts",24),
  say("marido","c13","c13.end"), B("c13","emotion","marido",value="smug",dur=0.2),
  B("c13:4","react","esposa",name="desconfianca"), sfx("c13:4","heartbeat",0.6),
  FX("esposa","c13.end","gloom",20)],
 "camera":[cam("+0","cut",{"mix":["marido.head","esposa.head"]},1.55,offset=[0,230],lag=4),
  cam("c13","snap","marido.head",2.6,offset=[60,70],lag=3),
  cam("c13:4","cut","esposa.head",2.7,offset=[-30,50],lag=3)]}
s07={"id":"s07","start":"s06.end","end":"c15.end+0.45","set":"igreja",
 "note":"um noivo pensa na ex na hora do sim: 'Eu queria que fosse a Camila.' noiva solta o buquê; convidados chocados",
 "actors":{"noiva":{"x":420,"facing":"right","view":"q24","emotion":"happy"},
  "noivo":{"x":690,"facing":"left","view":"q24","emotion":"calm"},
  "padre":{"x":560,"y":1450,"scale":0.86,"facing":"left","view":"front","emotion":"calm","z":-2},
  "extra1":{"x":-30,"y":1780,"scale":1.14,"facing":"right","view":"q50","emotion":"happy","z":5},
  "extra2":{"x":1110,"y":1790,"scale":1.14,"facing":"left","view":"q50","emotion":"excited","z":5}},
 "objects":{"bouquet":{"kind":"bouquet","heldBy":"noiva","anchor":"handB"}},
 "beats":[sfx("+0","church_bell",0.4),
  say("noivo","c15","c15.end"), B("c15","emotion","noivo",value="happy",dur=0.2),
  B("c15.end","drop",object="bouquet"), sfx("c15.end+0.3","soft_thud",0.6),
  B("c15.end","react","noiva",name="susto"), FX("noiva","c15.end","wideEyes",12),
  B("c15.end+0.15","react","padre",name="susto"), sfx("c15.end+0.1","gasp_crowd",0.6),
  B("c15.end+0.2","react","noivo",name="alerta")],
 "camera":[cam("+0","reveal",[560,1250],1.3,lag=4),
  cam("c15","snap","noivo.head",2.8,offset=[0,60]),
  cam("c15.end-0.05","cut",{"mix":["noiva.head","noivo.head"]},1.7,offset=[0,240],lag=3)]}
s08={"id":"s08","start":"s07.end","end":"c17.end+0.5","set":"igreja",
 "note":"'E até o padre…' 'Ai, saudade da Cláudia.' padre olha pra cima, constrangido; senhora se benze",
 "actors":{"padre":{"x":540,"facing":"right","view":"front","emotion":"calm"},
  "senhora":{"x":900,"y":1700,"scale":1.08,"facing":"left","view":"q50","emotion":"calm","z":5},
  "noiva":{"x":250,"y":1560,"scale":0.9,"facing":"right","view":"q50","emotion":"angry","z":-1}},
 "objects":{},
 "beats":[B("c16:3","react","padre",name="paixao"), say("padre","c17","c17.end"),
  B("c17","look","padre",target=[540,300]), FX("padre","c17","hearts",24),
  B("c17.end-0.35","react","padre",name="sorrisoSemGraca"), FX("padre","c17.end-0.35","blush",30),
  B("c17.end+0.3","react","senhora",name="susto"), sfx("c17.end+0.3","church_bell",0.5)],
 "camera":[cam("+0","cut","padre.head",2.2,offset=[0,160],lag=3),
  cam("c17","snap","padre.head",3.0,offset=[0,40]),
  cam("c17.end+0.2","comic","senhora.head",2.8,offset=[0,40])]}

# ---------------- CENA 5 — a prefeitura (c18-c22)
s09={"id":"s09","start":"s08.end","end":"c19.end+0.3","set":"rua",
 "note":"multa de 500 reais: placa PROIBIDO PENSAR NA EX; gente andando e cantarolando pra se distrair",
 "captions":"bottom",
 "actors":{"extra23":{"x":180,"facing":"right","view":"q64","emotion":"nervous"},
  "extra24":{"x":930,"facing":"left","view":"q64","emotion":"nervous"},
  "extra33":{"x":700,"y":1480,"scale":0.82,"facing":"left","view":"q24","emotion":"surprised","z":-2}},
 "objects":{"sign":{"kind":"sign","label":"PROIBIDO|PENSAR NA EX|MULTA R$ 500","x":560,"y":1560,"scale":0.95,"z":-1}},
 "beats":[sfx("+0","stamp",0.7), B("+0.2","walk","extra23",to=820,dur=6.8), B("+0.2","walk","extra24",to=260,dur=7.0),
  say("extra23","c19","c19.end"), say("extra24","c19:2","c19.end")],
 "camera":[cam("+0","object",[560,900],1.35,lag=2),
  cam("c18:5","reveal",[540,1200],1.2,lag=4),
  dict(cam("c19:2","snap",{"mix":["extra23.head","extra24.head"]},1.25,lag=3),hold=True)]}
s10={"id":"s10","start":"s09.end","end":"c22.end+0.4","set":"rua",
 "note":"'Nome da ex?' 'Patrícia.' 'Mais quinhentos. Pensou nela de novo.' — duas multas",
 "actors":{"fiscal":{"x":330,"facing":"right","view":"q24","emotion":"calm"},
  "multado":{"x":740,"facing":"left","view":"q24","emotion":"nervous"}},
 "objects":{"m1":{"kind":"multa","heldBy":"fiscal","anchor":"hand"},
  "m2":{"kind":"multa","heldBy":"fiscal","anchor":"handB","hidden":True},
  "sign":{"kind":"sign","label":"PROIBIDO|PENSAR NA EX","x":1000,"y":1500,"scale":0.7,"z":-2}},
 "beats":[say("fiscal","c20","c20.end"), B("c20","clip","fiscal",clip="point",dur=0.7),
  say("multado","c21","c21.end"), B("c21","emotion","multado",value="happy",dur=0.15), FX("multado","c21","hearts",20),
  B("c21.end","clip","fiscal",clip="present",dur=0.8), sfx("c21.end","stamp",0.8),
  say("fiscal","c22","c22.end"), show("m2","c22:2"), B("c22:2","clip","fiscal",clip="present",dur=0.8), sfx("c22:4","stamp",0.9), sfx("c22:5","cash",0.6),
  B("c22:4","react","multado",name="indignado"), FX("multado","c22:4","impact",10)],
 "camera":[cam("+0","cut",{"mix":["fiscal.head","multado.head"]},1.6,offset=[0,220],lag=4),
  cam("c20","snap","fiscal.head",2.8,offset=[40,60]),
  cam("c21","snap","multado.head",2.8,offset=[-40,60]),
  cam("c21.end","cut",{"mix":["fiscal.head","prop:m1"]},2.0,lag=3),
  cam("c22","cut","fiscal.head",2.6,offset=[40,60],lag=3),
  cam("c22:4","punch","multado.head",3.4,offset=[0,30]), {"at":"c22:4","shake":7,"frames":6}]}

# ---------------- CENA 6 — a vingança da Júlia (c23-c28)
s11={"id":"s11","start":"s10.end","end":"c24.end+0.3","set":"cozinha","setOptions":{"tile":"#f0d9c4","accent":"#c8324a","couplePhoto":True},
 "note":"a Júlia percebe que pode usar isso contra o Tel: sorriso debochado, plano na cabeça",
 "actors":{"julia":{"x":540,"facing":"right","view":"q24","emotion":"calm","holding":"phone"},
  "sogra":{"x":1060,"y":1520,"scale":0.86,"facing":"left","view":"q50","emotion":"happy","z":-2}},
 "objects":{},
 "beats":[B("+0","clip","julia",clip="telPhone",dur=1.2), B("c24","react","julia",name="julgamento"), FX("julia","c24:3","shine",10), sfx("c24:3","ding",0.6),
  B("c24:6","emotion","julia",value="smug",dur=0.2)],
 "camera":[cam("+0","cut","julia.head",2.2,offset=[40,160],lag=3), cam("c24","snap","julia.head",3.0,offset=[0,40]), cam("c24:6","punch","julia.head",3.6,offset=[0,30])]}
s12={"id":"s12","start":"s11.end","end":"c26:2","set":"mercado","setOptions":{"endCap":820},
 "note":"no mercado: Tel empurrando o carrinho; Júlia aparece atrás da gôndola",
 "actors":{"tel":{"x":100,"facing":"right","view":"q64","emotion":"calm"},
  "julia":{"x":820,"y":1560,"facing":"left","view":"q24","emotion":"smug","z":-1,"hidden":True},
  "extra27":{"x":1100,"y":1470,"scale":0.8,"facing":"left","view":"q50","emotion":"calm","z":-2}},
 "objects":{"cart":{"kind":"cart","heldBy":"tel","anchor":"hand","scale":0.9}},
 "beats":[B("+0","walk","tel",to=360,dur=1.4), sfx("+0","rustle",0.4), B("+0","walk","extra27",to=600,dur=2.4),
  B("c25:3","appear","julia",sound=False), sfx("c25:3","pop",0.6), FX("julia","c25:3","shine",8),
  B("c25:4","emotion","tel",value="surprised",dur=0.1), FX("tel","c25:4","exclaim",12), FX("tel","c25:4","wideEyes",12)],
 "camera":[cam("+0","cut",{"mix":["tel.head","prop:cart"]},1.6,offset=[0,160],lag=4),
  cam("c25:3","snap",{"mix":["tel.head","julia.head"]},1.7,offset=[0,200],lag=3)]}
s13={"id":"s13","start":"s12.end","end":"c26:6","set":"academia","setOptions":{"treadmills":[360,760]},
 "note":"na academia: Tel correndo na esteira; Júlia surge na esteira ao lado",
 "actors":{"tel":{"x":360,"facing":"right","view":"q24","emotion":"nervous"},
  "julia":{"x":760,"facing":"left","view":"q24","emotion":"smug","hidden":True},
  "extra28":{"x":-120,"y":1480,"scale":0.82,"facing":"right","view":"q24","emotion":"excited","z":-2}},
 "objects":{},
 "beats":[sfx("+0","treadmill",0.5), FX("tel","+0","sweat",40),
  B("+0.3","appear","julia",sound=False), sfx("+0.3","pop",0.6), B("+0.4","react","tel",name="desespero")],
 "camera":[cam("+0","cut",{"mix":["tel.head","julia.head"]},1.7,offset=[0,220],lag=3)]}
s14={"id":"s14","start":"s13.end","end":"c28.end+0.4","set":"banco","setOptions":{"ropes":[60,1020],"ticket":"047"},
 "note":"fila do banco: Tel esconde o rosto; Júlia atrás; 'Meu Deus, como ela tá bonita hoje.' 'Obrigada, eu sei.'",
 "actors":{"extra25":{"x":-40,"y":1560,"scale":0.95,"facing":"right","view":"q50","emotion":"calm","z":-1},
  "extra29":{"x":1000,"y":1460,"scale":0.78,"facing":"left","view":"q50","emotion":"calm","z":-2},
  "extra30":{"x":120,"y":1460,"scale":0.78,"facing":"right","view":"q50","emotion":"nervous","z":-2},
  "tel":{"x":420,"facing":"right","view":"q24","emotion":"nervous"},
  "julia":{"x":720,"facing":"left","view":"q24","emotion":"smug"}},
 "objects":{},
 "beats":[B("+0","clip","tel",clip="coverMouth",dur=1.1), sfx("+0","ding",0.5),
  say("tel","c27","c27.end"), B("c27","react","tel",name="paixao"), FX("tel","c27","hearts",30),
  B("c27.end","react","tel",name="alerta"), B("c27.end","clip","tel",clip="coverMouth",dur=1.0),
  say("julia","c28","c28.end"), B("c28","react","julia",name="julgamento"), FX("julia","c28","shine",10),
  B("c28","look","extra25",target="tel"), B("c28.end","react","tel",name="vergonha"), sfx("c28.end","wahwah",0.4)],
 "camera":[cam("+0","cut",{"mix":["tel.head","julia.head"]},1.65,offset=[0,220],lag=3),
  cam("c27","snap","tel.head",2.8,offset=[40,60]),
  cam("c28","punch","julia.head",3.2,offset=[0,40]),
  cam("c28.end","return",{"mix":["tel.head","julia.head"]},1.65,offset=[0,220],lag=4)]}

# ---------------- CENA 7 — o desespero (c29-c33)
s15={"id":"s15","start":"s14.end","end":"c31:2","set":"rua",
 "note":"Tel andando rápido; números, futebol e bolo surgem no balão",
 "actors":{"tel":{"x":-120,"facing":"right","view":"q64","emotion":"nervous"},
  "extra31":{"x":1300,"y":1520,"scale":0.9,"facing":"left","view":"q64","emotion":"calm","z":-1},
  "extra32":{"x":-500,"y":1680,"scale":1.15,"facing":"right","view":"q64","emotion":"happy","z":6}},
 "objects":{"t1":{"kind":"thought","label":"sete","x":700,"y":820,"z":9,"hidden":True},
  "t2":{"kind":"thought","label":"bola","x":700,"y":820,"z":9,"hidden":True},
  "t3":{"kind":"thought","label":"bolo","x":700,"y":820,"z":9,"hidden":True}},
 "beats":[B("+0","walk","tel",to=480,dur=2.0), FX("tel","+0","speedLines",10), B("+0.4","walk","extra31",to=-300,dur=4.5), B("c30:2","walk","extra32",to=1600,dur=2.2), sfx("+0","step",0.5), sfx("+0.5","step",0.5), sfx("+1.0","step",0.5),
  *pop("t1","c30",1.0), hide("t1","c30:4"), *pop("t2","c30:4",1.0), hide("t2","c30:7"), *pop("t3","c30:7",1.0), hide("t3","c31:2-0.05"),
  B("c30","look","tel",target=[700,820])],
 "camera":[cam("+0","track","tel.head",1.8,offset=[120,200],lag=5), cam("c30","snap",{"mix":["tel.head","prop:t1"]},1.8,lag=3)]}
s16={"id":"s16","start":"s15.end","end":"c33.end+0.35","set":"rua",
 "note":"'Sete vezes sete, quarenta e nove. Sete vezes oito… Júlia.' o 56 vira o rosto da Júlia; Tel segura a cabeça",
 "actors":{"tel":{"x":480,"facing":"right","view":"q24","emotion":"nervous"},
  "extra26":{"x":900,"y":1450,"scale":0.8,"facing":"left","view":"q50","emotion":"calm","z":-2}},
 "objects":{"t1":{"kind":"thought","label":"sete","x":720,"y":840,"z":9}},
 "beats":[say("tel","c31:2","c31.end"), say("tel","c32","c32.end"),
  hide("t1","c32:4",0.2), sfx("c32:4","record_scratch",0.5),
  B("c32:4","react","tel",name="desespero"), FX("tel","c32:4","scare",14),
  B("c33","react","extra26",name="confusao"), FX("tel","c33","confusion",30)],
 "camera":[cam("+0","snap",{"mix":["tel.head","prop:t1"]},1.8,lag=3),
  cam("c32:4","punch","tel.head",3.4,offset=[0,30]), {"at":"c32:4","shake":8,"frames":6},
  cam("c33","comic",{"mix":["tel.head","extra26.head"]},1.7,offset=[0,200],lag=3)]}

# ---------------- CENA 8 — a verdade (c34-c41): praça ao entardecer, banco, piano
BN={"kind":"bench","x":540,"y":1660,"scale":1.0,"z":8}
s17={"id":"s17","start":"s16.end","end":"c36.end+0.2","set":"parque",
 "note":"Bia chama pra conversar; sentados no banco; 'Tel… tu ainda gosta dela?' Bia olha direto",
 "actors":{"tel":{"x":380,"seated":True,"facing":"right","view":"q24","emotion":"nervous"},
  "bia":{"x":700,"seated":True,"facing":"left","view":"q24","emotion":"calm"}},
 "objects":{"bench":BN},
 "beats":[
  B("c35:4","emotion","bia",value="sad",dur=0.4),
  say("bia","c36","c36.end"), B("c36","look","bia",target="tel"), B("c36:3","emotion","tel",value="nervous",dur=0.2), sfx("c36.end","heartbeat",0.5)],
 "camera":[cam("+0","reveal",{"mix":["tel.head","bia.head"]},1.4,offset=[0,260],lag=6),
  cam("c34:5","snap","bia.head",2.3,offset=[-40,90],lag=5),
  cam("c35","cut","tel.head",2.5,offset=[40,80],lag=5),
  cam("c36","cut","bia.head",2.8,offset=[-40,60],lag=5)]}
s18={"id":"s18","start":"s17.end","end":"c41.end+0.5","set":"parque",
 "note":"Tel abaixa a cabeça; a boca responde antes; 'Eu não sinto falta da Júlia… eu só tenho medo de ficar sozinho.' pausa; Bia perde a desconfiança",
 "actors":{"tel":{"x":380,"seated":True,"facing":"right","view":"q24","emotion":"sad"},
  "bia":{"x":700,"seated":True,"facing":"left","view":"q24","emotion":"sad"}},
 "objects":{"bench":BN},
 "beats":[
  B("c37","clip","tel",clip="headDown",dur=1.6),
  B("c38:3","emotion","tel",value="surprised",dur=0.2),
  say("tel","c39","c39.end"), say("tel","c40","c40.end"), B("c40","emotion","tel",value="teary",dur=0.4), FX("tel","c40","tears",60),
  B("c40.end","react","bia",name="alivio"), B("c40.end+0.3","emotion","bia",value="happy",dur=0.6),
  say("bia","c41","c41.end"), B("c41","look","tel",target="bia")],
 "camera":[cam("+0","snap","tel.head",2.6,offset=[40,80],lag=6),
  cam("c38","cut",{"mix":["tel.head","bia.head"]},1.7,offset=[0,220],lag=6),
  cam("c39","snap","tel.head",3.2,offset=[0,40],lag=6),
  cam("c40.end","cut","bia.head",2.8,offset=[-30,60],lag=6),
  cam("c41","return",{"mix":["tel.head","bia.head"]},1.6,offset=[0,230],lag=8)]}

# ---------------- CENA 9 — a descoberta (c42-c45)
s19={"id":"s19","start":"s18.end","end":"c45.end+0.4","set":"parque",
 "note":"a maldição só funciona com o mal resolvido; Tel pensa na Júlia de propósito; balão aparece e some; nada sai; toca a boca; Bia sorri; saem juntos",
 "actors":{"tel":{"x":380,"seated":True,"facing":"right","view":"q24","emotion":"calm"},
  "bia":{"x":700,"seated":True,"facing":"left","view":"q24","emotion":"happy"}},
 "objects":{"bench":BN},
 "beats":[ FX("tel","c42:8","shine",10),
  B("c44","emotion","tel",value="calm",dur=0.2), B("c44:2","look","tel",target=[180,830]),
  sfx("c44.end+0.1","whoosh_down",0.5),
  B("c45","clip","tel",clip="touchMouth",dur=1.4), B("c45","emotion","tel",value="surprised",dur=0.2),
  B("c45:5","react","bia",name="alegria"), FX("bia","c45:5","hearts",30), B("c45:6","look","tel",target="bia")],
 "camera":[cam("+0","reveal",[540,1200],1.25,lag=8),
  cam("c42:5","snap","tel.head",2.6,offset=[40,70],lag=6),
  cam("c43","cut","bia.head",2.4,offset=[-40,80],lag=6),
  cam("c43:7","cut","tel.head",2.8,offset=[40,50],lag=6),
  cam("c44","snap",{"mix":["tel.head","prop:t"]},1.9,lag=5),
  cam("c45","snap","tel.head",3.0,offset=[0,40],lag=5),
  cam("c45:5","return",{"mix":["tel.head","bia.head"]},1.6,offset=[0,230],lag=6)]}

# ---------------- CENA 10 — final romântico (c46-c47): rua iluminada à noite, mensagem
s20={"id":"s20","start":"s19.end","end":"c48+0.2","set":"rua","setOptions":{"night":True},
 "note":"Tel caminha pensando na Bia; manda mensagem; celular vibra; close na conversa; Tel ri",
 "actors":{"tel":{"x":-60,"facing":"right","view":"q64","emotion":"happy","holding":"phone"}},
 "objects":{
  "c1":{"kind":"chat","label":"Aceita um segundo encontro? Prometo pedir pizza.","x":540,"y":900,"scale":1.25,"z":9,"hidden":True},
  "c2":{"kind":"chat","label":"Aceita um segundo encontro? Prometo pedir pizza.|Só se a Júlia não fizer melhor. 😂","x":540,"y":900,"scale":1.25,"z":9,"hidden":True}},
 "beats":[
  B("+0","walk","tel",to=420,dur=2.6), FX("tel","c46:3","hearts",30),
  B("c47","clip","tel",clip="telPhone",dur=1.2), show("c1","c47:3",0.1), sfx("c47:3","whoosh_short",0.5),
  hide("c1","c47.end-0.1"), show("c2","c47.end-0.1",0.05), sfx("c47.end-0.1","vibrate",0.8), sfx("c47.end","ding",0.6),
  B("c47.end+0.3","react","tel",name="alegria")],
 "camera":[cam("+0","track","tel.head",1.7,offset=[120,220],lag=6),
  cam("c47","snap","tel.head",2.6,offset=[60,120],lag=4),
  dict(cam("c47:3","object",[540,900],1.0),hold=True)]}

# ---------------- CENA 11 — piada final (c48-c52)
SL={"sofa":{"x":640,"w":620},"doorX":110}
s21={"id":"s21","start":"s20.end","end":"c49.end+0.2","set":"sala","setOptions":SL,
 "note":"chega em casa aliviado; encontra a mãe com o namorado novo no sofá",
 "actors":{"tel":{"x":110,"y":1560,"facing":"right","view":"q24","emotion":"happy"},
  "mae":{"x":520,"seated":True,"facing":"right","view":"q24","emotion":"happy"},
  "roberto":{"x":780,"seated":True,"facing":"left","view":"q24","emotion":"happy"}},
 "objects":{"gl":{"kind":"glass","heldBy":"roberto","anchor":"hand"}},
 "beats":[sfx("+0","step",0.5), B("c48:6","react","tel",name="alivio"),
  B("c49:3","emotion","tel",value="surprised",dur=0.2), B("c49:3","look","tel",target="mae"), FX("tel","c49:3","wideEyes",12),
  B("c49:4","react","mae",name="paixao"), FX("mae","c49:4","hearts",24)],
 "camera":[cam("+0","cut","tel.head",2.2,offset=[80,160],lag=3),
  cam("c49:3","whip",{"mix":["mae.head","roberto.head"]},1.8,offset=[0,220],lag=3)]}
s22={"id":"s22","start":"s21.end","end":"end","set":"sala","setOptions":SL,
 "note":"'O Jorge beijava bem melhor.' Roberto deixa o copo cair: 'QUÊ?!' mãe tampa a boca; Tel paralisado: 'MÃE?!' — corte seco",
 "actors":{"tel":{"x":110,"y":1560,"facing":"right","view":"q24","emotion":"surprised"},
  "mae":{"x":520,"seated":True,"facing":"right","view":"q24","emotion":"happy"},
  "roberto":{"x":780,"seated":True,"facing":"left","view":"q24","emotion":"happy"}},
 "objects":{"gl":{"kind":"glass","heldBy":"roberto","anchor":"hand"}},
 "beats":[say("mae","c50","c50.end"), B("c50","emotion","mae",value="joy",dur=0.2),
  B("c50.end","clip","mae",clip="coverMouth",dur=1.6), sfx("c50.end","gulp",0.6),
  B("c50.end+0.05","release","roberto",prop="gl"), sfx("c50.end+0.5","glass_break",0.8),
  say("roberto","c51","c51.end"), B("c51","react","roberto",name="indignado"), FX("roberto","c51","impact",10),
  say("tel","c52","c52.end"), B("c52","react","tel",name="susto"), FX("tel","c52","scare",14)],
 "camera":[cam("+0","snap","mae.head",2.8,offset=[40,60],lag=3),
  cam("c50.end","cut",{"mix":["mae.head","prop:gl"]},1.7,lag=3),
  cam("c51","punch","roberto.head",3.4,offset=[0,30]), {"at":"c51","shake":8,"frames":6},
  cam("c52","punch","tel.head",3.6,offset=[0,30]), {"at":"c52","shake":10,"frames":6}]}

# thought bubbles with the real character inside (director: "o bonequinho da Júlia mesmo")
think(s01,"think","julia",250,880,"c1:9","c2-0.12")
think(s05,"think","julia",760,860,"c10:4")
think(s16,"t4","julia",720,840,"c32:4")
think(s19,"t","julia",190,830,"c44:2","c44.end+0.1")
think(s20,"t","bia",640,980,"c46:3","c47",act="alegria",emotion="happy")
d={"episode":"ep02-ex-em-voz-alta","title":"Nessa cidade, tudo que tu pensa da tua ex sai em voz alta","fps":30,
 "narration":"narracao.mp3","subtitles":"narracao.srt","captions":{"enabled":True,"prefer":"low"},"pacing":{"maxShot":1.2,"minShot":0.45},
 "music":[mu("almoco",0,"c3.end-0.2",0.42,0.05,0.05), mu("comica","c5","c10.end+0.3",0.38),
  mu("montagem","c11","c17.end+0.5",0.4), mu("comica","c18","c22.end+0.4",0.4), mu("suspense","c23","c28.end+0.4",0.38),
  mu("montagem","c29","c33.end+0.35",0.42), mu("piano","c34","c45.end+0.4",0.4,0.8,0.6),
  mu("romance","c46","c48+0.2",0.36), mu("comica","c48+0.2","c50.end",0.36,0.1,0.05)],
 "scenes":[s01,s02,s03,s04,s05,s06,s07,s08,s09,s10,s11,s12,s13,s14,s15,s16,s17,s18,s19,s20,s21,s22]}
json.dump(d,open(os.path.join(here,"roteiro.json"),"w"),ensure_ascii=False,indent=1)
