"""EP05 — "O Último Caçador de Vampiros" (c1-c52, one cue per line of falas.txt) on the narration clock.

Grammar: the hook is already action (a bike chase under a huge moon); the HERO world (epic cue, low
angles, speed lines) against the EVERYDAY world (flat light, comic bed, snaps): every mission ends on
a domestic punchline (R$ 8,00, the mother's invitation, the parents' meeting, the grade 3). A visual
change every 1.5-3 s, silences before the punchlines, the mother's voice cuts the music dead.
Cast: lucas, julia5, mae5 / maeVamp (same face + fangs), padeiro5, professora5, rei, antonio;
vampire extras are seeds >= 200 (pale, fangs), humans < 200.
"""
import json, os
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
def walk(a,at,to,dur): return B(at,"walk",a,to=to,dur=dur)
def word(text,x,y,s=1.0,z=9.4,col="#f2c94c"): return {"kind":"word","label":text+"|"+col,"x":x,"y":y,"scale":s,"z":z,"hidden":True}
def obj(kind,x,y,s=1.0,z=3,label=None,hidden=False,**k):
    d={"kind":kind,"x":x,"y":y,"scale":s,"z":z}
    if label is not None: d["label"]=label
    if hidden: d["hidden"]=True
    d.update(k); return d
def crowd(ids, y=1450, s=0.74, z=-3, face=None, emo="happy"):
    return {k:{"x":x,"y":y,"scale":s,"z":z,"facing":face or ("left" if x>540 else "right"),"view":"q24","emotion":emo} for k,x in ids.items()}
def garlic(a, hidden=False): return {"kind":"garlic","heldBy":a,"anchor":"top","label":"300","scale":0.45,"z":4,**({"hidden":True} if hidden else {})}
def at_(c,o): return "%s+%.2f"%(c,o)
NIGHT_SQ={"dark":0.85,"frontBushes":[]}

# ================= CENA 01 — GANCHO: perseguição de bicicleta sob a lua (c1)
# Lucas on the bike (seated, the bike in front of the legs), a vampire runs ahead and POOF: a bat.
s01={"id":"s01","start":"start","end":"c1.end+0.1","set":"rua","setOptions":{"night":True},"pacing":False,
 "note":"o 1º quadro já é ação: vampiro foge, Lucas de bike atrás, alho balançando; o vampiro vira morcego; travelling lateral",
 "actors":{"lucas":{"x":-60,"facing":"right","view":"q24","emotion":"determined"},
  "extra201":{"x":420,"facing":"right","view":"q24","emotion":"scared"},
  **crowd({"extra203":900,"extra12":1020},y=1420,s=0.7,z=-3,emo="surprised")},
 "objects":{"moon":obj("moon",820,330,1.6,-4.6),"g":garlic("lucas"),
  "bike":obj("bike",-70,1660,0.62,5),"w1":obj("wheel",-175,1601,0.62,5.1),"w2":obj("wheel",35,1601,0.62,5.1),
  "bat":obj("bat",600,1150,0.7,6,hidden=True),"puff":obj("smoke",600,1250,0.8,6.5,hidden=True)},
 "beats":[sfx("+0","whoosh_short",0.7), sfx("+0","bike_chain",0.7), SFX_("+0","speedLines",60),
  B("+0","clip","lucas",clip="bikeRide",until="end"), B("+0","walk","lucas",to=700,dur=3.2,clip="bikeRide"),
  B("+0","obj",object="bike",to=[690,1660],dur=3.2,ease="linear"),
  B("+0","obj",object="w1",to=[585,1601],rotation=1440,dur=3.2,ease="linear"), B("+0","obj",object="w2",to=[795,1601],rotation=1440,dur=3.2,ease="linear"),
  run("extra201","+0",640,1.2), B("+0.1","look","extra201",target="lucas"),
  B("+1.2","vanish","extra201"), show("puff","+1.2",0.05), sfx("+1.2","teleport",0.7), B("+1.2","obj",object="puff",scale=1.4,opacity=0,dur=0.6),
  show("bat","+1.25"), sfx("+1.25","flap",0.8), B("+1.25","obj",object="bat",to=[1300,500],dur=1.6,arc=-200,ease="easeIn"),
  B("+0.6","react","extra203",name="susto"), B("+0.8","clip","extra12",clip="point",dur=1.2), B("+1.6","emotion","lucas",value="angry")],
 "camera":[cam("+0","track","lucas.head",1.45,offset=[0,220],lag=6), cutk("+1.2",[620,1150],1.25), keep(cam("+1.9","track","lucas.head",1.5,offset=[0,200],lag=8))]}

# ================= CENA 02 — A REGRA DA CIDADE (c2-c4)
s02a={"id":"s02a","start":"s01.end","end":"c2.end+0.1","set":"rua","setOptions":{"night":True},"pacing":False,
 "note":"cidade: vampira saindo do mercado com sacola, vampiro no ponto passeando o cachorro, morcego pousa e vira gente; humanos convivendo normal",
 "actors":{"extra205":{"x":180,"facing":"right","view":"q24","emotion":"neutral"},"extra14":{"x":420,"facing":"left","view":"q24","emotion":"happy"},
  "extra207":{"x":860,"facing":"left","view":"q24","emotion":"neutral","hidden":True},
  **crowd({"extra16":640,"extra209":980},y=1420,s=0.7,z=-3)},
 "objects":{"moon":obj("moon",880,300,1.3,-4.6),"bag":{"kind":"bags","heldBy":"extra205","z":4},
  "bat":obj("bat",1200,400,0.6,6),"puff":obj("smoke",860,1250,0.9,6.5,hidden=True)},
 "beats":[walk("extra205","+0",420,2.2), B("+0.2","clip","extra14",clip="wave",dur=1.2), B("+0.3","look","extra14",target="extra205"),
  B("+0","obj",object="bat",to=[860,1150],dur=1.2,arc=-120,ease="easeOut"), sfx("+0","flap",0.6),
  hide("bat","+1.2"), show("puff","+1.2"), B("+1.2","obj",object="puff",scale=1.5,opacity=0,dur=0.7), sfx("+1.2","teleport",0.6),
  B("+1.25","appear","extra207",x=860), B("+1.5","clip","extra207",clip="shrug",dur=1.0), B("+1.4","react","extra16",name="alegria")],
 "camera":[cutk("+0",[540,1150],1.2), cutk("+1.2","extra207.head",1.9,offset=[0,170])]}

s02b={"id":"s02b","start":"s02a.end","end":"c4.end+0.15","set":"rua","setOptions":{"night":True},"pacing":False,
 "note":"Lucas pose heroica no banco (muro), música épica; a mãe na janela aponta o relógio; música CORTA; Lucas murcha; nome dele",
 "actors":{"lucas":{"x":540,"facing":"right","view":"q24","emotion":"smug"},
  "mae5":{"x":880,"y":1180,"scale":0.55,"z":-3.4,"facing":"left","view":"q24","emotion":"angry","hidden":True}},
 "objects":{"moon":obj("moon",300,320,1.5,-4.6),"g":garlic("lucas"),
  "broom":{"kind":"broom","heldBy":"lucas","z":4},"clock":obj("clock",880,860,0.6,-3.3,hidden=True),"nome":word("LUCAS",540,520,1.3)},
 "beats":[FX("lucas","+0","goldAura",60), B("+0.2","clip","lucas",clip="pointUp",dur=1.6), sfx("+0","whoosh_up",0.6), FX("lucas","+0.4","shine"),
  B("c3+0.6","appear","mae5",sound=False), *pop("clock","c3+0.8",0.6,"ding"), B("c3+0.9","clip","mae5",clip="point",dur=1.6),
  sfx("c3+1.2","record_scratch",0.9), B("c3+1.25","react","lucas",name="vergonha"), FX("lucas","c3+1.3","gloom",40),
  *pop("nome","c4+0.1",1.3,"stamp"), B("c4+0.2","react","lucas",name="sorrisoSemGraca")],
 "camera":[cam("+0","emotional","lucas.head",1.6,offset=[0,260],frames=30), cutk("c3+0.6",[880,1000],2.2), cutk("c3+1.25","lucas.head",1.9,offset=[0,160]), cutk("c4",[540,1000],1.15)]}

# ================= CENA 03 — EQUIPAMENTOS (c5-c7): inventário de videogame
CARDS=[("ca","ALHO|epica|garlic::0.75:-30","c5+1.0"),("cb","BICICLETA|comum|wheel::0.55:0","c6+0.6"),("cc","VASSOURA|rara|broom::0.35:0","c6+1.5"),("cd","ÁGUA BENTA|lendaria|bottle::0.6:0","c6+2.4")]
s03={"id":"s03","start":"s02b.end","end":"c6.end+0.2","set":"quarto","setOptions":{"dark":0.35},"pacing":False,
 "note":"quarto: cartas de raridade pipocam com som de inventário; Lucas guarda a garrafa na mochila dramaticamente",
 "actors":{"lucas":{"x":540,"facing":"right","view":"q24","emotion":"determined"}},
 "objects":{"g":garlic("lucas"),"bottle":{"kind":"bottle","heldBy":"lucas","z":4,"scale":0.7},
  **{k:obj("card",[290,790,290,790][i],[640,640,1080,1080][i],0.0,9.3,label=l,hidden=True) for i,(k,l,_) in enumerate(CARDS)}},
 "beats":[B("+0.1","clip","lucas",clip="present",dur=1.2), sfx("+0","game_blips",0.6),
  *sum([[show(k,t,0.06), B(t,"obj",object=k,scale=0.85,dur=0.22,ease="easeOut"), sfx(t,"equip",0.6), SFX_(t,"focusLines",8)] for k,_,t in CARDS],[]),
  B("c6+2.5","clip","lucas",clip="offerItem",dur=1.2), FX("lucas","c6+2.6","shine"), B("c6+2.9","react","lucas",name="comemoracao")],
 "camera":[cutk("+0",[540,950],1.1), cutk("c5+0.4","lucas.head",1.7,offset=[0,220]), cutk("c5+0.9",[540,950],1.1), cutk("c6+2.4","lucas.hand",2.0)]}

s03b={"id":"s03b","start":"s03.end","end":"c7.end+0.2","set":"cozinha","setOptions":{"dark":0.45},"pacing":False,
 "note":"corte seco: a mãe enchendo a MESMA garrafa na torneira, cara de tédio",
 "actors":{"mae5":{"x":620,"facing":"left","view":"q24","emotion":"neutral"}},
 "objects":{"bottle":{"kind":"bottle","heldBy":"mae5","z":4,"scale":0.7}},
 "beats":[sfx("+0","plip",0.7), sfx("+0.3","plip",0.6), sfx("+0.6","plip",0.6), B("+0.8","look","mae5",target=[540,700]), B("c7+1.2","clip","mae5",clip="shrug",dur=1.0)],
 "camera":[cutk("+0","mae5.hand",1.9), cutk("c7+0.9","mae5.head",1.7,offset=[0,160])]}

# ================= CENA 04 — PADARIA (c8-c12)
s04={"id":"s04","start":"s03b.end","end":"c12.end+0.3","set":"padaria","setOptions":{"dark":0.45},"pacing":False,
 "note":"Lucas invade como numa fortaleza; padeiro organiza pães; água: garrafa inclina, respingo no rosto; grito com zoom; silêncio; pano, caderno R$ 8,00; Lucas sai de fininho",
 "actors":{"padeiro5":{"x":720,"facing":"left","view":"q24","emotion":"annoyed"},"lucas":{"x":-150,"facing":"right","view":"q24","emotion":"determined"}},
 "objects":{"g":garlic("lucas"),"bottle":{"kind":"bottle","heldBy":"lucas","z":4,"scale":0.7},
  "splash":obj("splash",700,1080,0.4,7,hidden=True),"ledger":{"kind":"ledger","heldBy":"padeiro5","z":4,"scale":0.5,"hidden":True},"r8":word("R$ 8,00",540,520,1.4,col="#e8463a"),
  "hanky":obj("hanky",760,1150,0.8,6,hidden=True)},
 "beats":[sfx("+0","doorbell",0.5), B("+0.1","clip","lucas",clip="crouchDown",dur=0.8), B("+0.2","walk","lucas",to=360,dur=1.4,clip="sneak"),
  B("+0.2","clip","padeiro5",clip="present",dur=1.2),
  B("c9+0.5","clip","lucas",clip="offerItem",dur=1.0), B("c9+0.8","obj",object="bottle",rotation=-70,dur=0.25,ease="easeOut"), sfx("c9+0.9","water_throw",0.9),
  show("splash","c9+0.95",0.05), B("c9+0.95","obj",object="splash",scale=1.0,dur=0.2,ease="easeOut"), hide("splash","c9+1.6",0.3), FX("padeiro5","c9+1.0","faceSweat",30),
  B("c10","react","lucas",name="raiva"), say("lucas","c10","c10.end"), FX("lucas","c10","anger",30), SFX_("c10","focusLines",14),
  B("c11+0.2","clip","padeiro5",clip="wipeTears",dur=1.4), B("c11+0.1","emotion","padeiro5",value="annoyed"),
  B("c12","look","padeiro5",target="lucas"), say("padeiro5","c12","c12.end"), show("ledger","c12+0.6",0.1), sfx("c12+0.6","flip",0.7), B("c12+0.6","clip","padeiro5",clip="offerItem",dur=1.8), *pop("r8","c12+1.4",1.4,"cash"),
  B("c12+1.6","react","lucas",name="vergonha"), FX("lucas","c12+1.7","gloom",40), B("c12+2.2","face","lucas",dir="left"), walk("lucas","c12+2.3",-200,1.6)],
 "camera":[cam("+0","track","lucas.head",1.3,offset=[0,220],lag=6), cutk("c9+0.6",[560,1000],1.45), keep(cam("c10","punch","lucas.head",2.6,offset=[0,-40])),
  cutk("c11",[720,980],1.9), cutk("c12+0.6",[700,1050],1.8), cutk("c12+1.6","lucas.head",1.7,offset=[0,170])]}

# ================= CENA 05 — O VAMPIRO NA PORTA (c13-c18)
s05={"id":"s05","start":"s04.end","end":"c18.end+0.3","set":"sala","setOptions":{"dark":0.55},"pacing":False,
 "note":"porta aberta: seu Antônio tenta pôr o pé e a barreira acende; Lucas provoca pela janela com alho e caretas; time-lapse (relógio + lua); a mãe chega com caneca e convida; barreira some; Lucas dispara",
 "actors":{"antonio":{"x":-220,"facing":"right","view":"q24","emotion":"neutral","z":-1},"lucas":{"x":700,"facing":"left","view":"q24","emotion":"smug"},
  "mae5":{"x":1250,"facing":"left","view":"q24","emotion":"happy"}},
 "objects":{"barrier":obj("barrier",290,1660,0.9,2,hidden=True),"g":{"kind":"garlic","heldBy":"lucas","z":4,"scale":0.7},
  "clock":obj("clock",540,620,0.6,9.2,hidden=True),"moon":obj("moon",540,620,0.5,9.1,hidden=True),"t2h":word("2 HORAS DEPOIS",540,400,1.0),
  "cup":{"kind":"cup","heldBy":"mae5","z":4}},
 "beats":[walk("antonio","+0",170,1.2), sfx("+0","step",0.5), sfx("+0.6","step",0.5), sfx("+1.2","doorbell",0.7), B("+1.3","look","antonio",target=[700,900]),
  B("c13+1.4","look","lucas",target="antonio"), B("c13+1.5","react","lucas",name="desconfianca"),
  walk("antonio","c13+2.2",260,0.4), show("barrier","c13+2.55",0.05), sfx("c13+2.55","barrier",0.8), B("c13+2.6","react","antonio",name="indignado"),
  walk("antonio","c13+2.7",180,0.25), hide("barrier","c13+3.1",0.25),
  B("c13+3.4","clip","antonio",clip="offerItem",dur=1.0), show("barrier","c13+3.6",0.05), sfx("c13+3.6","barrier",0.9), FX("antonio","c13+3.65","shock",12), hide("barrier","c13+4.1",0.3),
  B("c14","clip","lucas",clip="handsHips",dur=2.0), B("c14","emotion","lucas",value="smug"), B("c14+0.4","react","antonio",name="desconfianca"),
  show("barrier","c14+0.8",0.1), sfx("c14+0.8","barrier",0.4), hide("barrier","c14+1.4",0.3), B("c14+1.3","clip","antonio",clip="crossArms",until="c16"),
  B("c15","clip","lucas",clip="pointLaugh",dur=1.6), sfx("c15+0.3","kids_laugh",0.5), 
  *pop("t2h","c15+1.8",1.0,"whoosh_up"), *pop("clock","c15+1.8",0.6,None), show("moon","c15+1.8"), B("c15+1.8","obj",object="moon",to=[800,380],dur=1.2,arc=-120,ease="easeInOut"),
  hide("t2h","c15.end",0.2), hide("clock","c15.end",0.2), hide("moon","c15.end",0.2),
  walk("mae5","c16",880,1.2), B("c17","look","mae5",target="antonio"), say("mae5","c17","c17.end"), B("c17","clip","mae5",clip="wave",dur=1.4),
  show("barrier","c17+0.1"), B("c17.end-0.1","obj",object="barrier",opacity=0,scale=1.3,dur=0.3), sfx("c17.end-0.1","magic",0.7),
  B("c17.end","emotion","antonio",value="happy"), walk("antonio","c17.end+0.2",480,1.4), sfx("c17.end+0.2","door_creak",0.5),
  B("c17.end","react","lucas",name="susto"), FX("lucas","c17.end","wideEyes",20), sfx("c17.end","gasp_crowd",0.4),
  B("c18","face","lucas",dir="right"), run("lucas","c18+0.1",1400,0.9), FX("lucas","c18+0.1","dust"), FX("lucas","c18+0.15","speedLines",12), sfx("c18+0.1","whoosh_short",0.8)],
 "camera":[cam("+0","track","antonio.head",1.5,offset=[0,220],lag=6), cutk("c13+1.4","lucas.head",1.9,offset=[0,160]), cutk("c13+2.2",[260,1100],1.45),
  {"at":"c13+3.6","shake":10,"frames":8}, cutk("c14",[450,1080],1.1), cutk("c15","lucas.head",1.6,offset=[0,200]), cutk("c15+1.8",[540,1000],1.05),
  cutk("c17",[600,1080],1.12), keep(cam("c17.end","punch","lucas.head",2.8,offset=[0,-30])), cutk("c18",[700,1050],1.1)]}

# ================= CENA 06 — PROFESSORA (c19-c21)
s06a={"id":"s06a","start":"s05.end","end":"c20.end+0.2","set":"escola","pacing":False,
 "note":"espelho do banheiro da escola: a mochila e a pia aparecem, a professora NÃO; Lucas espia e sorri vitorioso",
 "actors":{"professora5":{"x":300,"facing":"right","view":"q24","emotion":"neutral"},"lucas":{"x":880,"facing":"left","view":"q24","emotion":"neutral"}},
 "objects":{"mirror":obj("mirror",620,1560,1.0,-1),"refl":obj("bags",620,1270,0.6,-0.9),"g":garlic("lucas")},
 "beats":[B("+0.2","look","professora5",target=[620,1000]), B("+0.4","clip","professora5",clip="handsHips",dur=1.4),
  B("c20","look","lucas",target=[620,1000]), FX("lucas","c20+0.1","wideEyes",20), sfx("c20+0.1","reveal_sting",0.6), B("c20+1.0","react","lucas",name="alegria")],
 "camera":[cutk("+0",[540,1050],1.25), cutk("c20",[620,1050],1.9), cutk("c20+1.0","lucas.head",1.8,offset=[0,170])]}

s06b={"id":"s06b","start":"s06a.end","end":"c21.end+0.4","set":"escola","pacing":False,
 "note":"reunião de pais: a professora mostra a prova com 3 vermelho; a mãe cruza os braços; Lucas suando, olhando pra baixo",
 "actors":{"professora5":{"x":250,"facing":"right","view":"q24","emotion":"neutral"},"mae5":{"x":640,"facing":"left","view":"q24","emotion":"angry"},
  "lucas":{"x":880,"facing":"left","view":"q24","emotion":"embarrassed","scale":0.92}},
 "objects":{"test":{"kind":"test","heldBy":"professora5","z":4,"scale":0.42},"g3":word("3",540,560,1.6,col="#e8463a")},
 "beats":[B("+0","clip","professora5",clip="present",dur=1.2), *pop("g3","+0.5",1.6,"stamp"), B("+0.6","clip","mae5",clip="crossArms",until="end"),
  B("+0.8","clip","lucas",clip="headDown",until="end"), FX("lucas","+0.8","faceSweat",40), sfx("+0.9","gulp",0.6)],
 "camera":[cutk("+0","professora5.hand",1.8), cutk("+0.9",[640,1050],1.25)]}

# ================= CENA 07 — A RECOMPENSA (c22-c24)
s07={"id":"s07","start":"s06b.end","end":"c24.end+0.2","set":"praca","setOptions":NIGHT_SQ,"pacing":False,
 "note":"o prefeito anuncia na praça; o cartaz com o rosto coberto; R$ 50.000 + dinheiro; olhos do Lucas brilham; fantasia PC gamer (rosa/dourado); a foto revela a Júlia; PC some",
 "actors":{"extra30":{"x":540,"y":1420,"facing":"right","view":"q24","emotion":"happy","scale":0.85,"z":-1},
  "lucas":{"x":840,"facing":"left","view":"q24","emotion":"surprised","z":1},
  **crowd({"extra210":150,"extra31":300,"extra212":690},y=1530,s=0.8,z=0.5,face="right")},
 "objects":{"moon":obj("moon",880,300,1.2,-4.6),"wanted":obj("wanted",280,1060,0.85,-0.5,label="R$ 50.000|julia"),"cover":obj("menu",280,960,1.3,-0.4),
  "rs":word("R$ 50.000",540,520,1.4),"pc":obj("pcDesk",540,1500,0.9,9.0,hidden=True)},
 "beats":[B("+0","clip","extra30",clip="present",dur=1.6), say("extra30","+0","c22.end"), sfx("+0.2","murmur",0.4),
  *pop("rs","c22+2.4",1.4,"cash"), B("c22+2.6","clip","extra31",clip="cheer",dur=1.2),
  FX("lucas","c22+2.8","shine"), B("c22+2.8","emotion","lucas",value="happy"),
  B("c23","fx","lucas",fx="bgGold",frames=60), show("pc","c23+0.1",0.15), sfx("c23+0.1","game_blips",0.7), B("c23+0.3","react","lucas",name="paixao"),
  hide("pc","c24+0.2",0.05), hide("rs","c24+0.2"), B("c24+0.2","obj",object="cover",to=[280,1500],rotation=40,dur=0.4,ease="easeIn"), sfx("c24+0.2","record_scratch",0.9),
  B("c24+0.3","react","lucas",name="susto"), FX("lucas","c24+0.3","wideEyes",24)],
 "camera":[cutk("+0","extra30.head",1.7,offset=[0,200]), cutk("c22+1.2",[280,1000],1.8), cutk("c22+2.8","lucas.head",2.2,offset=[0,120]),
  cutk("c23",[540,1100],1.15), cutk("c24+0.2",[280,980],2.0), cutk("c24+0.9","lucas.head",2.3,offset=[0,120])]}

# ================= CENA 08 — A PRINCESA (c25): flashback na escola
s08={"id":"s08","start":"s07.end","end":"c25.end+0.3","set":"escola","pacing":False,
 "note":"flashback (grade memória): Júlia passa; Lucas acena, tropeça na mochila e cai sentado; Júlia ri baixinho",
 "actors":{"julia5":{"x":-120,"facing":"right","view":"q24","emotion":"neutral"},"lucas":{"x":700,"facing":"left","view":"q24","emotion":"starry"}},
 "objects":{"bag":obj("bags",560,1630,0.8,2)},
 "beats":[B("+0","grade",grade="memory",until="end",opacity=0.45), walk("julia5","+0",380,1.6), FX("lucas","+0.4","hearts",40),
  B("+0.8","clip","lucas",clip="wave",dur=0.8), B("+1.4","clip","lucas",clip="slipFaceplant",dur=1.2), sfx("+1.7","body_fall",0.8),
  B("+2.2","clip","julia5",clip="coverMouth",dur=1.4), B("+2.2","emotion","julia5",value="happy")],
 "camera":[cutk("+0",[540,1050],1.2), cutk("+1.4","lucas.head",1.6,offset=[0,220]), cutk("+2.2","julia5.head",1.9,offset=[0,170])]}

# ================= CENA 09 — O ENCONTRO (c26-c31)
s09={"id":"s09","start":"s08.end","end":"c31.end+0.2","set":"praca","setOptions":NIGHT_SQ,"pacing":False,
 "note":"praça noturna; Júlia no banco; Lucas chega com a vassoura atrás; ela tapa o nariz; ele joga o alho longe e um vampiro desvia; pedido; corações",
 "actors":{"julia5":{"x":700,"facing":"left","view":"q24","emotion":"neutral"},"lucas":{"x":-150,"facing":"right","view":"q24","emotion":"embarrassed"},
  "extra214":{"x":1000,"y":1430,"scale":0.72,"z":-3,"facing":"left","view":"q24","emotion":"neutral"}},
 "objects":{"moon":obj("moon",300,320,1.3,-4.6),"bench":obj("bench",960,1600,0.8,-1.5),"g":garlic("lucas"),
  "hearts":obj("heart",540,700,0.8,9.2,hidden=True)},
 "beats":[walk("lucas","+0.2",360,1.6), B("c27","look","julia5",target="lucas"), B("c27+0.6","clip","julia5",clip="coverMouth",dur=1.6), B("c27+0.6","emotion","julia5",value="wince"),
  say("julia5","c28","c28.end"), B("c28","emotion","julia5",value="annoyed"),
  B("c29","emotion","lucas",value="embarrassed"), FX("lucas","c29","blush",50), B("c29+0.5","drop","lucas",object="g",velocity=[900,-700]), sfx("c29+0.5","swish",0.7),
  B("c29+1.0","clip","extra214",clip="flinch",dur=1.0), sfx("c29+1.1","gasp_crowd",0.3),
  say("lucas","c30","c30.end"), B("c30","look","lucas",target="julia5"), B("c30+0.5","clip","lucas",clip="scratchHead",dur=1.6),
  B("c31","emotion","julia5",value="happy"), B("c31+0.2","react","julia5",name="paixao"), FX("julia5","c31+0.2","hearts",50), FX("lucas","c31+0.3","hearts",50), sfx("c31+0.2","magic",0.5)],
 "camera":[cutk("+0",[480,1100],1.1), cutk("c27","julia5.head",1.9,offset=[0,170]), cutk("c29",[600,1150],1.2), cutk("c29+1.0",[900,1100],1.5),
  cutk("c30","lucas.head",2.0,offset=[0,150]), cutk("c31","julia5.head",1.9,offset=[0,170]), cutk("c31+1.0",[540,1100],1.3)]}

# ================= CENA 10 — QUATRO SEGUNDOS (c32-c33)
s10={"id":"s10","start":"s09.end","end":"c33.end+0.5","set":"praca","setOptions":NIGHT_SQ,"pacing":False,
 "note":"Lucas comemora; contagem 4-3-2-1 discreta no canto; trovão corta tudo; corações somem",
 "actors":{"lucas":{"x":380,"facing":"right","view":"q24","emotion":"happy"},"julia5":{"x":720,"facing":"left","view":"q24","emotion":"happy"}},
 "objects":{"moon":obj("moon",300,320,1.3,-4.6),"bench":obj("bench",960,1600,0.8,-1.5),
  **{"n%d"%n:word(str(n),900,420,0.9,col="#ffffff") for n in (4,3,2,1)},"bolt":obj("bolt",540,0,1.4,-4.4,hidden=True)},
 "beats":[B("+0","clip","lucas",clip="cheer",dur=2.4), FX("lucas","+0","confetti"), B("+0.3","clip","julia5",clip="laugh",dur=1.6),
  *sum([[*pop("n%d"%n,at_("c32",1.0+0.45*i),0.9,"plip"), hide("n%d"%n,at_("c32",1.4+0.45*i))] for i,n in enumerate((4,3,2,1))],[]),
  show("bolt","c33.end+0.1",0.02), hide("bolt","c33.end+0.35",0.05), sfx("c33.end+0.1","thunder",0.9), SFX_("c33.end+0.1","bgDark",30)],
 "camera":[cutk("+0",[540,1100],1.2), cutk("c33",[540,1000],1.35), keep(cam("c33.end+0.1","punch",[540,1000],1.5)), {"at":"c33.end+0.1","shake":14,"frames":10}]}

# ================= CENA 11 — O REI DOS VAMPIROS (c34-c36)
BATS=[(-200,300,0.5,-3),(1300,250,0.4,-3.5),(-100,700,0.8,6),(1250,800,0.9,7),(-300,500,0.6,-2),(1400,600,0.7,5),(-250,1000,1.1,8),(1300,1050,1.0,8)]
s11={"id":"s11","start":"s10.end","end":"c36.end+0.3","set":"praca","setOptions":{"dark":1,"frontBushes":[]},"pacing":False,
 "note":"luz muda; morcegos de todos os tamanhos e profundidades cruzam; viram fumaça; o REI surge com capa ao vento e vampiros atrás; Lucas recua dois passos, treme, ergue a vassoura",
 "actors":{"rei":{"x":540,"facing":"right","view":"front","emotion":"angry","hidden":True,"z":-0.6},
  "lucas":{"x":300,"facing":"right","view":"q24","emotion":"scared","z":1},"julia5":{"x":120,"facing":"right","view":"q24","emotion":"nervous","z":0.8},
  **crowd({"extra216":330,"extra218":760,"extra220":900},y=1400,s=0.72,z=-2.5,emo="angry")},
 "objects":{"moon":obj("moon",540,330,1.8,-4.6),"puff":obj("smoke",640,1200,2.0,6,hidden=True),"crown":{"kind":"crown","heldBy":"rei","anchor":"top","scale":0.6,"z":4},
  "broom":{"kind":"broom","heldBy":"lucas","z":4},
  **{"b%d"%i:obj("bat",x,y,s,z) for i,(x,y,s,z) in enumerate(BATS)}},
 "beats":[sfx("+0","bats",0.9), sfx("+0.6","bats",0.6), sfx("+0","wind",0.5),
  *[B("+%.2f"%(0.1*i),"obj",object="b%d"%i,to=[640+((i%3)-1)*90,1150+((i%2)*60)],dur=1.4+0.12*i,arc=-200,ease="easeIn") for i in range(len(BATS))],
  *[hide("b%d"%i,"c35+0.1",0.1) for i in range(len(BATS))], show("puff","c35+0.05"), B("c35+0.1","obj",object="puff",scale=2.8,opacity=0,dur=1.0), sfx("c35+0.1","teleport",0.9),
  B("c35+0.2","appear","rei",x=640), FX("rei","c35+0.3","bgRed",60), sfx("c35+0.3","reveal_sting",0.9),
  B("c35+0.6","react","lucas",name="susto"), walk("lucas","c35+0.8",200,0.6), B("c35+0.8","emotion","julia5",value="nervous"),
  B("c36","clip","lucas",clip="shiver",dur=1.0), sfx("c36","heartbeat",0.8), B("c36+1.0","clip","lucas",clip="pointUp",dur=1.8), B("c36+1.0","emotion","lucas",value="determined"), FX("lucas","c36+1.1","goldAura",40)],
 "camera":[cutk("+0",[540,900],1.05), cutk("c35+0.2",[640,1050],1.35), keep(cam("c35+0.4","emotional","rei.head",1.7,offset=[0,240],frames=40)),
  cutk("c35+0.8",[300,1100],1.4), keep(cam("c36+1.0","emotional","lucas.head",1.9,offset=[0,220],frames=30))]}

# ================= CENA 12 — A VERDADEIRA AUTORIDADE (c37-c42)
s12={"id":"s12","start":"s11.end","end":"c42.end+0.3","set":"praca","setOptions":{"dark":1,"frontBushes":[]},"pacing":False,
 "note":"o grito da mãe fora de quadro corta a música; todos viram a cabeça; entrada cinematográfica (câmera lenta, aura) com a sacola do mercado; vampiros se ajoelham em sequência, o rei por último; a vassoura cai",
 "actors":{"rei":{"x":640,"facing":"left","view":"q24","emotion":"angry","z":-0.6},"lucas":{"x":200,"facing":"right","view":"q24","emotion":"determined","z":1},
  "julia5":{"x":70,"facing":"right","view":"q24","emotion":"nervous","z":0.8},
  "mae5":{"x":1350,"facing":"left","view":"q24","emotion":"angry"},
  **crowd({"extra216":330,"extra218":760,"extra220":900},y=1400,s=0.72,z=-2.5,emo="angry")},
 "objects":{"moon":obj("moon",540,330,1.8,-4.6),"crown":{"kind":"crown","heldBy":"rei","anchor":"top","scale":0.6,"z":4},
  "broom":{"kind":"broom","heldBy":"lucas","z":4},"bag":{"kind":"bags","heldBy":"mae5","z":4}},
 "beats":[B("c38","react","rei",name="susto"), FX("rei","c38","wideEyes",24), say("mae5","c38","c38.end"), sfx("c38","record_scratch",0.9),
  *[B("c38+%.2f"%(0.6+0.08*i),"look",a,target=[1300,900]) for i,a in enumerate(("lucas","julia5","extra216","extra218","extra220"))],
  B("c39","grade",grade="fantasy",until="c39.end",opacity=0.3), walk("mae5","c39",900,2.0), FX("mae5","c39","goldAura",60), sfx("c39","step_heavy",0.9), sfx("c39+0.7","step_heavy",0.9), sfx("c39+1.4","step_heavy",0.9), sfx("c39","wind",0.6),
  *[B("c40+%.2f"%(0.25*i),"clip",a,clip="crouchDown",until="end") for i,a in enumerate(("extra220","extra218","extra216"))], sfx("c40","soft_thud",0.6),
  B("c40+0.1","emotion","rei",value="scared"), B("c41","clip","rei",clip="bikeRide",until="end"), sfx("c41+0.2","step_heavy",0.6), FX("rei","c41+0.3","faceSweat",40),
  B("c42","release","lucas",prop="broom"), sfx("c42+0.3","pencil_drop",0.9), B("c42","react","lucas",name="confusao"), FX("lucas","c42+0.2","confusion",40)],
 "camera":[cutk("+0","lucas.head",1.7,offset=[0,200]), cutk("c38","rei.head",2.2,offset=[0,130]), cutk("c38+0.6",[600,1100],1.1),
  keep(cam("c39","emotional","mae5.head",1.6,offset=[0,260],frames=40)), cutk("c40",[640,1150],1.1), cutk("c41","rei.head",1.8,offset=[0,180]),
  cutk("c42","lucas.head",1.8,offset=[0,190])]}

# ================= CENA 13 — REVELAÇÃO (c43-c46): mãe com presas e olhos vermelhos (maeVamp = mesmo rosto)
PH=[("ph1","1850","c44+0.2",-8),("ph2","1924","c44+0.6",6),("ph3","1985","c44+1.0",-4),("ph4","2025","c44+1.4",8)]
s13={"id":"s13","start":"s12.end","end":"c46.end+0.25","set":"praca","setOptions":{"dark":1,"frontBushes":[]},"pacing":False,
 "note":"close na mãe: presas, olhos brilham vermelho; Lucas pergunta; fotos antigas da mãe em 4 épocas pipocam; zoom rápido na indignação; mãe incrédula",
 "actors":{"maeVamp":{"x":700,"facing":"left","view":"q24","emotion":"neutral"},"lucas":{"x":330,"facing":"right","view":"q24","emotion":"gape"}},
 "objects":{"moon":obj("moon",540,330,1.8,-4.6),"bag":{"kind":"bags","heldBy":"maeVamp","z":4},"eyes":obj("eyesGlow",700,1000,0.5,9.0,hidden=True),
  **{k:obj("photo",[300,780,300,780][i],[600,640,1100,1140][i],0.0,9.3,label=l,hidden=True,rotation=r) for i,(k,l,_,r) in enumerate(PH)}},
 "beats":[B("+0","emotion","maeVamp",value="smug"), sfx("+0.2","magic",0.6), say("lucas","c43","c43.end"), FX("lucas","c43","shock",20),
  say("maeVamp","c44","c44.end"), *sum([[show(k,t,0.05), B(t,"obj",object=k,scale=1.0,dur=0.18,ease="easeOut"), sfx(t,"shutter",0.7)] for k,_,t,_ in PH],[]),
  *[hide(k,"c44.end+0.1",0.1) for k,_,_,_ in PH],
  say("lucas","c45","c45.end"), B("c45","react","lucas",name="indignado"), FX("lucas","c45","anger",30),
  say("maeVamp","c46","c46.end"), B("c46","emotion","maeVamp",value="annoyed"), B("c46+0.2","clip","maeVamp",clip="shrug",dur=1.0)],
 "camera":[cutk("+0","maeVamp.head",2.5,offset=[0,80]), cutk("c43","lucas.head",2.0,offset=[0,150]), cutk("c44",[540,950],1.0),
  keep(cam("c45","punch","lucas.head",2.6,offset=[0,-30])), cutk("c46","maeVamp.head",2.1,offset=[0,140])]}

# ================= CENA 14 — PIADA FINAL (c47-c52)
s14={"id":"s14","start":"s13.end","end":"end","set":"praca","setOptions":{"dark":1,"frontBushes":[]},"pacing":False,
 "note":"Lucas olha Júlia, depois a mãe; pergunta; 'Não.'; 0,4 s de silêncio; 'POR QUÊ?!'; a mãe tira a prova da sacola: 3 vermelho; o rei ajoelhado balança a cabeça; Júlia segura o riso; Lucas olha pra câmera; wah-wah; FIM",
 "actors":{"maeVamp":{"x":780,"facing":"left","view":"q24","emotion":"neutral"},"lucas":{"x":420,"facing":"right","view":"q24","emotion":"neutral"},
  "julia5":{"x":140,"facing":"right","view":"q24","emotion":"neutral"},"rei":{"x":1000,"facing":"left","view":"q24","emotion":"sad","z":-0.6}},
 "objects":{"moon":obj("moon",540,330,1.8,-4.6),"crown":{"kind":"crown","heldBy":"rei","anchor":"top","scale":0.6,"z":4},
  "test":{"kind":"test","heldBy":"maeVamp","z":4,"scale":0.42,"hidden":True},"g3":word("3",540,560,1.8,col="#e8463a")},
 "beats":[B("+0","clip","rei",clip="bikeRide",until="end"), B("c47","look","lucas",target="julia5"), B("c47+0.9","look","lucas",target="maeVamp"),
  say("lucas","c48","c48.end"), B("c48","emotion","lucas",value="starry"), FX("lucas","c48","shine"),
  say("maeVamp","c50","c50.end"), B("c50","emotion","maeVamp",value="neutral"), B("c50.end+0.05","freeze",frames=6),
  say("lucas","c51","c51.end"), B("c51","react","lucas",name="desespero"), FX("lucas","c51","bgBlue",40),
  show("test","c52+0.1",0.1), B("c52+0.1","clip","maeVamp",clip="present",dur=1.4), *pop("g3","c52+0.6",1.8,"stamp"), say("maeVamp","c52","c52.end"),
  B("c52+1.2","clip","rei",clip="facepalm",dur=1.2), B("c52+1.3","clip","julia5",clip="coverMouth",dur=1.4),
  B("c52.end","view","lucas",view="front"), B("c52.end","react","lucas",name="tristeza"), sfx("c52.end+0.05","wahwah",0.9), B("end-0.05","freeze",frames=8)],
 "camera":[cutk("+0","lucas.head",1.8,offset=[0,190]), cutk("c48",[600,1100],1.15), cutk("c50","maeVamp.head",2.3,offset=[0,120]),
  keep(cam("c51","punch","lucas.head",2.4,offset=[0,-20])), cutk("c52","maeVamp.hand",1.8), cutk("c52+1.2",[640,1150],1.15), keep(cam("c52.end","punch","lucas.head",2.2,offset=[0,40]))]}

SC=[s01,s02a,s02b,s03,s03b,s04,s05,s06a,s06b,s07,s08,s09,s10,s11,s12,s13,s14]
for sc in SC:
    sc.setdefault("focus","lucas" if "lucas" in sc["actors"] else next(iter(sc["actors"])))
    for b in sc["beats"]:
        if b.get("until") == "end" and b["do"] != "grade": b["until"] = sc["id"] + ".end"
d={"episode":"ep05-cacador-vampiros","title":"O Último Caçador de Vampiros","fps":30,"acting":"v5",
 "narration":"narracao.mp3","subtitles":"narracao.srt","words":"palavras.json",
 "captions":{"enabled":True,"prefer":"low","zones":[{"from":0,"to":"end","zone":"bottom"}],"style":{"size":84,"minSize":84,"maxWords":3,"pop":1.1,"upper":False}},
 "pacing":{"maxShot":2.6,"minShot":1.2,"grammar":"cine"},
 "music":[mu("suspense",0,"c2.end",0.36,0.02,0.2), mu("epica","c3-0.3","c3+1.2",0.4,0.05,0.02),
  mu("comica","c4","c12.end+0.3",0.3,0.1,0.2), mu("comica","c15","c18.end",0.3,0.1,0.1), mu("noite","c19","c21.end",0.26,0.2,0.2),
  mu("montagem","c22","c23.end",0.32,0.1,0.05), mu("piano","c25","c25.end",0.3,0.1,0.2),
  mu("romance","c26","c33.end+0.1",0.34,0.2,0.02), mu("drama","c34","c37.end+0.6",0.5,0.05,0.02),
  mu("epica","c39","c41.end",0.36,0.05,0.3), mu("comica","c45","c49.end",0.26,0.2,0.1)],
 "ambience":[amb("wind",0,"c2.end",0.12), amb("murmur","c22","c24.end",0.14), amb("wind","c34","end",0.1)],
 "scenes":SC}
json.dump(d,open(os.path.join(here,"roteiro.json"),"w"),ensure_ascii=False,indent=1)
print("roteiro.json written")
