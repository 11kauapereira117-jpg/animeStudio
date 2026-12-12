# O Gato Que Conseguia Voltar o Tempo — Mundo do Teo

Short vertical 1080×1920, ~1:45 a 2:05 (depende do ritmo das vozes). 13 momentos do roteiro do dono, em 14 cenas (g01–g14).
Personagens: Teo (boneco oficial do Tel), Dona Lia ("mae"), Bolinho (gato laranja, coleira azul com 7 estrelinhas
douradas), Davi (o amigo goleiro), Seu Otávio (o padeiro) e o motorista do ônibus (desenhado no ônibus).

## Cenas
| # | Cena | Fala | O que acontece |
|---|------|------|----------------|
| g01 | Gancho — rua do entardecer, faixa de pedestres | T01, N01 | Ônibus vem direto na mãe; Teo grita; Bolinho mia; a ÚLTIMA estrelinha apaga; tudo volta (◀◀ 10s); clarão. |
| g02 | Cozinha — "24 HORAS ANTES" | N02, N03 | Bolinho anda na mesa e derruba o copo, que quebra. Miado: os cacos sobem e o copo fica inteiro (estrela 7 apaga). |
| g03 | Cozinha | N04 | Relógio volta 10 s; Teo tem a pior ideia possível (sorrisinho). |
| g04 | Cozinha | N05 (1ª metade) | Pão no chão de propósito → miado (estrela 6) → o pão volta para a mão. |
| g05 | Quadrinha da praça | N05 (2ª metade) | Chuta para fora → miado (estrela 5) → bola volta → GOL no ângulo; Davi nem vê. |
| g06 | Sala | N06 | Bronca da mãe → miado (estrela 4) → Teo some antes da bronca. |
| g07 | Quadrinha | N06 | Piada repetida → miado (estrela 3) → Davi morre de rir. |
| g08 | Padaria | N06 | Última coxinha → miado (estrela 2) → Teo chega antes e pega. |
| g09 | Sala, sofá | N07 | Detalhe da coleira (2 acesas, 5 apagadas); as 7 estrelas grandes na tela apagam até sobrar 2; Bolinho dorme exausto. |
| g10 | Sala | L01, T02 | "Teo, para! Olha como ele tá cansado!" / "É só mais uma vez, mãe!" |
| g11 | Rua do entardecer | N08, T03, N09 | Mãe atravessa na faixa; ônibus perde o freio (faíscas, buzina, motorista apavorado); Teo grita; Bolinho pula da mochila; a última estrelinha pisca; último miado (estrela 1). |
| g12 | Rua | N10 | Mundo volta 10 s; Teo corre e puxa a mãe; ônibus passa raspando; Bolinho vira brilho e some; coleira vazia no asfalto. |
| g13 | Sala | N11 | Teo com a coleira olha as fotos: o Bolinho se apaga das fotos. |
| g14 | Sala à noite | N12 | Meia-noite: miado dentro do relógio de pêndulo; ponteiros voltam; 3 batidas na porta; "CONTINUA...". |

## Estrelinhas (QC)
Cada miado apaga uma estrelinha, sempre da 7ª para a 1ª; no gancho (o futuro) só resta 1 e ela apaga no miado.
A lista de miados com o horário e qual estrela apaga sai em `out/gatotempo/timeline.json` → `miados`.

## Vozes (Lovable, projeto "Narrações de Animação")
Narrador = **Puck** (aprovada). Teo = voz diferente do narrador. Dona Lia = **Sulafat**.
Pedido pronto para colar na Lovable (gera um arquivo por fala, `<código>.mp3`):

```
Gere as falas abaixo em português do Brasil, um arquivo mp3 por fala, com o nome exatamente <CÓDIGO>.mp3
(ex.: N01.mp3), no modelo google/gemini-3.8-flash-tts. Vozes: NARRADOR = Puck (ritmo ágil de Short, mas
respeitando as reticências); TEO = Fenrir, voz de menino de 11 anos, mais aguda e afobada que o narrador;
DONA LIA = Sulafat. "Teo" se pronuncia "Téo". Siga a direção entre parênteses. Não junte falas num arquivo.

T01 — TEO (grito desesperado, a mãe na frente do ônibus): MÃÃÃE!
N01 — NARRADOR (urgente, impacto, depois pausa misteriosa antes de "e o mundo"): Um ônibus vinha direto na minha mãe. Meu gato miou... e o mundo inteiro começou a andar pra trás.
N02 — NARRADOR (virada de tom, contando segredo, leve): Mas vinte e quatro horas antes, Bolinho era só um gato comum. Até quebrar um copo na cozinha.
N03 — NARRADOR (maravilhado, cada parte mais impressionado): Ele soltou um miado. O vidro saiu do chão, subiu pela mesa... e o copo ficou inteiro de novo.
N04 — NARRADOR (descoberta, depois travesso no final): Foi aí que descobri: cada miado fazia a cidade voltar dez segundos. E eu tive a pior ideia possível.
N05 — NARRADOR (rápido, engraçado, ritmo de montagem): Derrubei pão no chão de propósito. Miado. O pão voltou. Errei um gol na praça. Miado. Acertei em cheio.
N06 — NARRADOR (empolgado, convencido, rindo): Logo eu tava usando o poder pra tudo. Desviava de bronca, repetia piadas... e até garantia a última coxinha da padaria.
N07 — NARRADOR (o humor some, mais lento, sério): Só que Bolinho tinha sete estrelinhas na coleira. E cada vez que ele miava... uma delas apagava.
L01 — DONA LIA (preocupação real, firme e carinhosa): Teo, para! Olha como ele tá cansado!
T02 — TEO (impulsivo, teimoso, meio rindo): É só mais uma vez, mãe!
N08 — NARRADOR (tenso, acelerando): Naquela tarde, minha mãe atravessou a rua. Um ônibus perdeu o freio. Eu gritei, mas ela não me ouviu.
T03 — TEO (grito desesperado, voz falhando): MÃE! CUIDADO!
N09 — NARRADOR (câmera lenta, emocionado, pausas): Bolinho pulou da mochila. A última estrelinha piscou. Ele olhou pra mim e soltou o último miado.
N10 — NARRADOR (rápido no começo, quebra no final): O mundo voltou dez segundos. Puxei minha mãe pela mão. O ônibus passou raspando. Mas a coleira caiu vazia no asfalto.
N11 — NARRADOR (triste, baixo, contido): Em casa, procurei o Bolinho em todas as fotos. Ele tinha desaparecido até das lembranças. Só eu me recordava.
N12 — NARRADOR (mistério, sussurrado no final): À meia-noite, ouvi um miado dentro do relógio da sala. Os ponteiros voltaram... e alguém bateu na porta.
```

Depois: baixar cada mp3 para `public/gatotempo/`, rodar `python3 engine/vozes_gatotempo.py`, refazer o build,
o render e o som (ver CONTINUAR.md, "Gato do tempo — como regenerar").
