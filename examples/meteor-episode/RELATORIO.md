# Os três amigos e o meteoro: relatório do teste

Episódio experimental de 15 s feito só com o animeStudio deste repositório (nenhum outro motor,
nenhuma API paga, sem voz). Tudo é gerado por `examples/meteor-episode/build.ts`.

```
npx tsx examples/meteor-episode/build.ts video    # out/os-tres-amigos-e-o-meteoro.mp4 (cerca de 3 min)
npx tsx examples/meteor-episode/build.ts stills   # prévias de cada plano (out/<plano>.png)
npx tsx examples/meteor-episode/build.ts frames 4.4,13.2   # quadros do episódio montado
```

**Resultado:** MP4 de 720×1280 (vertical), 24 fps, 360 quadros, exatamente 15,00 s. Renderizado
na CPU em cerca de 166 s, sem GPU.

## Os planos

| Tempo | Plano | O que acontece | Câmera |
|---|---|---|---|
| 0–6 s | `walk` | Os três caminham na rua ao pôr do sol. A Yuki para, levanta a cabeça, se assusta ("!") e aponta para o céu. Ken e Taro param, se viram para ela e também olham para cima. | Travelling lateral acompanhando o grupo (`follow`). Aproximação no rosto da Yuki (zoom 3,2). Subida acompanhando o olhar dela até o céu, onde surge um brilho. |
| 6–9 s | `sky` | Corte para o céu: o meteoro atravessa as nuvens, com rastro longo, faíscas e linhas de velocidade. | A câmera persegue o meteoro, com leve rotação e tremor. Nuvens em várias profundidades passam na frente e atrás dele. |
| 9–12 s | `faces` | Corte para os três rostos, iluminados pela luz do meteoro que passa. O Ken recua e treme, de boca aberta e suando. A Yuki se encolhe. O Taro, determinado, se põe meio à frente da Yuki, em guarda. | Plano dos três rostos (do peito para cima), aproximação lenta, câmera na mão, golpe de zoom no susto do Ken. |
| 12–15 s | `impact` | Plano geral: o meteoro passa sobre os prédios e cai atrás deles. Um domo de luz cresce atrás dos telhados, o clarão ilumina a rua, a câmera treme e voam detritos. Os três protegem os olhos. Corte para preto. | A câmera desce do céu até a rua acompanhando a queda, com golpe de zoom no impacto. |

Continuidade entre os planos: a ordem na tela (Ken à esquerda, Yuki no meio, Taro à direita e mais
à frente) é a mesma em todos. O Taro termina o plano 4 na frente da Yuki e começa o plano 5 no mesmo
lugar. O meteoro vai sempre da esquerda para a direita, descendo. A luz azulada dele segue a mesma
direção nos planos 4 e 5.

## Recursos nativos usados

- **Personagens:** `cartoonCharacter(look, { style: "anime", anime: "tv" })` para os três, no mesmo
  registro anime do começo ao fim.
- **Caminhada sem deslizar:** a ação `walkTo` com `speed = clipSpeed(personagem, "walk") × escala`,
  ou seja, a velocidade em que a passada do ciclo bate com o chão.
- **Atuação:**
  - Clipes do kit: `idle`, `walk`, `pointUp`, `scared`, `stance`, `facepalm`.
  - Controles de emoção (`neutral`, `surprised`, `scared`, `determined`, `wince`), `jaw: gape`,
    `faceFx: sweat` e `lookAt` (olhar e cabeça seguem um ponto ou o próprio meteoro).
  - `face` (virar) e `set x` para recuar e avançar sem caminhar.
  - Efeitos `surprise` e `exclaim`.
- **Câmera:**
  - `camera follow` (com atraso e antecipação) para o travelling.
  - `camera` com duração para a aproximação e a subida.
  - Trilhas `camera.x/y/zoom/rotation` para perseguir o meteoro.
  - `punch`, `handheld` e `shake`.
- **Profundidade:** camadas com `parallax` (céu 0,12, nuvens 0,25 e 0,45, prédios distantes 0,35,
  prédios médios 0,6, lojas 0,85, rua 1, postes na frente 1,3) e `tile` para a rua não ter fim. O
  meteoro do plano 5 fica em paralaxe 0,5 e `z` entre as camadas, por isso cai atrás dos prédios.
- **Luz:** bloco `lighting` com luz pontual do sol, luz pontual do meteoro animada (`lights.meteor.x/y/intensity/radius`),
  ambiente, gradação de cor (`grade`) animada e vinheta.
- **Efeitos:**
  - `particles` (`sparks` presas ao meteoro, `leaves` como detritos).
  - `fx` `speedLines` e `focusLines`.
  - Objetos (props) com trilhas para o meteoro, o domo de luz e o clarão.
  - `transition` para o preto.
- **Montagem:** um documento `toon-sequence` com quatro cenas em cortes secos, renderizado por
  `renderVideo` (resvg + ffmpeg), tudo local.

## Bugs encontrados

1. **O rasterizador derruba o processo com sombreamento cel em personagens anime (grave).** Com
   `lighting.shading` ligado, o motor copia a arte da personagem para dentro de `<defs>` para fazer
   a silhueta (`packages/core/src/lighting.ts`, `sil-<ator>`). Nessa cópia, os dentes e a língua usam
   `clip-path` e ficam totalmente recortados quando a boca está fechada. O resvg entra em pânico
   (`geom.rs:27 unwrap on None`) e mata o Node inteiro, sem erro que dê para capturar. A proteção
   `guardOpacity` (`packages/cli/src/raster.ts`) não entra em `<defs>`.
   **Contorno usado:** sem `shading` neste episódio; luz pontual, ambiente, gradação e vinheta
   continuam funcionando.
   **Correção sugerida:** tirar da cópia da silhueta as formas com `clip-path`, já que elas ficam
   dentro de outras partes do corpo, ou fazer a proteção cobrir esse caso.
2. **O mesmo pânico em camadas com `tile`.** Uma forma com `opacity` dentro da arte de uma camada
   repetida, quando cai toda fora da tela, derruba o processo: a arte repetida vai para `<defs>` e
   `<use>` (`tiledMarkup`), fora do alcance da proteção.
   **Contorno usado:** `fill-opacity` e `stroke-opacity` em vez de `opacity` na arte das camadas.
3. **O mesmo pânico com `motionBlur` na câmera.** O desfoque de movimento põe cada elemento sob um
   `filter`, onde a proteção também não entra; um objeto com `opacity` meio fora da tela derruba o
   processo.
   **Contorno usado:** sem `motionBlur` (a velocidade vem das linhas de velocidade e da perseguição
   da câmera).
4. **Não dá para escurecer uma cena iluminada com um objeto preto.** O brilho das luzes pontuais
   (modo screen) e a gradação são desenhados por cima de todos os objetos. Além disso, um `transition`
   com `mode: "out"` só cobre a tela enquanto dura: quando termina, a imagem volta.
   **Contorno usado:** desligar as luzes no corte e estender a transição até o fim da cena.
5. **Nomes de emoção enganosos.** No registro `tv`, `calm` desenha os olhos fechados. A Yuki
   caminhava "dormindo" até trocarmos para `neutral`.
6. **Pequeno:** um objeto em paralaxe diferente de 1 não tem como seguir uma posição na tela sem
   calcular a câmera à mão. Para isso, a câmera do plano 5 é feita com trilhas (e não com a ação
   `camera path`), e a posição do meteoro é calculada a cada 0,05 s.

Nenhum dos bugs foi corrigido no motor: este teste usou o projeto como estava. Os itens 1 a 3 têm a
mesma raiz (a proteção `guardOpacity` não cobre `<defs>` nem conteúdo sob filtro) e valem uma
correção.

## Limites que ainda aparecem no vídeo

- Sem o sombreamento cel (bug 1), os rostos são iluminados pelo brilho da luz, não por luz e sombra
  no volume.
- Os clipes de susto (`scared`) são um tremor curto em laço. Funcionam, mas um gesto de "proteger"
  sob medida (braço estendido na frente da amiga) não existe no kit. O Taro usa `stance` (guarda)
  e o corpo dele para cobrir a Yuki.
- Não há trilha nem efeitos sonoros (pedido desta etapa). O documento já aceita `sound` com
  arquivos locais.

## Dá para reutilizar em outros episódios?

Sim. O arquivo exporta:

- `LOOKS` e `cast()`: os três personagens, sempre no mesmo registro `tv`;
- `street()` e `sky()`: a rua ao pôr do sol e o céu, em camadas de profundidade, com chão em
  `GROUND = 1000`;
- `W` e `H`: o formato vertical.

Outro episódio importa essas funções e monta novas cenas. Os personagens também são gravados como
`out/<id>.toon.json`, que qualquer cena (`characters: { taro: "./taro.toon.json" }`) ou o diretor
(`@anime-studio/director`) carregam. Como o motor é determinístico, o mesmo documento gera sempre o
mesmo vídeo.
