# EP01 — what went wrong and how V4.2 prevents it

Every mistake found in the delivered EP01 ("cada espirro te faz voltar pro ex"), its cause, the
permanent fix (a reusable module, not a one-off patch) and how the QA audit now catches it.
Run `npx tsx src/qa/audit.ts episodes/<id>` before EVERY render; look at the flagged stills.

| # | What was wrong (seen in the video) | Cause | Permanent fix | Caught by |
|---|---|---|---|---|
| 1 | Waiter's pepper mill drawn as a brown bar along his forearm | objects were attached to the hand anchor only, so they turned with the forearm | `src/interact/grips.ts`: per-object contact point + kept direction (engine `grab` `fit`); mill upright in the fist, scale 0.62 | PROP_DRIFT / PROP_ON_FACE |
| 2 | Antialérgico box rotated, crossing the hand, text unreadable | same as 1; with a level grip a left-facing holder turned the text upside down | grip `level`: the hand takes the other end when facing left, the label reads upright | still review (text) |
| 3 | Cat on the restaurant table was human-sized, in front of Tel's face | cat placed as a standing actor at scale 1 (animals ×1.3) and z over everything | cat at scale 0.5 standing ON the table top (y = floor − 250), z between table and screen | review + FEET checks |
| 4 | "Júlia carregando o gato" — the cat walked beside her | no way to carry an actor | actor `carriedBy` (script.ts / build.ts): placed at the carrier's belly, follows every walk; carrier plays the `carry` arm pose | — |
| 5 | People at tables looked standing, feet under the cloth | no seated placement | actor `seated: true` → lowered by `SEAT_DROP` (50 px): table top at the belly, legs hidden | FEET_OFF_FLOOR skips seated |
| 6 | Arms hanging while holding things | holding did not change the arm | each grip has a hand pose: a looping `holdF_<kind>` clip parks the arm in it until the object is dropped | — |
| 7 | Bouquet resting upright on its stem after the fall | circle collider at the stem | box collider: it tips over and lies down | PROP_FLOATING |
| 8 | Captions on faces in close-ups (44 caption warnings) | only 4 zones, face box too small, sampled 3 times | zones `top` / `foot` added, face box 0.16 of the height, 5 samples per caption, vanished actors ignored | CAPTION_FACE (44 → 15, rest = full-frame close-ups) |
| 9 | Some captions lit up ~0.25 s before the voice | word times estimated from the SRT | `syncToVoice` (captionplan.ts) moves a caption's start to the voice onset | CAPTION_SYNC (4 → 2) |
| 10 | Heavy camera blur on whips/punches | approved camera moves had no readability limit | `BLUR_CAP` in build.ts (motion 32 px, zoom 0.045) — moves unchanged, only the excess is cut | BLUR_HEAVY (2 → 0) |
| 11 | A 6-frame shot in s03 (gag unreadable) | punch placed right after a cut | shot ≥ 9 frames rule | SHORT_SHOT (1 → 0) |
| 12 | Listeners frozen while someone talks | no secondary acting in dialogue | on every `talk`, the others look at the speaker 0.15 s later unless the script directs their look | — |
| 13 | Reactions playing out of frame (Bia's "confusão" during the close-up, Júlia's anger before the whip) | beat timed before the camera arrives | beats moved/removed; audit flags it | ACTION_HIDDEN |
| 14 | First mirror "fix" of printed objects made the text mirrored | assumed the engine mirrors held props with the actor — it does not | removed; verified on the still before saving (rule: never assume, look at the PNG) | still review |

Audit on EP01: **65 findings before → 29 after**. The 12 ACTION_HIDDEN left are background extras or
walks that leave the frame on purpose; the 15 CAPTION_FACE left are close-ups filling the frame
(the planner picks the zone with least overlap).

Rules kept for every next episode:
1. Hold objects only through `GRIPS`; a new object kind gets a grip entry (contact point, direction, hand pose).
2. Animals on furniture: scale ≤ 0.6 and y on the furniture top. Carried actors use `carriedBy`.
3. Tables: `seated: true` for everyone eating.
4. Run the audit, LOOK at the flagged stills, fix, audit again — before the render.
5. Re-render only the changed scenes (Turbo frame cache does this by itself).
