#!/usr/bin/env python3
"""Elenco original: reaproveita os moldes do motor aprovado (sem edita-lo) com arte propria."""
import os, json, copy
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC=open(os.path.join(R,"..","skeletal2d","tools","make_art.py")).read()
RIG=json.load(open(os.path.join(R,"rig","provisional.json")))
def sub(s,*p):
    for a,b in p:
        assert a in s,a[:60]; s=s.replace(a,b)
    return s
def make(name,colors,extra):
    s=SRC.replace('OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "art")',f'OUT = {os.path.join(R,"art",name)!r}')
    os.makedirs(os.path.join(R,"art",name),exist_ok=True)
    i=s.index('SKIN, SKIN_S ='); j=s.index('def save(')
    c=dict(SKIN=("#f0b98d","#d9946c"),HOOD=("#2f9e95","#1f7672","#5fc2b4"),PANT=("#4a4468","#353050"),HAIR=("#3a2a3c","#281c2b","#5c4560")); c.update(colors)
    s=s[:i]+f"SKIN,SKIN_S={c['SKIN']}\nHOOD,HOOD_S,HOOD_L={c['HOOD']}\nPANT,PANT_S={c['PANT']}\nHAIR,HAIR_S,HAIR_L={c['HAIR']}\n"+s[j:]
    exec(compile(sub(s,*extra),name,"exec"),{"__name__":"x","__file__":__file__})
    r=copy.deepcopy(RIG)
    for l in r["layers"]:
        if l["part"][0]!="@": l["part"]=name+"/"+l["part"]
    for b in r["bones"]:
        if b["name"] in("hips",): b["limit"]=[-35,60]
    json.dump(r,open(os.path.join(R,"rig",name+".json"),"w"))
s0=SRC.index('hb = ('); HB=SRC[s0:SRC.index('save("hair_back"')]; s1=SRC.index('hf = ('); HF=SRC[s1:SRC.index('save("hair_front"')]
POCKET=[l for l in SRC.split("\n") if 'M -14 -8 C -12 -40' in l][0]
FACE_END='     + line("M 46 -46 C 50 -43 50 -40 44 -39", 3.5, "#a8604f")'
SH='save("hair_front", box, fill(hf, HAIR) + '
quiff='''hf = ("M -62 -58 C -84 -96 -84 -140 -66 -164 C -76 -168 -84 -166 -92 -160 C -84 -186 -58 -198 -36 -196 C -40 -206 -40 -214 -34 -222 C -14 -206 8 -206 26 -212 C 24 -206 24 -202 28 -198 C 58 -198 88 -176 98 -140 C 90 -146 84 -146 78 -144 C 84 -124 84 -100 78 -82 C 74 -100 66 -114 54 -122 C 34 -110 2 -112 -20 -128 C -22 -112 -34 -100 -42 -96 C -44 -82 -50 -68 -62 -58 Z")
'''
nape='''hb = "M 20 -180 C -40 -190 -84 -150 -80 -96 C -80 -62 -74 -40 -58 -22 C -50 -26 -40 -26 -30 -22 L 20 -80 Z"
'''
mask=FACE_END+'''
     + '<g clip-path="url(#f)">' + fill("M -44 -84 C -14 -100 22 -98 37 -86 C 50 -96 68 -96 82 -86 L 82 -48 C 64 -36 48 -42 38 -54 C 26 -36 -12 -34 -28 -62 L -60 -66 L -60 -82 Z", "#c93a4b") + line("M -44 -84 C -14 -100 22 -98 37 -86 C 50 -96 68 -96 82 -86", 2.5) + line("M 82 -48 C 64 -36 48 -42 38 -54 C 26 -36 -12 -34 -28 -62 L -60 -66", 2.5) + '</g>\''''
mask=mask.rstrip("'")+"'"
make("heroi",{},[(HB,nape),(HF,quiff),(FACE_END,mask),
 ('line("M 0 -124 C 4 -136 4 -146 0 -156", 3) + line("M 36 -122 C 40 -132 40 -140 38 -148", 3)','line("M -20 -128 C -18 -146 -6 -160 8 -166", 3)'),
 ('M -76 -22 C -72 -40 -74 -56 -72 -70','M -58 -30 L -58 -31'),
 (POCKET,'''     + fill("M 14 -158 L 24 -132 L 51 -130 L 30 -113 L 37 -86 L 14 -101 L -9 -86 L -2 -113 L -23 -130 L 4 -132 Z", "#f6c445") + line("M 14 -158 L 24 -132 L 51 -130 L 30 -113 L 37 -86 L 14 -101 L -9 -86 L -2 -113 L -23 -130 L 4 -132 Z", 3.5)
     + fill("M 28 -52 L 56 -56 L 58 -28 L 31 -25 Z", "#6fb7d6") + "".join(line(f"M {28+i*9} {-54-i} l 1 6", 2.5) for i in range(4)) + "".join(line(f"M {31+i*9} {-28-i} l 1 6", 2.5) for i in range(4)) + line("M 28 -52 L 56 -56 L 58 -28 L 31 -25 Z", 2)'''),
 ('fill(hood, HOOD_S)','fill(hood, "#c93a4b")'),('"#a85a22"','"#8f2438"'),
 ('fill(leg, PANT) + f\'<g clip-path="url(#l)">\'','fill(leg, PANT) + f\'<g clip-path="url(#l)">\' + fill("M 2 118 L 40 114 L 42 158 L 6 162 Z", "#7a6fa0")'),
 ('"#e4574f"','"#f0b23c"'),('"#c33f42"','"#cf8a26"')])
cap='''save("hair_front", box, fill("M -70 -92 C -74 -74 -66 -60 -56 -54 L -44 -84 Z", HAIR) + fill("M -84 -104 C -92 -190 -20 -214 24 -206 C 74 -200 92 -164 88 -118 Z", "#34558b") + fill("M -84 -104 C -92 -190 -50 -204 -30 -206 C -56 -170 -52 -130 -50 -104 Z","#26406b") + line("M -84 -104 C -92 -190 -20 -214 24 -206 C 74 -200 92 -164 88 -118 Z") + fill("M -30 -118 C 20 -132 80 -132 128 -104 C 90 -98 20 -92 -30 -98 Z","#22345a") + line("M -30 -118 C 20 -132 80 -132 128 -104 C 90 -98 20 -92 -30 -98 Z") + '<circle cx="40" cy="-158" r="14" fill="#f6c445" stroke="#2b2233" stroke-width="4"/>' + '''
stache=FACE_END+' + fill("M 4 -30 C 14 -44 32 -42 39 -36 C 48 -42 62 -42 70 -30 C 58 -26 48 -28 39 -30 C 28 -26 14 -26 4 -30 Z", HAIR) + line("M 4 -30 C 14 -44 32 -42 39 -36 C 48 -42 62 -42 70 -30 C 58 -26 48 -28 39 -30 C 28 -26 14 -26 4 -30 Z",3)'
tie='     + fill("M 8 -196 L 24 -196 L 20 -180 L 32 -92 L 18 -76 L 4 -92 L 12 -180 Z", "#34558b") + line("M 8 -196 L 24 -196 L 20 -180 L 32 -92 L 18 -76 L 4 -92 L 12 -180 Z", 3) + line("M 34 -140 L 56 -142 L 56 -112 L 34 -110 Z", 2.5)'
make("motorista",dict(SKIN=("#b67a55","#935c3e"),HOOD=("#c9deec","#9dbbd0","#fff"),PANT=("#3b4356","#2a3040"),HAIR=("#77727c","#58545e","#99949e")),
 [(HB,nape),(SH,cap+'"" * len(fill(hf, HAIR)) + '),('+ line(hf) + line("M 0 -124 C 4 -136 4 -146 0 -156", 3) + line("M 36 -122 C 40 -132 40 -140 38 -148", 3)',''),
  ('     + fill("M -110 -220 L -50 -200 C -76 -150 -66 -110 -40 -60 L -110 -40 Z", HAIR_S)\n     + fill("M -22 -168 C 6 -184 46 -180 66 -152 C 44 -164 8 -166 -22 -148 Z", HAIR_L)','') if False else (FACE_END,stache),(POCKET,tie),('"#a85a22"','"#7d99ad"'),('"#e4574f"','"#4a3a35"'),('"#c33f42"','"#362a27"'),('M -76 -22 C -72 -40 -74 -56 -72 -70','M -58 -30 L -58 -31')])
make("moca",dict(SKIN=("#8d5a3f","#6f432e"),HOOD=("#e06f8b","#b94f6d","#f49bb0"),PANT=("#e9dcc3","#c7b797"),HAIR=("#2a1d22","#1b1216","#4b3640")),[('"#a85a22"','"#96405a"')])
make("moco",dict(HOOD=("#7c9a54","#5f7a3e","#a3bd78"),PANT=("#6b5444","#503e32"),HAIR=("#9a5a34","#7a4426","#bd7b50")),[(HB,nape),(HF,quiff),('M -76 -22 C -72 -40 -74 -56 -72 -70','M -58 -30 L -58 -31'),('"#a85a22"','"#48602c"')])
