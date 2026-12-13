# CONTINUAR — passagem para uma nova conversa

Leia este arquivo inteiro antes de fazer qualquer coisa. Ele resume o que já foi feito no motor
Tel RTR (`apps/tel-rtr/`), como o dono do projeto gosta de trabalhar e o que ficou pendente.
Atualizado em 12/12/2026 (2ª conversa).


## ⚡ Receita rápida (leia só isto + "Regras do dono"; gaste poucos tokens)

O dono manda o **roteiro** (e depois as narrações pt/de). Fluxo padrão, sem reler o motor:
1. Textos em `story/<ep>.texto.txt` e `story/<ep>.de.texto.txt` → ele grava as narrações.
2. Narração → tempos: Whisper sherpa-onnx (seção "Dublagem") → `engine/align_segs.py` → `story/<ep>[.de].narration.json`.
3. Copie o **molde** `story/meianoite.ts` + `engine/sets_meianoite.ts` + `engine/build_meianoite.ts` +
   `src/MeiaNoiteVideo.tsx` + `engine/som_meianoite.py`, trocando só cenas/cenários/sons.
   Cenas ancoradas em palavras (`K` por língua), helpers prontos: `dorme`, `sonambulo`, `ex`, `gest`, `walk`, `say`.
4. Teste rápido: `build_<ep>.ts --lang pt --at 12,40` (quadros grandes) ou `--stills` (folha). Validador tem que dar "sem erros".
5. Tudo de uma vez: `COMP=TelMeiaNoite bash engine/episodio.sh meianoite pt public/meianoite/narracao_pt.mp3` (e `COMP=TelMeiaNoiteDE ... de ...`).

**Estilo de edição padrão (vale para todo vídeo):**
- **Gancho nos 2 primeiros segundos:** o clímax primeiro (a imagem mais absurda + a frase da narração dela)
  e uma pergunta grande no topo; depois whoosh com clarão → "COMO TUDO COMEÇOU:" → história.
  Também pode abrir na pergunta/absurdo do roteiro. Modelo pronto: `engine/reeditar_gato.py`.
- **Zoom-punch** (+11%, volta em ~0,3 s) nas palavras fortes; corte a cada ~1,5–2 s.
- Legenda TikTok palavra a palavra (Inter Black, amarelo na palavra falada); fala do vilão/gato em vermelho (`subtitleRed`).
- Áudio -14 LUFS; narração com ducking da trilha.
- **Exportação 1080×1920, 30 fps, H.264 High ~12 Mbps, AAC 256k**. Nunca postar cópia de baixa resolução (o TikTok limita).
- Não repostar vídeo igual: o TikTok reconhece. Reedite (gancho novo, ritmo novo).
- Capa: o vidIQ não escolhe capa de vídeo no TikTok, então o 1º quadro precisa ser forte.

**Para economizar tokens:** não ler arquivos inteiros do motor (já funcionam); usar `--at` com 2–4 quadros
em vez da folha completa; renderizar em segundo plano e não ficar consultando.

## Regras do dono (sempre valem)

- **Falar em português.**
- **Mexer só em `apps/tel-rtr/`** (e em `.github/workflows/tel-rtr-render.yml`). Nunca alterar
  `packages/`, nem os outros motores, nem os projetos animeStudio, Universo do Téo ou Os Marcados.
- **Nada pago:** sem geração de imagem, vídeo ou voz paga, sem serviços externos pagos, sem pedir
  chave de API. Tudo é desenhado pelo motor (SVG) e o som é sintetizado em Python.
- **Personagens originais** só.
- **Ser honesto:** se alguma dependência não rodar, mostrar o erro real e não dizer que deu certo.
- Git: trabalhar e enviar no ramo `ccr-c349fed7-ra4o3l` (`git push -u origin ccr-c349fed7-ra4o3l`).
  Não abrir PR.

## Regra de produção: duas versões oficiais por episódio (desde 12/12/2026)

Todo episódio novo sai em **duas versões**, cada uma com 1080×1920, narração própria e legendas
sincronizadas separadamente:

- 🇧🇷 **Brasil:** roteiro e narração em português do Brasil. É o canal principal.
- 🇩🇪 **Alemanha:** roteiro **adaptado** para um alemão natural, não traduzido palavra por palavra.
  Pode mudar o gancho, as situações ou as reações quando isso fizer sentido para o público alemão.

Como fazer:
- Reaproveitar personagens, cenários, rigs e animações que funcionem nas duas versões. Adaptar
  cenas, enquadramentos, timing e expressões só onde o roteiro de cada língua pedir. **Nada de
  mudança aleatória só para os arquivos ficarem diferentes.**
- Estrutura: `story/<ep>.ts` (pt-BR) e `story/<ep>.de.ts` (alemão), cada um com o seu
  `<ep>[.de].narration.json`. Os dois importam os mesmos `engine/sets_<ep>.ts` e o mesmo elenco.
  Textos desenhados (placas, letreiros) recebem a língua como parâmetro, e cada versão sai com
  as placas na sua língua.
- As narrações vêm do dono (nada de voz paga). Eu escrevo os dois roteiros, ele grava ou gera
  as duas narrações, e eu tiro os tempos das palavras (Whisper local, veja "Dublagem").
- O objetivo é ter duas adaptações autênticas da mesma ideia, mantendo a identidade do
  universo e economizando produção.

## Postagem nas redes (via vidIQ)

- **Quando o dono pedir para postar, posta em todas:** TikTok + YouTube + Facebook.
  O **Instagram ele posta manualmente**.
- **Tudo público.** No TikTok: público, comentários liberados, confirmação de música aceita.
- **Fluxo obrigatório:** subir o vídeo → criar rascunho → **mostrar o rascunho ao dono** →
  só publicar depois de ele aprovar aquele rascunho → conferir o status e passar os links.
- Upload: `vidiq_video_upload` com o arquivo local → rodar o `curl` que ele devolve (o tamanho em
  bytes tem que ser exatamente o do `wc -c`) → esperar ficar pronto → `vidiq_social_post_draft_create`.
- Plano grátis do vidIQ: 3 envios ao YouTube por dia (zera à meia-noite do horário do Pacífico).

Contas conectadas (confirme com `vidiq_social_account_list`):

| Rede | Conta | platformAccountId |
|---|---|---|
| TikTok | Nesse_Mundo (@nesse_word) | `_000W5Z3PjE36CRpEwMYEn58MEaNIjw7Wwak` |
| YouTube | universo do Téo (@universodoteo) | `UCSzIfvgFm2ZilOlZgg8Ts0Q` |
| Facebook (Página) | Universo 2d | `1451004028104167` |

## O que já foi feito

| Episódio | Arquivos | Situação |
|---|---|---|
| Bilhete (V1.2) | `story/bilhete.ts` | pronto |
| **Os espelhos mostram o amanhã** | `story/espelhos.ts`, `engine/build_espelhos.ts`, `engine/sets_espelhos.ts`, `engine/som_espelhos.py` | **Postado** no TikTok, no YouTube (https://www.youtube.com/watch?v=Aw1YsclVnlc) e no Facebook |
| **Os espelhos — versão em alemão** | `story/espelhos.de.json`, `engine/dublar.py` | **Pronto**, entregue ao dono, que posta ele mesmo no TikTok alemão |
| **O gato com manteiga** (usina de gatos) | `story/gato.ts`, `story/gato.narration.json`, `story/gato.texto.txt`, `engine/build_gato.ts`, `engine/sets_gato.ts`, `engine/som_gato.py`, `src/GatoVideo.tsx` | **Postado** em 12/12: YouTube https://www.youtube.com/watch?v=kEi77dpu6Kg ; TikTok e Facebook processando (postId `5ed08976-9e99-4b72-8813-751950be1c6e`, ver com `vidiq_social_post_status`) |
| **A cidade que dorme à meia-noite** / „Die Stadt, die um Mitternacht einschläft“ (pt + de) | `story/meianoite.ts` (as duas línguas), `story/meianoite[.de].narration.json`, `story/meianoite[.de].texto.txt`, `engine/sets_meianoite.ts`, `engine/build_meianoite.ts`, `engine/som_meianoite.py`, `engine/mixar_final.py`, `src/MeiaNoiteVideo.tsx`, `public/meianoite/narracao_pt.mp3` e `narracao_de.wav` | **pt agendado** para 12/12 13:00 (Brasília) no TikTok, YouTube e Facebook (postId `3a0999f4-f999-48a8-8f4d-a3e6bcfd1ecc`); o dono posta a versão de |

Outras entregas:
- Imagens de perfil: `tools/avatar.mts` → `out/perfil/*.png` (1080×1080).
- Capas do canal: `tools/capa.mts` → `out/capa/` (YouTube 2560×1440, Facebook 1640×624, com e sem
  nome). O nome do canal vem como argumento: `npx tsx tools/capa.mts "NOME"` (padrão "MUNDO DO TEL").
- O relatório técnico está em `RELATORIO.md`.

## Pendências

1. ~~Postar o gato~~: publicado. Conferir os links do TikTok e do Facebook (postId acima).
   **Gato v2 (só TikTok, 12/12):** o primeiro post do gato entregou pouco no TikTok e o dono pediu
   para reeditar. `engine/reeditar_gato.py <video_publicado.mp4>` gera `out/gato/v2/tel-gato-v2.mp4`
   com o gancho no clímax, zooms rápidos e exportação a ~12 Mbps (o post antigo era uma cópia
   624×1120 e o TikTok acusou qualidade baixa). O áudio vem do vídeo publicado.
   Postado com postId `b1f629a8-8256-4c7f-a68d-2cda01ef2512`. Ver o link com `vidiq_social_post_status`.
   Pelo vidIQ não dá para escolher a capa de vídeo no TikTok; a capa é o 1º quadro (o gancho).
2. ~~Facebook do espelhos~~: publicado, https://www.facebook.com/reel/1724423945877868
3. **Segunda conta do TikTok (alemão):** o plano grátis do vidIQ só aceita 1 conta do TikTok.
   Decisão do dono: **ele mesmo posta a versão alemã**. Eu só entrego o vídeo pronto.
   O dono tem o vídeo do gato salvo; para postar pelo vidIQ, ele precisa anexar o arquivo no chat.
4. **Nome do canal:** ainda não foi escolhido. Sugestões: Mundo do Tel (recomendado), Tel em Apuros,
   Tel Animado, Toon do Tel, Universo Tel. Quando escolher, gerar as capas de novo com o nome.

## Como gerar de novo (o que está em `out/` não vai para o git)

Dentro de `apps/tel-rtr/`:

```bash
pnpm build:gato                 # valida o roteiro e escreve out/gato/timeline.json
#   pnpm build:gato --stills    # folha de quadros para conferir
REMOTION_BROWSER=/opt/pw-browsers/chromium_headless_shell \
  npx remotion render TelGato out/gato/tel-gato-limpo.mp4 --muted --timeout=240000 --concurrency=4
#   ~12 min, o log só aparece no final
pnpm som:gato                   # trilha, efeitos e mix em out/gato/*.wav
python3 engine/legendas_espelhos.py out/gato/timeline.json   # legendas .ass no estilo TikTok
npx tsx tools/capa.mts "MUNDO DO TEL"
npx tsx tools/avatar.mts
```

Montagem final: juntar a narração com o `mix_trilha_efeitos.wav` (a trilha abaixa quando há
voz: `sidechaincompress`), normalizar em **-14 LUFS** (`loudnorm=I=-14`) e gravar as legendas com o
filtro `ass=`. A **narração do gato** foi um mp3 enviado pelo dono
(`narracao_tel_usina_de_gatos.mp3`). Ele não está no repositório, então peça de novo se precisar.

Troque `gato` por `espelhos` para o outro episódio.

**Meia-noite (uma linha do tempo por língua, a mesma animação seguindo cada narração):**

```bash
cd /home/user/animeStudio   # o build roda da raiz
npx tsx apps/tel-rtr/engine/build_meianoite.ts --lang pt [--stills] [--at 12.5,40]   # e --lang de
cd apps/tel-rtr
REMOTION_BROWSER=/opt/pw-browsers/chromium_headless_shell npx remotion render TelMeiaNoite out/meianoite/pt/limpo.mp4 --muted --timeout=240000 --concurrency=4
#   alemão: composição TelMeiaNoiteDE → out/meianoite/de/limpo.mp4
python3 engine/som_meianoite.py out/meianoite/pt/timeline.json
python3 engine/legendas_espelhos.py out/meianoite/pt/timeline.json     # falas do Bolinho em vermelho (subtitleRed)
python3 engine/mixar_final.py out/meianoite/pt/limpo.mp4 public/meianoite/narracao_pt.mp3 \
  out/meianoite/pt/mix_trilha_efeitos.wav out/meianoite/pt/legendas_tiktok.ass out/meianoite/pt/tel-meianoite-pt.mp4
```

Num container novo pode faltar o `rsvg-convert`: `apt-get install -y librsvg2-bin imagemagick`.

Para um episódio novo com as duas narrações: a narração vem antes da animação. Transcreva cada uma
com o Whisper (ver "Dublagem"), corrija os trechos e rode `engine/align_segs.py`, que gera os tempos
de frase e palavra. O roteiro (`story/<ep>.ts`) recebe a língua e ancora cada momento numa
palavra de cada narração.

## Dublagem (versão em outra língua)

O dono manda a narração na outra língua. Eu transcrevo localmente com Whisper small
(`pip install sherpa-onnx`; modelo em github.com/k2-fsa/sherpa-onnx/releases, tag `asr-models`,
`sherpa-onnx-whisper-small.tar.bz2`), reviso o texto à mão e escrevo `story/<ep>.<lang>.json`
(um item por frase do original, com os trechos de fala do áudio). Depois:

```bash
python3 engine/dublar.py out/espelhos/timeline.json story/espelhos.de.json narracao_de.wav out/espelhos/de
python3 engine/legendas_espelhos.py out/espelhos/de/timeline.json
# mix: narração + mix_trilha_efeitos.wav com sidechaincompress, ganho até -14 LUFS + alimiter, ass=
```

Cada frase começa junto com a frase original, então as cenas e os efeitos continuam batendo.

## 🎙️ Narração pela Lovable (12/12)
- Projeto Lovable "Narrações de Animação": `d2a27bad-eaa9-4ee2-9708-aab27c00055f` (workspace `513b14209d8a3f1fa0da`, plano grátis).
- Fluxo: `send_message` com o texto → `list_project_documents` (audio) → `get_project_document` → `curl` do link R2 (vale 15 min).
- Teste: voz **Puck**, modelo `google/gemini-3.8-flash-tts`, pt-BR, custou 0,9 crédito. A Lovable avisa que é só parecida com a voz da meia-noite (não dá pra saber qual voz foi usada no chat). Pronúncia: escrever "Tel" com instrução /tɛw/ ("Téu"), senão sai "Theo".
- ✅ Voz Puck APROVADA pelo dono (12/12). Usar sempre nas narrações pt. Reserva: dono gera no chat da Lovable e manda o mp3.
- **Cidade7 ep1 (vídeo longo):** roteiro em `roteiros/cidade7dias_ep1.md`, falas em `roteiros/cidade7dias_ep1_falas.txt`. Vozes: Puck (narrador e Teo), Sulafat (Lia), Gacrux (rádio). A Lovable gerou 43 das 68 falas em `cidade7/<código>.mp3` e os créditos acabaram em 12/12 (3,49 gastos). **Faltam:** R01–R04, L04, L05, T15–T20 e N26–N39 (verificar a lista no projeto). A Lovable marcou L01, L02, N08, T05, N09, T07, N12 e N16 como "divergentes" (provavelmente só porque a transcrição ouviu "Theo"); ouvir antes de refazer. O zip não tem link de download, então baixar arquivo por arquivo.

### Cidade7 — como regenerar (vídeo longo 16:9)
1. `python3 engine/vozes_cidade7.py`: lê os mp3 de public/cidade7 e escreve as durações em story/cidade7.vozes.json.
2. `npx tsx apps/tel-rtr/engine/build_cidade7.ts [--stills]`: valida e escreve out/cidade7/timeline.json. Rodar da raiz do repositório.
3. `REMOTION_BROWSER=/opt/pw-browsers/chromium_headless_shell npx remotion render TelCidade7 out/cidade7/limpo.mp4 --muted --timeout=240000 --concurrency=4 [--frames=a-b]`
4. `python3 engine/som_cidade7.py out/cidade7/timeline.json`: gera vozes.wav e mix_trilha_efeitos.wav.
5. `python3 engine/mixar_final.py out/cidade7/limpo.mp4 out/cidade7/vozes.wav out/cidade7/mix_trilha_efeitos.wav - out/cidade7/final.mp4` (sem legenda queimada).

Notas:
- A tela é 16:9 via `engine/viewport.ts` (setViewport), e os cenários continuam 1080×1920.
- Sets sem TELCAM_LAYER não desenham under/over: por isso existe o `escola()`.
- Clipe novo: `telRun`.
- Parte 1 (c01–c12, quadros 0–7546) já tem todas as vozes; o resto depende das 25 falas que faltam.

## 🐱 Gato do tempo — "O Gato Que Conseguia Voltar o Tempo" (Short vertical, 12/12)
- Roteiro e pedido pronto pra Lovable: `roteiros/gatotempo.md`; falas: `roteiros/gatotempo_falas.txt` (16 falas: T01–T03, N01–N12, L01).
- Vozes: Narrador = Puck, Teo = Fenrir (menino, diferente do narrador), Lia = Sulafat. **Ainda sem áudio** (créditos da Lovable acabaram em 12/12): a montagem usa durações estimadas.
- Motor: `engine/sets_gatotempo.ts` (sala com relógio de pêndulo e fotos, quadrinha, rua com faixa; ônibus, copo que quebra/volta, pão, bola, gol, coxinha, coleira vazia, ondas do miado, rebobinar ◀◀ 10s); `story/gatotempo.ts`; o gato é `bolinho` (cast.ts: o Bolinho com coleira azul + 7 estrelinhas, cores únicas `#ffd841..7`; `SceneFx.raw` em post.ts apaga as estrelinhas por tempo).
- Como regenerar (quando as vozes chegarem em `public/gatotempo/<código>.mp3`):
  1. `python3 engine/vozes_gatotempo.py`
  2. `npx tsx engine/build_gatotempo.ts --stills` (tem que dar "validação: sem erros")
  3. `REMOTION_BROWSER=/opt/pw-browsers/chromium_headless_shell npx remotion render TelGatoTempo out/gatotempo/limpo.mp4 --muted --timeout=240000 --concurrency=4 --log=error`
  4. `python3 engine/som_gatotempo.py out/gatotempo/timeline.json` (vozes.wav, narrador.wav, teo.wav, dona_lia.wav, voice_timeline.json, mix_trilha_efeitos.wav)
  5. `python3 engine/legendas_gatotempo.py out/gatotempo/timeline.json` (legendas.ass amarelas + legendas.srt)
  6. `python3 engine/finalizar_gatotempo.py out/gatotempo` (final_pt, sem legenda, M&E pra dublagem alemã, 3 cortes, qc.json)
- ✅ Postado em 12/12 (YouTube VgySwyZC6rQ, TikTok 7718534856375831828, Facebook reel 1890189085500529).

## 🍿 "A Máquina à Prova de Ladrão" (Short vertical, 12/12) — estilo "corrida armamentista" (referência indonésia)
- Falas: `roteiros/maquina_falas.txt` (N01–N15, só narrador, voz **Sadachbia**); tabela das rodadas e pedido da Lovable em `roteiros/maquina.md`. Áudios do dono em `public/maquina/N01..N15.mp3` (86,8 s).
- Personagens: Teo (= "você", o inventor) e o **ladrão** (novo, original: camisa listrada, boina, máscara preta — `cast.ts` MAQUINA_LOOKS.ladrao + `castfix.ts` mascara()).
- Motor: `engine/sets_maquina.ts` (calçada dia/noite, máquina LANCHE+ com estado, telas de raio-X: sensor de inclinação, portinha dupla, caminho da moeda/catraca/lâmina, validador de moeda e de nota, feixe de luz); `story/maquina.ts`; gestos novos em motion.ts (telCarry, telShake, telLift, telReach, telPull, telShow, telPress, telWork); `SceneFx.shake` em post.ts (tremor/soco/chicote de câmera).
- Como regenerar:
  1. `python3 engine/vozes_maquina.py` (alinhador próprio por silêncios → story/maquina.vozes.json)
  2. `npx tsx engine/build_maquina.ts --stills` (validação sem erros; 45 planos)
  3. `REMOTION_BROWSER=/opt/pw-browsers/chromium_headless_shell npx remotion render TelMaquina out/maquina/video_limpo.mp4 --muted --timeout=240000 --concurrency=4 --log=error` (~10 min)
  4. `python3 engine/som_maquina.py out/maquina/timeline.json`
  5. `python3 engine/legendas_maquina.py out/maquina/timeline.json`
  6. `python3 engine/finalizar_maquina.py out/maquina` (final_pt, sem legenda, M&E, corte1_gancho, corte2_mecanismos, corte3_final, qc.json)
- Estado: aprovado pelo dono. TikTok + Facebook AGENDADOS para 12/12 20h30 (Brasília) — vidIQ postId 03c41291-33f3-4985-942b-2a5803d1f885. **YouTube pendente** (limite grátis de 3/dia; libera 13/12 05h Brasília): rascunho salvo, publicationId 20c5f158-aa94-49cc-986f-7da115f881c3 — publicar com vidiq_social_post_publish quando o dono confirmar o horário.
- Detalhe conhecido: na cartela final a legenda "E AGORA… COMENTA AÍ" fica sobre o texto da cartela (dá pra esconder a legenda nos últimos 3 s se o dono quiser).
- **v2 aplicada (12/12, aprovada pelo dono):** proposta inteira de `roteiros/maquina_v2_proposta.md` no `story/maquina.ts`: gancho com pernas, cada mecanismo = Teo instala (`teoInstala`) → raio-X curto → falha mostrada NA RUA (TÓIM na portinha, cabo de guerra + ZÁS + CRASH, arruela na testa PLINC, nota na cara PLAFT), piada da sirene depois do "preso na mola", e reviravolta final: a máquina levanta com o pedaço de calçada parafusado (`maqPernas({laje:true, flip:true})`), foge, e a cartela entra por cima (fundo 0.55). Memes grátis da biblioteca vidIQ em `public/maquina/sfx/*.wav` (fora do git: baixar de novo com `vidiq_sound_effect_search` se faltar; ids na lista do som_maquina.py). Duração 93,7 s. Rascunho vidIQ 03c41291-… ainda com a mídia v1 — trocar pela v2 e só publicar com OK do dono; YouTube só depois de 13/12 05h (limite diário).
- **Efeitos de meme:** biblioteca grátis do vidIQ (`vidiq_sound_effect_search` com includeAudioUrls → baixar para `public/maquina/sfx/<nome>.wav`, fora do git). Nomes usados: vine (boom-vine-01), reveal, bruh (reaction-bruh-meme-01), scratch (fun-record-scratch-02), boing1/boing2, apito (fun-slide-whistle-01), trombone (fun-sad-trombone-01), risos (reaction-crowd-laughter-01), buzina (fun-airhorn-01), errou (fun-wrong-buzzer-01), chaching (fun-cha-ching-01), tada (fun-tada-fanfare-01), swish, thwip. No story: `type: "m_<nome>"`. Sem carro na biblioteca: "vrum" é sintetizado em som_maquina.py. NÃO usar vidiq_sound_effect_generate (gasta créditos).

## 📌 Próximos passos (combinado em 12/12 à noite)
- **Máquina v2 publicada** no TikTok (https://www.tiktok.com/@nesse_word/video/7718577637265837320) e no Facebook (https://www.facebook.com/reel/1950132599690515). YouTube: lembrete agendado pra 13/12 9h (Brasília), trig_01Bx9W5W6hrvtaH4cGbHbuQV, publicationId 18f885a2-c605-40c1-9eec-b2a953912b31 do post 03c41291-….
- **Dono vai mandar vídeos de referência (13/12 de manhã)** pra definir um estilo novo e "melhorar tudo o motor". Plano: (1) assistir as referências e listar o que muda (traço, cor, luz, câmera, ritmo, legendas); (2) proposta escrita antes de mexer; (3) melhorar o motor tel-rtr em camadas, sem quebrar os episódios existentes (gatotempo, cidade7, meianoite e máquina têm de continuar com "validação: sem erros"); (4) prévia de 10 s pra aprovação antes de render completo. Regras de sempre: só apps/tel-rtr, nada pago, personagens originais.
- **Monetização TikTok:** o Programa de Recompensas pede vídeos de 1 min ou mais (os da Máquina já têm ~94 s), conta pessoal, 18+. Campanhas pagas ficam no TikTok Studio → Creator Marketplace / TikTok One (Branded Missions disponível no Brasil). O dono confere a elegibilidade no app; a gente não usa ferramenta paga pra isso.
