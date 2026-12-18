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

Needs ImageMagick `convert` for the boards (present in the cloud container). Raster is
`@resvg/resvg-js` through `Rasterizer` from `@anime-studio/cli` (no `rsvg-convert` needed).

## Status

- Stage 1 (audit, references, proposals A/B/C): delivered. The director asked for a hybrid of B and C.
- Stage 2 (proposal D + motion/acting + 8 s test): delivered (commit e59be80).
- **Proposal D is APPROVED** as the visual identity of the series (director, start of Stage 3).
- Stage 3 (cinematic direction, dynamic editing, VFX, 10 s preview with SFX): **delivered, awaiting
  the director's review**. Next: no full episode until the director approves Stage 3.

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
