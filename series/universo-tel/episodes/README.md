# Episodes — input folder

One folder per episode: `episodes/<id>/` with

| File | Required | Notes |
|---|---|---|
| `roteiro.json` | yes | the script, format below (template: `_exemplo/roteiro.json`; it has no audio on purpose) |
| `narracao.mp3` / `.wav` | yes | the external narration — the master clock (never stretched) |
| `narracao.srt` | yes | subtitles timed on that narration (one sentence or clause per cue) |
| `palavras.json` | no | word times `[{"word": "Tel", "start": 0.42, "end": 0.61}, …]` (Whisper-style) |
| `musica.mp3`, … | no | music / ambience named in `music` / `ambience` |

Check, then render (from `series/universo-tel/`):

```bash
npx tsx src/episode/cli.ts episodes/<id> check
npx tsx src/episode/cli.ts episodes/<id> render
```

## Times

Every `at` / `start` / `end` / `until` is a reference to the narration:
`"c4"` subtitle 4 starts · `"c4.end"` · `"c4:3"` its 3rd word · `"w37"` 37th word of the episode ·
`"s02"` / `"s02.end"` a scene · `"+1.2"` 1.2 s after the scene starts · `"0:12.5"` · `"end"` ·
any of them `±` seconds (`"c4.end-0.2"`). Scenes must tile the narration (`s02.start = s01.end`).

## Scene

```json
{ "id": "s01", "start": "start", "end": "c3.end", "set": "praca", "captions": "high",
  "actors": { "tel": { "x": 300, "facing": "right", "view": "q64", "emotion": "neutral",
                       "holding": "phone", "idle": "telPhone" } },
  "beats": [ … ], "camera": [ … ] }
```

- Sets: `praca` (approved square, D2), `praca_d`. Actors: `tel`, `nina`, `otavio` (or any id with
  `"character"`). Floor y 1600; the visible width at zoom 1 is x 0–1080 (the set spans −700…2400).
- Views: `front`, `q64` (¾), `profile`, `back`… Emotions: kit names (`happy`, `joy`, `nervous`,
  `surprised`, `scared`, `embarrassed`, `smug`, `calm`, `angry`, `sad`…) or blends `{"happy": 0.6}`.

## Beats (`{"at": …, "actor": "tel", "do": …}`)

| do | fields | |
|---|---|---|
| `walk` | `to`, `dur` or `until` | planted feet, turns to face the way |
| `place` | `x`, `y?` | jump cut position |
| `face` / `view` | `dir` / `view` | |
| `emotion` | `value`, `dur?` | face only |
| `react` | `name`: susto, alegria, tristeza, desconfianca, vergonha, paixao, raiva, confusao, desespero, alivio | full-body reaction |
| `look` | `target`: actor, prop or `null` | |
| `clip` | `clip`, `dur?`/`until?`, `loop?` | directed: telPhone, telNotice, telLookUp, telWave, telWaveLow, telShame, ninaWave, ninaGasp, ninaLaugh; kit: wave, point, shrug, laugh, cry, facepalm, think, clap, jump, texting… |
| `grab` / `release` | `prop` | |
| `fx` | `fx`, `frames?` | sweat, question, exclaim, scare, shine, hearts, confusion, gloom, blush, tears, wideEyes, impact, squash, dust, speedLines, focusLines, smear, trail |
| `sfx` | `sound`, `volume?`, `bus?` | step, step_light, step_heavy, buzz, ding, whoosh_up, whoosh_down, whoosh_short, swish, plip, scuff, flap, whirr, pop, rustle, wahwah (or a file) |
| `talk` | `until?` | mouth on the narration's real words (character lines only) |
| `grade` | `grade`, `until` | memory, flashback, fantasy, embarrassed, gloom |
| `freeze` | `frames` | hit stop (2–4), keeps sync |

## Camera (`{"at": …, "move": kind, "target": …, "zoom": …}`)

Kinds: `cut`, `punch`, `snap`, `discovery`, `scare`, `comic`, `emotional`, `object`, `reaction`,
`reveal`, `return`, `whip`, `track`. Targets: `"tel.head"`, `"tel.hand"`, `"tel.face"`,
`"tel@footF"` (bone), `"prop:phone"`, `[x, y]`, `{"mix": ["tel.head", "nina.head"], "weights": [0.6, 0.4]}`.
Options: `offset [dx, dy]`, `screen [0–1, 0–1]`, `lag` (frames), `level` (lock y), `frames`.
Also `{"at": …, "pulse": 0.05}`, `{"at": …, "shake": 8}`, `{"at": …, "tilt": 4}`.
Zoom 1 = whole frame; close-up ≈ 3, medium ≈ 2, full ≈ 1.3. A scene without a camera at its start
gets an automatic two-shot.
