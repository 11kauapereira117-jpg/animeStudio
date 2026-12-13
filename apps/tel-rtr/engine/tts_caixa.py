"""Voz grátis e local (Kokoro, pt-br) para o caixa enquanto a Lovable está sem crédito.
Modelos (não vão pro git): https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0
   python3 engine/tts_caixa.py <pasta_dos_modelos> [voz=pm_alex] [velocidade=1.0]
Escreve public/caixa/<código>.wav a partir de roteiros/caixa_falas.txt."""
import os, sys
import soundfile as sf
from kokoro_onnx import Kokoro
APP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
M = sys.argv[1]; voz = sys.argv[2] if len(sys.argv) > 2 else "pm_alex"; vel = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0
k = Kokoro(os.path.join(M, "kokoro-v1.0.onnx"), os.path.join(M, "voices-v1.0.bin"))
os.makedirs(os.path.join(APP, "public/caixa"), exist_ok=True)
for ln in open(os.path.join(APP, "roteiros/caixa_falas.txt"), encoding="utf-8"):
    if not ln.strip(): continue
    code, _v, _d, txt = [x.strip() for x in ln.split("|", 3)]
    a, sr = k.create(txt, voice=voz, speed=vel, lang="pt-br")
    sf.write(os.path.join(APP, "public/caixa", code + ".wav"), a, sr)
    print(code, round(len(a) / sr, 2))
