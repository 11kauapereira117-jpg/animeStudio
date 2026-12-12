#!/usr/bin/env bash
# Episódio inteiro numa língua: build → render limpo → som → legendas → vídeo final.
#   bash engine/episodio.sh meianoite pt public/meianoite/narracao_pt.mp3
# Requer: story/<ep>.ts + engine/build_<ep>.ts (com --lang), composição no Root, engine/som_<ep>.py.
# Composição: Tel<Ep> (pt) / Tel<Ep>DE (de), definida em src/Root.tsx (ajuste COMP se o nome for outro).
set -euo pipefail
EP=$1; L=$2; NARR=$3
COMP=${COMP:-}
APP=$(cd "$(dirname "$0")/.." && pwd); ROOT=$(cd "$APP/../.." && pwd); O="$APP/out/$EP/$L"
command -v rsvg-convert >/dev/null || apt-get install -y librsvg2-bin imagemagick >/dev/null
(cd "$ROOT" && npx tsx "apps/tel-rtr/engine/build_$EP.ts" --lang "$L" | grep -E "^erro|validação")
if [ -z "$COMP" ]; then echo "defina COMP=<id da composição>"; exit 1; fi
cd "$APP"
REMOTION_BROWSER=/opt/pw-browsers/chromium_headless_shell npx remotion render "$COMP" "$O/limpo.mp4" --muted --timeout=240000 --concurrency=4 --log=error
python3 "engine/som_$EP.py" "$O/timeline.json"
python3 engine/legendas_espelhos.py "$O/timeline.json"
python3 engine/mixar_final.py "$O/limpo.mp4" "$NARR" "$O/mix_trilha_efeitos.wav" "$O/legendas_tiktok.ass" "$O/final.mp4"
