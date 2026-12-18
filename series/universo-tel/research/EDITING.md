# Editing study (Stage 3): what the references do, measured

Tool: `research/edit_study.py` (OpenCV, run in a throw-away venv; not a project dependency). For each
pair of consecutive frames of the 8 reference shorts it finds the cuts (histogram jump) and fits a
similarity transform with ORB features + `estimateAffinePartial2D`. The fit gives the scale (zoom),
translation (pan) and residual (shake). Moves are runs of frames that scale the same way. All
numbers are at 30 fps. They are the references' *grammar*: no character, scene or mark is copied.

## Measurements

| What | Value |
|---|---|
| Shot length (median frames) | Vitinho 52–57 (p25 24–31) · Tito 74–84 · Kaiser 88 · stickerando 120 |
| Zoom-ins over 8 %, 147 moves | 3 / **5** / 10 frames (p25 / median / p75), factor **×1.16** median |
| — speed profile | peak speed at ≈ 0.37 of the move; 49 % decelerate (peak in the first third) |
| — overshoot | 39 % of zoom-ins overshoot, median ≈ **2 %**, then settle |
| — hold after | median 1 frame (they land and the shot carries on with the action) |
| — slow pushes | 19 moves of ≥ 16 frames (emotional / tension pushes) |
| — instant punches | 24 one-frame jumps, median ×1.16 (a "snap cut" on the same subject) |
| Zoom-outs, 74 moves | 4 / **6** / 12 frames, factor ×0.865; 24 % overshoot (≈ 2 %); 34 instant |
| Whip frames per clip | 15–62 (directional blur on every whip) |
| Shake frames per clip | 10–116 (heavy in Vitinho: impacts, scares) |

Seen on the contact strips (Vitinho): punch-in on a gesture (2–5 frames, then a hold); transitions
by zooming *through* an object with radial zoom blur (into a poster, into a pupil); whip pans with
directional blur; slow over-the-shoulder pushes; pull-out reveals with radial blur. Reactions get
their own shot (a cut, then a small push); the joke's payoff is a reaction shot, not the event.

## How it maps to the engine (`src/cine/camera.ts`, `src/cine/vfx.ts`)

| Reference grammar | Component / profile |
|---|---|
| Cut, instant punch ×1.16 | `cut`, `punch` |
| Fast zoom-in, 4–8 frames, ≈ 2–3 % overshoot, 2–4 frames settle | `snap` (4 f, 3 %), `object` (6 f, 3 %), `discovery` (7 f, 2 %) |
| Reaction zoom | `reaction` (4 f, 5 %, 3 f settle) |
| Scare | `scare` (3 f, 7 %, + decaying shake) |
| Comic beat | `comic` (5 f, 10 %, a bounce) |
| Slow push (≥ 16 f) | `emotional` (20 f, sine, no overshoot) |
| Pull-out reveal | `reveal` (9–10 f, falls 2 % short and settles) |
| Return to the previous framing | `return` (7 f) |
| Whip pan with blur | `whip` (6 f, ease in-out, post directional blur) |
| Following a subject | `track` (critically damped lag, frames) |
| Impact pulse / hit stop / local shake | `pulse`, freeze map in `plan.times`, `shake` |
| Radial blur on fast zooms, directional on pans | post ops computed from the camera's own motion (`render.ts`, ImageMagick) — only while the camera moves, never on holds |

Rules kept: a move lands and the shot carries on (hold ≈ 1 f, then the action); never the same
move twice in a row; reactions get a cut; blur only on camera moves; effects attached to what
causes them. Shot lengths of the preview: 24–76 frames (the Vitinho range).

## Frame study at 0.1 s (Stage 3.5, Vitinho clips available in the session)

Only the two Vitinho clips provided were analysed frame by frame; Tito and Kaiser were not re-studied.
- Shots last 0.4–1.2 s, and every shot has an action inside it (blink, entrance, gesture, fall).
- Transitions: 1–2 frame whip/zoom-blur; a white radial ring flashes on impacts.
- Extreme inserts on a graphic background (an eye) and graphic badges (a timer) explain a beat.
- Giant foreground objects; physical gags the narration never mentions (a running gag).
- Crowds of extras walk past; the camera drifts or dollies out slowly inside a shot.
- Captions: 2 words, one highlighted in yellow.
Applied in preview v2: a change every 0.3–1.2 s, object follows (ring, bouquet, charger, counter),
reaction cuts motivated by looks, 3-frame freeze on the sneeze, background gags (padre walks off,
photographer keeps shooting, mother faints).
