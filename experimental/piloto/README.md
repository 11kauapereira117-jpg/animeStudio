# Piloto "O herói sem casa": 17 s, vertical, sem voz

Vídeo: `entrega/piloto_17s.mp4`. O motor aprovado em `../skeletal2d` não foi alterado: aqui há uma cópia.

- `motor_copia/`: cópia do motor. Mudanças: boca de dentes cerrados (`face.gd`) e registro de qual junta passou do limite (`rig.gd`).
- `candidatas/`: melhorias ainda **não** incorporadas ao padrão. `ator.gd` (atuação com atraso por parte do corpo, calcanhar que levanta, ombro que respeita o tronco, cabelo com inércia), `capa.gd` (pano com física), `traco.gd` (desenho com o contorno do elenco).
- `cenas/`: história, câmeras, legendas, cenários e objetos. `tools/elenco.py` gera a arte do elenco.
- `som/`: efeitos e música CC0; origem em `som/CREDITOS.md`. Buzina, freio, queda, bipes e "fala" da estrela são sintetizados em `tools/som.py`.

Refazer (a primeira linha baixa o Godot, se faltar; precisa de xvfb, ffmpeg, numpy e pillow):

    ../skeletal2d/tools/run.sh --mode=validate
    python3 tools/elenco.py && python3 tools/som.py && python3 tools/render.py out/f.raw && tools/final.sh

O texto da história é uma sugestão provisória, feita porque o roteiro original não chegou.
