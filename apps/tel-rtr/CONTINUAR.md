# CONTINUAR — passagem para uma nova conversa

Leia este arquivo inteiro antes de fazer qualquer coisa. Ele resume o que já foi feito no motor
Tel RTR (`apps/tel-rtr/`), como o dono do projeto gosta de trabalhar e o que ficou pendente.
Atualizado em 12/12/2026.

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
| **O gato com manteiga** (usina de gatos) | `story/gato.ts`, `story/gato.narration.json`, `story/gato.texto.txt`, `engine/build_gato.ts`, `engine/sets_gato.ts`, `engine/som_gato.py`, `src/GatoVideo.tsx` | **Pronto e aprovado, ainda não postado** |

Outras entregas:
- Imagens de perfil: `tools/avatar.mts` → `out/perfil/*.png` (1080×1080).
- Capas do canal: `tools/capa.mts` → `out/capa/` (YouTube 2560×1440, Facebook 1640×624, com e sem
  nome). O nome do canal vem como argumento: `npx tsx tools/capa.mts "NOME"` (padrão "MUNDO DO TEL").
- O relatório técnico está em `RELATORIO.md`.

## Pendências

1. **Postar o vídeo do gato** no TikTok, YouTube e Facebook, tudo público, usando
   `out/gato/tel-gato-tiktok-legendado.mp4`. Fazer o rascunho e esperar a aprovação.
   Se a pasta `out/` não existir (ela não vai para o git), peça o arquivo ao dono, que já
   recebeu esse vídeo, ou gere de novo (veja abaixo).
2. **Facebook do espelhos:** na última consulta ainda estava processando. postId
   `c9444dfd-44ce-4130-8bb4-fa646afbdce5`, publicationId `72e6c7cb-4738-4692-aaf1-70c7499e68e7`.
   Ver com `vidiq_social_post_status` e passar o link.
3. **Segunda conta do TikTok:** o dono quer conectar outra. Usar `vidiq_social_account_connect`
   (platform TIKTOK, sem platformAccountId). Antes de abrir o link ele deve entrar no navegador com a
   outra conta. Perguntar se as postagens vão para as duas contas do TikTok ou só uma.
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
