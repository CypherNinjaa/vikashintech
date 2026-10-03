#!/usr/bin/env python3
"""
Subset Commit Mono to the characters this design actually sets in mono.

Mono is used only for labels, tags, dates, numbers, coordinates and inline
code — never for prose. The full latin charset is 47KB per weight; the glyphs
we use are a fraction of that.

Run from the project root after upgrading @fontsource/commit-mono:

    python scripts/subset-mono.py

Source files come from node_modules (gitignored), output lands in src/fonts
(committed), so a fresh clone builds without needing Python.
"""

from __future__ import annotations

import shutil
import sys
from pathlib import Path

from fontTools.subset import main as subset_main

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "node_modules" / "@fontsource" / "commit-mono" / "files"
OUT = ROOT / "src" / "fonts"

WEIGHTS = ("400", "500")

# Everything mono renders anywhere on the site.
GLYPHS = (
    "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
    "abcdefghijklmnopqrstuvwxyz"
    "0123456789"
    # punctuation + symbols used in labels, tags, meta lines and code
    " .,:;!?'\"`"
    "()[]{}<>"
    "-–—_/\\|"
    "@#$%^&*+="
    "·•©→↗⌘⏎"
    "~"
)


def build() -> int:
    if not SRC.is_dir():
        print(f"error: {SRC} not found — run `npm install` first.", file=sys.stderr)
        return 1

    OUT.mkdir(parents=True, exist_ok=True)
    unicodes = ",".join(f"U+{ord(c):04X}" for c in sorted(set(GLYPHS)))

    total_before = total_after = 0

    for weight in WEIGHTS:
        src = SRC / f"commit-mono-latin-{weight}-normal.woff2"
        dest = OUT / f"commit-mono-{weight}.woff2"

        if not src.is_file():
            print(f"error: missing {src}", file=sys.stderr)
            return 1

        before = src.stat().st_size

        subset_main(
            [
                str(src),
                f"--unicodes={unicodes}",
                "--flavor=woff2",
                f"--output-file={dest}",
                # Keep the features the design relies on; drop the rest.
                "--layout-features=kern,liga,calt,tnum",
                "--no-hinting",
                "--desubroutinize",
                "--drop-tables+=DSIG",
            ]
        )

        after = dest.stat().st_size
        total_before += before
        total_after += after
        pct = 100 * (1 - after / before)
        print(
            f"  {weight}: {before / 1024:6.1f} KB -> {after / 1024:5.1f} KB  (-{pct:.0f}%)"
        )

    # Remove the old unsubsetted copies if they are still lying around.
    for weight in WEIGHTS:
        stale = OUT / f"commit-mono-latin-{weight}-normal.woff2"
        if stale.is_file():
            stale.unlink()
            print(f"  removed stale {stale.name}")

    pct = 100 * (1 - total_after / total_before)
    print(
        f"\ntotal: {total_before / 1024:.1f} KB -> {total_after / 1024:.1f} KB  (-{pct:.0f}%)"
    )
    print(f"glyphs kept: {len(set(GLYPHS))}")
    return 0


if __name__ == "__main__":
    raise SystemExit(build())
