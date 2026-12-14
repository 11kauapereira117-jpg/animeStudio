#!/bin/bash
# Monta a prévia 3D: quadros + voz N01 + legenda centralizada dentro da margem segura.
set -e
cd "$(dirname "$0")/.."
F=/usr/share/fonts/opentype/inter/Inter-Black.otf
leg() { echo "drawtext=fontfile=$F:text='$1':fontsize=84:fontcolor=white:borderw=8:bordercolor=black:x=(w-tw)/2:y=h*0.72:enable='between(t,$2,$3)'"; }
ffmpeg -v error -y -framerate 24 -i out/macaco3d/f_%04d.png -i public/macaco/N01.mp3 \
  -vf "scale=1080:1920:flags=lanczos,$(leg 'Se você QUISER' 0.1 1.08),$(leg 'levantar' 1.08 1.73),$(leg 'um carro' 1.73 2.28),$(leg 'SOZINHO...' 2.28 2.88),$(leg 'pra trocar' 2.88 3.43),$(leg 'um pneu furado' 3.43 5)" \
  -c:v libx264 -pix_fmt yuv420p -crf 18 -af apad -c:a aac -t 5 out/macaco3d/previa_3d.mp4
