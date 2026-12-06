# O herói que congelou o mundo: relatório de produção

Episódio completo feito só com o animeStudio deste repositório, numa pasta própria
(`examples/heroi-congelou`). Os projetos Universo do Téo e Os Marcados não foram tocados. Nenhuma
API paga, nenhuma voz gerada, nenhum crédito externo: a imagem sai do motor e o som (efeitos e
trilha) é sintetizado em Python/numpy.

```
python3 examples/heroi-congelou/tools/prepare_audio.py     # corta as 25 falas e marca as palavras
npx tsx examples/heroi-congelou/tools/sheets.ts            # folhas de referência dos personagens
npx tsx examples/heroi-congelou/build.ts stills [plano]    # folhas de contato de cada plano
npx tsx examples/heroi-congelou/build.ts video 0 15        # prévia dos primeiros 15 s (mesmo código)
npx tsx examples/heroi-congelou/build.ts video             # episódio completo (imagem + som)
python3 examples/heroi-congelou/tools/dialogue_map.py      # MAPA_DE_FALAS.md
```

## Resultado

- `out/o-heroi-que-congelou-o-mundo.mp4`: 720×1280, 24 fps, H.264 + AAC estéreo 48 kHz, **2:14,5**
  (134,5 s, 3.228 quadros).
- A duração passou um pouco da faixa pedida (1:45 a 2:10). As 25 falas somam 92 s de voz. Com os
  silêncios que o roteiro pede (depois de "Quem é você?", o rosto do Artur mudando, a porta
  fechando, os relógios parando) e sem acelerar nenhuma voz, o corte mais curto que respeita o
  roteiro ficou em 2:14. Dá para chegar a 2:10 tirando o cartão final "FIM" e encurtando o plano
  da estação, mas preferi manter as pausas dramáticas.
- A última fala (A6) termina em 2:11,8. Depois dela só há os relógios parando, o corte para o
  preto e o "FIM", sem nenhuma narração.

## Arquivos

| O quê | Onde |
|---|---|
| Vídeo final | `out/o-heroi-que-congelou-o-mundo.mp4` (gerado, fora do git) |
| Projeto | `build.ts` (corte e saída), `lib/scenes1.ts`, `lib/scenes2.ts`, `lib/scenes3.ts` (as 10 cenas em 19 planos), `lib/stage.ts` (planos, falas, legendas, sons) |
| Personagens | `lib/cast.ts` (Artur, Beto, Mãe, Davi e 4 figurantes) e o cachorro em `lib/stage.ts`; folhas em `refs/` |
| Cenários e objetos | `lib/world.ts`: avenida (dia/noite), chuva (caindo e parada), ponte com vão quebrado, estação, quarto do Artur, quarto do Davi, casa da família, casa em chamas, cruzamento, centro com telões, cidade vista de cima; ônibus, carro, trem com passageiros, roda, alavanca de freio, celular, relógios, fotos, telões, chamas, porta, multidão |
| Áudio | `audio/source/` (arquivos enviados), `audio/lines/` + `audio/lines.json` (25 falas cortadas e palavras marcadas), `tools/sound.py` (15 efeitos + trilha + mixagem) |
| Mapa de falas | `MAPA_DE_FALAS.md` (personagem, arquivo, take, cena, início/fim, texto, expressão; efeitos e trilha) |
| Linha do tempo | `out/timeline.json` (gerado pelo build, usado pela mixagem) |

## Como foi feito

1. **Áudio.** Não havia reconhecimento de fala disponível (os servidores de modelos estão
   bloqueados). As 14 falas do narrador foram separadas pelas pausas do `NARRADOR.mp3`. As outras
   11 vieram cada uma em seu arquivo e foram identificadas pelo tom de voz, pelas pausas do "..."
   e pela emoção no nome do arquivo. `ARTUR_1_alt.mp3` é uma segunda leitura da A1 e não foi usado.
   A marcação das palavras divide cada trecho falado por sílabas: serve para as legendas e a boca,
   com erro de alguns centésimos a um décimo de segundo.
2. **Tempo.** Cada plano é cronometrado pelas gravações. Nenhuma voz foi acelerada, cortada no
   meio ou mudada de tom.
3. **Lip sync.** A ação `say` recebe as posições da boca calculadas da própria gravação
   (`alignTextToAudio`), só quando quem fala está em quadro. Narração fica fora da boca.
4. **Legendas.** Blocos de 2 a 3 palavras, a palavra falada em amarelo e o resto em branco, com
   contorno escuro. São objetos fixos na tela (paralaxe 0), no rodapé, e cada plano escolhe a
   altura para não cobrir rostos, relógio, foto ou o rosto do Davi. Uma fala que passa por um corte
   continua no plano seguinte.
5. **Som.** `tools/sound.py` sintetiza os 15 efeitos pedidos, mais passos, alavanca, porta, pneus,
   multidão e abraço. Também sintetiza a trilha por seções:
   - suspense na abertura;
   - tensão no trem e alívio quando ele para;
   - mistério na regra;
   - pulsação na montagem;
   - piano triste na mãe;
   - piano terno no Davi;
   - raiva na cidade;
   - tensão grave no congelamento;
   - corrida;
   - silêncio depois de "Quem é você?";
   - tema sombrio no final.

   A mixagem abaixa a trilha sob cada fala. Medido na prévia: a voz fica 6 a 9 dB acima do fundo.
6. **Prévia.** Os primeiros 15 s foram renderizados com o mesmo `build.ts` e revistos. Daí saiu
   a correção do cartão "48 HORAS ANTES", que estourava a largura da tela. Depois veio o render
   completo.

## Bugs encontrados e correções

### No motor (contornados, não corrigidos no motor)

1. **`mix-blend-mode` ignorado pelo rasterizador (grave).**
   - O que acontece: a gradação de cor (`lighting.grade` com `blend` multiply, color etc.) e o
     `blend` dos objetos não aparecem. Um retângulo com `style="mix-blend-mode:multiply"` sai
     idêntico ao fundo: testado com um SVG mínimo no `Rasterizer`.
   - Efeito no episódio: o "visual de tempo parado" simplesmente não aparecia.
   - Contorno: a gradação usa `blend: "normal"`, um véu violeta de baixa opacidade, e os brilhos
     dos relógios usam objetos translúcidos comuns.
   - Afeta qualquer projeto que dependa de blend.
2. **Não existe "congelar" um personagem no meio do movimento.**
   - O que acontece: a velocidade de um clipe tem que ser maior que 0, e piscar e respirar
     continuam por conta própria.
   - Contorno: em `Shot.freeze`, o clipe toca a 1e-6× (parado no primeiro desenho), e cada
     comportamento do personagem (`behaviors.<id>.mix`) vai a 0.
   - Limite que sobra: só dá para congelar na pose inicial de cada clipe. Por isso as pessoas
     paradas usam clipes cuja pose inicial já é expressiva (passo de caminhada, corrida, susto,
     apontar, cachorro galopando no ar).
3. **Pânico do resvg com `fx impactFrame` (grave, derrubou o primeiro render completo).**
   - O que aconteceu: o render parou no quadro 63 do plano `s2-freeze`, exatamente no instante em
     que o tempo para. O resvg entra em pânico (`geom.rs:27 unwrap on None`) e mata o processo
     inteiro.
   - Causa: o `impactFrame` (estilo `invert`) põe o quadro todo sob um filtro. Lá dentro há objetos
     com opacidade, e a proteção `guardOpacity` não entra em conteúdo filtrado. É a mesma raiz dos
     bugs 1 a 3 do episódio do meteoro.
   - Como foi achado: `tools/scan.ts` renderiza um plano quadro a quadro e mostra o último que
     passou. Tirando um efeito de cada vez, o render voltou a funcionar sem o `impactFrame`.
   - Contorno: `Shot.flash`, um clarão lilás de tela inteira feito com um objeto comum, no lugar
     do `impactFrame`. As amostras de 6 quadros por plano não tinham pegado esse quadro: só o
     render completo achou.
   - Também valem os contornos antigos: sem `opacity` na arte de camadas repetidas e sem
     sombreamento cel.

### No projeto (corrigidos)

4. **Legendas sobrepostas depois de um corte.** Quando uma fala atravessava dois planos, blocos
   já passados ganhavam chaves fora de ordem e ficavam na tela junto com os novos. Corrigido em
   `Shot.say`: os blocos que terminam antes do início do plano são pulados.
5. **"Levantar a mão" não levantava.** O clipe `power` do kit é uma pose de concentração, com os
   braços para baixo. Trocado por `reach` (IK) do braço até um ponto à frente, na altura do ombro,
   na ponte, no cruzamento e na cidade.
6. **Aura vermelha.** O `fx aura` usa `fill`, não `color`. Agora é violeta, a cor do poder do
   Artur.
7. **A mão não chegava à alavanca.** O `reach` para um ponto do objeto não acompanhava a alavanca
   girando. Agora a mão vai a pontos da cena calculados pelo arco da alavanca.
8. **A porta da casa era menor que os personagens.** A fachada e a porta foram redesenhadas em
   escala (porta de 240 × 660).
9. **Rosto apagado da foto ainda mostrava olhos.** A pessoa esquecida agora some inteira e o lugar
   dela fica vazio na foto.
10. **"48 HORAS ANTES" cortado nas bordas** (achado na prévia). Fonte e espaçamento reduzidos.
11. **Artur parecia pisar na frente da locomotiva parada** no plano da frenagem. Foi retirado
    desse plano: ele aparece entrando na cabine, puxando o freio e, depois, na estação.
12. **No registro `tv`, a emoção `angry` fecha os olhos.** Nos closes de raiva fica `annoyed`
    seguido de `angry` só no pico.

### Limites que ainda aparecem no vídeo

- **Incêndio.** O Artur tira a senhora da casa ao lado dele, com a mão na dela. Não é um "carregar
  no colo": o kit não tem uma pose de dois personagens para isso, e simular com um personagem
  girado ficava falso.
- **Abraço.** É feito com IK (as mãos de cada um vão às costas do outro). Funciona, mas os braços
  ficam um pouco retos.
- **Lip sync.** Vem do volume da gravação e do texto, não de fonemas reconhecidos. A boca abre e
  fecha no tempo certo, mas o desenho de cada sílaba é aproximado.

## Personagens e reaproveitamento

- **Artur:** rosto fino, cabelo escuro em pontas, olhos violeta, jaqueta grafite sobre blusa
  violeta, calça escura.
- **Beto:** mais largo, rosto redondo, cabelo castanho curto, jaqueta laranja-escura sobre camisa
  creme.
- **Mãe:** cabelo preso, cardigã com verde-oliva, saia longa, brincos.
- **Davi:** criança, cabelo castanho, moletom amarelo, calça azul, tênis vermelho.

São quatro silhuetas, proporções e paletas diferentes, não o mesmo corpo com outra roupa (veja
`refs/lineup.png`). Os figurantes têm corpos e cores próprios.

Para outro episódio:

- `cast()` e `LOOKS` dão os personagens;
- `lib/world.ts` dá cenários e objetos;
- `Shot` dá falas com lip sync, legendas, congelamento e sons;
- `tools/sound.py` dá os efeitos e a mixagem.

O motor é determinístico: o mesmo código gera sempre o mesmo vídeo.
