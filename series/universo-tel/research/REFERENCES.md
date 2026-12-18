# Reference study (Stage 1)

Eight vertical/landscape clips were supplied (TikTok downloads, 30 fps, 107–164 s). Frames were
extracted with FFmpeg: contact sheets at 1 frame / 8 s, motion strips at 8 fps (0.125 s) on fast
actions and walks. The frames themselves are **not committed** (third-party content); re-extract with:

```bash
ffmpeg -i clip.mp4 -vf "fps=1/8,scale=240:-2,tile=6x3" -frames:v 1 sheet.jpg     # overview
ffmpeg -ss <t> -i clip.mp4 -t 1.5 -vf "fps=8,scale=150:-2,tile=12x1" -frames:v 1 strip.jpg  # motion
```

| File (upload id) | Channel (watermark) | Format |
|---|---|---|
| 5fe59819, 93c0e1e8, dfbdb912, 7e8e1f59 | Aprendendo com Vitinho | 576×1024 |
| 5ec50e6b, a20a8072 | historiasdertr (Histórias do Tito) | 960×544 / 768×432 (letterboxed vertical) |
| 4789ed2d | RHM Kaiser | 1080×1920 |
| 07eb70dd | stickerando (extra, same family as Vitinho) | 576×1024 |

## Aprendendo com Vitinho

- Proportion ≈ 3–3.5 heads; round head, big outlined round eyes (iris + pupil + glint), heavy lids
  for attitude, thick brows; small mouth, teeth shown on grins.
- Limbs: thick rounded tubes with visible shoulder caps; gloved/simple 4-finger hands; chunky
  rounded shoes. Uniform dark navy outline, medium-thick.
- Colour: flat fills + soft inner shading, pastel cities; strong vignette, light rays, spotlights,
  bokeh blur on foreground/background for depth; grey desaturated world for flashbacks.
- Editing: 1–3 s shots, punch-ins, inserts (coin, piggy bank, hand), whip blur, yellow-highlight captions.
- Animation: limited, held poses, smear/blur frames on fast moves, prop swaps on cut.

## Histórias do Tito (historiasdertr)

- Very elongated stick bodies (thin limbs, long legs), big simple round heads (dot/oval eyes,
  glasses as a signature), thick black line; flat 2D characters composited over 3D-rendered
  rooms/streets (we do NOT mix 3D — style rule).
- Comic beats: rubber arms stretching across the frame, chibi faces, sweat drops, blush, sparkles.
- Single-word captions, white with black outline, centre.

## RHM Kaiser

- No outlines; soft gradient shading; more realistic proportions (≈ 6 heads); minimal faces
  (small eyes, glasses, simple mouth); lanyards/badges as identity.
- Cinematic lighting, fog/haze, depth of field, 3D-looking interiors; slow push-ins, many inserts
  (pheromone diagram, brain). Uppercase captions with a yellow key word.
- Animation: holds with small head/arm moves; mouth and face swaps; walks with bob.

## What we take (principles only, original characters)

1. Head 1/3.6–1/5 of height with sturdy limbs reads best at phone size (A/C), mature reading at ~5 (B).
2. One even line shared by characters and set; flat colour + at most one shadow tone.
3. Eyes are the main acting tool; mouths small except on peaks.
4. Depth by scale, haze and foreground pieces; vignette and light shafts for mood.
5. Short shots, push/punch-ins, inserts, captions word-by-word with a highlight colour.
