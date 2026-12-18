import json
M="../../../assets/music/"
def mu(f,a,b,v=0.5,fi=0.15,fo=0.3): return {"file":M+f+".wav","from":a,"to":b,"volume":v,"fadeIn":fi,"fadeOut":fo,"loop":True}
def B(at,do,actor=None,**k):
    d={"at":at,"do":do}
    if actor: d["actor"]=actor
    d.update(k); return d
def sfx(at,s,v=0.8): return B(at,"sfx",sound=s,volume=v)
def cam(at,move,target,zoom,**k): d={"at":at,"move":move,"target":target,"zoom":zoom}; d.update(k); return d
G=["noiva.head","noivo.head"]
s01={"id":"s01","start":"start","end":"c2.end","set":"igreja",
 "note":"CENA 1+2 casamento: alianças, nariz tremendo, padre percebe, convidado oferece lenço, espirro+teleporte, buquê no ar; noivo abraça o ar, aliança rola (câmera segue), reações, mãe desmaia, fotógrafo clicando, padre olha pra câmera.",
 "actors":{
  "noiva":{"x":420,"facing":"right","view":"q24","emotion":{"happy":0.7,"nervous":0.3}},
  "noivo":{"x":690,"facing":"left","view":"q24","emotion":"joy"},
  "padre":{"x":560,"y":1450,"scale":0.86,"facing":"left","view":"front","emotion":"calm","z":-2},
  "maeNoiva":{"x":110,"y":1560,"scale":0.95,"facing":"right","view":"q50","emotion":"teary","z":-1},
  "fotografo":{"x":1010,"y":1600,"scale":0.98,"facing":"left","view":"q50","emotion":"calm","z":-1},
  "extra1":{"x":-30,"y":1780,"scale":1.14,"facing":"right","view":"q50","emotion":"happy","z":5},
  "extra2":{"x":1110,"y":1790,"scale":1.14,"facing":"left","view":"q50","emotion":"excited","z":5},
  "extra3":{"x":300,"y":1430,"scale":0.72,"facing":"right","view":"q24","emotion":"happy","z":-3},
  "extra4":{"x":830,"y":1430,"scale":0.72,"facing":"left","view":"q24","emotion":"teary","z":-3}},
 "objects":{
  "ring":{"kind":"ring","heldBy":"noivo","anchor":"hand"},
  "bouquet":{"kind":"bouquet","heldBy":"noiva","anchor":"handB"},
  "hanky":{"kind":"hanky","heldBy":"extra1","anchor":"hand"},
  "camera":{"kind":"camera","heldBy":"fotografo","anchor":"hand"}},
 "beats":[
  B("+0","clip","noivo",clip="present",dur=1.0),
  B("+0","emotion","noiva",value="happy",dur=0.2),
  B("c1:3-0.05","emotion","noiva",value="wince",dur=0.1), sfx("c1:3-0.1","inhale",0.7),
  B("c1:4","react","padre",name="alerta"), sfx("c1:4","plip",0.5),
  B("c1:4+0.1","look","padre",target="noiva"),
  B("c1:5","clip","extra1",clip="present",dur=0.9), sfx("c1:5","rustle",0.6),
  B("c1:5","look","extra1",target="noiva"),
  B("c1:7","sneeze","noiva",vanish=True),
  sfx("c1:7","sneeze_f",0.9), sfx("c1:7+0.12","teleport",0.8),
  B("c1:7+0.1","freeze",frames=3),
  B("c1:7+0.45","drop",object="bouquet",velocity=[60,-260]), sfx("c1:7+1.0","soft_thud",0.7),
  B("c1:7+0.3","react","extra1",name="duplaReacao"),
  B("c1:8","react","noivo",name="abracoVazio"), sfx("c1:8","swish",0.5),
  B("c1:9","drop",object="ring",velocity=[260,-520]), sfx("c1:9","clink",0.7), sfx("c1:9+0.15","ring_spin",0.6),
  B("c1:9+0.2","look","noivo",target=[900,1650]),
  B("c1:11","emotion","noivo",value="gape",dur=0.1),
  B("c2","react","extra2",name="susto"), sfx("c2","gasp_crowd",0.6),
  B("c2+0.2","react","extra3",name="confusao"),
  B("c2+0.35","react","extra4",name="choro"),
  B("c2:5","fx","fotografo",fx="shine",frames=6), sfx("c2:5","shutter",0.6),
  sfx("c2:5+0.25","shutter",0.55), sfx("c2:7+0.3","shutter",0.55),
  B("c2:7","react","maeNoiva",name="desmaio"), sfx("c2:7+0.5","body_fall",0.7),
  B("c2:9","walk","padre",to=860,dur=0.6),
  B("c2:10","react","noivo",name="choro"),
  B("c2:12","react","padre",name="olharCamera"),
  B("c2:12+0.3","react","extra1",name="julgamento")],
 "camera":[
  cam("+0","cut",{"mix":G},1.9,offset=[0,260],lag=4),
  cam("c1:3-0.05","snap","noiva.head",4.3,offset=[10,40]),
  cam("c1:4","reaction","padre.head",3.2,offset=[0,30]),
  cam("c1:5","cut","extra1.hand",2.6,offset=[120,-200],lag=3),
  cam("c1:7-0.2","scare","noiva.head",3.8,offset=[0,40]),
  {"at":"c1:7","shake":9,"frames":6},{"at":"c1:7","pulse":0.25},
  cam("c1:7+0.35","snap","prop:bouquet",2.3,offset=[0,80],lag=3),
  cam("c1:8","comic","noivo.head",2.6,offset=[-60,160]),
  cam("c1:9+0.1","track","prop:ring",3.0,offset=[0,-60],lag=3),
  cam("c1:11","punch","noivo.head",3.8,offset=[0,40]),
  cam("c2","reveal",[540,1180],1.12,lag=4),
  cam("c2:5","object","fotografo.head",2.8,offset=[-40,60]),
  cam("c2:7","whip","maeNoiva.head",2.4,offset=[60,240],lag=3),
  cam("c2:10","comic","noivo.head",3.0,offset=[0,60]),
  cam("c2:12","snap","padre.head",3.2,offset=[0,40])]}
s02={"id":"s02","start":"s01.end","end":"c3.end+0.3","set":"cozinha",
 "setOptions":{"table":{"x":560,"w":560,"plates":[430,720]},"tile":"#e8d8b0","accent":"#3d8fe0"},
 "note":"CENA 3 almoço: garfo perto da boca, a noiva aparece, ele cospe, olha noiva/prato/noiva, 'Ué... mas eu tava almoçando!', noiva sem graça, pausa.",
 "actors":{
  "exNoiva":{"x":420,"y":1600,"facing":"right","view":"q24","emotion":"calm"},
  "noiva":{"x":730,"y":1600,"facing":"left","view":"q24","emotion":"dizzy","hidden":True}},
 "objects":{
  "fork":{"kind":"fork","heldBy":"exNoiva","anchor":"hand"},
  "crumb1":{"kind":"crumb","heldBy":"exNoiva","anchor":"mouth","hidden":True},
  "crumb2":{"kind":"crumb","heldBy":"exNoiva","anchor":"mouth","hidden":True}},
 "beats":[
  B("+0","clip","exNoiva",clip="drink",dur=0.6), sfx("+0.05","clink",0.4),
  B("+0.2","appear","noiva"), sfx("+0.2","teleport",0.7),
  B("+0.45","react","exNoiva",name="cuspida"), sfx("+0.45","spit",0.8),
  B("+0.47","obj",object="crumb1",opacity=1,dur=0.02), B("+0.47","obj",object="crumb2",opacity=1,dur=0.02),
  B("+0.5","drop",object="crumb1",velocity=[620,-380]), B("+0.52","drop",object="crumb2",velocity=[480,-560]),
  B("+0.6","emotion","noiva",value="surprised",dur=0.1),
  B("c3","look","exNoiva",target="noiva"), B("c3","talk","exNoiva"),
  B("c3:2","look","exNoiva",target=[430,1330]),
  B("c3:3","look","exNoiva",target="noiva"),
  B("c3:4","clip","exNoiva",clip="shrug",dur=0.9),
  B("c3:5","react","noiva",name="sorrisoSemGraca"),
  B("c3:5+0.5","look","noiva",target=[300,1200])],
 "camera":[
  cam("+0","cut","exNoiva.head",2.7,offset=[60,120],lag=3),
  cam("+0.42","punch","exNoiva.head",3.9,offset=[20,10]),
  cam("c3","snap",[575,1150],1.7,lag=3),
  cam("c3:2","object",[430,1330],2.6),
  cam("c3:3","return",[575,1120],1.8,lag=3),
  cam("c3:5","reaction","noiva.head",3.2,offset=[0,40]),
  cam("c3.end-0.1","return",[575,1150],1.65,lag=4)]}
s03={"id":"s03","start":"s02.end","end":"c4.end","set":"praca",
 "note":"CENA 4 término (memória): Júlia devolve a caixa, tira o carregador de dentro, Tel tenta pegar, ela leva; Tel indignado.",
 "actors":{
  "tel":{"x":330,"facing":"right","view":"q64","emotion":"sad"},
  "julia":{"x":640,"facing":"left","view":"q64","emotion":"smug"}},
 "objects":{
  "box":{"kind":"giftBox","heldBy":"julia"},
  "charger":{"kind":"charger","heldBy":"julia","anchor":"handB","hidden":True}},
 "beats":[
  B("+0","grade",grade="memory",until="s03.end",opacity=0.55),
  B("+0","clip","julia",clip="present",dur=0.5),
  B("c4:2","grab","tel",prop="box"), sfx("c4:2","box_thud",0.7),
  B("c4:2+0.05","emotion","tel",value="surprised",dur=0.1),
  B("c4:4","obj",object="charger",opacity=1,dur=0.05), sfx("c4:4","plug",0.7),
  B("c4:4","clip","julia",clip="pointUp",dur=0.6),
  B("c4:5","clip","tel",clip="point",dur=0.6), B("c4:5","look","tel",target=[560,1300]),
  B("c4:6","walk","julia",to=1150,until="s03.end"),
  B("c4:8","react","tel",name="indignado")],
 "camera":[
  cam("+0","cut",{"mix":["tel.head","julia.head"]},1.7,offset=[0,240],lag=4),
  cam("c4:2","punch","tel.head",2.6,offset=[100,140]),
  cam("c4:4","object","prop:charger",3.4),
  cam("c4:6","return",{"mix":["tel.head","julia.head"]},1.7,offset=[0,220],lag=4),
  cam("c4:8","reaction","tel.head",3.2,offset=[0,40])]}
cals=["JAN","MAR","MAI","JUL"]
objs={f"cal{i}":{"kind":"calendar","label":l,"x":740,"y":700,"z":-1,"hidden":i>0} for i,l in enumerate(cals)}
objs.update({"counter":{"kind":"counter","label":"8","x":700,"y":640,"z":-1,"hidden":True},
 "mask":{"kind":"mask","heldBy":"tel","anchor":"mouth","hidden":True},
 "pepper":{"kind":"pepper","x":1250,"y":1250}})
cb=[]
for i in range(1,len(cals)):
  t=f"+{0.12+0.14*i:.2f}"
  cb+= [B(t,"obj",object=f"cal{i}",opacity=1,dur=0.02), B(t,"obj",object=f"cal{i-1}",opacity=0,dur=0.02), sfx(t,"flip",0.6)]
s04={"id":"s04","start":"s03.end","end":"c5.end+0.5","set":"cozinha",
 "setOptions":{"tile":"#cde0f0","accent":"#3d8fe0"},
 "note":"CENA 5 oito meses: calendário voando, desvia do gato, foge da pimenta com máscara, contador 8, comemoração.",
 "objects":objs,
 "actors":{"tel":{"x":420,"facing":"right","view":"q24","emotion":"smug"},
  "gato":{"x":1300,"facing":"left","view":"profile"}},
 "beats":cb+[
  B("+0.75","walk","gato",to=640,dur=0.5), sfx("+0.95","meow",0.7),
  B("+0.95","react","tel",name="susto"),
  B("+1.25","walk","tel",to=260,dur=0.35),
  B("+1.25","obj",object="cal3",opacity=0,dur=0.1),
  B("+1.45","obj",object="mask",opacity=1,dur=0.05), sfx("+1.45","rustle",0.6),
  B("+1.5","obj",object="pepper",to=[520,1150],dur=0.45,rotation=540,arc=220), sfx("+1.5","whoosh_short",0.6),
  B("+1.6","react","tel",name="alerta"),
  B("+1.95","drop",object="pepper",velocity=[300,-300]),
  B("+2.0","fx","tel",fx="dust",frames=18),
  B("c5:9-0.1","obj",object="mask",opacity=0,dur=0.1),
  B("c5:9","obj",object="counter",opacity=1,dur=0.05),
  B("c5:9","obj",object="counter",scale=1.25,dur=0.12,ease="easeOut"),
  B("c5:9+0.12","obj",object="counter",scale=1.0,dur=0.18,ease="easeInOut"),
  sfx("c5:9","ding",0.8),
  B("c5:9+0.35","react","tel",name="comemoracao"), sfx("c5:9+0.4","cheer",0.7)],
 "camera":[
  cam("+0","cut",[740,700],2.6,lag=2),
  cam("+0.75","whip","tel.head",2.2,offset=[160,200],lag=3),
  cam("+0.95","reaction","tel.head",3.0,offset=[0,40]),
  cam("+1.45","snap",[480,1150],1.5,lag=3),
  cam("c5:9-0.08","object","prop:counter",2.6),
  cam("c5:9+0.35","return",[480,1000],1.25,lag=3)]}
d={"episode":"ep01-previa15-v2","title":"Nessa cidade, cada espirro te faz voltar pro ex (prévia v2)","fps":30,
 "narration":"narracao.mp3","subtitles":"narracao.srt","captions":{"enabled":True,"prefer":"low"},
 "music":[mu("casamento",0,2.3,0.55,0.3,0.1),mu("desafina",2.3,4.6,0.5,0.05,0.3),mu("drama",4.6,9.45,0.45,0.2,0.2),
  mu("almoco",9.45,12.05,0.45,0.1,0.2),mu("drama",12.05,14.45,0.3,0.2,0.2),mu("comica",14.45,16.7,0.5,0.05,0.1),mu("festa",16.7,17.85,0.55,0.05,0.4)],
 "scenes":[s01,s02,s03,s04]}
json.dump(d,open("roteiro.json","w"),ensure_ascii=False,indent=1)
