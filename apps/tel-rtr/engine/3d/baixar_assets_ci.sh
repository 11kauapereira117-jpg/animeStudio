#!/bin/bash
# Assets 3D grátis (CC0) para o render na nuvem: animações (Quaternius UAL), carros (Quaternius) e a rua 360° (Poly Haven).
set -e
cd "$(dirname "$0")"; mkdir -p assets/ph && cd assets
curl -sfL -o ual.zip https://opengameart.org/sites/default/files/universal_animation_librarystandard.zip
unzip -q -o ual.zip && rm -rf ual && mv "Animation Library[Standard]" ual && rm ual.zip
J=$(mktemp); G=https://quaternius.itch.io/lowpoly-cars
T=$(curl -s -c $J -b $J $G | grep -oE 'name="csrf_token" value="[^"]+"' | head -1 | sed 's/.*value="//;s/"$//')
U=$(curl -s -c $J -b $J -X POST --data-urlencode "csrf_token=$T" "$G/file/1148381?source=view_game&as_props=1&after_download_lightbox=true" | python3 -c "import json,sys;print(json.load(sys.stdin)['url'])")
curl -sfL -o cars.zip "$U" && unzip -q -o cars.zip && rm -rf qcars && mv "Realistic Car Pack - Nov 2018" qcars && rm cars.zip
curl -sfL -o ph/pretville_street_4k.hdr https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/4k/pretville_street_4k.hdr
ls ual/"Unreal Engine"/AL_Standard.fbx qcars/FBX/NormalCar1.fbx ph/pretville_street_4k.hdr
