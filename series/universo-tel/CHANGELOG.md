# Universo TEL — CHANGELOG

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
