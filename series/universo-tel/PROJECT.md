# Universo TEL — PROJECT

Vertical (9:16) animated story shorts for TikTok, YouTube Shorts and Facebook Reels, made with the
**animeStudio** engine that lives in this repository (TypeScript, deterministic `pose = f(doc, t)`,
SVG out, Remotion integration). Another assistant writes trends, scripts and narrative direction;
this workspace owns the engine, characters, animation, sets, camera, editing, VFX and rendering.

## Where things are

| Path | What |
|---|---|
| `series/universo-tel/` | Everything specific to the series (never put series content in `packages/kit`) |
| `series/universo-tel/src/looks.ts` | The cast: Tel, Nina, Seu Otávio (identity, signature, prop) |
| `series/universo-tel/src/proposals.ts` | The three visual proposals A/B/C (style + anatomy tuning) |
| `series/universo-tel/src/build.ts` | `buildCharacter(id, proposal)` → ToonDoc; `addHairStreak` (Tel's blue lock) |
| `series/universo-tel/src/sets.ts` | `praca(proposal)` — the square drawn three ways, 1080×1920 |
| `series/universo-tel/src/props.ts` | Hand props (phone, book, mug) with `grab` fits |
| `series/universo-tel/src/poses.ts` / `scene.ts` / `turnaround.ts` | Pose sheet, 9:16 test frame, turnaround |
| `series/universo-tel/src/boards.ts` | Renders every Stage 1 deliverable into `deliverables/` |
| `series/universo-tel/src/boardD.ts` | Proposal D board (`deliverables/proposta-D.png`) |
| `series/universo-tel/src/acting/` | Stage 2 acting kit: `author.ts` (frame-keyed clips solved with `reach3d`), `hands.ts` (12 hand poses), `emotions.ts` (10 reactions), `clips.ts` (directed clips), `stumble.ts` (world-space trip choreography), `walk.ts` (`plantSteps`: no skid at heel strike), `sheets.ts` (hand/emotion sheets) |
| `series/universo-tel/src/setD.ts` | `panoramaD` — the square in style D with a raised kerb, parallax layers |
| `series/universo-tel/src/test8s.ts` / `video.ts` / `qa8s.ts` | The 8 s test: scene build (3 passes), parallel render + ffmpeg, automatic QA |
| `series/universo-tel/src/cine/` | Stage 3 camera and VFX library: `camera.ts` (CameraDirector: FocusTarget, cut/punch/snap/reaction/object/scare/comic/emotional/reveal/return/whip/track, shake, pulse, tilt, post blur), `vfx.ts` (movement / reaction / impact / narrative effects), `render.ts` (time map for freezes, post blur, audio mux), `sheet.ts` (VFX sheet) |
| `series/universo-tel/src/acting/stumble2.ts` | The Stage 3 trip (phone path ahead of the face, catch with weight, shame beat) |
| `series/universo-tel/src/setD2.ts` | The square with more life and depth (people, flowers, drifting clouds, sky blur) |
| `series/universo-tel/src/test10s.ts` / `qa10s.ts` | The 10 s preview (4 build passes + camera) and its QA over every frame (+ sound events) |
| `series/universo-tel/research/sfx10s.py` / `EDITING.md` | Locally synthesised SFX mix (numpy); the measured editing grammar |
| `series/universo-tel/src/acting/clips3.ts` | Stage 3 directed clips moved out of the preview (`telWaveHigh`, `telShame`) so episodes reuse them |
| `series/universo-tel/src/episode/` | **Episode intake pipeline** (consolidation after Stage 3): `script.ts` (roteiro.json format), `timing.ts` (SRT import, word times, TimeRef: `c12`, `c12:3`, `w40`, scene ids), `build.ts` (script → one engine scene per script scene, registries of sets/clips/reactions/FX, validator), `captions.ts` (2–4-word dynamic captions, Inter Black, outline, yellow word, face-aware placement), `audio.ts` (buses narration/music/ambience/sfx/edit, narration-driven ducking), `render.ts` (segmented render, frame cache, checkpoints, resume), `cli.ts`, `selftest.ts`, `fontmetrics.ts` |
| `series/universo-tel/src/lib/` | One-import kit for episodes: `Cast`, `Sets`, `Acting`, `Cine`, `Episode` |
| `series/universo-tel/episodes/` | One folder per episode delivered by the director (`roteiro.json`, `narracao.mp3/wav`, `narracao.srt`, optional `palavras.json`, music); `_exemplo/` is the format template |
| `series/universo-tel/assets/` | `fonts/Inter-Black.otf` (OFL-1.1, licence alongside) for captions; `sfx/*.wav` the synthesised SFX library (`tools/sfxlib.py`) |
| `series/universo-tel/tools/sfxlib.py` | Writes the SFX library from the Stage 3 synth (numpy only) |
| `series/universo-tel/deliverables/` | PNGs and MP4s delivered to the director |
| `series/universo-tel/research/` | Reference study (frames/contact sheets are NOT committed; see REFERENCES.md) |
| `packages/*` | The engine (core, rigid, kit, director, lipsync, remotion, cli…) — unchanged in Stage 1; Stage 2 added opt-in, backward-compatible options with tests (see CHANGELOG) |

## Commands (run from `series/universo-tel/`)

```bash
pnpm install                       # once, at the repo root
npx tsx src/boards.ts              # all deliverables (≈6–8 min, resvg raster)
npx tsx src/poses.ts B             # one pose sheet       -> out/poses-B.png
npx tsx src/scene.ts C             # one 9:16 test frame  -> out/scene-C.png
npx tsx src/turnaround.ts tel A 2.2  # head close-up turnaround (zoom 2.2)
npx tsx src/poses.ts D             # proposal D pose sheet
npx tsx src/acting/sheets.ts hands tel     # hand poses   -> out/hands-tel-D.png
npx tsx src/acting/sheets.ts emotions tel  # 10 reactions -> out/emotions-tel-D.png
npx tsx src/test8s.ts              # builds out/test8s/{scene,characters,plan}.json
npx tsx src/test8s.ts 60,150       # + check stills of those frames
npx tsx src/qa8s.ts                # automatic QA of the 240 frames -> out/test8s/qa.txt
npx tsx src/video.ts               # 240 frames 720x1280 + ffmpeg -> deliverables/teste-8s-D.mp4 (~15 min, 4 CPUs)
npx tsx src/video.ts sheet 0 236 8 6  # contact sheet of the render
npx tsx src/boardD.ts              # deliverables/proposta-D.png
# Stage 3
npx tsx src/cine/sheet.ts          # VFX sheet -> out/vfx-D.png
npx tsx src/test10s.ts             # builds out/test10s/{scene,characters,plan}.json + check stills
npx tsx src/qa10s.ts               # QA of every frame -> out/test10s/qa.txt, events.json (sound sync)
python3 research/sfx10s.py         # SFX mix -> out/test10s/mix.wav (numpy only)
npx tsx src/cine/render.ts test10s 720 4   # 300 frames + post blur + audio -> deliverables/teste-10s-D.mp4
npx tsx src/cine/render.ts test10s sheet 0 299 6 10   # contact sheet
```

### Episodes (from the consolidation after Stage 3)

```bash
python3 tools/sfxlib.py                                   # (re)write assets/sfx/*.wav
npx tsx src/episode/selftest.ts                           # timing + captions self-test
npx tsx src/episode/cli.ts episodes/<id> check            # validate the script against the narration
npx tsx src/episode/cli.ts episodes/<id> audio            # mix -> out/episodes/<id>/mix.wav + stems per bus
npx tsx src/episode/cli.ts episodes/<id> stills 2.5,7.1   # check frames with captions at those seconds
npx tsx src/episode/cli.ts episodes/<id> render --width 1080 --workers 4   # resumable; --only s01,s03
```

Output: `out/episodes/<id>/<id>.mp4` (segments in `seg-<scene>/`, cache kept between runs).

Needs ImageMagick `convert` for the boards (present in the cloud container). Raster is
`@resvg/resvg-js` through `Rasterizer` from `@anime-studio/cli` (no `rsvg-convert` needed).

## EP01 in progress — `episodes/ep01-espirro/` (PLANO.md, texto.txt, roteiro.json c1–c6)
- Waiting for the director's narration (MP3/WAV). Then: `npx tsx src/episode/align.ts episodes/ep01-espirro`
  (if no matching SRT), `check`, `stills`, and a 15 s preview at 720×1280 for approval.

## Status

- Stage 1 (audit, references, proposals A/B/C): delivered. The director asked for a hybrid of B and C.
- Stage 2 (proposal D + motion/acting + 8 s test): delivered (commit e59be80).
- **Proposal D is APPROVED** as the visual identity of the series (director, start of Stage 3).
- Stage 3 (cinematic direction, dynamic editing, VFX, 10 s preview with SFX): delivered (commit
  d5b3d3c, local backup tag `universo-tel-etapa3`) and **APPROVED by the director**: proposal D, the
  camera system (CameraDirector), the VFX library and the Stage 3 animation direction are the
  official base of the series. Preserve them; improve on top, never replace.
- Engine consolidation (after Stage 3): the episode intake pipeline (`src/episode/`) — external
  script, external narration (MP3/WAV) as the master clock, SRT import, dynamic captions, audio
  buses with ducking, segmented resumable render. **Waiting for the first script and its narration.**

## Episode input — what the director delivers

One folder `episodes/<id>/`:

| File | Required | What |
|---|---|---|
| `roteiro.json` | yes | The script in the `src/episode/script.ts` format (template: `episodes/_exemplo/roteiro.json`) |
| `narracao.mp3` or `.wav` | yes | The external narration. It is the clock: the picture is timed to it, never stretched |
| `narracao.srt` | yes | Subtitles with the narration's real times (they drive the captions and the script's `c12` times) |
| `palavras.json` | no | Word times `[{"word","start","end"}]` (e.g. Whisper); without it words are spread over the voiced parts of each subtitle |
| `musica.mp3` … | no | Music / ambience named in the script; music ducks under the narration automatically |

Script times are references to the narration: `"c4"` (subtitle 4 starts), `"c4.end"`, `"c4:3"`
(3rd word of subtitle 4), `"w37"`, `"s02.end"`, `"+1.2"` (inside a scene), `"0:12.5"`, any ± seconds.

## Engine audit (Stage 1)

animeStudio 0.5.1, pnpm monorepo, MIT. Reusable as-is:

- `@anime-studio/core` — document format, scene evaluation, camera, props, script actions, SVG output.
- `@anime-studio/rigid` — rigid/physics baking (`prepareScene`).
- `@anime-studio/kit` — `cartoonCharacter(look, opts)`: 2.5D human rig, 12 drawn views, 2-bone IK
  arms/legs, springs (secondary motion), 25 emotions, visemes, ~45 clips (walk, run, sneak, wave,
  point, drink, texting, read, carry, scared, jump, punch…), anchors (hand, handB, head, mouth…),
  editable anatomy (`styledAnatomy` / `checkAnatomy`), styles (modern, painted, flat, anime, custom).
- `@anime-studio/director` — high-level script DSL; `@anime-studio/lipsync` — Rhubarb/TTS cues.
- `@anime-studio/remotion` — `<ToonScene>` etc. for Remotion 4.0.548; `apps/video` Remotion app.
- `@anime-studio/cli` — `toon` CLI, resvg rasterizer, ffmpeg video export.
- Agent skills in `skills/` (characters, animation, sets, script) — read before working in an area.

Known issues found: `rsvg-convert` is not installed in the container (skills' examples call it; use
`Rasterizer` instead); a full board render is CPU-heavy (each scene evaluation builds all 12 views);
the kit's default figures read lanky with stick limbs for this series → corrected per proposal through
anatomy (never by editing kit drawing code).

## Engine notes (V3.1)
- `episodes/<id>/extras.ts` may export `cast` (episode-local characters, same shape as CAST entries) besides sets/objects/grades.
- Cartoon faces have a `nose` anchor: props with `heldBy` + `anchor: "nose"` ride the face (EP08 wooden nose).
- Re-render only changed shots with `--only`; preview mode = 720x1280 @ episode fps (30).
