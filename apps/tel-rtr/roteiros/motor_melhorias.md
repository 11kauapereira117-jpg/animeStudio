# Tel RTR: diagnóstico do motor e plano técnico (dança, v2 → v3)

Regra do dono: tudo fica em `apps/tel-rtr/`, sem tocar em `packages/`. Isso dá conta dos cinco pontos.
O `@anime-studio/core` já tem os canais que faltam (`bones.<id>.squash | scaleX | scaleY`); hoje só não são usados.

## 1. Diagnóstico (o que segura a qualidade hoje)

| # | Gargalo | Onde está | Efeito na tela |
|---|---|---|---|
| D1 | **Danças com chaves lineares.** `cyc()` amostra a função em 28 pontos com interpolação `"linear"`. Não há antecipação, peso, *squash* nem *follow-through*: braço e cabeça param junto com o corpo. | `engine/motion.ts:55` (`cyc`) e `:209` (`danceClip`) | O movimento parece "boneco de vara": tudo começa e para ao mesmo tempo. |
| D2 | **O monstro é pose pura.** `passoGig()` devolve ângulos direto do seno. O corpo, os braços e a cabeça usam a mesma fase. Não há atraso, inércia nem impacto ao pousar. | `engine/sets_danca.ts` (`passoGig`, `gigantao`) | Escala grande sem peso: um monstro de 2 300 px se mexe como um de 200. |
| D3 | **Câmera montada à mão, plano a plano.** Trancos e zooms (`soco`, `snap`, `decai`, `chicote`) são chamados com tempos digitados. Nada liga a câmera à batida nem à palavra forte. | `story/danca.ts` | Acento visual fora do tempo; quando a voz real chegar, os acentos ficam onde estavam. |
| D4 | **O validador não ouve.** Ele checa corte, aceleração, enquadramento e legenda. Não sabe onde estão a batida, os efeitos sonoros nem os picos de voz. | `engine/validate.ts` | Ninguém garante "corte na batida" e "zoom na palavra". Não tem como medir "plano parado demais". |
| D5 | **Plano curto não vira erro.** Plano abaixo de 1,2 s só gera aviso. Com voz estimada, P4 e P7 ficaram com ~0,9–1,1 s. | `validate.ts:168` | Picos de ritmo sem respiro; o olho não lê o plano. |
| D6 | **Luz é "pintada", não projetada.** As sombras no chão são elipses fixas; o contraluz é um filtro de deslocamento fixo `(16,12)`, sem relação com a posição do sol. Personagens e monstro não deixam sombra longa coerente. | `sets_danca.ts` (`gigantao`, `praca`) | A direção da luz muda de plano para plano. |
| D7 | **Cidade 3D sem sombra nem atmosfera por distância.** Há uma névoa única em degradê de tela; as casas longe têm o mesmo contraste das de perto. | `sets_danca.ts` (`cidade3D`) | Pouca leitura de profundidade nas vistas aéreas e no plano de baixo. |
| D8 | **Acabamento no ffmpeg é fixo.** Granulação `alls=7` igual para tudo, sem nitidez. O vídeo sai do Remotion já com perda; o CRF 18 é aplicado em cima do H.264 já comprimido. | comando de mux | Granulação "chiada" nos céus lisos, borda do SVG levemente mole, e o TikTok recomprime de novo por cima. |
| D9 | **Legenda sem noção do quadro.** Ela só desce em trechos marcados à mão (`legBaixa`). Não sabe onde está o rosto. | `legendas_danca.py` | Risco de cobrir a boca e os olhos quando o enquadramento mudar. |
| D10 | **Sem `finalizar_danca.py`.** O mux é um comando solto, e cada prévia é montada à mão. | — | Erro humano; é por isso que granulação e legenda variam de versão para versão. |

## 2. Plano técnico (por ordem de impacto ÷ esforço)

### 2.1 Física e expressão (D1, D2), em `engine/motion.ts`, sem mexer no core

Uma camada de "arte de movimento" que embrulha qualquer função de fase `p → valor`:

```ts
// engine/motion.ts — curvas de animação
const easeIO = (u: number) => (u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2);
/** Antecipação: recua `a` (fração) antes de ir; overshoot `o` ao chegar. */
export const antecipa = (u: number, a = 0.18, o = 0.12) =>
  u < 0.25 ? -a * Math.sin((u / 0.25) * Math.PI) : (() => { const v = easeIO((u - 0.25) / 0.75); return v + o * Math.sin(v * Math.PI) * (1 - v); })();
/** Follow-through: o mesmo sinal com atraso de fase e amortecimento (cabeça, mão, cabelo). */
export const segue = (fn: (p: number) => number, atraso = 0.08, k = 1) => (p: number) => k * fn((p - atraso + 1) % 1);
/** Squash & stretch preso ao contato com o chão: 1 = neutro; <1 esmaga ao pousar, >1 estica no ar. */
export const squashPulo = (pulo: number, contato: number) => 1 + 0.08 * pulo - 0.12 * contato;
```

`danceClip` passa a usar chaves com curva (`"easeInOut"`) e mais amostras nos picos, em vez de `"linear"`:

```ts
function cyc(T: number, f: (ph: number) => number, n = 36): Key[] {
  return Array.from({ length: n + 1 }, (_, i) => [r2((T * i) / n), r2(f(i / n)), "easeInOut"] as Key);
}
```

**Passinho do Jamal com peso:** o corpo agacha antes do pulo, estica no ar, esmaga no pouso, e braço e cabeça chegam depois:

```ts
clips.telJamal = danceClip(2, {
  "root.x": (p) => 30 * jamal(p).lado,
  "root.y": (p) => -10 * jamal(p).pulo,
  "bones.hips.y": (p) => 8 + 8 * jamal(p).pulo + 10 * contato(p),          // agacha no pouso
  "bones.body.squash": (p) => squashPulo(jamal(p).pulo, contato(p)),         // canal que o core já tem
  "bones.armF1.spread": segue((p) => 40 + 45 * jamal(p).lado, 0.06),
  "bones.armB1.spread": segue((p) => -40 + 45 * jamal(p).lado, 0.06),
  "bones.head.rotation": segue((p) => 5 * jamal(p).lado, 0.1, 1.4),         // cabeça atrasa e passa do ponto
  ...
}, 64);
// contato(p): 1 nos 3 quadros depois de cada pouso (fim de cada pulinho em jamal()), 0 no resto
```

**Monstro com inércia (D2):** em `passoGig`, as partes ficam em fases diferentes e o pouso tem impacto:
- tronco: fase `p`;
- braços: `p − 0,07`, com overshoot de 15 %;
- cabeça e galhos: `p − 0,12`;
- pelo: `franja()` recebe `t` e balança a ponta dos espinhos com o atraso;
- ao pousar, `bob` desce 18 unidades além do normal por 2 quadros, e a cena recebe um `tremor` de 6 px.

Isso entra como `GigState.inercia = true`, com padrão ligado.

**Micro-reações:** uma ação `reage(actor, at, tipo)` que gera 3 chaves em 0,25 s (antecipação → pico → volta):
- `"susto"`: cabeça para trás e olhos arregalados;
- `"olhaCima"`: cabeça sobe 12° com atraso nos olhos;
- `"engole"`: ombro sobe.

Ela usa `expr()` e `lookAt`, que já existem.

### 2.2 Câmera dirigida pelo som e pela fala (D3, D4, D5)

**a) Mapa de acentos.** O build passa a ler a grade da música e as palavras da voz, e gera `out/danca/acentos.json`:

```ts
// engine/acentos.ts
export interface Acento { t: number; tipo: "kick" | "palma" | "sfx" | "palavra"; forca: number; texto?: string }
export function acentos(ep: Episode): Acento[] {
  const out: Acento[] = [];
  for (const m of ep.music) {                       // brega/danca = 120 bpm, kick em 0, .75, 1.5, 2.25 s do compasso de 2 s
    const grade = m.mood === "brega" ? [0, 0.75, 1.5, 2.25] : [0, 0.5, 1, 1.5];
    for (let c = m.from; c < m.to; c += 2) for (const g of grade) if (c + g < m.to) out.push({ t: c + g, tipo: "kick", forca: g === 0 ? 1 : 0.6 });
  }
  for (const s of ep.sfx) if (["impacto", "pisada", "m_boing1", "m_reveal"].includes(s.type)) out.push({ t: s.at, tipo: "sfx", forca: 1 });
  for (const l of ep.timings.lines) for (const w of l.words) if (ep.destaques.includes(w.w.toUpperCase().replace(/[^A-ZÀ-Ú]/g, "")))
    out.push({ t: w.start, tipo: "palavra", forca: 1, texto: w.w });
  return out.sort((a, b) => a.t - b.t);
}
```

Na cena, os acentos são chamados por nome, não por número: `soco(t, acento("FOME"))`, `snap(t, acento("ELE"))`. Quando a voz real chega, `vozes_danca.py` atualiza os tempos e os acentos andam junto.

**Pico de voz real:** quando o MP3 existir, `vozes_danca.py` calcula a energia em janelas de 20 ms (RMS, numpy) e guarda `picos` por fala. A palavra destacada usa o pico mais próximo, ±80 ms, em vez do início estimado.

**b) Corte na batida.** `scene()` ganha `encaixa: true`: o início de cada plano é puxado para o kick mais próximo, no máximo ±0,12 s (4 quadros) e sem cortar palavra no meio.

**c) Novas checagens no `validate.ts`:**

| check | regra | nível |
|---|---|---|
| `ritmo.curto` | plano < 1,0 s | erro (hoje é aviso) |
| `ritmo.longo` | plano > 2,4 s nos primeiros 15 s, > 3,5 s depois | aviso |
| `ritmo.gancho` | o 1º plano precisa ter movimento de câmera ou de cena ≥ 40 px/s nos primeiros 0,5 s | erro |
| `ritmo.repetido` | 2 planos seguidos com mesmo `kind` e zoom a menos de 15 % | aviso |
| `sync.corte` | ≥ 70 % dos cortes a ≤ 2 quadros de um kick ou SFX | aviso |
| `sync.acento` | toda palavra destacada tem um evento visual (soco, snap, onoma, corte) a ≤ 3 quadros | aviso |
| `estatico` | janela de 1 s sem corte, sem zoom > 2 % e sem ator se mexendo > 8 px | aviso |

Para isso, o validador recebe `acentos.json` e a lista de eventos de câmera. Cada helper (`soco`, `snap`, `chicote`, `decai`, `onoma`) registra seu `t0` numa lista `ep.eventosCamera`.

### 2.3 Profundidade, luz e escala (D6, D7)

**Um sol só, para o episódio inteiro:** `LUZ = { dir: [-0.8, -0.35], cor: "#ffb26b", sombra: "#1a1030" }`, em `sets_danca.ts`.
- **Contraluz do monstro:** `feOffset dx/dy = -LUZ.dir * 18`, nunca mais fixo.
- **Sombra longa no chão:** a silhueta achatada e inclinada na direção oposta ao sol, para atores e monstro:
  ```ts
  export const sombraLonga = (x: number, y: number, alt: number, larg: number) =>
    `<ellipse cx="${x}" cy="${y}" rx="${larg}" ry="${larg * 0.18}" fill="${LUZ.sombra}" opacity="0.35"
       transform="translate(${x} ${y}) skewX(${-LUZ.dir[0] * 55}) translate(${-x} ${-y})"/>`;
  ```
  Ela entra no `under` de cada ator pelo `actors_fx.overlay`, já suportado.
- **Cidade 3D:**
  - cor das casas misturada com a da névoa pela distância: `mix(cor, "#ffd7a0", clamp((zc - 1500) / 6000) * 0.55)`;
  - sombra de cada casa projetada no chão como um polígono, usando `poly3` com os 4 pontos da base deslocados por `LUZ.dir * h`;
  - luz quente na água do telhado virada para o sol (`esc(cor, 1.08)`) e fria do outro lado (`esc(cor, 0.78)`). Hoje os lados usam fatores fixos.
- **Cena nunca vazia:** um `recheio(t)` com pássaros, varal, poste e fumaça de chaminé (barato, em SVG). Ele entra automático quando mais de 35 % da tela é céu ou chão liso. A estimativa sai do `cam.M` e das bordas do cenário.

### 2.4 Acabamento no ffmpeg e legenda (D8, D9, D10)

**`engine/finalizar_danca.py`** (novo) guarda o comando num lugar só:

```python
VF = ",".join([
    "unsharp=5:5:0.6:5:5:0.0",          # devolve a borda do traço SVG (sem halo)
    "noise=c0s=5:c0f=t+u:c1s=0:c2s=0",  # grão só na luminância: não "chia" cor no céu
    "vignette=angle=PI/5:mode=forward",
    "eq=saturation=1.06",
    "ass=legendas.ass",
])
# render em ProRes/PNG sem perda → um único encode final (evita gerar 2×)
cmd = ["ffmpeg", "-y", "-i", "prev_limpo.mov", "-i", "mix.wav", "-vf", VF,
       "-c:v", "libx264", "-crf", "17", "-preset", "slow", "-tune", "animation",
       "-pix_fmt", "yuv420p", "-x264-params", "aq-mode=3:deblock=-1,-1",
       "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", "final_pt.mp4"]
```

- **Remotion sem perda:** `--codec=prores --prores-profile=4444`, ou `--image-format=png --codec=h264 --crf=1`. Assim o ffmpeg codifica uma vez só.
- **`-tune animation` + `aq-mode=3`:** guardam detalhe em áreas lisas e degradês; isso diminui o "bloco" do céu e da névoa depois da recompressão do TikTok.
- **Grão:** 5 na luminância, contra os 7 de hoje em todos os canais. Fica mais filme e menos chiado.

**Legenda que desvia do rosto, automática:**
- O build já sabe, por plano, onde estão a cabeça de cada ator (`actorGroup` / `cam.M`) e o rosto do monstro (`GFACE` projetado). Ele grava em `timeline.json` uma `zona_proibida` por quadro-chave: um retângulo de rosto e boca com 40 px de folga.
- `legendas_danca.py` escolhe, para cada palavra, a 1ª faixa livre entre y = 1380, 1520 e 1240, usando `\pos(540,y)` em vez de `MarginV`. A faixa nunca fica abaixo de y = 1540, onde fica a interface do TikTok.
- **Contraste:** contorno 9 px + `\blur0.6` no contorno + sombra 4 px a 60 %. Em fundo claro (névoa, céu), o contorno sobe para 11 px; a luminância da área sai do PNG de checagem.

## 3. Ordem de aplicação (cada passo dá para ver numa prévia)

1. `finalizar_danca.py` + render sem perda + novo grão e nitidez (D8, D10). Ganho imediato em todas as prévias.
2. Curvas `antecipa` / `segue` / `squash` e Jamal com peso; inércia no monstro (D1, D2).
3. `acentos.ts` + `scene({encaixa})` + checagens `ritmo.*` / `sync.*` no validador (D3, D4, D5).
4. Sol único, sombras longas, cidade com névoa por distância e sombra das casas (D6, D7).
5. Legenda com zona proibida automática (D9).

Ganho esperado por passo:
- 1 e 2 são os que mais mudam a sensação de "qualidade".
- 3 garante que o ritmo continue certo quando as vozes reais chegarem.
- 4 e 5 são acabamento.
