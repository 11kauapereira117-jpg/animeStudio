# Motor Tel RTR — relatório (V1 e V1.1)

Uma nova camada sobre o motor animeStudio. Ela cuida da linguagem de vídeo curto vertical: planos, cenários detalhados, narração pt-BR, legendas sincronizadas e edição em Remotion.

**O motor original não foi alterado.** Nenhum arquivo de `packages/`, `apps/video`, `apps/editor` ou `apps/playground` mudou. Tudo novo está em `apps/tel-rtr/` e em `.github/workflows/tel-rtr-render.yml`. Fora dessas pastas, só mudou o `pnpm-lock.yaml`, que ganhou a entrada do app novo; o `pnpm install` também reescreveu dois detalhes de resolução de pares do `@remotion/cli`.

## 1. Análise das referências

Analisei os três vídeos enviados (108 s, 161 s e 163,5 s; verticais; 30 fps). A análise usou detecção de corte com ffmpeg (`scene > 0.3`) e folhas de contato dos quadros.

| | Planos | Plano mediano | Plano médio |
|---|---|---|---|
| Vídeo 1 | 51 | 1,77 s | 2,11 s |
| Vídeo 2 | 49 | 3,07 s | 3,29 s |
| Vídeo 3 | 69 | 2,17 s | 2,37 s |

O que se viu e virou regra no motor:

- **Personagens:** cabeça grande e redonda, olhos simples, rubor, corpo e membros finos (tipo tubo). Nos planos médios, a figura ocupa de 50 a 70% da altura do quadro.
- **Cenários:** detalhados, em perspectiva, com profundidade, luz de janela e entardecer, e primeiro plano desfocado. Exemplos: escola, corredor, rua com casas, quarto à noite.
- **Planos:** geral de abertura, muitos closes de cabeça e ombros, insertos de objetos (bilhete, relógio) e plano a dois.
- **Edição:** corte a cada 2–3 s, em geral no começo de uma frase da narração. Cartelas de tempo ("UMA SEMANA DEPOIS").
- **Legendas:** 1–2 palavras por vez, em caixa alta, brancas com contorno escuro, pouco abaixo do meio da tela.
- **Efeitos:** brilhos, corações, suor, pétalas, gradação quente e vinheta.

**O que não deu para analisar:** os vídeos não têm faixa de legenda separada. Também não consegui medir com precisão a curva dos movimentos de câmera, porque só a percebi visualmente nos quadros. Não copiei personagens, cenários nem cenas: o elenco (Lia e Davi), os três cenários e a história "O Bilhete" são originais.

## 2. O que foi construído (`apps/tel-rtr/`)

| Arquivo | Função |
|---|---|
| `engine/cast.ts` | Estilo próprio (`TEL_STYLE`): cabeça ×1,32, membros finos de tubo, olhos redondos e rubor. Elenco Lia e Davi, conferido por `checkAnatomy`. |
| `engine/sets.ts` | 3 cenários verticais detalhados em perspectiva: corredor da escola de manhã, rua ao pôr do sol (com parallax: céu, cidade, casas e galhos em primeiro plano) e quarto à noite (luz de luminária e de lua). Cada um tem o plano detalhe do bilhete desenhado fora do quadro. |
| `engine/shots.ts` | Gramática de planos: geral, inteiro, médio, close, dois e inserto. O plano é calculado pela altura real do personagem, nunca "no olho". Corte seco, push-in lento e travelling que segue só no eixo x. |
| `engine/narrate.py` | Narração pt-BR **local e gratuita** (espeak-ng + MBROLA br3), com tempos por palavra exatos (ver §4). |
| `engine/production.ts` | Monta cenas, sequência, legendas e cartelas. É puro: o validador e o Remotion usam exatamente as mesmas cenas. |
| `engine/validate.ts` | Validador automático quadro a quadro (ver §3). |
| `engine/build.ts` | Gera tudo, roda o validador e desenha a folha de contato. |
| `story/bilhete.ts` (+ `.narration.json`) | O teste de 20 s. Cada corte está preso a uma palavra da narração. |
| `src/` + `remotion.config.ts` | Edição em Remotion: `ToonSequenceComposition` do motor original, narração, legendas com "pop", cartelas. |
| `tools/check-video.mjs` | Verificação do MP4 final. |
| `tools/sheet.ts`, `tools/stills.ts` | Folha de modelo do elenco e fotos dos cenários. |

## 3. Problemas antigos e como foram tratados

| Problema | Solução | Como é conferido |
|---|---|---|
| Tremedeira | Sem câmera na mão. Cortes secos, movimentos lentos (`sineInOut`), `follow` só no eixo x (o balanço da cabeça na caminhada não sacode o quadro) e `animation.boil = 0`. | O validador mede a aceleração do quadro em px de tela, quadro a quadro, e acusa erro acima de 4 px/quadro². Resultado: **1,66**. |
| Personagens grandes demais | Escala única de 1,3 em todos os cenários. O tamanho do plano vem do zoom da câmera, com faixas por tipo de plano: geral 30–50% da altura, inteiro 50–72% e assim por diante. | O preenchimento de cada plano é verificado no começo, meio e fim. Topo da cabeça e cabelo dentro do quadro. |
| Cenários repetidos | 3 cenários diferentes. Nenhum plano seguido igual ao anterior. Nenhum cenário passa de 60% do vídeo. | Verificado pelo validador. |
| Coadjuvantes pequenos | Mesma escala para todos. Nos planos a dois, os dois ocupam ≥ 45%. | O validador acusa escalas diferentes. |
| Legendas fora de sincronia | Cada legenda começa exatamente no início de uma palavra narrada. Os tempos vêm do mesmo arquivo de fonemas que gera o áudio. | O validador confere que nenhuma legenda está sem palavra, sobreposta à outra ou depois do áudio. O `check-video` confere 57/57 palavras com voz real no instante da legenda. |
| Rosto atrás da legenda | Nos closes e médios, o rosto fica no terço de cima. | O validador mede o y do rosto contra a faixa de legenda. |

## 4. Narração e sincronia

- O espeak-ng gera o arquivo de fonemas MBROLA de cada fala, com a duração de cada fonema. O próprio `mbrola` sintetiza esse arquivo, então áudio e tempos saem da mesma fonte.
- Cada palavra é sintetizada sozinha só para obter a sua sequência de fonemas. Um alinhamento Needleman-Wunsch diz a qual palavra pertence cada fonema da fala inteira.
- O resultado é o tempo de início e fim de cada palavra, sem estimativa.

## 5. O teste: "O Bilhete" (20 s)

`out/tel-rtr-bilhete.mp4` é gerado; o arquivo não vai para o git, então baixe pelo workflow (§6).

- **Personagens:** 2 (Lia e Davi). **Cenários:** 3 (corredor, rua, quarto).
- **15 planos:** 3 gerais, 4 closes, 4 médios, 2 inteiros, 1 a dois e 2 insertos. Plano médio de 1,33 s, ritmo de vídeo curto.
- **Movimento:** caminhada (Lia vai até o Davi; os dois voltam para casa em travelling) e gestos articulados (ler o bilhete, mão no queixo, dar de ombros, comemorar).
- **Efeitos especiais:** corações, brilhos e confete na reação, interrogação, exclamação e suor. Fade branco e escuro entre cenários, com cartelas "NA VOLTA PRA CASA…" e "À NOITE…". Punch-in na reação.
- **Reação emocional em close:** Lia surpresa, que fica envergonhada e vermelha (rubor), ao ler o convite.
- **Narração** em pt-BR, com **legendas** de 1–2 palavras sincronizadas; a palavra de ênfase sai em amarelo.

### Verificação (executada nesta sessão)

`node apps/tel-rtr/tools/check-video.mjs apps/tel-rtr/out/tel-rtr-bilhete.mp4`:

```
OK   duração ≈ 20 s: 20.011 s
OK   resolução 1080×1920 · 30 fps · 600 quadros
OK   faixa de áudio: aac 48000 Hz
OK   áudio audível sem estourar: média -16.3 dB, pico -1.5 dB
OK   narração onde a legenda aparece: 57/57 palavras
OK   voz começa junto da 1ª legenda: voz em 0.41 s, legenda em 0.40 s
OK   sem tela preta · sem quadro congelado
OK   cortes detectados ≥ 8: 12 de 14 trocas de plano (as 2 não detectadas: corte no mesmo cenário em 7,75 s e o fade em 12,7 s) → 15 planos
```

Validador (`npx tsx apps/tel-rtr/engine/build.ts --stills`): **sem erros**.

Erros que apareceram nos testes e foram corrigidos:

1. Os insertos mostravam o cenário em vez do bilhete, porque os limites da câmera prendiam o quadro.
2. Os closes em travelling cortavam a cabeça; viraram planos médios.
3. A métrica de tremedeira estava errada, pois contava o zoom como deslocamento.
4. A assinatura do bilhete ficava atrás da legenda.
5. Os corações nasciam fora do quadro no close.

## 6. Como renderizar

**Pelo celular (GitHub Actions):** abra Actions → "Tel RTR — render do vídeo" → *Run workflow* (ou faça push nesta branch). Ao terminar, baixe o artefato **tel-rtr-video**, que traz o MP4, os relatórios de verificação e a folha de contato.

**Localmente:**

```bash
pnpm install
sudo apt-get install -y ffmpeg espeak-ng mbrola mbrola-br3 librsvg2-bin imagemagick fonts-dejavu-core
cd apps/tel-rtr
python3 engine/narrate.py story/bilhete.narration.json out/audio   # narração + tempos
cd ../.. && npx tsx apps/tel-rtr/engine/build.ts --stills            # cenas + validação + folha de contato
cd apps/tel-rtr && npx remotion render TelBilhete out/tel-rtr-bilhete.mp4
cd ../.. && node apps/tel-rtr/tools/check-video.mjs apps/tel-rtr/out/tel-rtr-bilhete.mp4
```

Sem o Chrome do Remotion, aponte `REMOTION_BROWSER` para um Chromium instalado. Nesta nuvem usei `/opt/pw-browsers/chromium_headless_shell`. Para ver e editar ao vivo: `cd apps/tel-rtr && npx remotion studio`.

## 7. Limitações e pendências

- **Voz:** a voz MBROLA é robótica perto de uma voz neural. O Piper (voz neural gratuita) foi instalado, mas os modelos ficam no huggingface.co, que **está bloqueado pela rede desta nuvem** (HTTP 403). Pelo mesmo motivo, o faster-whisper não baixa modelos. Num ambiente com acesso, dá para trocar só o `narrate.py`: o resto do pipeline usa apenas `narration.wav` + `timings.json`.
- **Sem trilha sonora nem efeitos sonoros:** não há banco de sons livre no repositório e não usei serviços pagos.
- **Corações pequenos:** o efeito `hearts` do motor é pequeno no close. Um efeito de corações maior exigiria mexer no motor original, o que não foi feito.
- **Desfoque de fundo:** o desfoque de profundidade do motor só atua em camadas com parallax diferente de 1. Por isso o fundo não desfoca nos closes de corredor e quarto, onde o piso precisa de parallax 1 para os pés não deslizarem.
- **Render lento:** ~5 min para 20 s com 4 núcleos (render em `raster`, para não capturar quadro meio pintado).
- **Workflow executado com sucesso no GitHub** (execução 48774450412): narração, validação, render e verificação passaram, e o artefato `tel-rtr-video` (13 MB) ficou disponível para baixar por 14 dias.
- **Uma só história:** o motor gera planos, cenas e legendas a partir de uma história e da narração, mas, por enquanto, só "O Bilhete" está escrita. Novas histórias seguem o modelo de `story/bilhete.ts`.

---

# V1.1 — melhorias sobre o teste de 20 s

Mesma história, mesmos personagens, mesmos cenários e mesmos tempos de corte da V1. Tudo continua só em `apps/tel-rtr/` (e no workflow): **o motor original (`packages/`) não foi alterado**. A V1 fica guardada no commit `db97991`.

## O que mudou

| Pedido | O que foi feito |
|---|---|
| 1. Cabeças e olhos menores | Cabeça ×1,18 (era ×1,32), olhos ×0,66 (eram ×0,78), membros um pouco mais longos e ombros mais estreitos (`engine/cast.ts`). O estilo articulado de tubo foi mantido. |
| 2. Articulações, caminhada, gestos, interação | Caminhada normal no lugar da "marcha" rígida, que levantava demais os joelhos, e o Davi volta pra casa com um andar gingado. Lia começa de costas no armário e vira para ler o bilhete. Na conversa, Lia aponta e o Davi se encolhe (susto curto), dá de ombros e desvia o olhar. Os olhares seguem quem fala (`lookAt`). |
| 3. Cenários mais ricos | `engine/set_details.ts`. **Corredor:** armário aberto com livros, foto e mochila, adesivos, placa de SAÍDA, extintor, lixeira, alunos ao fundo, mochilas no chão e a borda de um armário em primeiro plano. **Rua:** árvores, arbustos, caixa de correio, hidrante, bicicleta, folhas e carro estacionado, com primeiro plano em parallax. **Quarto:** mural de cortiça, planta, cadeira com jaqueta, livros, mochila, ursinho, chinelos e pé da cama em primeiro plano. |
| 4. Câmera dinâmica | Geral → médio → inserto → close → inteiro em travelling → a dois → close. Os cortes caem nas palavras da narração e nas ações (ler, virar, apontar). Há push-in lento nos gerais e insertos, travelling que acompanha a caminhada e desfoque de fundo nos médios e closes. O plano a dois ficou mais fechado. O punch-in brusco da reação foi removido. |
| 5. Expressões | Expressões compostas (`engine/acting.ts`). **Susto:** medo com boca aberta. **Vergonha:** envergonhada com rubor. **Alegria:** riso com olhos fechados. **Tristeza:** com olhos marejados. Também desconfiança e sem-graça (com suor). A folha `tools/expressions.ts` compara todas. |
| 6. Tremedeira e tamanho | O validador ganhou duas medidas novas. **Deriva de zoom dentro do plano:** dá erro se passar de 5%; o pior caso foi **4%**, que é o push-in intencional. **Aceleração do rosto na tela:** dá aviso acima de 14 px/quadro²; o pior caso foi **13,9**, no travelling da rua. A aceleração do quadro ficou em **1,4** (limite 4). A escala dos personagens é a mesma em todos os planos. |
| — Buraco na saia | Na caminhada de perfil, a saia da Lia dobrava e aparecia um buraco com contorno em laço (já visível na V1). A causa é o preenchimento `evenodd` do motor. A correção (`engine/svgfix.ts` + `src/TelSequence.tsx`) é feita no app, quadro a quadro, sem mexer no motor. Ela muda o preenchimento só nas duas cores da saia e tira do contorno dela a ilha interna da dobra. |
| 7. Versão limpa | Composição `TelBilheteLimpo`: só a animação, sem narração, música, legendas ou cartelas, renderizada com `--muted` (sem faixa de áudio). |

## Para sincronizar no Lovable (`out/sync/`, gerado pelo build)

- `sync.json`: os tempos de cada fala e palavra da narração de referência, as legendas, as cartelas ("NA VOLTA PRA CASA…" em 9,63 s e "À NOITE…" em 12,70 s) e a lista de planos (início e fim em segundos e em quadros a 30 fps).
- `legendas.srt`: legendas de 1–2 palavras nos tempos originais.
- `narracao_frases.srt`: uma linha por frase da narração.

Os cortes foram feitos nos tempos dessa narração. Se a nova voz tiver outro ritmo, os planos mudam de lugar: basta trocar `out/audio/timings.json` e rodar o build e o render de novo.

## Como renderizar a versão limpa

```bash
cd apps/tel-rtr
npx remotion render TelBilheteLimpo out/tel-rtr-bilhete-v1.1-limpo.mp4 --muted
node tools/check-video.mjs out/tel-rtr-bilhete-v1.1-limpo.mp4 --clean
```

O workflow agora renderiza as duas versões e publica no artefato `tel-rtr-video` o MP4 limpo, a verificação dele e a pasta `sync/`.

## Verificação da V1.1 (executada nesta sessão)

`node tools/check-video.mjs out/tel-rtr-bilhete-v1.1-limpo.mp4 --clean`:

```
OK   duração ≈ 20 s: 20.000 s · 1080×1920 · 30 fps · 600 quadros
OK   sem faixa de áudio (versão limpa)
OK   sem tela preta · sem quadro congelado ≥ 1,2 s
OK   cortes detectados ≥ 8: 12 cortes: 1.90 3.40 4.27 6.17 8.60 9.57 11.17 11.97 13.63 15.07 17.30 18.53
```

Validador: **sem erros** (15 planos, aceleração do quadro 1,4, deriva de zoom 4%, aceleração do rosto 13,9). Também conferi o vídeo no olho: folhas com 40 quadros (2 por segundo) e a caminhada quadro a quadro, antes e depois da correção da saia. Em nenhum quadro a saia aparece com buraco.

**O que ainda dá para melhorar:**

- No começo da comemoração (≈18,6 s), o confete passa na frente do rosto da Lia por uns 0,3 s.
- Sem as cartelas, a troca rua → quarto (12,7 s) aparece como um fade escuro sem texto. A cartela "À NOITE…" está em `out/sync/sync.json` para ser colocada no editor.
- A voz MBROLA de referência é robótica. A nova narração pode ter outro ritmo; nesse caso, vale regerar os cortes com os novos tempos (§ "Para sincronizar").

---

# V1.2 — animação mais viva (mesma história, mesmos personagens e cenários)

Arquivo: `out/tel-rtr-bilhete-v1.2-limpo.mp4` (sem narração, sem música, sem legendas). Comparação lado a lado: `out/tel-rtr-comparacao-v1.1-v1.2.mp4`. Os tempos de corte são os mesmos da V1.1, então `out/sync/` continua valendo.

## O que as referências mostraram

- A câmera está sempre andando devagar (push ou pan contínuo).
- Os personagens aparecem grandes, em planos de busto.
- Nos closes o fundo fica bem desfocado.
- Há vinheta e uma cor quente.
- Objetos aparecem em inserto.
- Brilhos e linhas radiais marcam os momentos-chave.

## Reclamação → correção

| Reclamação | O que mudou |
|---|---|
| Braços e pernas rígidos | Novo `engine/motion.ts` com uma caminhada própria (`telWalk`, e `telStrut` para o Davi). O pé que pisa fica plantado e o outro sobe num arco. O quadril balança, o tronco inclina e a cabeça vem com atraso. Os braços seguem o ritmo, com o cotovelo e o pulso atrasados. A respiração parada (`telIdle`) tem troca de peso. |
| Reações sem gesto | Os gestos têm antecipação, exagero e acomodação, depois um "hold" que continua se mexendo: susto, acusar com o bilhete, recuar, coçar a cabeça, pensar, mãos no rosto (vergonha), tristeza e pulo de alegria. |
| Planos estáticos e personagens pequenos | Todos os planos, menos os de acompanhamento, têm push ou pan lento, alternando a direção a cada corte. Os enquadramentos ficaram mais fechados: o médio é a cintura, o close é o busto e o plano a dois fica mais apertado. |
| Personagens cortados | O validador agora acusa cabeça, mãos ou pés fora do quadro nos planos geral, inteiro e a dois, e personagem cortado pela borda. As posições e os enquadramentos foram ajustados até zerar os erros. |
| Falta de profundidade | O fundo fica desfocado conforme o plano (de 0 no geral a 6,5 px no close), há vinheta nas bordas e poeira nos passos. |
| Efeitos nos momentos importantes | Linhas de foco no susto, poeira na caminhada, gota de suor, brilho no aceno, coração e brilho na vergonha, confete e estrelas na alegria. |

A interação no corredor também mudou. A Lia vira de meio perfil e estica o bilhete na direção do Davi. Ele recua com a boca aberta e depois coça a cabeça, sem graça.

## Verificação (feita nesta sessão, no vídeo renderizado)

- O validador terminou sem erros.
  - Há um aviso de "tremor" a 2,07 s. É o pulinho de susto da Lia, que é intencional.
- `check-video --clean` aprovou:
  - 20,000 s, 1080×1920, 30 fps, 600 quadros;
  - sem áudio, sem tela preta, sem congelamento;
  - 11 cortes.
- Conferi o vídeo quadro a quadro: tiras a 2 fps do vídeo todo e a 10 fps da caminhada e do plano a dois.
  - Na primeira versão da V1.2, um efeito "burst" desenhava uma estrela amarela grande sobre o peito da Lia na comemoração. Troquei por estrelinhas na cabeça e verifiquei de novo.

## Limitações

- Durante a caminhada (≈7 s), o Davi entra pela borda direita. É a entrada dele em cena, não um erro de corte.
- O desfoque do fundo é CSS e só aparece no render do Remotion (Chrome). A folha de contato (`out/build/contact.png`, feita com rsvg) não mostra o desfoque.
- Continua sendo 2D vetorial articulado: os membros são segmentos rígidos, sem deformação de malha.

## Episódio "Os espelhos mostram o amanhã"

**Duração.** O pedido previa 96 s, mas a narração enviada tem 81,4 s. Usei a regra do próprio pedido ("se a narração real tiver duração diferente, ajuste a linha do tempo"): o vídeo tem **83,0 s**, com 81,4 s de história e corte seco para o preto até o fim. Cenas, cortes e ações estão presos às frases e palavras da narração (`story/espelhos.narration.json`). Nenhum movimento foi esticado ou acelerado: os clipes rodam na velocidade própria e o que muda é onde começam.

**Alinhamento da narração.** Sem modelo de reconhecimento de fala disponível (os downloads foram bloqueados pela rede), alinhei o texto conhecido ao mp3 real com MFCC + DTW contra uma síntese espeak-ng. Depois ajustei às pausas detectadas (silencedetect). O tempo de cada palavra dentro da frase é proporcional ao número de letras.

**Imagem.**
- 12 cenas, 47 planos. O pedido falava em 35–45; ficaram alguns a mais por causa dos detalhes nos espelhos.
- Quatro cenários: bairro de manhã, rua de vitrines (dia e pânico), quarto do Tel e praça com a torre do relógio.
- Sistema de espelhos (`engine/mirrors.ts`, `engine/post.ts`): os reflexos são atores próprios, recortados pelo vidro. O sistema também faz o brilho, a troca de reflexo, as rachaduras que crescem do ponto de impacto e o estouro com cacos.
- O Tel do futuro tem roupas rasgadas (`engine/castfix.ts`), e o Tel tem a mecha azul.
- O validador (`engine/build_espelhos.ts`) passou sem erros. Ficaram avisos de figurantes cortados pela borda nos planos de multidão e um de movimento brusco no grito da Dona Cida, que é intencional.
- Composição Remotion `TelEspelhos` (versão limpa, sem som).

**Som** (`engine/som_espelhos.py`):
- Tudo foi sintetizado por código (numpy/scipy). Não usei amostras, bibliotecas de sons nem serviços externos.
- 91 efeitos com os mesmos tempos da animação, vindos da folha de efeitos escrita no roteiro: as rachaduras caem no instante exato de cada vidro e o estouro cai no "quebraram".
- Os gritos e o murmúrio são vogais sintéticas, sem palavras inteligíveis.
- Cada evento tem semente própria, então nenhum som é cópia repetida de outro.
- A trilha original tem 4 climas, alinhados às cenas e não a blocos fixos de 24 s, porque o vídeo tem 83 s:
  - curiosidade (caixinha de música);
  - suspense (ostinato frígio);
  - perseguição (138 bpm, tambores);
  - revelação (cluster, riser até o estouro).
- Depois do preto (81,4 s) o som corta seco para o silêncio.
- A mixagem sem narração fica em -25,8 LUFS, baixa de propósito para sobrar espaço para a voz.

**Arquivos** (`out/espelhos/`):
- `tel-espelhos-limpo.mp4`: vídeo sem som;
- `video_com_trilha_efeitos.mp4`;
- `trilha_sonora.wav`;
- `efeitos_sonoros.wav`;
- `timeline.json`: cenas, planos, narração, efeitos e climas;
- `tel-espelhos-tiktok-narrado.mp4`: versão de postagem, com a narração sincronizada e a trilha abaixando sob a voz, em -15,4 LUFS.

**Verificação.**
- 1080×1920, 30 fps, 2490 quadros, sem quadro congelado, 36 cortes detectados (cortes dentro do mesmo cenário nem sempre são detectados).
- O preto de 81,4 s a 83 s é o final pedido.
- Conferi quadros do início, do meio e do fim: elenco e cores consistentes.

**Limitações.**
- Os gestos são clipes simples do kit e do app.
- A boca do reflexo na frase final usa visemas aproximados.
- Não ouvi o áudio: a conferência foi por espectrograma e medição de volume.

## Episódio "O gato com manteiga" (usina de gatos)

**Base.**
- Mesmos momentos e cortes do vídeo de referência enviado (62,9 s, 33 cortes), com roteiro próprio em português (`story/gato.roteiro.md`).
- Narração enviada: 60,7 s. Cada frase e cada palavra foi alinhada ao mp3 com `engine/align_narration.py`, que usa as pausas detectadas e divide o tempo de cada frase pelo número de letras. Não houve reconhecimento de fala.

**Imagem.**
- 14 trechos de cena e 40 planos, cerca de 1,5 s por plano, no ritmo da referência. Os cortes caem nas frases da narração.
- Elenco:
  - o Tel (camiseta vermelha) e o Tel cientista (jaleco e óculos, com a mecha azul);
  - o fiscal da luz e a Dona Cida;
  - cinco gatos do kit (`animalCharacter`): o Bolinho, três da vizinhança e o gato de rua.
- Cenários novos (`engine/sets_gato.ts`):
  - quintal com o dínamo de madeira, a lâmpada e o relógio de luz;
  - cozinha;
  - morro à noite com a cidade;
  - espaço.
  - A rua da vizinhança reaproveita o bairro do episódio dos espelhos.
- Efeitos presos ao ator (`engine/post.ts`, `SceneFx.actors`):
  - o pão desenhado no espaço do próprio gato, que acompanha o corpo e o lado para onde ele olha;
  - o giro em volta do centro do corpo;
  - cópias do desenho de um gato, que fazem os "mil gatos" do campo sem custo extra de render.
- `engine/production.ts` agora aceita animais: a altura vem de `animalInfo` e o clipe base é `idle`.
- O validador ganhou a opção `animals`, que libera só a regra de escala única para os gatos (escala 1,7). Ele passou sem erros, com avisos de gatos na borda na caminhada pela rua e um gesto rápido do Tel ao jogar a conta fora.

**Som** (`engine/som_gato.py`), tudo sintetizado:
- miados com formantes "mi-au" e chiado;
- pão caindo e manteiga, fita, giro, dínamo, lâmpada, cidade acendendo e apagão, relógio de luz e foguete;
- trilha brincalhona original com 4 climas.

**Legendas.** O script `engine/legendas_espelhos.py` agora serve para qualquer episódio: palavra a palavra, com a palavra falada em amarelo.

**Arquivos** (`out/gato/`):
- `tel-gato-limpo.mp4`
- `video_com_trilha_efeitos.mp4`
- `tel-gato-tiktok-narrado.mp4` (-14,1 LUFS)
- `tel-gato-tiktok-legendado.mp4`
- `trilha_sonora.wav`, `efeitos_sonoros.wav`, `mix_trilha_efeitos.wav`
- `legendas_tiktok.ass`
- `timeline.json`

**Verificação.**
- 1080×1920, 30 fps, 1848 quadros, 61,6 s.
- Nenhum quadro congelado.
- 21 cortes detectados automaticamente: cortes dentro do mesmo cenário nem sempre são detectados.
- Conferi uma tira de 30 quadros do vídeo legendado.

**Limitações.**
- No último plano ("Quer uma?") o gato de frente fica meio deitado na bancada.
- Os gestos do Tel são clipes genéricos.
- Não ouvi o áudio: conferi só pela medição de volume.
