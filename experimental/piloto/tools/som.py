#!/usr/bin/env python3
"""Mixagem do piloto: acervo CC0 + sinteses proprias, em sincronia com cenas/main.gd. Sem voz."""
import numpy as np, subprocess, os, sys
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SR=48000; N=17*SR; rng=np.random.default_rng(7)
def le(n):
    b=subprocess.run(["ffmpeg","-v","error","-i",f"{R}/som/{n}.ogg","-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout
    x=np.frombuffer(b,np.float32).copy(); p=np.abs(x).max(); 
    i=np.argmax(np.abs(x)>.04*p); return x[max(0,i-60):]/p
C={}
fx=np.zeros((N,2)); amb=np.zeros((N,2)); mus=np.zeros((N,2))
def toca(bus,x,t,v=1,pan=0,vel=1,dur=None):
    if vel!=1: x=np.interp(np.arange(0,len(x)-1,vel),np.arange(len(x)),x)
    if dur: x=x[:int(dur*SR)].copy(); k=min(len(x),int(.05*SR)); x[-k:]*=np.linspace(1,0,k)
    i=int(t*SR); x=x[:N-i]; bus[i:i+len(x),0]+=x*v*(1-max(0,pan)); bus[i:i+len(x),1]+=x*v*(1+min(0,pan))
def f(n,t,v=1,**k):
    C.setdefault(n,le(n)); toca(fx,C[n],t,v,**k)
def T(d): return np.arange(int(d*SR))/SR
def fase(fr): return 2*np.pi*np.cumsum(fr)/SR
# sinteses
t=T(.42); buzina=(np.sign(np.sin(2*np.pi*311*t))+np.sign(np.sin(2*np.pi*392*t)))*.4*np.minimum(1,t/.01)*np.minimum(1,(.42-t)/.05); buzina=np.convolve(buzina,np.ones(14)/14,'same')
t=T(.5); r=rng.standard_normal(len(t)); freio=np.sin(fase(1500-500*t+90*np.cumsum(r)/300))*(.5+.3*np.sin(2*np.pi*47*t))*np.minimum(1,t/.06)
t=T(2.01); queda=(np.sin(fase(2300*np.exp(-t*.95)+20*np.sin(t*40)))*.5+.25*np.sin(fase(3450*np.exp(-t*.95))))*(t/2.01)**1.6
t=T(1.2); grave=np.sin(fase(38+80*np.exp(-t*14)))*np.exp(-t*4.2)
bip=lambda h,d:np.sin(2*np.pi*h*T(d))*np.minimum(1,T(d)/.004)*np.minimum(1,(d-T(d))/.01)
for k,q in enumerate([0,.2,.4,.6]): f("passo_chao",q+.02,.5,vel=1+.08*(k%2))
f("ar_medio",.1,.3); f("ar_rapido",.78,.6); f("pancada",1.57,.6)
f("ar_rapido",1.66,.5,vel=1.3); f("madeira",1.92,.9); f("soco",1.92,.6); toca(fx,grave,1.92,.5); f("mola_torta",1.97,.35)
f("ar_longo",3.1,.4)
toca(fx,buzina,4.44,.33,-.5); toca(fx,freio,4.55,.22,-.4,dur=.44)
f("explosao",4.98,.75); f("metal_grave",4.98,.9); f("vidro_quebra",5.02,.4); toca(fx,grave,4.98,1.0); f("ar_medio",5.35,.3)
for q in (6.12,6.3,6.44): f("metal",q,.22,vel=.6)
f("ar_longo",6.52,.45,vel=1.6)
f("plop",7.95,.18); f("ar_rapido",8.5,.35,vel=1.4); toca(fx,bip(1760,.08),8.72,.3); toca(fx,bip(1760,.08),8.86,.3); f("papel",9.1,.55); toca(fx,bip(2350,.16),9.35,.24)
f("plop_grave",9.87,.45); f("plop",10.11,.28)
toca(fx,queda,10.3,.34,.2); f("trovao",12.31,.55); f("explosao",12.31,.8); toca(fx,grave,12.31,1.1); f("madeira",12.33,.8,vel=.8); f("sininho",12.45,.4)
for q,p in ((13.02,.5),(13.16,-.4),(13.3,.3)): f("madeira",q,.3,vel=1.2,pan=p)
f("ar_rapido",12.98,.35); f("ar_rapido",13.38,.45); f("plop_grave",13.8,.25,vel=.7)
f("madeira",14.2,.25,vel=1.4); f("plop",14.38,.6,vel=.8); f("sininho",14.4,.5); f("sino_grande",14.45,.12,vel=2)
# a estrela "fala" em sininhos (nao e' voz)
for i in range(11):
    h=[1318,1568,1760,1568,1318,1760,1976,1760,1568,1976,2349][i]; x=T(.13); toca(fx,(np.sin(2*np.pi*h*x)+.4*np.sin(2*np.pi*h*2.01*x))*np.exp(-x*26),15.38+i*.085,.17,.3)
f("madeira",16.68,.8,vel=.9); f("plop_grave",16.76,.5); f("sininho",16.8,.15)
def cama(b,n,a,z,v,fi=.15,fo=.15,ini=0):
    x=le(n)[int(ini*SR):]; x=np.resize(x,int((z-a)*SR)).copy(); u=np.arange(len(x))/SR; x*=np.clip(u/fi,0,1)*np.clip((z-a-u)/fo,0,1); x/=np.sqrt((x**2).mean())+1e-9; toca(b,x,a,v)
cama(amb,"amb_floresta",0,4.3,.02); cama(amb,"amb_estrada",4.3,10.3,.03,.03,.03); cama(amb,"amb_floresta",10.3,17,.022)
cama(mus,"comico",0,10.05,.05,.02,.25); cama(mus,"sonho",13.95,17,.045,.4,.2)
e=np.abs(fx).max(1); k=int(.12*SR); e=np.convolve(e,np.ones(k)/k,'same'); duck=1/(1+4*e)
m=fx*.8+amb+mus*duck[:,None]; m=np.tanh(m*1.1)
m[-int(.08*SR):]*=np.linspace(1,0,int(.08*SR))[:,None]
(m*.93*32767).astype('<i2').tofile(R+"/out/mix.pcm")
subprocess.run(["ffmpeg","-y","-v","error","-f","s16le","-ar",str(SR),"-ac","2","-i",R+"/out/mix.pcm","-af","loudnorm=I=-15:TP=-1.5:LRA=11","-ar",str(SR),R+"/out/mix.wav"],check=True)
