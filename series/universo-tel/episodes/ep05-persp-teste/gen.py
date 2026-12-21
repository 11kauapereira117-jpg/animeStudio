import json
d=json.load(open('roteiro.json'))
CUT=[{"at":"+0","move":"cut","target":[540,960],"zoom":1.0,"hold":True}]
def B(at,do,actor=None,**k):
    b={"at":at,"do":do,**k}
    if actor: b["actor"]=actor
    return b
p01={"id":"p01","start":"start","end":5.2,"set":"ruaP","pacing":False,
 "note":"V5: rua em perspectiva; a) aberto dolly in com Lucas vindo; b) médio de dois com grua; c) close do Lucas com o colar",
 "actors":{"lucas":{"x":540,"facing":"left","view":"q24","emotion":"determined","scale":1.3},
  "extra14":{"x":700,"facing":"left","view":"q24","emotion":"neutral","scale":1.3},
  "extra16":{"x":300,"facing":"left","view":"q24","emotion":"neutral","scale":1.3},
  "extra209":{"x":800,"facing":"right","view":"q24","emotion":"neutral","scale":1.3}},
 "objects":{"g":{"kind":"garlic","heldBy":"lucas","anchor":"top","label":"300","scale":0.585,"z":4},"broom":{"kind":"broom","heldBy":"lucas","z":4}},
 "persp":{"world":"street","fov":60,
  "cam":[[0,0,0,330,760],[2.2,0,650,330,760],[2.201,10,950,330,760],[3.8,10,950,600,760],[3.801,-150,1200,560,900],[5.2,-150,1200,560,900]],
  "actors":{"lucas":{"scale":1.3,"path":[[0,60,2400],[2.2,60,1500],[2.201,-150,1600],[5.2,-150,1600]]},
   "extra14":{"scale":1.3,"path":[[0,640,1900],[2.2,640,1900],[2.201,180,1660],[5.2,180,1660]]},
   "extra16":{"scale":1.3,"path":[[0,560,5600],[5.2,560,4700]]},
   "extra209":{"scale":1.3,"path":[[0,-560,3700],[5.2,-560,4400]]}}},
 "beats":[B(0,"clip","lucas",clip="walk",until=0.9),B(0.9,"clip","lucas",clip="trip",dur=0.55),B(1.45,"clip","lucas",clip="walk",until=2.2),
  B(0,"clip","extra16",clip="walk",until=5.2),B(0,"clip","extra209",clip="walk",until=5.2),
  B(2.3,"look","extra14",target="lucas"),B(2.4,"clip","extra14",clip="scareJump",dur=0.9),B(2.45,"react","extra14",name="susto"),
  B(2.3,"look","lucas",target="extra14"),B(3.0,"react","lucas",name="vergonha"),
  B(3.9,"clip","lucas",clip="pointUp",dur=1.2),{"at":4.0,"do":"fx","actor":"lucas","fx":"shine","frames":20}],
 "camera":CUT}
p02={"id":"p02","start":5.2,"end":"c4.end+0.15","set":"padariaP","pacing":False,
 "note":"V5: padaria em perspectiva; d) médio Lucas joga água; e) close padeiro recua/reage; f) aberto dolly in; g) reação do Lucas",
 "actors":{"lucas":{"x":300,"facing":"right","view":"q24","emotion":"determined","scale":1.3},
  "padeiro5":{"x":700,"facing":"left","view":"q24","emotion":"annoyed","scale":1.3}},
 "objects":{"g":{"kind":"garlic","heldBy":"lucas","anchor":"top","label":"300","scale":0.585,"z":4},"bottle":{"kind":"bottle","heldBy":"lucas","z":4,"scale":0.91},
  "splash":{"kind":"splash","x":700,"y":1000,"scale":0.7,"z":7,"hidden":True}},
 "persp":{"world":"bakery","fov":60,
  "cam":[[0,-40,150,430,760],[1.8,-40,150,430,760],[1.801,170,1030,600,900],[3.4,170,1030,600,900],[3.401,0,-500,450,760],[5.4,0,100,450,760],[5.401,-180,380,560,880],[7.3,-180,380,560,880]],
  "actors":{"lucas":{"scale":1.3,"path":[[0,-250,800],[7.3,-250,800]]},"padeiro5":{"scale":1.3,"path":[[0,170,1450],[7.3,170,1450]]}},
  "objects":{"splash":{"X":130,"Y":520,"Z":1400,"scale":0.8}}},
 "beats":[B(5.25,"clip","lucas",clip="crouch",dur=0.6),B(5.85,"clip","lucas",clip="throwSplash",dur=0.9),
  B(6.05,"obj",object="bottle",rotation=-70,dur=0.25,ease="easeOut"),{"at":6.05,"do":"sfx","sound":"water_throw","volume":0.9},
  B(6.15,"obj",object="splash",opacity=1,dur=0.05),B(7.6,"obj",object="splash",opacity=0,dur=0.3),B(8.6,"obj",object="bottle",opacity=0,dur=0.05),
  B(6.2,"clip","padeiro5",clip="recoil",dur=1.4),B(7.3,"react","padeiro5",name="raiva"),{"at":7.4,"do":"fx","actor":"padeiro5","fx":"anger","frames":20},
  B(8.7,"look","padeiro5",target="lucas"),B(8.9,"clip","lucas",clip="crouch",dur=1.3),
  B(10.7,"react","lucas",name="susto"),B(11.5,"react","lucas",name="vergonha")],
 "camera":CUT}
d['scenes']=[p01,p02]
json.dump(d,open('roteiro.json','w'),ensure_ascii=False,indent=1)
