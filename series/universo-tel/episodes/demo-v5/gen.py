"""V5 demo (20 s): the bakery gag rebuilt with the V5 engine — walking, dialogue balloons, physical
interaction (the lean, the slip, the bread thrown onto the head), a visual gag that reads without
narration, independent extras, a cut-based camera grammar (wide / medium / over-the-shoulder / close
/ insert) instead of zoom ramps. Narration: EP04 c15-c19 (47.35-67.25 s)."""
import json, os
here = os.path.dirname(os.path.abspath(__file__))
M = "../../assets/music/"; S = "../../assets/sfx/"
def B(at,do,actor=None,**k):
    d={"at":at,"do":do}
    if actor: d["actor"]=actor
    d.update(k); return d
def sfx(at,s,v=0.8): return B(at,"sfx",sound=s,volume=v)
def cut(at,target,zoom,**k): d={"at":at,"move":"cut","target":target,"zoom":zoom,"hold":True,"keepZoom":True}; d.update(k); return d
def show(o,at,dur=0.08): return B(at,"obj",object=o,opacity=1,dur=dur)
def hide(o,at,dur=0.1): return B(at,"obj",object=o,opacity=0,dur=dur)
def bubble(o,who,at,until,text,s=0.85): return [show(o,at), B(at,"obj",object=o,scale=s,dur=0.15,ease="backOut"), B(at,"talk",who,until=until,text=text), sfx(at,"bubble_pop",0.5), hide(o,until)]
FX=lambda a,at,fx,fr=12,**k: B(at,"fx",a,fx=fx,frames=fr,**k)

sc={"id":"d1","start":"start","end":"end","set":"padaria","pacing":{"grammar":"cine","maxShot":2.6,"minShot":1.2},"focus":"tel",
 "note":"a Júlia entra; o Tel se encosta na vitrine, 'E aí, Júlia...'; '...Oi?'; o cotovelo escorrega, a cara no vidro, o pão voa na cabeça; todos riem",
 "actors":{
  "tel":{"x":490,"facing":"right","view":"q24","emotion":"happy","z":2},
  "julia":{"x":-160,"facing":"right","view":"q24","emotion":"calm","z":1.5},
  "padeiro":{"x":820,"facing":"left","view":"q24","emotion":"calm","z":-1},
  "extra81":{"x":-10,"y":1440,"scale":0.76,"z":-3,"facing":"right","view":"q24","emotion":"happy"},
  "extra82":{"x":110,"y":1440,"scale":0.76,"z":-3,"facing":"left","view":"q24","emotion":"calm"}},
 "objects":{
  "vit":{"kind":"vitrine","label":"520","x":770,"y":1600,"scale":1.0,"z":1},
  "bread":{"kind":"bread","x":880,"y":1300,"scale":1.1,"z":1.1},
  "smudge":{"kind":"smudge","x":600,"y":1340,"scale":1.0,"z":1.2,"hidden":True},
  "b1":{"kind":"speech","label":"E aí, Júlia...|left","x":440,"y":1030,"scale":0.2,"z":9.3,"hidden":True},
  "b2":{"kind":"speech","label":"...Oi?|left","x":300,"y":1020,"scale":0.2,"z":9.3,"hidden":True}},
 "beats":[
  # 0-2.8 a Júlia entra (caminhada), sino da porta; o Tel vira o rosto, corações
  sfx(0.05,"ding",0.6), B(0.1,"walk","julia",to=250,dur=2.0), B(0.6,"clip","padeiro",clip="weightShift",dur=1.6),
  B(1.35,"look","tel",target="julia"), B(1.5,"react","tel",name="paixao"), FX("tel",1.6,"hearts",50), sfx(1.5,"inhale",0.5),
  B(2.1,"look","julia",target="padeiro"),
  # 2.9-7.9 a pose de galã: apoia o antebraço na vitrine, olha pra ela, sorriso, diálogo, pausa
  B(2.9,"view","tel",view="q64"), B(2.95,"clip","tel",clip="leanCounter",until=4.45), B(3.0,"emotion","tel",value="smug"), B(3.0,"look","tel",target="julia"),
  # "dei aquele sorriso de galã": ele VIRA pra ela, encosta as costas no balcão, mão no cabelo, sorrisão + dedinho
  B(4.45,"face","tel",dir="left"), B(4.45,"view","tel",view="q24"), sfx(4.45,"whoosh_short",0.5),
  B(4.5,"clip","tel",clip="galaLean",until=7.85), B(4.85,"emotion","tel",value="joy"), FX("tel",5.25,"shine"), sfx(5.25,"ding",0.7),
  # depois do "...Oi?" ele se vira de volta pro balcão, todo pose
  B(7.9,"face","tel",dir="right"), B(7.9,"view","tel",view="q64"), B(7.95,"clip","tel",clip="leanCounter",until=13.3), B(8.0,"emotion","tel",value="smug"),

  *bubble("b1","tel",5.6,7.0,"E aí, Júlia..."),
  B(5.0,"look","julia",target="tel"), B(6.9,"emotion","julia",value="annoyed"),
  *bubble("b2","julia",7.05,8.3,"...Oi?"),
  # 8.1-11.9 a vitrine: o vidro range, ele percebe
  sfx(9.6,"squeak",0.45), B(9.8,"look","tel",target=[600,1360]), B(10.3,"emotion","tel",value="nervous"), FX("tel",10.5,"faceSweat"),
  # 12.2-15.8 o escorregão, a cara no vidro (câmera lenta = congela), o pão voa na cabeça
  B(13.3,"clip","tel",clip="slipFaceplant",dur=6.6), sfx(13.35,"squeak",0.9), B(13.4,"emotion","tel",value="surprised"),
  B(13.67,"freeze",frames=7), sfx(13.67,"glass_thud",1.0), FX("tel",13.7,"impact"), B(13.75,"emotion","tel",value="dizzy"), show("smudge",13.75,0.05),
  FX("padeiro",13.75,"wideEyes",20), FX("julia",13.75,"wideEyes",20), B(13.8,"emotion","julia",value="surprised"),
  B(14.35,"clip","padeiro",clip="flinch",dur=0.8), sfx(14.45,"swish",0.8),
  B(14.45,"obj",object="bread",to=[730,1020],dur=0.3,rotation=300,ease="easeOut"), B(14.76,"obj",object="bread",to=[600,1215],dur=0.3,rotation=600,ease="easeIn"),
  sfx(15.06,"pop",0.9), FX("tel",15.06,"impact"), FX("tel",15.1,"confusion",50), B(15.12,"obj",object="bread",to=[440,1585],dur=0.45,arc=-120,rotation=900,ease="easeIn"), sfx(15.55,"soft_thud",0.6),
  # 16.3-19.9 a plateia ri: cada um do seu jeito
  sfx(16.3,"audience_laugh",1.0), sfx(17.6,"audience_laugh",0.6),
  B(16.4,"emotion","julia",value="joy"), B(16.45,"clip","julia",clip="laughBend",until=19.9,loop=True),
  B(16.6,"emotion","padeiro",value="joy"), B(16.6,"clip","padeiro",clip="pointLaugh",until=19.9,loop=True),
  B(16.8,"emotion","extra81",value="joy"), B(16.8,"clip","extra81",clip="laughBend",until=19.9,loop=True),
  B(17.0,"emotion","extra82",value="joy"), B(17.0,"clip","extra82",clip="pointLaugh",until=19.9,loop=True),
  B(18.3,"emotion","tel",value="embarrassed"), FX("tel",18.35,"blush"), FX("tel",18.6,"gloom",40), sfx(18.9,"wahwah",0.6)],
 "camera":[
  cut(0,[540,1180],1.05),                                   # plano aberto: a padaria, a Júlia entrando
  cut(1.45,"tel.head",2.1,offset=[0,130]),                  # reação do Tel (corações)
  cut(2.85,[380,1170],1.4),                                 # médio a dois: ele se apoia no balcão
  cut(4.45,[360,1150],1.45), cut(5.15,"tel.head",2.25,offset=[0,120]), cut(5.6,[330,1080],1.7),
  cut(6.75,[330,1060],1.75),              # contraplano sobre o ombro do Tel: "...Oi?"
  cut(8.1,[600,1310],3.0),                                  # inserto: o cotovelo na vitrine de vidro
  cut(9.75,"tel.head",2.3,offset=[0,120]),                  # close: ele percebe (suor)
  cut(12.15,[600,1240],1.55),                               # médio: o escorregão inteiro, cara no vidro
  {"at":13.67,"shake":16,"frames":10},
  cut(14.3,"padeiro.head",1.9,offset=[0,150]),              # o susto do padeiro, o pão sai da mão
  cut(14.62,[600,1180],1.25),                               # aberto: o arco do pão até a cabeça
  cut(16.3,"julia.head",1.75,offset=[0,200]),               # reações individuais: a Júlia ri
  cut(17.2,"padeiro.head",1.75,offset=[0,200]),             # o padeiro aponta e ri
  cut(18.1,[520,1180],1.08),                                # aberto: todo mundo rindo, o Tel colado no vidro
  cut(19.0,[640,1150],1.45)]}                 # close final: a vergonha
d={"episode":"demo-v5","title":"Demo V5 — a vitrine","fps":30,"acting":"v5",
 "narration":"narracao.mp3","subtitles":"narracao.srt","words":"palavras.json",
 "captions":{"enabled":True,"prefer":"low","zones":[{"from":0,"to":"end","zone":"bottom"}],"style":{"size":84,"minSize":84,"maxWords":3,"pop":1.1,"upper":False}},
 "music":[{"file":M+"romance.wav","from":0.9,"to":8.0,"volume":0.32,"fadeIn":0.3,"fadeOut":0.2,"loop":True},
  {"file":M+"comica.wav","from":16.2,"to":"end","volume":0.3,"fadeIn":0.1,"fadeOut":0.3,"loop":True}],
 "ambience":[{"file":S+"murmur.wav","from":0,"to":"end","volume":0.1,"fadeIn":0.3,"fadeOut":0.4,"loop":True}],
 "scenes":[sc]}
json.dump(d,open(os.path.join(here,"roteiro.json"),"w"),ensure_ascii=False,indent=1)
print("roteiro.json written")
