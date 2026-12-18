# EP01 — "Nessa cidade, cada espirro te faz voltar pro ex" — production plan

Clock: the director's external narration (`narracao.mp3/.wav`). `texto.txt` holds the 69 cue lines
(c1…c69) in script order; `npx tsx src/episode/align.ts episodes/ep01-espirro` writes `narracao.srt`
from it when no matching SRT comes with the audio. Timings below are estimates until the audio exists.

Rule of every block: action from frame 1, a new image every 1–3 s, object zoom → immediate reaction,
someone in the background reacting, SFX on every hit, music bed by mood.

| Block | Cues | ~s | Sets | Cast | Gags / beats | Music |
|---|---|---|---|---|---|---|
| B1 Abertura | c1–c3 | 9 | igreja, cozinha (ex) | noiva, noivo, extras, exNoiva | nose twitch close-up → ATCHIM → poof; groom alone with a kiss face; guests gape/cry/laugh; hard cut: ex eating, bride poofs in beside him, "Ué… mas eu tava almoçando!" | wedding organ → comic sting |
| B2 Medo de espirrar | c4–c10 | 15 | praça (memory grade), casa do Tel (cozinha azul + board "8 MESES SEM ESPIRRAR") | tel, julia, gato, vizinhos | Júlia leaves flicking her hair; board zoom; Tel flees a shaken carpet, a cat, a barbecue (montage, 1 image/s) | tense-comic pizzicato |
| B3 Bia | c11–c18 | 18 | praça, restaurante | tel, bia, garcom | Bia intro (sweet, yellow); date; waiter reveal with the pepper mill | romantic soft |
| B4 O espirro | c19–c24 | 12 | restaurante | tel, bia, garcom, extras | pepper close-up, the particle in slow-mo, the struggle (full-body), ATCHIM, teleport | suspense → hit |
| B5 Casa da Júlia | c25–c29 | 14 | cozinha (couplePhoto on the fridge) | tel, julia, sogra | sogra serves a plate as if he never left; phone status "em um relacionamento sério" (generic UI) | awkward waltz |
| B6 Caos na cidade | c30–c38 | 20 | rua, farmácia, quarto à noite, prefeitura/TV | senhor, senhora, carente, extras | people sneezing on purpose; pepper as luxury; antiallergic ×3 price; needy ex calling at night; 80-year-old back to his 1970 girlfriend; mayor bans pepper | fast montage |
| B7 Recaída | c39–c55 | 30 | casa do Tel, restaurante, janela | tel, julia, bia, gato | breakup again; Júlia buys the cat; second date; Bia's question; cat on the table; Júlia celebrating outside the window; ATCHIM | romance → panic |
| B8 Desfecho | c56–c69 | 28 | restaurante, rua, casa dos pais | tel, bia, julia, gato, mae, pai | Tel stays; the reveal; dessert; Júlia leaves with the cat, which sneezes back to its old owner; mom sweeps, sneezes, dad appears; hard end | warm → button |

Reusable components made for this episode (permanent): guest cast in `src/looks.ts`, `src/interiors.ts`
(wedding, kitchen with table / couple photo / sign), `src/acting/sneeze.ts`, `V.sneezeBurst` and `V.poof`
in `src/cine/vfx.ts`, beats `sneeze` / `vanish` / `appear`, `src/episode/align.ts`, `src/lineup.ts`.

Still to build (after the narration arrives, block by block): restaurante, rua/farmácia, quarto à noite,
TV/prefeitura sets; music beds (synthesised, free); scenes s06+ of `roteiro.json`.

Status: `roteiro.json` covers B1 and the start of B2 (c1–c6, the 15 s preview). Validated as stills on
a stand-in clock only; nothing is rendered as video until the director's narration is in this folder.
