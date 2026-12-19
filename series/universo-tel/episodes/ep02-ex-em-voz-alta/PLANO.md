# EP02 — "Nessa cidade, tudo que tu pensa da tua ex sai em voz alta" — production plan

Clock: the director's narration from Lovable "Narrações de Animação" (free credits, 4.6 credits used,
same narrator voice as EP01, distinct character voices), `narracao.mp3` 2:42.11 + `narracao.srt`
(52 cues = `falas.txt` / `texto.txt`). The narration came out 42 s longer than the 1:40–2:00 target;
per the brief the voices were NOT sped up — the picture follows the audio.

Director's decisions (EP02): Bia and Júlia keep their approved EP01 looks (not the brief's new
descriptions); Roberto is clearly different from Jorge (tall, thin, grey side parting, goatee, wine shirt).

| Scene | Cues | Set | Beat |
|---|---|---|---|
| s01 | c1–c2 | restaurante | hook from frame 1: dinner, Bia twirls pasta, Tel tastes, thought bubble with Júlia, eyes go wide |
| s02 | c3–c4 | restaurante | the line slips out, record scratch (music stops), fork drops, waiter freezes, next table stares, "Quem é Júlia?!" |
| s03 | c5–c6 | restaurante | Tel covers his mouth, Bia judges, shame |
| s04–s05 | c7–c10 | quarto (flashback grade) | photos deleted, contact blocked, song skipped; eyes closed → Júlia in the bubble |
| s06 | c11–c13 | restaurante (dusk) | anniversary dinner: "A Vanessa…", wife's slow suspicious look |
| s07 | c14–c15 | igreja | the groom at the "sim": "Eu queria que fosse a Camila." bouquet drops, guests gasp |
| s08 | c16–c17 | igreja | the priest looks up, love-struck, blushes; old lady reacts, bell |
| s09–s10 | c18–c22 | praça | PROIBIDO PENSAR NA EX sign, people humming past; inspector: two fines |
| s11 | c23–c24 | praça | Júlia gets the idea |
| s12–s14 | c25–c28 | mercado / academia / banco | cart + peeking Júlia; treadmill side by side; bank queue: "Meu Deus…" "Obrigada, eu sei." |
| s15–s16 | c29–c33 | praça | 7×7, football, cake in the bubble → "Sete vezes oito… Júlia." hands to the head |
| s17–s19 | c34–c45 | praça at dusk, bench (piano) | the question, head down, the confession, Bia softens, the discovery: the bubble fades, nothing comes out, fingertips to the lips |
| s20 | c46–c47 | praça at night | thinking of Bia, the message and the reply on a full-screen chat |
| s21–s22 | c48–c52 | sala | mom and Roberto on the sofa: "O Jorge beijava bem melhor." glass breaks, "QUÊ?!", "MÃE?!" hard cut |

New reusable modules (permanent, engine untouched):
- `src/interiors3.ts`: `gym` (treadmills), `bank` (teller windows, ticket display, queue ropes),
  `livingRoom` (door, sofa behind + coffee table in front so seated rigs read as sitting), `aisle`
  (supermarket, end-cap gondola to hide behind). Sets `academia`, `banco`, `sala`, `mercado`.
- `src/objects2.ts`: `thought` (julia / bia / sete / bola / bolo / vazio), `multa`, `sign`, `chat`
  (full-screen generic message UI), `glass` (drops), `cart`, `bench` (seen from behind).
- `src/acting/clips4.ts`: `coverMouth`, `touchMouth`, `headDown` (clips `coverMouth`, `touchMouth`, `headDown`).
- `src/looks.ts`: guests `roberto`, `marido`, `esposa`, `fiscal`, `multado`.
- `src/cine/vfx.ts` GRADES `dusk`, `night`; `tools/sfx3.py` (record_scratch, glass_break, stamp,
  cash, murmur, vibrate, fork_drop, heartbeat, bubble_pop, treadmill, church_bell); `tools/musiclib.py`
  bed `piano` (both tools accept names to write only those files).
- grips: `multa` (level), `glass` (upright), `cart`.

Render (Turbo V4.1, 1080×1920, 30 fps, 4863 frames): 19 min 46 s the first pass (0.233 s/frame);
the QA pass re-rendered everything (shared code changed, so the frame cache key changed) in 19 min 42 s.
QA audit: 15 findings on the first render → 0 errors after the fixes (fork hidden once it falls behind
the table, reactions moved into frame, walkers kept in frame, cart no longer lifted by a reaction).
The audit now ignores props faded out by their opacity track.
Deliverables: out/ep02-ex-em-voz-alta-1080.mp4, narracao.mp3 (separate narration), narracao.srt (52
narration cues), legendas_dinamicas.srt (the 129 on-screen caption blocks, ≤ 4 words).

## v2 (director's notes)

Automatic Vitinho pacing (max shot 1.2 s, cuts on every reaction), the real Júlia/Bia rig inside the thought bubbles,
women never shown in near-profile (no one-eyed faces), new filled sets `rua` (day/night) and `parque`, Júlia's
kitchen, more extras. Full render: 10 min 31 s (4863 frames, warm pool); fix pass: 2 min 30 s. QA: 0 errors.
