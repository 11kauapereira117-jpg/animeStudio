# CLAUDE.md — read first

animeStudio 2D engine (pnpm monorepo, TypeScript) + series **Universo TEL** (vertical 9:16 shorts).
Read `series/universo-tel/PROJECT.md`, `STYLE_GUIDE.md` (proposal D approved), `CHARACTER_GUIDE.md`.
Answer the director in pt-BR; code and docs in English. Original characters only, free tools only,
no paid API/credits. Narration only from the director's Lovable project "Narrações de Animação" (free credits).
Series code in `series/universo-tel/`; touch `packages/*` only for real engine fixes, with tests.
LOOK at every rendered PNG/frame before reporting. Never render a full episode unless asked.

## 1. Render (fast mode, 720×1280 @ 24 fps, 2 cores)
    cd series/universo-tel
    npx tsx src/episode/cli.ts episodes/<id> check
    npx tsx src/episode/cli.ts episodes/<id> render --mode fast --workers 2   # add --only s01,s02 for parts
Stills: `EP_FPS=24 npx tsx src/episode/cli.ts episodes/<id> stills 1.5,7`. QA: `npx tsx src/qa/audit.ts episodes/<id>`.

## 2. Input — `series/universo-tel/episodes/<id>/`
`roteiro.json` (format: `src/episode/script.ts`; usually written by a `gen.py` there), `narracao.mp3`,
`narracao.srt`, `palavras.json` (word times). The narration is the clock.

## 3. Output
`series/universo-tel/out/episodes/<id>/<id>.mp4` (+ `mix.wav`, `shots/`, `qa/`). Previews: `out/previews/`.

## 4. Fixed rules
- Camera: perspective worlds (`src/cine/persp.ts`, scene field `persp`): camera [t,x,z,h,horizon], dolly/crane,
  scale 1/distance, vanishing point; the 2D camera stays at [540,960] zoom 1. Big foreground object in every wide shot.
- Shots 1.5–2.5 s; never the same type+angle twice; ≤35% frontal; back views/silhouettes only on wide shots, rim-lit.
- Hook: first frame already has action (extreme close), cut to the hero moving within 1.0–1.5 s; narration from 0 s.
- Caras e bocas (`src/acting/takes.ts`): each joke/turn gets an exaggerated close within 0.3 s, 6–8% push-in,
  `react` take + `fx flash2` (2 impact frames) + `syn_pop`.
- Sound: library `assets/sfx/syn_*` (`npx tsx src/audio/synth.ts`). Voice always on top; music low and ducked
  (`duck` 0.25); ambience per place; at most one effect every 2–3 s.
- Git: commit/push only to the session branch; no PRs; no model ids in commits.

## 4b. Visual look (Pacote 1, approved — on by default)
Depth of field (`EP_DOF`), set dressing + light tone ≤15% (`EP_DRESS`, cine/dressing.ts), object-gag insert every ~8 s
(`EP_GAGS`, acting/takes.ts), faces react to ?/!/... + gaze to speaker + ≤35% frontal (`EP_FACES`, episode/autoact.ts),
camera variety + mood palette (`EP_VARIETY`, cine/variety.ts). Turn one off with `EP_X=0` or scene field `false`.
Cost: ~26 min render per video minute (fast, 2 cores). Preview = `--only s01,s02` → `out/previews/`.

## 5. Available
Sets: praca praca_d igreja cozinha restaurante loja quarto prefeitura academia banco sala mercado rua casa
parque escola cafe escritorio feira casaAvo padaria pizzaria cinema fantasia; perspective: ruaP padariaP.
Characters: tel nina otavio lucas julia julia5 mae mae5 maeVamp padeiro padeiro5 professora professora5 rei
antonio avo bia douglas roberto empresario esposa marido noiva noivo exNoiva sogra pai menino liaKid namorada
namorado prefeito padre fiscal fotografo garcom lanterninha senhor senhora multado carente colegaA–D
maeBanho maeEmp maeMenino maeNamorado maeNoiva cachorro gato + 72 extras (extraNN).
