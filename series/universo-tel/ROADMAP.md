# Universo TEL — ROADMAP

One stage at a time; each stage ends with the director's review.

| Stage | Scope | Status |
|---|---|---|
| 1 | Engine audit, reference study, tool research, three visual proposals (A/B/C), modular cast, memory files | Delivered; director chose a B + C hybrid |
| 2 | Proposal D (hybrid), motion and acting: hand poses, 10 emotions, directed clips, walks without sliding, stumble, 8 s test MP4 + automatic QA | **Delivered — awaiting the director's review** |
| 3 | Lip sync + dialogue staging (TTS/recorded cues, visemes in the chosen style) | — |
| 4 | Sets system: modular streets, school, home, shop; depth layers, parallax, lighting moods | — |
| 5 | Camera and editing language: push/punch-ins, inserts, whip transitions, flash-back grading, caption system (word-by-word highlight) | — |
| 6 | VFX library for the series (sweat, sparkles, impact frames, motion blur/smears, light shafts) | — |
| 7 | Pipeline: script (from the narrative assistant) → director DSL → Remotion render 1080×1920, audio mix, export presets for TikTok/Shorts/Reels | — |
| 8 | Pilot episode | — |

## Open items after Stage 2

- D is under review; approve or adjust before Stage 3.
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
