# A máquina à prova de ladrão (Mundo do Teo)

Short vertical (~1:40) no formato "corrida armamentista" do vídeo de referência (2 mi de views):
fala na 2ª pessoa ("você"), cada proteção que você inventa o ladrão dribla, até a máquina ficar à prova de ladrão.
Gancho absurdo nos 2 primeiros segundos: o ladrão correndo pra câmera abraçado na máquina INTEIRA.

- **Você** = o Teo (inventor, com chave inglesa), aparece montando cada proteção.
- **O ladrão** = personagem original: magro, camisa listrada preta e branca, boina, máscara preta nos olhos.
- Uma voz só (narrador), como na referência. O som (moedas, mola, alarme, catraca) é sintetizado no motor.

## Rounds (cada um: golpe do ladrão → close no mecanismo → a proteção vence)
| Fala | Golpe | Proteção (close mecânico) |
|---|---|---|
| N01–N02 | leva a máquina inteira | parafusos no chão |
| N03–N04 | sacode até cair | sensor de inclinação + alarme |
| N05–N06 | braço pela portinha | portinha dupla (uma abre, outra fecha) |
| N07–N08 | moeda no barbante | catraca de mão única + lâmina |
| N09–N10 | arruela no lugar da moeda | ímã + bobina medem a moeda → troco |
| N11–N12 | nota de brinquedo | luz + tinta magnética → cospe a nota |
| N13–N14 | paga, e o lanche prende na mola | feixe de luz vê que não caiu → gira de novo |
| N15 | — | "Parabéns… e agora, o que a gente desmonta?" |

## Voz (Lovable, projeto "Narrações de Animação")
Narrador sugerido: **Sadachbia** (viva, casual, de quem explica bastidor). Alternativa: **Puck**.
Pedido pronto para colar na Lovable (um arquivo por fala, `<código>.mp3`):

```
Gere as falas abaixo em português do Brasil, um arquivo mp3 por fala, com o nome exatamente <CÓDIGO>.mp3
(ex.: N01.mp3), no modelo google/gemini-3.8-flash-tts, voz Sadachbia. Estilo: narrador jovem de Short
explicando "como funciona", ritmo rápido e casual, sorriso na voz, ênfase nas palavras-chave, respeitando
as reticências e as pausas. Siga a direção entre parênteses. Não junte falas num arquivo.

N01 — NARRADOR (gancho absurdo, rápido, quase rindo, ênfase em INTEIRA): Se você deixar uma máquina de salgadinho na rua... alguém vai levar ela INTEIRA.
N02 — NARRADOR (prático, satisfeito, "problema resolvido"): Então você parafusa ela no chão. Pronto. Agora ninguém carrega.
N03 — NARRADOR (virada travessa, contando a malandragem): Só que o ladrão começa a sacudir a máquina... até o salgadinho cair sozinho.
N04 — NARRADOR (esperto, confiante, "toma essa" no final): Aí você coloca um sensor de inclinação. Balançou demais? A máquina trava tudo e grita.
N05 — NARRADOR (rápido, cúmplice): Então ele enfia o braço pela portinha e puxa o lanche lá de dentro.
N06 — NARRADOR (explicando com calma e orgulho): Aí você faz uma portinha dupla: quando a de fora abre, a de dentro fecha. O braço não passa.
N07 — NARRADOR (impressionado com a esperteza, ritmo de truque): Mas ele amarra um barbante na moeda. Joga dentro... e puxa de volta. Lanche de graça, e ainda fica com a moeda.
N08 — NARRADOR (detalhista, cada frase um golpe): Então você coloca uma catraca no caminho da moeda. Ela só gira pra um lado. Entrou, não sai mais. E uma lâmina ainda corta o fio.
N09 — NARRADOR (baixo, como quem conta um segredo): Aí o ladrão troca a moeda por uma arruela de metal, do mesmo tamanho.
N10 — NARRADOR (técnico mas animado, pausa antes de "Arruela?"): Só que você coloca um ímã e uma bobina no caminho. A máquina mede o tamanho, o peso e o metal. Arruela? Vai direto pro troco.
N11 — NARRADOR (curto, deboche leve): Então ele tenta uma nota de brinquedo.
N12 — NARRADOR (rápido, engraçado no final): A máquina ilumina a nota e lê a tinta magnética escondida nela. Falsa? Cospe de volta na cara dele.
N13 — NARRADOR (o ladrão vencido, depois virada cômica em "preso na mola"): O ladrão desiste. Paga com dinheiro de verdade... e o salgadinho fica preso na mola.
N14 — NARRADOR (triunfante, sorriso na voz): Mas você já pensou nisso. Um feixe de luz lá embaixo vê se o lanche caiu. Não caiu? A mola gira de novo.
N15 — NARRADOR (fechamento orgulhoso, pergunta final curiosa e mais lenta): Parabéns: você construiu uma máquina à prova de ladrão. E agora... o que a gente desmonta?
```
