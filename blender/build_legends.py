"""Draws the legend atlas: Latin top-left, its Arabic twin bottom-right.

Run:  python blender/build_legends.py <rubik-semibold.ttf> public/ocean/legends.png

8 x 8 cells of 256 px, white on black. The pairs follow the standard Arabic
(101) layout, so the sea is an accurate bilingual keyboard repeated forever.
"""
import io
import sys

from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont

FONT, OUT = sys.argv[1:3]
CELL = 256
ROWS = [
    list("1234567890-="),
    list("QWERTYUIOP[]"),
    list("ASDFGHJKL;'\\"),
    ["\u00a7"] + list("ZXCVBNM,./") + ["\u2191"],
    ["{ }", "</>", "=>", "&&", "AI", "Esc", "Fn", "Tab"],
]
ARABIC = dict(zip("QWERTYUIOP[]", "ضصثقفغعهخحجد")) | dict(zip("ASDFGHJKL;'", "شسيبلاتنمكط")) | dict(zip("ZXCVBNM,./", "ئءؤرلىةوزظ"))

LAM_ALEF = "\ufefb"
ARABIC["B"] = LAM_ALEF


def with_lam_alef(path):
    """Rubik has the lam-alef ligature but no code point for it, so add one."""
    font = TTFont(path)
    for table in font["cmap"].tables:
        if table.isUnicode():
            table.cmap[ord(LAM_ALEF)] = "uniFEFB"
    data = io.BytesIO()
    font.save(data)
    return data.getvalue()


font_bytes = with_lam_alef(FONT)
atlas = Image.new("L", (CELL * 8, CELL * 8), 0)
draw = ImageDraw.Draw(atlas)
big, mid, small = (ImageFont.truetype(io.BytesIO(font_bytes), s, layout_engine=ImageFont.Layout.BASIC) for s in (118, 92, 70))


index = 0
for row in ROWS:
    for glyph in row:
        ox, oy = index % 8 * CELL, index // 8 * CELL
        arabic = ARABIC.get(glyph)
        if arabic:
            draw.text((ox + 40, oy + 24), glyph, font=big, fill=255)
            draw.text((ox + CELL - 38, oy + CELL - 30), arabic, font=mid, fill=235, anchor="rs")
        elif len(glyph) > 1:
            draw.text((ox + CELL / 2, oy + CELL / 2), glyph, font=small, fill=255, anchor="mm")
        elif glyph == "\u2191":
            cx, cy = ox + CELL / 2, oy + CELL / 2
            draw.line([(cx, cy + 46), (cx, cy - 40)], fill=255, width=18)
            draw.line([(cx - 36, cy - 6), (cx, cy - 44), (cx + 36, cy - 6)], fill=255, width=18, joint="curve")
        else:
            draw.text((ox + 40, oy + 24), glyph, font=big, fill=255)
        index += 1
print(index, "legends")
atlas.resize((1024, 1024), Image.LANCZOS).save(OUT, optimize=True)
