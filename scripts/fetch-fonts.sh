#!/usr/bin/env bash
# Downloads the OFL fonts used by scripts/generate-assets.mjs into
# scripts/assets/fonts/. They are not committed; the generated SVGs already
# contain the glyph outlines, so the README needs nothing from this step.
set -euo pipefail
dir="$(cd "$(dirname "$0")" && pwd)/assets/fonts"
mkdir -p "$dir"
base="https://raw.githubusercontent.com/google/fonts/main/ofl"
fetch() { curl -fsSL "$base/$1" -o "$dir/$(basename "$1")"; }
fetch "anton/Anton-Regular.ttf"
fetch "instrumentserif/InstrumentSerif-Italic.ttf"
fetch "instrumentserif/InstrumentSerif-Regular.ttf"
fetch "dmmono/DMMono-Regular.ttf"
fetch "dmmono/DMMono-Medium.ttf"
echo "fonts ready in $dir"
