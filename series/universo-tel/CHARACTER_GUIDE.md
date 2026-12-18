# Universo TEL — CHARACTER GUIDE

Characters are built by `buildCharacter(id, proposal)` (`src/build.ts`) on top of the kit's
`cartoonCharacter`. The identity is in `src/looks.ts`; the proposal only changes construction.

## Cast

| | Tel | Nina | Seu Otávio (adult) |
|---|---|---|---|
| Role | young protagonist, curious, funny | young protagonist, warm, emotional, sharp | grown-up of the neighbourhood (teacher/neighbour/shop owner) |
| Build | `teen` | `teen`, `female` | `man`, `tall 1.04`, `heavy 0.35`, square jaw, round nose |
| Hair | `tuft`, near-black `#23212f` + **one blue lock** `#3d8fe0` | `ponytail`, brown `#6e3f24`, coral tie | `receding`, grey `#8b8780`, moustache, glasses |
| Skin | `#e8b28a` | `#c98a62` | `#d6a07a` |
| Clothes | white tee under a **mustard jacket**, navy pants, red sneakers | teal tee (B/C: white stripes + gold chain), denim pants, cream canvas shoes, earrings | pale shirt, **wine cardigan** (B/C: navy tie), brown pants, dark dress shoes |
| Signature | blue lock + mustard | ponytail + teal | grey hair, glasses, moustache, wine |
| Interaction prop | phone | book | coffee mug |

Silhouettes differ: Tel's spiky crown vs Nina's ponytail vs Otávio's wider, taller, rounder trunk.

## Guest cast (EP01, same kit and proposal D rules) — `src/looks.ts`, lineup: `npx tsx src/lineup.ts`
- **Júlia** (the ex): tall, long straight black hair, black top + red blazer, black skirt, red heels,
  lipstick, pointy jaw. Silhouette: vertical, dark, sharp; colours black/red.
- **Bia** (the new love): afro, yellow polka-dot dress, white canvas shoes, freckles, round jaw.
  Silhouette: round, warm, light; colours yellow/cream. Never put Bia in red/black or Júlia in yellow.
- Mãe (bun, lilac, apron), Pai (heavy, moustache, green polo, flip-flops), Sogra (rollers, red hair,
  coral polka, glasses), Garçom (tall, slick, white shirt + red tie), Noiva (white dress + veil),
  Noivo (black suit), Ex da noiva (mullet, tank, stubble), Senhora, Senhor (flat cap), Ex carente (pink).
- Gato: ginger tabby, red collar (`ANIMALS.gato`). Extras: `extra1…N`, seeded muted looks.

## Measured proportions (`npx tsx src/measure.ts`, units = rig px, height includes hair)

| Proposal | Tel h / heads | Nina h / heads | Otávio h / heads | arm (upper/fore) | leg (thigh/calf) |
|---|---|---|---|---|---|
| A | 510 / 4.38 | 488 / 4.18 | 549 / 5.34 | 21.4 / 16.7 | 28.4 / 17.6 |
| B | 530 / 4.99 | 509 / 4.80 | 563 / 5.86 | 23.8 / 20.6 | 31.7 / 26.9 |
| C | 508 / 3.79 | 482 / 3.60 | 538 / 4.64 | 29.7 / 25.7 | 39.6 / 33.7 |

(Arm/leg widths are the teens'; Otávio's are larger.)

## Components and pivots (from the kit rig, every character)

Skeleton (2.5D, 12 drawn views `front half q24 profile q50 q64 q77 side q112 away q158 back`):
root → hip (pelvis) → spine/chest (torso) → neck → head (+ hair bone with spring); per side:
shoulder → upper arm → forearm (elbow pivot, spring) → hand (wrist pivot); thigh (hip pivot) →
shin (knee pivot) → foot (ankle pivot). Pivots are at the joints' centres; limbs are drawn as
continuous hoses/tubes so joints never separate.

| Component | How it exists in the rig |
|---|---|
| Head, hair (front/back, per view), ears | rigid parts on `head` / `hair` bones, `switch`ed by `headView` |
| Eyes, pupils, brows, mouth | per-view face parts; pupils driven by the `look` aim control; brows/eyes/mouth by `emotion`; mouth by `mouth` visemes and `jaw` |
| Neck, torso, hips | parts on neck/chest/hip bones; clothes are drawn on the body parts (they follow the body) |
| Arms: upper arm, elbow, forearm, wrist, hand | 2-bone IK chain per arm (`hand`/`handB` anchors), open or fist hand variants, grip on `grab` |
| Legs: thigh, knee, shin, ankle, foot | 2-bone IK per leg, feet planted by the walk clips (`stride`) |
| Clothes / accessories | look fields (top, top2, bottom, shoes, tie, watch, necklace, glasses…) — swapping = new look |
| Depth | actor `z`, scale by depth, per-part draw order per view |
| Tel's blue lock | `addHairStreak`: a leaf-shaped lock clipped by each `hairFront*` view's fill, between fill and outline, moved round the head with the view angle, hidden when turned away |

Ready for later stages: FK (clips, `pose`), IK (`reach`, `grab`, walk feet), joint limits (kit
anatomy rules + IK chains), pose interpolation (clip blending, `fadeIn`), expression swap (`emotion`
+ `faceFx`), clothes/hair swap (look fields, rebuild), object interaction (`grab`/`release` with
`fit`), independent eyes (`look` control/`lookAt`).

## Proposal D (Stage 2)

- Measured: Tel 518 px tall at rig scale; arm reach ≈ 158; teens ≈ 3.7 heads.
- Hands: 12 reusable poses in `src/acting/hands.ts` — relaxed, open, closed, point, wave, phone,
  paper, cup, head (hand on head), chest, mouth, hem (straightening the jacket). Each is written from
  the body's own measures (`bodyMeasures`), so it fits any character; props attach to the hand anchor
  with `grab` (no floating objects, they follow the hand).
- Reactions: 10 emotions in `src/acting/emotions.ts` (susto, alegria, tristeza, desconfiança,
  vergonha, paixão, raiva, confusão, desespero, alívio), each acted with eyes, brows, head,
  shoulders, arms, torso and posture: anticipation → accent → settle.
- Nina's ponytail: `look.ponytail = { high: true, side: 0.85 }`.

## Do / don't

- Tune proportions with `anatomy` in `proposals.ts`, never by editing kit drawing code.
- One style per cast; recolour with look fields, not by post-processing SVG (the lock is the one
  documented exception).
- Back views lose the blue lock (it is on the fringe); identity there comes from the tufted crown.
