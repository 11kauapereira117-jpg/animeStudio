# Universo TEL — ROADMAP

One stage at a time; each stage ends with the director's review.

| Stage | Scope | Status |
|---|---|---|
| 1 | Engine audit, reference study, tool research, three visual proposals (A/B/C), modular cast, memory files | Delivered; director chose a B + C hybrid |
| 2 | Proposal D (hybrid), motion and acting: hand poses, 10 emotions, directed clips, walks without sliding, stumble, 8 s test MP4 + automatic QA | Delivered; **D approved** as the identity |
| 3 | Cinematic direction, dynamic editing and VFX: CameraDirector + measured zoom profiles, VFX library, hit stop, post blur, richer set, SFX, 10 s preview + QA | Delivered; **APPROVED** as the official base (backup tag `universo-tel-etapa3`) |
| 3.5 | Engine consolidation: external script format, external narration (MP3/WAV) as the clock, SRT import, word timing, dynamic captions, audio buses + ducking, segmented render with cache and checkpoints, reusable library | **Done — waiting for the first script and narration** |
| 4 | First episode from the director's script and narration | Next |
| 5 | Sets system: modular streets, school, home, shop; lighting moods | — |
| 6 | Export presets for TikTok/Shorts/Reels (loudness, covers), batch production | — |

## Pending improvements (recorded at the Stage 3 approval)

Requested by the director; to be done on top of the approved base, as episodes need them:

1. **Secondary characters' movement** — background people are static; give them looping walks,
   idle shifts and reactions (cheap, low-contrast, never competing with the cast).
2. **More SFX variety** — the library has 16 sounds + one ambience (`assets/sfx`); add variations
   per sound (random pick, pitch), cloth, footsteps per surface, phone UI, crowd, birds, cars.
3. **Hand contact with objects** — fingers closing on the prop at the catch / grab frame, contact
   points that stay put while the hand turns (today the grip is read from the hand drawing).
4. **The phone must not overlap the hair and head** — e.g. `telShame` scratches the back of the head
   with the phone in hand: keep the held prop on the far side of the head or release/pocket it
   first; add a QA check (prop box vs head box).
5. **More set variety** — street, school, home, shop interiors (Stage 5), lighting moods.
6. **Better body acting** — more weight shifts, overlapping action on the torso and head,
   anticipation on every big gesture, fewer held poses during narration.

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
