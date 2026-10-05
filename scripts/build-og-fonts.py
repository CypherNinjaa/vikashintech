#!/usr/bin/env python3
"""
Build the OG-card fonts.

`next/og` (Satori) accepts ttf/otf/woff but NOT woff2, and caps the whole
OG bundle — JSX, CSS, fonts, images — at 500KB. The upstream Newsreader
variable TTFs are 441KB and 484KB, so they cannot be used as shipped.

Two reductions, in order:
  1. Instance the variable font to a single weight/optical size, which drops
     the variation tables entirely.
  2. Subset to the glyphs an OG card can actually render.

Run from the project root:

    python scripts/build-og-fonts.py
"""

from __future__ import annotations

import sys
from pathlib import Path

from fontTools import ttLib
from fontTools.subset import main as subset_main
from fontTools.varLib import instancer

ROOT = Path(__file__).resolve().parent.parent
OG = ROOT / "assets" / "og"

# OG cards render a name, a project/post title and a stack line. Latin text and
# the punctuation this site actually uses — em dash, middle dot, curly quotes.
GLYPHS = (
    "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
    "abcdefghijklmnopqrstuvwxyz"
    "0123456789"
    " .,:;!?'\"()[]{}/\\|-_+=@#&*%$"
    "—–’‘“”·•©→"
)

SOURCES = [
    # (source, output name, wght, opsz) — wght/opsz are None for static fonts.
    ("Newsreader-var.ttf", "newsreader-400.ttf", 400, 36),
    ("Newsreader-Italic-var.ttf", "newsreader-400-italic.ttf", 400, 36),
    (
        ROOT
        / "node_modules"
        / "@fontsource"
        / "commit-mono"
        / "files"
        / "commit-mono-latin-400-normal.woff",
        "commit-mono-400.ttf",
        None,
        None,
    ),
]

# Satori's font parser throws `ReferenceError: ltagTable is not defined` on any
# font carrying a macOS language-tag table. Dropping `ltag` is not enough on its
# own — the `name` records that reference it have to go too, which is what
# restricting to the Windows/English language ID does.
DROP_TABLES = "DSIG,ltag,meta"
NAME_LANGUAGES = "0x0409"


def build() -> int:
    if not OG.is_dir():
        print(f"error: {OG} not found", file=sys.stderr)
        return 1

    unicodes = ",".join(f"U+{ord(c):04X}" for c in sorted(set(GLYPHS)))
    total_before = total_after = 0

    for src_name, out_name, wght, opsz in SOURCES:
        src = src_name if isinstance(src_name, Path) else OG / src_name
        if not src.is_file():
            print(f"error: missing {src}", file=sys.stderr)
            return 1

        before = src.stat().st_size
        tmp = OG / f".tmp-{out_name}"
        dest = OG / out_name

        font = ttLib.TTFont(str(src))

        # 1. Pin the axes on variable sources — removes fvar/gvar/HVAR and the
        #    rest of the variation data. Static sources skip this.
        if wght is not None:
            instancer.instantiateVariableFont(
                font,
                {"wght": wght, "opsz": opsz},
                inplace=True,
                updateFontNames=False,
            )

        # Output must be plain TTF: Satori rejects woff2, and a woff input has
        # to be decompressed on the way out.
        font.flavor = None
        font.save(str(tmp))
        font.close()

        # 2. Subset.
        subset_main(
            [
                str(tmp),
                f"--unicodes={unicodes}",
                f"--output-file={dest}",
                "--layout-features=kern,liga,calt",
                "--no-hinting",
                "--desubroutinize",
                f"--drop-tables+={DROP_TABLES}",
                "--name-IDs=1,2,3,4,6",
                f"--name-languages={NAME_LANGUAGES}",
            ]
        )
        tmp.unlink()

        # Belt and braces: confirm the table Satori trips on is really gone.
        check = ttLib.TTFont(str(dest))
        assert "ltag" not in check, f"{out_name} still carries an ltag table"
        check.close()

        after = dest.stat().st_size
        total_before += before
        total_after += after
        print(
            f"  {out_name:28} {before / 1024:7.1f} KB -> {after / 1024:6.1f} KB"
            f"  (-{100 * (1 - after / before):.0f}%)"
        )

    # The downloaded variable sources are build inputs only; they must not ship.
    for src_name, _, _, _ in SOURCES:
        if not isinstance(src_name, Path):
            (OG / src_name).unlink(missing_ok=True)

    print(
        f"\ntotal: {total_before / 1024:.1f} KB -> {total_after / 1024:.1f} KB"
        f"  (OG bundle cap is 500 KB)"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(build())
