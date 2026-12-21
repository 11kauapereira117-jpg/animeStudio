# V6 preview: hook in close, running hero, vampires in the world, water gag in the bakery, takes.
import json
d=json.load(open('roteiro.json'))
CUT=[{"at":"+0","move":"cut","target":[540,960],"zoom":1.0,"hold":True}]
def B(at,do,actor=None,**k):
    b={"at":at,"do":do,**k}
    if actor: b["actor"]=actor
    return b
def sfx(at,s,v=0.8): return {"at":at,"do":"sfx","sound":s,"volume":v}
def take(at,actor,name,pop=True):
    r=[B(at,"react",actor,name=name),{"at":at,"do":"fx","fx":"flash2"}]
    return r+([sfx(at,"syn_pop",0.7)] if pop else [])
d['music']=[{"file":"../../assets/music/syn_suspense.wav","from":0,"to":"end","volume":0.16,"fadeIn":0.05,"fadeOut":0.3,"loop":True,"duck":0.25}]
d['ambience']=[{"file":"../../assets/sfx/amb_noite.wav","from":0,"to":3.45,"volume":0.16,"fadeIn":0.05,"fadeOut":0.15,"loop":True},
               {"file":"../../assets/sfx/amb_padaria.wav","from":3.45,"to":"end","volume":0.13,"fadeIn":0.15,"fadeOut":0.3,"loop":True}]
p01={"id":"p01","start":"start","end":3.45,"set":"ruaP","setOptions":{"night":True},"pacing":False,
 "note":"V6 gancho: A) close extremo olhos vermelhos + relógio 20:59 + sirene; B) Lucas correndo pela rua; C) close exagerado da vizinha",
 "actors":{"lucas":{"x":540,"facing":"left","view":"q24","emotion":"determined","scale":1.3},
  "extra14":{"x":700,"facing":"left","view":"q24","emotion":"neutral","scale":1.3},
  "julia5":{"x":300,"facing":"left","view":"q24","emotion":"neutral","scale":1.3},
  "maeVamp":{"x":800,"facing":"right","view":"q24","emotion":"neutral","scale":1.3}},
 "objects":{"g":{"kind":"garlic","heldBy":"lucas","anchor":"top","label":"300","scale":0.585,"z":4},"broom":{"kind":"broom","heldBy":"lucas","z":4},
  "bat1":{"kind":"bat","x":-80,"y":300,"scale":0.5,"z":-4.9},"bat2":{"kind":"bat","x":-160,"y":380,"scale":0.4,"z":-4.9}},
 "persp":{"world":"street","fov":60,
  "cam":[[0,6080,1750,1240,960],[1.3,6080,1850,1240,960],[1.301,40,1700,330,700],[2.55,40,1100,330,700],[2.551,560,1080,560,880],[3.45,560,1110,560,880]],
  "actors":{"lucas":{"scale":1.3,"path":[[0,40,3600],[1.3,40,2600],[2.55,40,1900],[3.45,40,1400]]},
   "extra14":{"scale":1.3,"path":[[0,560,1500],[3.45,560,1500]]},
   "julia5":{"scale":1.3,"path":[[0,600,5200],[3.45,600,4700]]},
   "maeVamp":{"scale":1.3,"path":[[0,-600,4300],[3.45,-600,4800]]}}},
 "beats":[sfx(0,"syn_siren",0.5),B(0,"clip","lucas",clip="run",until=3.45),B(0,"clip","julia5",clip="walk",until=3.45),B(0,"clip","maeVamp",clip="walk",until=3.45),
  B(1.35,"obj",object="bat1",to=[1150,260],dur=1.1,ease="linear"),B(1.5,"obj",object="bat2",to=[1180,340],dur=1.0,ease="linear"),
  B(1.4,"look","extra14",target="lucas"),*take(2.58,"extra14","olhosSaltando")],
 "camera":CUT}
hand=[-170,430,790]; face=[150,600,1430]
p02={"id":"p02","start":3.45,"end":"c4.end+0.15","set":"padariaP","pacing":False,
 "note":"V6 padaria: D) Lucas joga a água em arco; E) close do padeiro escorrendo (veia); F) aberto dolly in; G) close Lucas queixo caído; H) Lucas boca torta",
 "actors":{"lucas":{"x":300,"facing":"right","view":"q24","emotion":"determined","scale":1.3},
  "padeiro5":{"x":700,"facing":"left","view":"q24","emotion":"annoyed","scale":1.3}},
 "objects":{"g":{"kind":"garlic","heldBy":"lucas","anchor":"top","label":"300","scale":0.585,"z":4},"bottle":{"kind":"bottle","heldBy":"lucas","z":4,"scale":0.91},
  "splash":{"kind":"splash","x":700,"y":1000,"scale":0.7,"z":7,"hidden":True}},
 "persp":{"world":"bakery","fov":60,"shadow":{"op":0.42,"dx":70},
  "cam":[[0,-40,150,430,760],[2.35,-40,150,430,760],[2.351,170,1030,600,900],[3.45,170,1060,600,900],[3.451,0,-500,450,760],[6.5,0,100,450,760],
         [6.501,-180,380,560,880],[7.55,-180,410,560,880],[7.551,-220,300,400,760],[9.0,-220,330,400,760]],
  "actors":{"lucas":{"scale":1.3,"path":[[0,-250,800],[9,-250,800]]},"padeiro5":{"scale":1.3,"path":[[0,170,1450],[9,170,1450]]}},
  "objects":{"splash":{"X":140,"Y":540,"Z":1400,"scale":0.8}},
  "effects":[{"kind":"jet","t0":0.7,"t1":1.0,"from":hand,"to":face,"sag":170},
             {"kind":"drops","t0":1.0,"at":[150,600,1300],"n":14,"floor":360},
             {"kind":"drops","t0":1.02,"at":[0,520,1080],"n":12,"floor":0},
             {"kind":"drips","t0":2.35,"t1":3.45,"at":[170,640,1440],"spread":70}]},
 "beats":[B(3.5,"clip","lucas",clip="crouch",dur=0.5),B(3.98,"clip","lucas",clip="throwSplash",dur=0.9),
  B(4.15,"obj",object="bottle",rotation=-70,dur=0.25,ease="easeOut"),
  B(4.45,"obj",object="splash",opacity=1,dur=0.05),B(5.6,"obj",object="splash",opacity=0,dur=0.2),sfx(4.45,"syn_splash",0.9),
  B(4.47,"clip","padeiro5",clip="recoil",dur=1.3),B(5.1,"clip","padeiro5",clip="tremida_x",dur=0.1)][:-1]+[
  *take(5.88,"padeiro5","veiaSaltando",pop=False),
  B(6.9,"obj",object="bottle",opacity=0,dur=0.05),sfx(7.2,"syn_doorbell",0.5),B(7.0,"look","padeiro5",target="lucas"),B(7.4,"clip","lucas",clip="crouch",dur=1.4),
  *take(10.0,"lucas","queixoCaido"),{"at":10.1,"do":"fx","actor":"lucas","fx":"sweat","frames":24},
  *take(11.72,"lucas","bocaTorta",pop=False),sfx(11.72,"syn_ding",0.5)],
 "camera":CUT}
d['scenes']=[p01,p02]
json.dump(d,open('roteiro.json','w'),ensure_ascii=False,indent=1)
