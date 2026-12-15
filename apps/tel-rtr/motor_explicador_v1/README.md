# Motor Explicador v1

Um motor novo e independente, feito para vídeos explicativos e histórias curtas, no estilo **2.5D/3D simples**: cenário quente com profundidade, personagens adultos simples e objetos detalhados.
Ele roda em Blender (`pip install bpy`), com Cycles na CPU. Não usa nenhum serviço pago e não altera os motores antigos.

| Arquivo | Papel |
|---|---|
| `nucleo.py` | Cuida da cena, dos materiais, das primitivas com chanfro e dos pivôs. Também faz o pôr do sol, a câmera com DOF e o render quadro a quadro, que é retomável. |
| `modulo_a_cenas.py` | **Módulo A**: monta a rua urbana em camadas (prédios, lojas, varandas, postes, fios, árvores e a calçada desenhada) e a classe `Pessoa`, com articulações e poses que têm nomes humanos. |
| `modulo_b_objetos.py` | **Módulo B**: traz o `Carro`, com rodas e um corpo que gira no apoio correto, o `MacacoGarrafa` (êmbolo e alavanca) e o `CorteHidraulico`, que é o mecanismo em corte e conserva o volume do óleo. |
| `modulo_c_explica.py` | **Módulo C**: reúne `Seta`, `Fluxo`, `Medidor`, `Numero` e `Barras`. São objetos 3D da cena, iluminados como o resto. |
| `edicao.py` | Usa a narração para gerar os tempos de cada palavra. Monta legendas de até 3 palavras, brancas com contorno preto e as palavras-chave em amarelo. Depois mistura o áudio e gera o mp4. |
| `teste_macaco.py` | O teste obrigatório, com cerca de 14 s, 8 planos e cortes guiados pelas palavras. |

## Regras

- **Tudo é função do tempo.** A função `atualizar(t)` posiciona as peças, as poses e a câmera, e nenhum keyframe fica solto.
- **O corte segue a palavra.** Cada plano começa em `W("fala", n)`, ou seja, no início da palavra *n*.
- **Cada peça móvel tem seu pivô no ponto físico.** O carro gira na linha das rodas do lado oposto ao macaco, e a alavanca gira no pino da bomba.
- **Outro ponto de vista é só outra posição de câmera** em volta da geometria 3D. Nunca se gira uma imagem plana.
- **O estúdio de corte** fica em x = 200, longe da rua, com a mesma paleta quente.

## Uso

```
python3 teste_macaco.py --at 1,5,9        # quadros soltos para conferir
python3 teste_macaco.py --render          # todos os quadros (AMOSTRAS=12 para acelerar)
python3 teste_macaco.py --final           # legenda, áudio e out/motor_v1_teste/teste_macaco.mp4
```

O render sai em 576×1024 e é ampliado para 1080×1920 na montagem. Cada quadro leva de 10 a 15 s em 4 núcleos.
