# Universo TEL — CHANGELOG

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
