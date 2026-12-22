# CLAUDE.md — read first

animeStudio 2D engine (pnpm monorepo, TypeScript) + series **Universo TEL** (vertical 9:16 shorts).
Read `series/universo-tel/PROJECT.md`, `STYLE_GUIDE.md` (proposal D approved), `CHARACTER_GUIDE.md`.
Answer the director in pt-BR; code and docs in English. Original characters only, free tools only,
no paid API/credits. Narration from the director's Lovable project "Narrações de Animação" (free credits); when it has no credits, Kokoro (free, local) voice pm_alex via the episode's narra.py (approved for EP10).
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

## 4b. Permanent rules (approved by the director)
- Pacote 1 ON by default: depth of field; full sets with foreground props moving in parallax; an object-gag close
  every ~8 s with its own colour per gag type; gaze goes to whoever speaks; camera never repeats type+angle twice
  in a row; palette per scene (warm at the start, cold on sadness).
- Flags `EP_DOF`, `EP_DRESS`, `EP_GAGS`, `EP_FACES`, `EP_VARIETY` (=0 turns one off) — only for previews.
- Hook in the first 3 s; every video at least 1 min long.
- Every script hides easter eggs in the background, listed in `episodes/<id>/easter_eggs.md`.
- Workflow: the director sends only the script and the narration. Read the rules, then choose sets, characters,
  camera and gags yourself; test 10 s in `--mode fast`, show the contact sheet, and render the full episode only
  after the director says "aprovado".
- Cost: ~26 min render per video minute (fast, 2 cores).

## 5. Available
Sets: praca praca_d igreja cozinha restaurante loja quarto prefeitura academia banco sala mercado rua casa
parque escola cafe escritorio feira casaAvo padaria pizzaria cinema fantasia; perspective: ruaP padariaP.
Characters: tel nina otavio lucas julia julia5 mae mae5 maeVamp padeiro padeiro5 professora professora5 rei
antonio avo bia douglas roberto empresario esposa marido noiva noivo exNoiva sogra pai menino liaKid namorada
namorado prefeito padre fiscal fotografo garcom lanterninha senhor senhora multado carente colegaA–D
maeBanho maeEmp maeMenino maeNamorado maeNoiva cachorro gato + 72 extras (extraNN).

## 4c. Studio rules (permanent, approved by the director)
1. Approved library: every character, hair, prop and set the director approves goes to `series/universo-tel/library/` and is NEVER redrawn. A new episode only creates what the library lacks.
2. New asset = isolated test: before using a new asset, render a sheet of it alone (front, side, 3 poses) and wait for approval.
3. Two-round limit: if an asset or scene is not good after 2 tries, STOP, say what is blocking, and propose a simpler version (silhouette, close-up, less detail). Never a third identical try.
4. Check before showing: open every frame and list problems (overlap, edge cuts, labels inside art, covered characters). Show only when the list is empty, or when the director asks.
5. Never touch approved work while fixing something else. One change at a time.
6. Before any full render, show the 10 s hook and wait for "aprovado".
7. At most 2 new elements per episode; everything else comes from `library/`. If more than 2 are needed, ask the director first.

## 4d. ZERO BUG (director, applies to every episode from now on)
Goal: clean videos with no visual error; if a scene is not clean, CUT or SIMPLIFY it, never force it.
1. Only the approved library (characters, sets). Nothing new mid-episode.
2. At most 2 characters per scene. No crowds.
3. Allowed motion: walk, turn head, talk, blink, simple arm gesture, slow camera push/pull.
4. Forbidden: lifting/carrying big objects, fights, sitting down/standing up, objects held in hands without a test.
5. Both eyes always visible (hair never covers an eye).
6. Nothing cut at the frame edge; characters always big enough to read the face.
7. Captions never over a face.
8. Before showing: check every frame, list problems, fix 1 round; if still wrong, cut the scene.
9. 10 s test of the episode first; full render only after approval. 10. Never touch approved work.

## 4e. Safety net (before ANY render)
`npx tsx src/qa/check.ts episodes/<id>` must exit 0 (face safe area, caption on face, both eyes, prop grip, edge cut,
static >4 s, same shot twice, approved poses `library/poses.json`, library hash lock `library/lock.json`).
After the director approves a library change: `npx tsx src/qa/check.ts --relock`.
