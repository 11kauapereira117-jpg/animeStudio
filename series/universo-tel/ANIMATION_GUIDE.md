# Universo TEL — ANIMATION GUIDE

What the reference videos teach about motion, acting and editing, translated into engine terms.
Stage 1 recorded these principles; Stage 2 implemented them (see "Stage 2 toolkit" at the end).
Full reference notes: `research/REFERENCES.md`.

## Motion (observed at 0.1–0.25 s per frame)

- **Limited animation with strong holds.** Poses hold 4–8 frames (0.13–0.27 s), then snap to the
  next with 1–3 in-betweens and a strong ease-out. Talking characters barely move: a head nod, a
  brow change, an arm lift over ~0.25 s, then hold. → engine: `pose`/`play` with short `fadeIn`
  (0.08–0.15 s), clips keyed on twos (`timing`), `hold` keys.
- **Smears and motion blur on fast actions** (a hand pulled away, a glove torn off: 1–2 blurred
  frames, then the new pose). → engine: smears/afterimages on demand, directional blur in VFX.
- **Walks are simple and readable**: 4–6 frames per step, legs as straight-ish segments, light
  bob, arms counter-swing; often shown wide and short (≤ 1.5 s) or cut away. → kit `walk` clip with
  `stride` (planted feet); personality walks `sneak strut tired march`.
- **Faces carry the acting**: eye size changes (surprise = eyes pop bigger, pupils shrink), brows
  tilt, sweat drops, blush, small mouth that opens big only on peaks. → `emotion`, `faceFx`
  (`sweat blush tears`), `jaw` gape, `proportions: chibi` pop for comic beats.
- **Rubber limb gags** (Tito): an arm stretching across the frame for comedy. → IK `reach` beyond
  length + hose limbs/stretch (use sparingly; not the default physics).
- **Object interaction is shown in inserts** (close-up of the hand + object) more than in wide
  shots. → design props with `grab` fits and cut to a hand close-up when it matters.

## Camera and editing

- **Shot length 0.4–2.5 s**, a cut on almost every caption phrase; rarely a shot over 3 s.
- **Push-ins** (slow zoom 100→110 % over the shot) on almost every static shot; **punch-ins**
  (instant 130–200 % zoom) on emotional words; inserts on objects (coin, phone, watch, hand).
- **Whip/blur transitions** between places; **flash-back grading** (desaturated/grey or sepia
  with vignette and spotlight) for memories.
- **Depth**: blurred foreground/background (bokeh) and fog behind the actor in the more polished
  channels; parallax pans across boards/walls.
- **Captions**: centred, 1–3 words at a time, bold rounded sans with dark outline, the key word in
  yellow; sit in the lower-middle third, never over faces.
- Hook in the first second: a close-up face with a strong expression or a striking object.

## Engine mapping (for Stage 2+)

| Need | Engine feature |
|---|---|
| Holds + snaps, twos | clip `timing`, `pose` with `duration`, held keys |
| Secondary motion | springs on forearms, head, hair, ponytail (`physics`) |
| Walk / run / sneak | kit clips with `stride` + `walkTo` |
| Look / eyes | `lookAt`, `look` aim control (pupils independent) |
| Expressions | `emotion` blend weights, `faceFx`, `jaw` |
| Lip sync | `say` + `@anime-studio/lipsync` (Rhubarb/TTS cues) |
| Object interaction | `grab`/`release`/`put` with `holdFit`, `boxFit`, `holdBoth` |
| Camera | scene `camera` tracks (x, y, zoom, rotation), `shake`, transitions in sequences |
| Render | `toon video` (resvg + ffmpeg) or `@anime-studio/remotion` + `apps/video` |

## Stage 2 toolkit (how acting is authored now)

- **Frame-keyed acting clips** (`src/acting/author.ts`): keys on frame numbers at 30 fps, each hand
  key a *place* in body space (or a named hand pose) solved to arm angles with `reach3d` in the
  body/head pose of that frame — so arms arc, lead and trail instead of interpolating angles blindly.
  Holds of 4–8 frames, 2–3 frame snaps, `backOut` overshoots, delays between body parts.
- **Walks without sliding**: `walkTo` with `plant: true` (engine) — the clip's time follows the
  distance over the speed-up/slow-down ramps and starts/ends on the passing pose with whole steps;
  `plantSteps` (series) makes the landing foot still in the world before it touches down.
- **Stumble** (`src/acting/stumble.ts`): choreographed in world space — the toe caught at the kerb,
  the back foot swung over it, arms windmilling, the root moved frame by frame from the feet.
  Hands never cross the face (flails go ahead of it in 3/4 view).
- **Props** follow the hand by `grab`; a thrown prop is released into a keyed flight
  (parabola + spin) and caught by `grab` at the planned frame.
- **Automatic QA** (`src/qa8s.ts`): foot contact (≤ 1 px/frame while planted over 3-frame
  windows), sinking, stumble foot error vs plan, prop-to-hand distance, joint screen speed (pops),
  knee extension, placement continuity.
