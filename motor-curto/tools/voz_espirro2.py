"""Narração da Parte 2 (Kokoro local, gratuita, pt-BR) + tempo de cada palavra (Whisper local).
uso: python voz_espirro2.py <pasta dos modelos kokoro> public/espirro2"""
import json, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
from faster_whisper import WhisperModel
M, OUT = sys.argv[1:3]; VEL = 1.24
# (texto, pausa depois em s)
L = [("Nessa cidade, toda vez que você espirra, volta pro seu ex.", .22), ("Eu estava há oito meses sem espirrar.", .2), ("Até o dia do meu casamento.", .3),
     ("O padre acendeu o incenso.", .16), ("Meu nariz coçou.", .28), ("Eu tentei segurar.", .14), ("Apertei o nariz.", .12), ("Fechei os olhos.", .4), ("E espirrei.", .9),
     ("Quando abri os olhos, eu estava na cozinha da Marina.", .16), ("Com a chave dela na mão.", .4), ("O celular vibrou.", .16), ("Era a Júlia:", .2), ("Eu também espirrei.", .5), ("Se fosse você, quem você escolhia?", .6)]
k = Kokoro(f"{M}/kokoro-v1.0.onnx", f"{M}/voices-v1.0.bin"); w = WhisperModel("small", device="cpu", compute_type="int8")
SR, t, ps, out = 24000, .1, [np.zeros(2400)], []
for text, pausa in L:
    a, sr = k.create(text, voice="pm_alex", speed=VEL, lang="pt-br"); assert sr == SR
    nz = np.where(np.abs(a) > .01)[0]; a = a[max(0, nz[0] - 240):nz[-1] + 900]; a = a / np.abs(a).max() * .8
    a16 = np.interp(np.arange(len(a) * 2 // 3) * 1.5, np.arange(len(a)), a).astype(np.float32)
    seg, _ = w.transcribe(a16, language="pt", word_timestamps=True, initial_prompt=text)
    ws = [{"w": x.word.strip(), "s": round(t + float(x.start), 3), "e": round(t + float(x.end), 3)} for s in seg for x in s.words]
    out.append({"who": "nilo", "text": text, "s": round(t, 3), "e": round(t + len(a) / SR, 3), "words": ws}); print(out[-1]["s"], out[-1]["e"], [(x["w"], x["s"]) for x in ws])
    ps += [a, np.zeros(int(pausa * SR))]; t += len(a) / SR + int(pausa * SR) / SR
v = np.concatenate(ps); f = SR // 24
json.dump({"lines": out, "rms": [round(float(np.sqrt(np.mean(v[i:i + f] ** 2))), 4) for i in range(0, len(v), f)]}, open(f"{OUT}/timing.json", "w"), ensure_ascii=False, indent=1)
sf.write(f"{OUT}/voz.wav", v, SR); print("total", round(len(v) / SR, 2))
