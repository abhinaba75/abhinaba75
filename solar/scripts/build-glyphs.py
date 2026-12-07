#!/usr/bin/env python3
"""Regenerate src/glyphs.js from the two variable font subsets the cards use.

Install once:
    python3 -m pip install "fonttools[woff2]"

Inputs are the latin subsets Google Fonts serves for Inter and JetBrains Mono.
Download them (any recent variable release works), then run:

    python3 scripts/build-glyphs.py inter-latin.woff2 jbmono-latin.woff2

The outlines are normalised to 1em with y pointing down, so the renderer can
place them with translate(x, baseline) scale(font-size). GitHub's image proxy
blocks fonts with CSP font-src 'none'; drawing paths keeps the artwork exact.
"""

import json
import os
import re
import sys

from fontTools.misc.transform import Transform
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

CHARS = [chr(c) for c in range(32, 127)] + [
    "\u00a0", "\u00b7", "\u2013", "\u2014", "\u2018", "\u2019", "\u201c", "\u201d", "\u2026", "\u00d7",
]
WEIGHTS = {"i4": 400, "i6": 600, "i7": 700, "i8": 800}


def trim(path):
    return re.sub(r"(-?\d+\.\d{3})\d+", lambda m: m.group(1), path)


def extract(path, weight):
    font = TTFont(path)
    if "fvar" in font:
        instantiateVariableFont(font, {"wght": weight}, inplace=True)
    upm = font["head"].unitsPerEm
    cmap = font.getBestCmap()
    glyphs = font.getGlyphSet()
    out = {}
    for char in CHARS:
        name = cmap.get(ord(char))
        if not name:
            continue
        pen = SVGPathPen(glyphs)
        glyphs[name].draw(TransformPen(pen, Transform(1 / upm, 0, 0, -1 / upm, 0, 0)))
        path = trim(pen.getCommands())
        if path:
            out[ord(char)] = path
    return out


def main():
    if len(sys.argv) != 3:
        sys.exit("usage: build-glyphs.py inter-latin.woff2 jbmono-latin.woff2")
    inter, mono = sys.argv[1], sys.argv[2]
    fonts = {key: extract(inter, weight) for key, weight in WEIGHTS.items()}
    fonts["m4"] = extract(mono, 400)
    body = (
        "// Glyph outlines, normalised to 1em with y down, extracted from the same\n"
        "// Inter and JetBrains Mono subsets the cards used to embed. Drawing text as\n"
        "// paths keeps the artwork identical wherever it is shown: GitHub's image proxy\n"
        "// sets font-src 'none', which blocks even data-URI fonts. Regenerate with\n"
        "// scripts/build-glyphs.py (see its header for the fonts it expects).\n"
        "export const GLYPHS = " + json.dumps(fonts, separators=(",", ":")) + ";\n"
    )
    out = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "src", "glyphs.js")
    with open(out, "w", encoding="utf-8") as handle:
        handle.write(body)
    print(f"wrote {out} ({os.path.getsize(out)} bytes, {len(fonts)} weights)")


if __name__ == "__main__":
    main()
