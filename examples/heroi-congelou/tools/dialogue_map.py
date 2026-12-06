"""Writes MAPA_DE_FALAS.md (dialogue map, effects and music cues) from out/timeline.json.

  python3 tools/dialogue_map.py
"""
import json, os

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
tl = json.load(open(os.path.join(HERE, "out", "timeline.json")))
SCENE = {"s1": "1. Cidade congelada", "s2": "2. Trem na ponte", "s3": "3. Estação", "s4": "4. A regra", "s5": "5. Resgates", "s6": "6. A mãe", "s7": "7. Davi", "s8": "8. Cidade à noite", "s9": "9. Cidade congelada", "s10": "10. Volta do tempo / final"}
NAME = {"NARRADOR": "Narrador", "ARTUR": "Artur", "BETO": "Beto", "MAE": "Mãe", "DAVI": "Davi"}
mmss = lambda t: f"{int(t // 60)}:{t % 60:05.2f}"
SFX = {
    "city": "1. Barulho da cidade", "bus_brake": "2. Ônibus freando", "timestop": "3. Impacto do tempo parando", "clock_stop": "4. Relógio parando",
    "train_approach": "5. Trem se aproximando", "wheels": "6. Rodas e freios metálicos", "brakes": "6. Rodas e freios metálicos (frenagem)",
    "memory": "7. Som da perda de memória", "fire": "8. Fogo e alarme distante", "knock": "9. Batida na porta", "room": "10. Ambiente silencioso da casa",
    "heart": "11. Batimentos discretos", "wave": "12. Onda de energia violeta", "frozen_amb": "13. Ambiente congelado abafado",
    "resume": "14. Retorno do relógio e da cidade", "impact_emo": "15. Impacto emocional (\"Quem é você?\")",
}
L = ["# Mapa de falas — O herói que congelou o mundo", "",
     f"Duração do episódio: {mmss(tl['duration'])} ({tl['duration']:.2f} s), 24 fps, 720×1280. Tempos medidos no vídeo final.",
     "As vozes são as gravações enviadas, cortadas no silêncio, sem mudança de velocidade nem de tom.", "",
     "| # | Personagem | Arquivo | Take | Cena | Início | Fim | Texto | Expressão / ação |", "|---|---|---|---|---|---|---|---|---|"]
for i, l in enumerate(tl["lines"], 1):
    sc = SCENE[l["shot"].split("-")[0]]
    L.append(f"| {i} | {NAME[l['speaker']]} | {l['source']} | {l['take']} | {sc} | {mmss(l['start'])} | {mmss(l['end'])} | {l['text']} | {l['expression']} |")
L += ["", "Take não usado: `ARTUR_1_alt.mp3` (segunda leitura de \"Beto... sou eu. Artur!\").", "",
      "## Efeitos sonoros (todos sintetizados em `tools/sound.py`)", "", "| Efeito pedido | Momentos no vídeo |", "|---|---|"]
by = {}
for c in tl["cues"]:
    if c["sfx"] in SFX:
        by.setdefault(SFX[c["sfx"]], []).append(c["at"])
for k in sorted(by, key=lambda s: int(s.split(".")[0])):
    L.append(f"| {k} | {', '.join(mmss(t) for t in sorted(by[k]))} |")
L += ["", "## Trilha (sintetizada em `tools/sound.py`)", "", "| Seção | Início |", "|---|---|"]
for m in tl["music"]:
    L.append(f"| {m['section']} | {mmss(m['start'])} |")
L += ["", "## Planos", "", "| Plano | Início | Duração |", "|---|---|---|"]
for s in tl["shots"]:
    L.append(f"| {s['id']} | {mmss(s['start'])} | {s['duration']:.2f} s |")
open(os.path.join(HERE, "MAPA_DE_FALAS.md"), "w").write("\n".join(L) + "\n")
print("MAPA_DE_FALAS.md")
