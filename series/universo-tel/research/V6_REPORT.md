# V6 — production engine upgrade: audit, fixes, measurements

Backup before any change: branch `backup/pre-v6` (pushed) and local tag `universo-tel-pre-v6`.
Demo: `episodes/demo-v6/` (EP04 0–29.7 s on V6) → `out/demo-v6-30s.mp4`.

## Root causes found (real, reproduced)
| Bug (as seen) | Root cause | Fix |
|---|---|---|
| Any edit re-rendered the whole episode (~29 min) | frame key used ONE hash of all characters; the shared character docs also accumulate every scene's clips (`ensureClip`) | per-scene key: only the scene's characters, and of each only the clips the scene names (`cli.ts charsKeyFor`) |
| Crowd "cut off", only heads visible (EP04 0–5 s) | actors scripted at z ≤ ground layer z (−2) are drawn BEHIND the floor | build lifts any actor at z ≤ ground just above it, order kept (`build.ts`, opt-out `behindGround`); QA `ACTOR_BEHIND_GROUND` |
| "Buggy" pizza turning with the arm | EP04 objects (pizzaWhole, pizzaBox, coins, bread, autograph) had no grip: anchor only, so they followed the forearm's rotation | grips added (`interact/grips.ts`): held level/upright |
| Pizza over Douglas's face (demo preview, 7.5 s) | a joy reaction raised the holding arm | reaction removed in that scene (found on the contact sheet, not by QA) |
| Episodes quieter than the platforms (−18.1 LUFS) | no loudness normalisation at the join | two-pass EBU R128 to −14 LUFS / −1.5 dBTP (`render.ts loudnormFilter`) |
| QA: 8 PROP_FLOATING errors in EP04 s13 | check measured the physics body's CENTRE; a resting slice's centre is half its size above the floor | rest lift from the body box (false positives → 0, frame checked) |

## New QA
- `src/qa/audit.ts` (+ACTOR_TINY, EMPTY_SHOT, STATIC_SHOT, CAPTION_SAFE, ACTOR_BEHIND_GROUND).
- `src/qa/media.ts` on the rendered MP4: AUDIO_CLIP, AUDIO_GAP, LOUDNESS, FROZEN_PICTURE, BLACK_PICTURE
  + contact sheets (`qa/contact-NN.png`, a timecoded tile every 0.5 s).
- `src/episode/produce.ts`: gen → check → audit → 360 px preview (own cache, `-preview`) → media QA +
  contact sheet → `--final`; every stage timed into `qa/timings.json`.

## Measurements (this container, 4 workers)
| Stage | V5.1 (EP04) | V6 (demo, 30 s) |
|---|---|---|
| check | ~40 s | 41.7 s |
| script audit | 120 s (full ep.) | 10–12 s |
| preview 360 px + media QA + contact sheet | not available (stills only) | 73 s |
| final 1080, cold cache | 1748 s for 125 s (EP04) | 358 s for 30 s (891 f, 0.39 s/f) |
| fix ONE scene, then final | whole episode redrawn (log: 14/14 scenes "0 cached" after adding extras) | 101 s (only s02 drawn, 4/5 scenes cached) |
| loudness | −18.1 LUFS | −14.0 LUFS, peak −1.4 dBFS |
| QA findings, 0–30 s (excl. CAPTION_FACE) | 3 ACTION_HIDDEN (+ crowd cut-off and pizza bug not detectable) | 2 ACTION_HIDDEN (close-ups, by design) |

Not done / honest limits: CAPTION_FACE still reports ~1 per caption (the bottom zone meets bodies in
wide shots; frames show captions on torsos, not faces — the check is too coarse); `check` is slow
(builds every scene); per-frame draw speed unchanged (the gain is incremental rendering).
