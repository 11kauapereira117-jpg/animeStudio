# Universo TEL — STYLE GUIDE

> **Status: PROPOSAL D IS APPROVED as the main visual identity of Universo TEL** (the director, at the
> start of Stage 3). Keep its characters, proportions, clothes, hair, expressions and functional
> features. A, B and C are kept unchanged as backup (`deliverables/proposta-A/B/C.png`).
>
> **Stage 3 APPROVED** (the director, after the 10 s preview): D in motion, the camera language
> (CameraDirector + measured zoom profiles), the VFX library and the Stage 3 animation direction
> are the official base. The approved reference look is `deliverables/teste-10s-D.mp4` and
> `deliverables/efeitos-D.png` (backup: commit d5b3d3c, local tag `universo-tel-etapa3`).
>
> **Captions** (episode pipeline): Inter Black (OFL), upper case, white with a dark plum outline
> `#15121f`, the spoken word in yellow `#ffd84d` with a small pop, 2–4 words on one line, inside the
> safe area (never in the top 12 % / bottom 18 %), placed off faces and the held prop.

## Constant across proposals (the universe)

- 2D only, vector (SVG), one style per frame — never mix proposals or 3D elements.
- Same three characters, same identities and colours (see CHARACTER_GUIDE.md).
- One ink and one line weight shared by characters and set inside a proposal.
- Format 1080 × 1920 (9:16). Characters full-body ≈ 40 % of the frame height (≈ 760 px for Tel);
  feet at y ≈ 1600–1660; keep the top 12 % and bottom 18 % free for captions/UI.
- Palette of the cast: mustard `#e7a83a`, navy `#2e3a56`, sneaker red `#d9493c`, Tel's lock blue
  `#3d8fe0`; Nina teal `#3fa89b`, denim `#3c5a86`, coral accent `#e8665a`; Otávio wine `#7b3b4c`,
  pale shirt `#dfe7ee`, brown `#5a4a3c`, grey hair `#8b8780`.

## Proposal A — minimalist articulated vector

| Item | Value |
|---|---|
| Kit style | `{ ink:"#2a2738", line:2.4, shade:false, limbs:"tube", hands:"open", eyes:"round", proportions:"tv" }` |
| Proportion | teens ≈ 4.2–4.4 heads, adult ≈ 5.3 |
| Limbs | tubes, thickness × 1.35 of the kit default; hands × 1.15 |
| Line | single plum-black ink, thin and even |
| Colour | flat, no shadows, no gradients; cast shadow ellipse only |
| Eyes | round white eye, outlined, dot pupil |
| Set | flat shapes, same thin ink, no gradients ("stage flat") |
| Reads as | clean TV/web cartoon, very legible, cheapest to animate |

## Proposal B — narrative with finish

| Item | Value |
|---|---|
| Kit style | `{ shade:true, line:2.2, limbs:"tapered", hands:"open", eyes:"oval", proportions:"normal", blush:true }` |
| Proportion | teens ≈ 4.8–5.0 heads, adult ≈ 5.9 (more mature) |
| Limbs | tapered (thicker at shoulder/hip), × 1.2 |
| Line | each area outlined in a darker tone of its own colour (no black line) |
| Colour | cel shadow (one tone), blush, richer clothes (stripes, necklace, tie, watch) |
| Eyes | oval with a glint, smaller and more expressive for teens/adults |
| Set | gradient sky, roofs, shaded façades, awnings, window boxes, lamp glow, warm light pass + vignette |
| Reads as | premium narrative short; closest to the polish of the "Vitinho" references, older audience |

## Proposal C — narrative game look

| Item | Value |
|---|---|
| Kit style | `{ ink:"#1d2233", line:3.6, shade:true, limbs:"tube", hands:"open", eyes:"big", proportions:"bigHead", blush:true }` |
| Proportion | teens ≈ 3.6–3.8 heads, adult ≈ 4.6 (bigger head, not a chibi) |
| Limbs | sturdy tubes × 1.5, hands × 1.25, big shoes — joints read at the bends |
| Line | thick near-black ink, sticker-like |
| Colour | flat + cel shadow + blush |
| Eyes | big outlined eyes with pupils and glints |
| Set | one-point perspective square (vanishing point at y 930), converging paving, receding façades, haze on far planes, foreground lamp/bush over the actors, actors scaled by depth |
| Reads as | narrative game / sticker cartoon; strongest silhouettes at thumbnail size |

## Proposal D — hybrid (C's construction + B's finish) — APPROVED

| Item | Value |
|---|---|
| Kit style | `{ ink:"#262234", line:2.9, shade:true, limbs:"tapered", hands:"open", eyes:"big", proportions:"tv", blush:true }` |
| Proportion (from C) | head × 1.32 for teens (× 1.2 adult), shorter legs (hip × 0.8), broader shoulders/waist/hips |
| Limbs | tapered (not tubes), thickness × 1.42; hands × 1.56 of kit (≈ 25 % over C) |
| Stance | feet apart at rest (`anatomy.body.stance` 1.9): shoes never overlap |
| Line | between B and C: one plum-black ink, 2.9 |
| Colour / finish (from B) | cel shadow, blush, clothing detail (stripes, chain, tie), lit set |
| Eyes (from C) | big outlined eyes with pupils and glints |
| Hair | Nina's ponytail tied high and swung to a side: its end reads from the front |
| Set | `panoramaD`: B's façades and light on C's depth (perspective paving, raised kerb, parallax 0.2–1.25, haze, foreground bushes, vignette) |
| Props | × 1.25 to match the bigger hands |

## Rules learnt from the references (apply to whichever is chosen)

- Silhouette first: hair mass + one signature colour per character.
- Eyes and brows carry the acting; mouths stay small except on peaks (shout, laugh).
- Characters are simpler than the set behind them, but share its line.
- Depth: big near / small far, haze on far planes, foreground pieces crossing the frame.
- Keep text-safe areas; captions are word-by-word with a highlight colour (to be designed in the editing stage).


## Permanent rules (approved by the director)
- Pacote 1 ON by default: depth of field; full sets with foreground props moving in parallax; an object-gag close
  every ~8 s with its own colour per gag type; gaze goes to whoever speaks; camera never repeats type+angle twice
  in a row; palette per scene (warm at the start, cold on sadness).
- Flags `EP_DOF`, `EP_DRESS`, `EP_GAGS`, `EP_FACES`, `EP_VARIETY` (=0 turns one off) — only for previews.
- Hook in the first 3 s; every video at least 1 min long.
- Every script hides easter eggs in the background, listed in `episodes/<id>/easter_eggs.md`.
- Workflow: the director sends only the script and the narration. Read the rules, then choose sets, characters,
  camera and gags yourself; test 10 s in `--mode fast`, show the contact sheet, and render the full episode only
  after the director says "aprovado".
- Cost: ~26 min render per video minute (fast, 2 cores).
## 4c. Studio rules (permanent, approved by the director)
1. Approved library: every character, hair, prop and set the director approves goes to `series/universo-tel/library/` and is NEVER redrawn. A new episode only creates what the library lacks.
2. New asset = isolated test: before using a new asset, render a sheet of it alone (front, side, 3 poses) and wait for approval.
3. Two-round limit: if an asset or scene is not good after 2 tries, STOP, say what is blocking, and propose a simpler version (silhouette, close-up, less detail). Never a third identical try.
4. Check before showing: open every frame and list problems (overlap, edge cuts, labels inside art, covered characters). Show only when the list is empty, or when the director asks.
5. Never touch approved work while fixing something else. One change at a time.
6. Before any full render, show the 10 s hook and wait for "aprovado".

## Reactions (approved rule)
Do not author body poses for "scared" / "strong". Reactions come from the engine's faces (`src/acting/takes.ts`):
a close on the face, sweat drops, shake and shine (`react` take + fx). Bodies keep neutral/idle poses.
7. At most 2 new elements per episode; everything else comes from `library/`. If more than 2 are needed, ask the director first.
## 4d. ZERO BUG (director, applies to every episode from now on)
Goal: clean videos with no visual error; if a scene is not clean, CUT or SIMPLIFY it, never force it.
1. Only the approved library (characters, sets). Nothing new mid-episode.
2. At most 2 characters per scene. No crowds.
3. Allowed motion: walk, turn head, talk, blink, simple arm gesture, slow camera push/pull.
4. Forbidden: lifting/carrying big objects, fights, sitting down/standing up, objects held in hands without a test.
5. Both eyes always visible (hair never covers an eye).
6. Nothing cut at the frame edge; characters always big enough to read the face.
7. Captions never over a face.
8. Before showing: check every frame, list problems, fix 1 round; if still wrong, cut the scene.
9. 10 s test of the episode first; full render only after approval. 10. Never touch approved work.
