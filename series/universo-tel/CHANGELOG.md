# Universo TEL — CHANGELOG

## EP01 preparation ("cada espirro te faz voltar pro ex") — 2026-12-18

### Added (permanent components)
- Guest cast in `src/looks.ts` (`GUEST_IDS`, `ALL_CAST_IDS`, `extraLook(seed)`, `ANIMALS.gato`):
  Júlia, Bia, mãe, pai, sogra, garçom, noiva, noivo, ex da noiva, senhora, senhor, ex carente.
  `src/build.ts` gains `buildFromLook` and `buildAnimal`; `src/lineup.ts` renders a side-by-side lineup.
- `src/interiors.ts`: `wedding` (church) and `kitchen` (table that seats people, couple photo, sign).
- `src/acting/sneeze.ts` (34-frame sneeze, hit at frame 18); `V.sneezeBurst`, `V.poof` in `src/cine/vfx.ts`.
- Beats `sneeze` (optional vanish), `vanish`, `appear`; actor `hidden`; beat sounds shared by build and
  audio (`beatSounds`). The cast proxy builds guests, extras (`extraN`) and animals on demand.
- `src/episode/align.ts` + `alignLines`: writes `narracao.srt` from `texto.txt` and the voice's pauses
  (synthetic test: 68/69 line starts exact, mean error 0.04 s).
- `episodes/ep01-espirro/`: `texto.txt` (69 cues), `PLANO.md` (8 blocks), `roteiro.json` (c1–c6).

### Fixed
- The clouds drift track was added to every scene; now only to sets that have a clouds layer.
- A `grade` from the first frame or to the scene end produced duplicate keys; now one key per time.

## Consolidation after Stage 3 — 2026-12-18

### Decided
- **Stage 3 approved** by the director: proposal D, the camera system, the VFX library and the
  Stage 3 animation direction are the official base. Backup: commit d5b3d3c, local tag
  `universo-tel-etapa3`. Recorded in CLAUDE.md, PROJECT, STYLE_GUIDE, ANIMATION_GUIDE, ROADMAP.
- Pending improvements recorded in ROADMAP: secondary characters' movement, more SFX variety, hand
  contact with objects, the phone not overlapping the hair/head, more sets, better body acting.

### Added — episode intake pipeline (`src/episode/`), reusing the engine
- Reused as they are: core `audioGain` ducking + cli `mixAudio`/`writeWav`/`decodeAudio`, lipsync
  `voicedSegments`, core `cuesFromText`/`say`, `screenPoint`, the Stage 3 camera, VFX, clips, sets.
- `script.ts`: the `roteiro.json` format (scenes, actors, beats: walk, place, face, view, emotion,
  look, clip, react, grab, release, fx, sfx, talk, grade, freeze; camera beats with targets).
- `timing.ts`: SRT import (BOM, CRLF, tags), word times over the voiced parts of each subtitle or
  from an external word file, `TimeRef` (`c12`, `c12.end`, `c12:3`, `w40`, scene ids, `+s`, `m:ss`).
- `build.ts`: registries (sets, directed clips, 10 reactions, effects), validator with clear
  messages, one engine scene per script scene, the camera resolved on the compiled scene, freeze
  that keeps the narration's sync, `talk` on the narration's real words, face/prop boxes.
- `captions.ts` + `fontmetrics.ts`: 2–4-word captions measured from the font, one line first,
  never ending on a lead word, active word yellow with a pop, zone chosen off faces and props.
- `audio.ts`: buses narration / music / ambience / sfx / edit with gains, ducking driven by the
  narration's spoken stretches, stems per bus for checking.
- `render.ts`: segmented render, per-frame keys, checkpoint logs (a stop loses only the frames in
  progress), resume, captions composited after the post blur, segment re-encode only on change,
  concat + audio mux. `cli.ts` (check / audio / stills / render), `selftest.ts`.
- `acting/clips3.ts` (Stage 3 clips moved out of the preview), `src/lib/` (one-import kit),
  `assets/fonts/Inter-Black.otf` (OFL-1.1), `assets/sfx/` + `tools/sfxlib.py`, `episodes/_exemplo/`.

### Validated (stand-in tones, not a narration; nothing delivered)
- `check` reports unknown clips/effects/moves/anchors/sets, bad times and gaps between scenes.
- Ducking: music −10 dB under the voice, back up in pauses ≥ 0.45 s.
- Captions on stills: readable at 540 px, off the face and the phone.
- Render resume: stopped at 63/81 frames → the rerun drew 18; a caption-only change re-encoded
  without redrawing; an unchanged rerun did nothing; segment concat + audio mux OK.

## Stage 3 — 2026-12-18

### Decided
- **Proposal D approved** by the director as the main visual identity (recorded in STYLE_GUIDE,
  PROJECT, ROADMAP and CLAUDE.md). Stage 2 backup: commit e59be80 (local tag `universo-tel-etapa2`).

### Added
- `research/edit_study.py` + `research/EDITING.md`: the references' editing measured (shot lengths,
  zoom frames/factor/overshoot/hold, whips, shakes) and mapped to camera profiles.
- `src/cine/camera.ts` — CameraDirector: FocusTarget (anchor / bone / prop / point / mix), 13 move
  profiles, tracking with lag, shake, pulse, tilt, post blur from the camera's own motion.
- `src/cine/vfx.ts` — the effects library (movement, reaction, impact, narrative), attached to anchors.
- `src/cine/render.ts` — renderer with an output→scene time map (hit stop), ImageMagick radial and
  directional blur, audio mux; `src/cine/sheet.ts` — VFX sheet.
- `src/acting/stumble2.ts`, `src/setD2.ts`, `src/test10s.ts`, `src/qa10s.ts`, `research/sfx10s.py`;
  deliverable `teste-10s-D.mp4` (720×1280, 30 fps, 300 frames, synthesised SFX).

### Fixed (Stage 2 notes and Stage 3 QA)
- The phone no longer crosses the face: the throw comes forward under the chin and lets go ahead
  of the face; the far arm flails behind the head. The phone keeps its held size in flight and
  turns over with tumble views (front/back, foreshortened) instead of jumping to a big front view.
- Elbow pop on the wave (127 px in one frame from a `backOut` raise) → `sineOut`, ≤ 13 px/frame.
- Knee snap at the step onto the kerb (foot dropping 29 px in a frame) → eased lift.
- Wave hand across the nose in the medium shot → raised above the head and forward.
- Shame: head drops and turns away, torso hunches, the near hand scratches the back of the head,
  blush + shame lines + a comic push.
- Nina's ponytail spring loosened (more secondary motion); eye saccades phone → Nina → phone in flight → Nina.
- Notification card covering the face; a drain grate reading as a skateboard under Tel's foot.

## Stage 2 — 2026-12-18

### Added
- Proposal D (hybrid C + B) in `src/proposals.ts`; A/B/C kept as backup (Stage 1 tag `universo-tel-etapa1`).
- `src/acting/`: frame-keyed clip author (`reach3d` per key), 12 hand poses, 10 emotional reactions,
  directed clips (Tel phone/notice/look-up/wave; Nina wave/gasp/laugh), world-space stumble,
  `plantSteps`, hand and emotion sheets.
- `src/setD.ts` (square in style D with a raised kerb), `src/test8s.ts` (the 8 s test, 3 build
  passes: walk → stumble → phone flight), `src/video.ts` (parallel render + ffmpeg), `src/qa8s.ts`.
- `src/boardD.ts`; deliverables `proposta-D.png`, `maos-D.png`, `emocoes-D.png`, `teste-8s-D.mp4`.
- Engine (opt-in, backward compatible, tested): kit `look.ponytail {high, side}`,
  kit `anatomy.body.stance`; core `walkTo { plant: true }` with `ClipInstance.ramp/phase`.

### Fixed during QA
- Feet sliding at walk start/stop (up to 14 px/frame) → planted ramps (≤ 2 px/frame).
- Skid at each heel strike (7 px) → `plantSteps`.
- Back foot inside the kerb at the trip; trip frame chosen by on-screen foot lead.
- Body placement one frame behind the feet during the stumble (26–33 px foot error) → ≤ 1.6 px.
- Waves crossing the face; Nina's raised hand reading as a fist; the phone arc over Tel's head;
  foreground bushes over the action; Tel cut at frame 0.

## Stage 1 — 2026-12-18

### Added
- `series/universo-tel/`: series workspace on top of animeStudio 0.5.1 (engine untouched).
- Cast `src/looks.ts`: Tel (teen, tufted near-black hair with one blue lock, mustard jacket), Nina
  (teen, brown ponytail, teal tee), Seu Otávio (adult, taller/heavier, grey receding hair,
  moustache, glasses, wine cardigan).
- `src/proposals.ts`: proposals A (minimal vector), B (narrative finish), C (narrative game) as kit
  styles + anatomy tuning (head size, leg length, limb thickness, hands).
- `src/build.ts`: `buildCharacter`, `addHairStreak` (leaf-shaped lock clipped per hair view).
- `src/sets.ts`: the square in three constructions (flat / lit / one-point perspective).
- `src/props.ts`, `poses.ts`, `scene.ts`, `turnaround.ts`, `measure.ts`, `boards.ts`.
- Deliverables: `proposta-A/B/C.png`, `comparativo.png`, `turnaround-A/B/C.png`, `teste-tela-pequena.png`.
- Memory: root `CLAUDE.md`, PROJECT, STYLE_GUIDE, CHARACTER_GUIDE, ANIMATION_GUIDE, ROADMAP,
  research/REFERENCES.md.

### Fixed during QA
- Blue lock first read as a racing stripe → redrawn as a leaf-shaped lock on the fringe.
- Kit default figures too lanky with stick limbs → anatomy per proposal (thicker limbs, shorter legs, bigger heads).
- Board montage spliced bands into the images (ImageMagick `-splice` with centre gravity) → borders.
- Overlaps in the test frames (adult hidden behind Tel; Nina's hand on the adult) → re-staged.
