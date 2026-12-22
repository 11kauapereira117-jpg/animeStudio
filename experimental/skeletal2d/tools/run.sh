#!/usr/bin/env bash
# Baixa o Godot (uma vez, com checksum) e executa o projeto com os argumentos dados.
set -euo pipefail
cd "$(dirname "$0")/.."
V=4.4.1-stable; N=Godot_v${V}_linux.x86_64
SHA=d6e382fb531019f85630c1f485a561a0d20c4a2344b6c3847735cfee7da812aa
G=${GODOT:-.tools/$N}
mkdir -p .tools out; touch out/.gdignore; exec 9>.tools/lock; flock 9   # varios processos podem comecar juntos
if [ ! -x "$G" ]; then
  curl -fsSL -o .tools/godot.zip "https://github.com/godotengine/godot/releases/download/$V/$N.zip"
  echo "$SHA  .tools/godot.zip" | sha256sum -c - >&2
  python3 -m zipfile -e .tools/godot.zip .tools && chmod +x "$G" && rm .tools/godot.zip
fi
[ -f .godot/global_script_class_cache.cfg ] || "$G" --headless --path . --import >/dev/null 2>&1 || true
flock -u 9; exec 9>&-
if [ -n "${DISPLAY:-}" ]; then exec "$G" --path . --audio-driver Dummy -- "$@"
else exec xvfb-run -a "$G" --path . --audio-driver Dummy -- "$@"; fi
