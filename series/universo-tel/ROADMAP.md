# Universo TEL — ROADMAP

One stage at a time; each stage ends with the director's review.

| Stage | Scope | Status |
|---|---|---|
| 1 | Engine audit, reference study, tool research, three visual proposals (A/B/C), modular cast, memory files | Delivered; director chose a B + C hybrid |
| 2 | Proposal D (hybrid), motion and acting: hand poses, 10 emotions, directed clips, walks without sliding, stumble, 8 s test MP4 + automatic QA | Delivered; **D approved** as the identity |
| 3 | Cinematic direction, dynamic editing and VFX: CameraDirector + measured zoom profiles, VFX library, hit stop, post blur, richer set, SFX, 10 s preview + QA | **Delivered — awaiting the director's review** |
| 4 | Lip sync + dialogue staging (TTS/recorded cues, visemes in style D); caption system (word-by-word highlight) | — |
| 5 | Sets system: modular streets, school, home, shop; lighting moods | — |
| 6 | Pipeline: script (from the narrative assistant) → director DSL → render 1080×1920, audio mix, export presets for TikTok/Shorts/Reels | — |
| 7 | Pilot episode | — |

## Open items after Stage 3

- Blur on the house / square planes: resvg aborts on large blurred groups, so depth there is haze
  only; a per-plane pre-raster (blur once, reuse) would allow true depth of field.
- Motion blur while tracking a fast prop: only the whip into the shot is blurred (post); the
  engine's `camera.motionBlur` hits the same resvg abort on big planes.
- Fingers at the catch: the hands close on the phone (grip drawing) at the catch frame; there are
  no separate finger joints, so contact is read from the hand shape, not from each finger.
- Secondary people are deliberately simple; they do not move yet (a looping walk would add life).

## Open items after Stage 2

- ~~D is under review~~ → approved at the start of Stage 3.
- Run cycle: the engine has it (kit `run`), but the 8 s test does not use one yet.
- Walk start/stop: < 2 px/frame of foot drift over the 0.3 s ramps (QA); good at 720 p, check at 1080 p.
- Hand silhouettes in full profile still read as mittens at thumbnail size; finger poses are best in
  3/4 view and close-ups.

## Open items carried from Stage 1

- ~~Choose A, B or C~~ → hybrid D in development (not yet final-approved).
- ~~Hands bigger~~ → D hands ≈ 25 % bigger through anatomy (no kit drawing change).
- The blue lock is drawn on fringe views only; decide whether the back view needs one.
- ~~Nina's ponytail hidden from the front~~ → `look.ponytail` (high, side) in the kit (opt-in).
- Remotion licence: free for individuals and companies of up to 3 people; larger teams need a
  company licence (check before commercial scale).
