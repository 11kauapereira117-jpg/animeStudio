# Manual do motor-curto
    pnpm install
    pnpm typecheck && pnpm qa
    npx tsx tools/render.ts still formato 40,120,160 out/stills   # quadros soltos em 540x960
    npx tsx tools/render.ts folhas Nilo,Dalia out/folhas          # folhas do casal
    npx tsx tools/render.ts video <Cena> out/x.mp4 0.5            # teste; escala 1 = 1080x1920
    npx tsx tools/completo.ts                                     # gera motor_curto_completo.txt
- **Formato:** `src/formato.ts` guarda tamanho, área segura e a faixa reservada da barra de confiança.
- **Cena:** `src/engine/cena.ts`. Uma cena é dado (planos, atores, legendas). `CenaView` desenha e o verificador mede a mesma descrição.
- **Traço, câmera, rosto, Actor:** iguais aos do motor-longo, com a câmera centrada no vertical.
- **Casal:** `library/characters/casalCabeca.tsx` (rosto e cabelo) e `library/characters/casal.tsx` (corpo, roupa e poses).
- **Trava:** `npx tsx src/qa/trava.ts`. `trava.ts aprovar <arquivo>` só depois do "aprovado" do diretor.
- **Voz de teste:** `tools/voz_teste.py` (local e gratuita). Sons e mix: `tools/sons_confia.py`.
- **Teste de 10 s:** `src/cenas/confia.ts`. Fundos: `src/scenes/sala.tsx`.
- **Versão com edição:** `src/cenas/confia2.ts`. Objetos em `src/scenes/objetos.tsx`, montagem e coisas voando em `src/scenes/noite.tsx`, sons em `tools/sons_confia2.py`.
- **Plano rico:** `objetos` (6 a 10, com profundidade `d` e `entra` para o pop), `luz`, `voa`, `tremor`, `incl` (de baixo ou de cima).
- **Técnicas de plano:** `varrida: true` (3 quadros de borrão no corte), `desfoque` (cenário fora de foco), `tipo: "objeto"` (close em `src/scenes/closes.tsx`), `fase` (respiração fora de sincronia no grupo) e `calma: true` na cena (1 plano com câmera andando a cada 4). Exemplo: `src/cenas/tecnicas.ts`.
- **Barra de confiança:** `src/engine/barra.tsx`. Na cena: `barra: [{ f: 0, v: 60 }, { f: 138, v: 40 }]`.

## Verificador 9:16 (`src/qa/verificador916.ts`)
| Regra | Acusa quando |
|---|---|
| rosto-fora-da-area-segura | o rosto passa de x 60–940 ou y 270–1440 |
| legenda-sobre-rosto | a caixa da legenda encosta em algum rosto |
| legenda-sobre-corpo | a legenda encosta na caixa do corpo |
| barra-tapada | cabeça ou cabelo entra na faixa da barra de confiança |
| legenda-fora-da-area-segura | a legenda passa da mesma área |
| personagem-cortado | cabelo, tronco, mão ou pé cortado. Médio pode cortar pernas; close pode cortar mãos e pernas |
| plano-parado | mais de 2,5 s sem trocar pose e com a câmera andando menos de 2% da largura |
| planos-iguais | corte com mesmo elenco e fundo, e o mesmo tipo ou o mesmo enquadramento |
| dois-olhos | cabeça de lado, mão ou outro personagem na frente do olho, olho fora do quadro |
| fundo-pobre | plano com `objetos` fora de 6 a 10, ou sem novidade entrando |
| camera-agitada | mais de 1 plano com câmera andando em 4, zoom fora de 3 a 6% por segundo ou pan longo |
| ancora | pose sem alguma das 7 âncoras |

Ele mede geometria, não pixel: cabelo ou objeto cobrindo o olho só aparece olhando o quadro.
