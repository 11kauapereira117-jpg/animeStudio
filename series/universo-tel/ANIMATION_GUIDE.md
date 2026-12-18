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

## Stage 3 — camera, editing and VFX library (`src/cine/`) — APPROVED

The director approved this direction as the official base (consolidation after Stage 3): new
episodes use these profiles, effects and acting rules; improvements are added on top of them.

Measured grammar in `research/EDITING.md`. Use it like this:

- **Write shots as moves on frame numbers** with `CameraDirector` (`camera.ts`). Each move frames a
  `FocusTarget` resolved on the compiled scene (an actor anchor: head / hand / mouth…, a bone: footF,
  a prop, a point, or a weighted `mix`), at a zoom and a screen position, with a lag when tracking.
  Build the scene without camera, `resolver(c)` → `director.evaluate(n)` → `cameraTracks()` +
  `post` ops. Deterministic, no fixed coordinates for anything that moves.
- **Profiles** (30 fps): `snap` 4 f / 3 %, `object` 6 f / 3 %, `discovery` 7 f / 2 %, `reaction`
  4 f / 5 %, `scare` 3 f / 7 % + shake, `comic` 5 f / 10 % + bounce, `emotional` 20 f sine,
  `reveal` 9 f out, `return` 7 f, `whip` 6 f in-out + blur, `track`, `cut`, `punch`. Override any
  value per move (`{ frames, shape, … }`). Do not repeat the same move twice in a row.
- **Hit stop**: repeat a scene time in `plan.times` (2–4 frames on an impact); SFX and later
  beats are placed in output frames (`beatsOut`).
- **Blur** comes only from the camera's own motion (radial on fast zooms, directional on pans and
  whips), applied after raster by `cine/render.ts`; holds stay sharp. Do not use the engine's
  `camera.motionBlur` or layer `filter.blur` on large set planes: resvg aborts on CSS/SVG blur over
  big groups (sky and clouds are fine).
- **Effects** (`vfx.ts`) are attached to what causes them (anchors) and timed in frames:
  movement (speedLines, dust, smear, trail), reaction (sweat, question, exclaim, scareLines, blush,
  wideEyes, tears, shameShade, eyeShine, hearts, confusion), impact (impactStar, squash,
  radialLines, pulse, freeze, shake), narrative (notification card, thought bubble, tumble views
  for a flying flat prop, spotlight, darkened set, grades for memory / flashback / fantasy /
  embarrassment). One effect per beat, for meaning — never to cover a pose or a contact.
- **Comic timing** in the preview: anticipation (the foot shot) → event (trip) → consequence (the
  phone flies) → the save (catch + hit stop) → pretending (tugs, chin up, hold) → the reaction that
  pays it off (Nina's stifled laugh, then Tel realising) → cut out on the shame.
- **Flying props**: keep the held size; turn them with tumble views (front/back × foreshortening),
  not by scaling; keep the arc above and ahead of the face (QA: distance to the head in head radii).
- **Arms**: when a hand rises at face height it stays ≥ 0.7 reach in front of the face, or goes
  behind the head; avoid `backOut` on big arm raises (elbow pops) — `sineOut` over 6–7 frames.

## Episodes — timing to an external narration (`src/episode/`)

- **The narration is the clock.** Never stretch or cut it to fit the picture; scenes are cut on the
  narration's own subtitle and word times (`"c4"`, `"c4:3"`, `"w37"`) and tile it end to end.
- **One script scene = one render segment = one shot sequence**: every scene starts on a camera cut
  (an automatic two-shot when the script gives none). Inside a scene use moves (punch, reaction,
  whip…) as in Stage 3.
- **Hit stop with narration**: a `freeze` beat holds the picture for N frames while the clock goes
  on (the action skips those frames), so sync is never lost. Keep it to 2–4 frames on impacts.
- **Talk** beats move a character's mouth on the narration's real words (dialogue lines only; the
  narrator is off screen). Without `palavras.json`, words are spread over the voiced parts of each
  subtitle (energy detection), which is good to within a syllable.
- **Captions** never cover a face or the held prop: the zone (low / bottom / high / mid) is chosen per
  caption from the faces on screen, and kept between captions when possible so the eye stays still.
- **Sound**: music ducks to 30 % under the voice (attack 0.15 s, release 0.4 s; breaths shorter than
  0.45 s do not lift it); ambience to 70 %. SFX on beats (`sfx`), transition sounds on the `edit` bus.
