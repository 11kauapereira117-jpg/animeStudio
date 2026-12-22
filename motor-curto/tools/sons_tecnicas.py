"""Trilha do teste de técnicas: a mesma da Parte 2, sem voz, mais o "vuum" das varridas. uso: python sons_tecnicas.py public/tecnicas"""
import json, os, subprocess, sys, numpy as np, soundfile as sf
P = sys.argv[1]; SR = 24000; os.makedirs(P, exist_ok=True); sf.write(f"{P}/voz.wav", np.zeros(SR * 10), SR)
json.dump({"lines": [{"s": 0}, {"s": 0}, {"s": 6.1}]}, open(f"{P}/timing.json", "w"))
subprocess.run([sys.executable, os.path.join(os.path.dirname(__file__), "sons_espirro2.py"), P, "10"], check=True)
m, _ = sf.read(f"{P}/mix.wav"); r = np.random.default_rng(2); x = np.linspace(0, 1, int(.32 * SR)); F = np.fft.rfft(r.normal(size=len(x))); q = np.fft.rfftfreq(len(x), 1 / SR); F[(q < 300) | (q > 4200)] = 0
n = np.fft.irfft(F, len(x)); n = .28 * n / np.abs(n).max() * np.sin(np.pi * x) ** 2
for c in (96, 192): i = int((c + .5) / 24 * SR) - len(x) // 2; m[i:i + len(x)] += n
sf.write(f"{P}/mix.wav", m / max(1, np.abs(m).max() / .95), SR); print("pico", round(np.abs(m).max(), 2)); os.remove(f"{P}/voz.wav"); os.remove(f"{P}/timing.json")
