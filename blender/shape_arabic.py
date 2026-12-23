"""Blender does not join Arabic letters, so give the joined forms their own keys.

Run:  python blender/shape_arabic.py <rubik-medium.ttf> <arabic.ttf>

Maps the letters of the name Mawj, in the forms they take inside the word, to
A (meem), B (waw) and C (jeem). Written left to right for Blender: "CBA".
"""
import sys

from fontTools.ttLib import TTFont

SOURCE, OUT = sys.argv[1:3]
JOINED = {"A": "uniFEE3", "B": "uniFEEE", "C": "uni062C"}

font = TTFont(SOURCE)
for table in font["cmap"].tables:
    if table.isUnicode():
        for letter, glyph in JOINED.items():
            table.cmap[ord(letter)] = glyph
font.save(OUT)
