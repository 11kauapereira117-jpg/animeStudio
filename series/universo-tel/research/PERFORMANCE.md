# Performance Engine V4 ("Universo TEL Turbo") — measurements

Machine: the session container (4 cores, 16 GB). All numbers are wall-clock measurements on EP01
preview v2 (17.85 s, 536 frames, 4 scenes: church with 9 characters + camera blur + sneeze FX,
kitchen with 2, square with memory grade + walk, kitchen montage). Engine A is untouched
(`--engine legacy`); engine B is the default.

## Root causes (measured per operation, church frame, 720 px)

| Operation | A | B | Why |
|---|---|---|---|
| resvg rasterization | 39 900 ms | 225 ms | A pads every opacity/clip layer with a 2 000 000-unit rect: resvg made 481 canvas-size layers (457 of them shapes with `opacity`, 23 mouth/window clips). B folds a shape's opacity into fill-/stroke-opacity and pads with 1.5 px on the canvas next to the drawing. |
| depth blur of a set layer (square) | 1 050 ms | ~200 ms | filter region cut to canvas + 3σ |
| camera post blur (ImageMagick, 51 of 284 church frames) | 4 400 ms | 130–440 ms | in memory on the RGBA (zoom: 6 bilinear copies; motion: 3 running means ≈ Gaussian). PSNR vs ImageMagick 42–50 dB |
| captions | ~0.1 s/frame, 1 process | in the workers, cached per distinct caption | |
| building the cast (every command) | 44–47 s | 1.5 s | disk cache keyed by look + source hash |
| evaluateScene (engine rig, pose3d/solid) | 130–600 ms | same | now the main cost; lives in packages/ (not changed: engine preserved) |
| PNG encode / disk write | 20–35 ms / ~1 ms | same | kept: PNGs are the checkpoints and allow re-captioning without redraw |
| frameToSVG / guard / SVG parse | 2–10 ms | same | negligible |

Tested and rejected: smaller big pads (no effect, cost is the layer not the pad); motion blur by
rotate + separable blur (22 dB vs ImageMagick: not equivalent); 6 workers (slower than 4 on 4 cores).

## Results

| | A (legacy) | B (turbo) |
|---|---|---|
| preview v2, 720p, full render | ~85 min | **146 s** (12 s of video ≈ 98 s) |
| final 1080×1920, full render | — (est. > 3 h) | **186 s** |
| benchmark 90 representative frames, 720p, 4 workers | — | 24.3 s, **0.27 s/frame**, peak 831 MB/worker |
| workers 2 / 3 / 4 / 6 | | 0.315 / 0.265 / 0.27 / 0.336 s/frame |
| 2-minute episode (3 600 frames), projection | 9–13 h | **~16 min preview, ~21 min final** |

## Visual equivalence (536 frames, A vs B, PSNR)
- kitchen s02: median 63.5 dB; montage s04: median 57.8 dB (identical to the eye);
- church s01: median 34 dB — B draws the stained-glass panes A dropped (resvg layer bug in A;
  Chromium agrees with B);
- square s03: 17 dB — B applies the memory grade (multiply) that A dropped (A moved `opacity` off
  the element and left `mix-blend-mode` blending with nothing; Chromium agrees with B, 46.7 dB).
- Safety: `npx tsx src/perf/selftest.ts` (16 checks: every case that makes resvg panic renders).

## Remaining bottleneck
evaluateScene (the 3D rig solve in packages/rigid/core: pose3d, solid, createPoseState) — ~60 % of
a frame now, ~5 s warm-up per worker and scene. Caching static sets and unchanged characters only
pays once this is addressed; it needs an engine change (packages/), to be done with tests after
the director's approval.

## Commands
`render --mode draft|preview|final` (360 px, half the frames drawn, no camera blur / 720 / 1080),
`--engine legacy` for A, `--tag x` for a separate output folder, `--only s01,s03` for changed scenes.
Changing narration, music or captions re-mixes and re-encodes without redrawing frames.
