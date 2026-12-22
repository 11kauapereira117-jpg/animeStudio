"""Voz de TESTE (Kokoro local, gratuita, pt-BR) + tempo de cada palavra (Whisper local).
uso: python voz_teste.py <pasta dos modelos kokoro> <pasta de saida>"""
import json, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
from faster_whisper import WhisperModel
M, OUT = sys.argv[1], sys.argv[2]
# (inicio em s, quem fala, voz, velocidade, texto)
LINES = [
    (0.25, "narrador", "pm_alex", 1.0, "Você nasce na noite em que o vulcão acorda."),
    (3.35, "narrador", "pm_alex", 1.05, "E o ferreiro Bram vê tudo."),
    (5.35, "bram", "pm_santa", 1.05, "Olha lá! O vulcão acordou!"),
    (7.55, "bram", "pm_santa", 1.05, "E esse choro apagou a minha forja!"),
]
k = Kokoro(f"{M}/kokoro-v1.0.onnx", f"{M}/voices-v1.0.bin")
w = WhisperModel("small", device="cpu", compute_type="int8")
SR, mix, out = 24000, np.zeros(24000 * 10, dtype=np.float32), []
for t, who, voice, sp, text in LINES:
    a, sr = k.create(text, voice=voice, speed=sp, lang="pt-br"); assert sr == SR
    nz = np.where(np.abs(a) > 0.01)[0]; a = a[max(0, nz[0] - 240): nz[-1] + 1200]
    a = a / np.abs(a).max() * 0.8
    n = len(a) * 2 // 3; a16 = np.interp(np.arange(n) * 1.5, np.arange(len(a)), a).astype(np.float32)
    segs, _ = w.transcribe(a16, language="pt", word_timestamps=True, initial_prompt=text)
    words = [{"w": x.word.strip(), "s": round(t + float(x.start), 3), "e": round(t + float(x.end), 3)} for s in segs for x in s.words]
    i = int(t * SR); a = a[: len(mix) - i]; mix[i:i + len(a)] += a
    out.append({"who": who, "text": text, "s": t, "e": round(t + len(a) / SR, 3), "words": words})
    print(who, t, "->", out[-1]["e"], [(x["w"], x["s"]) for x in words])
f = SR // 24
rms = [float(np.sqrt(np.mean(mix[j * f:(j + 1) * f] ** 2))) for j in range(240)]
json.dump({"lines": out, "rms": [round(x, 4) for x in rms]}, open(f"{OUT}/timing.json", "w"), ensure_ascii=False, indent=1)
sf.write(f"{OUT}/voz.wav", mix, SR)
