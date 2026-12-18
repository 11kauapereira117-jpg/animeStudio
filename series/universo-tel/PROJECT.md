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
| `series/universo-tel/deliverables/` | PNGs delivered to the director |
| `series/universo-tel/research/` | Reference study (frames/contact sheets are NOT committed; see REFERENCES.md) |
| `packages/*` | The engine (core, rigid, kit, director, lipsync, remotion, cli…) — preserved, unchanged in Stage 1 |

## Commands (run from `series/universo-tel/`)

```bash
pnpm install                       # once, at the repo root
npx tsx src/boards.ts              # all deliverables (≈6–8 min, resvg raster)
npx tsx src/poses.ts B             # one pose sheet       -> out/poses-B.png
npx tsx src/scene.ts C             # one 9:16 test frame  -> out/scene-C.png
npx tsx src/turnaround.ts tel A 2.2  # head close-up turnaround (zoom 2.2)
```

Needs ImageMagick `convert` for the boards (present in the cloud container). Raster is
`@resvg/resvg-js` through `Rasterizer` from `@anime-studio/cli` (no `rsvg-convert` needed).

## Status

- Stage 1 (audit, references, visual identity proposals): **delivered, awaiting the director's choice**.
- No style is approved. Do not mark any as approved until the director picks one.
- Next: Stage 2 — body movement and acting, only after the choice.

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
