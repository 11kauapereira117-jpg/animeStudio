#!/bin/bash
# Baixa os assets 3D grátis (CC0, Quaternius) para engine/3d/assets/ (fora do git).
# Precisa liberar na rede: opengameart.org, quaternius.itch.io (o arquivo vem do r2.cloudflarestorage.com).
set -e
cd "$(dirname "$0")"; mkdir -p assets && cd assets
curl -sL -o ual.zip https://opengameart.org/sites/default/files/universal_animation_librarystandard.zip
unzip -q -o ual.zip && rm -rf ual && mv "Animation Library[Standard]" ual
J=$(mktemp); G=https://quaternius.itch.io/universal-base-characters
T=$(curl -s -c $J -b $J $G | grep -oE 'name="csrf_token" value="[^"]+"' | head -1 | sed 's/.*value="//;s/"$//')
U=$(curl -s -c $J -b $J -X POST --data-urlencode "csrf_token=$T" "$G/file/15861669?source=view_game&as_props=1&after_download_lightbox=true" | python3 -c "import json,sys;print(json.load(sys.stdin)['url'])")
curl -sL -o ubc.zip "$U" && unzip -q -o ubc.zip && rm -rf ubc && mv "Universal Base Characters[Standard]" ubc
rm -f ual.zip ubc.zip; echo ok
