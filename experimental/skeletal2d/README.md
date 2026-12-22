# Skeletal2D Lab: animação esquelética 2D (experimental)

Projeto Godot 4.4 independente do motor em `packages/`. Não importa nem altera nada de lá.
O personagem é **provisório**, serve só para testar a tecnologia.

- Vídeo final: [`entrega/teste_final.mp4`](entrega/teste_final.mp4)
- Mesmo movimento em depuração: [`entrega/teste_debug.mp4`](entrega/teste_debug.mp4)
- [Relatório técnico](RELATORIO.md)

## Rodar

Requer Linux x86_64, Python 3, ffmpeg e, sem monitor, Xvfb. O Godot é baixado na primeira execução, com checksum.
Para usar outro binário, defina `GODOT=/caminho/godot`.

```bash
pip install -r requirements.txt
python3 tools/build.py              # arte, validação, vídeos em out/ e análise; sai com 1 se algo falhar
python3 tools/build.py --selftest   # injeta 5 defeitos e exige que sejam detectados
tools/run.sh                        # janela interativa; tecla D alterna a depuração
```

O build completo usa cerca de 6 GB temporários em `out/`.

## Arquivos

| Caminho | Função |
|---|---|
| `rig/provisional.json` | ossos, hierarquia, limites anatômicos, curvas e ordem das camadas |
| `tools/make_art.py` → `art/*.svg` | arte provisória |
| `src/rig.gd` | esqueleto, malhas, pesos, IK e juntas curvas |
| `src/motion_test.gd` | os 10 s de movimento, com foot lock |
| `src/face.gd` | olhos, sobrancelhas, boca e expressões |
| `src/debug_overlay.gd` | desenho dos ossos, criado apenas no modo debug |
| `src/validator.gd`, `tools/analyze.py` | medições na malha e nos pixels |
