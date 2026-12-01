"""Build public/fonts/ar-digits-{400,500,600,700}.woff2: the tiny font that makes
Arabic pages show Arabic-Indic numerals while the HTML keeps Latin digits.

What it covers (keep app/globals.css `unicode-range` in sync):
  0-9  -> IBM Plex Sans Arabic's Arabic-Indic digits, proportional by default
          (so "عيار 21" has no gaps); `tnum` (the .num class) gives equal widths
          so live prices and table columns don't jitter.
  .    -> Plex's period, but between two digits it becomes the Arabic decimal
          separator (٫), so 101.26 reads ١٠١٫٢٦.
  ,    -> Plex's comma, between two digits the Arabic thousands separator (٬).
  %    -> the Arabic percent sign (٪).

Also builds public/fonts/tr-numbers.woff2 for Turkish pages: Geist's own digits,
period and comma (variable, every weight), with the separators swapped between
digits so 3,609.70 reads 3.609,70 as Turkish readers write it.

Run after `npm run build` (it reads the Plex and Geist files next/font put in .next/static/media):
    python scripts/build-ar-digits.py
"""

import copy
import glob
import io
import os

from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont

WEIGHTS = (400, 500, 600, 700)
ARABIC_KEEP = [0x0660 + i for i in range(10)] + [0x066A, 0x066B, 0x066C]


def plex_files():
    arabic, latin = {}, {}
    for f in glob.glob(".next/static/media/*.woff2"):
        try:
            t = TTFont(f)
        except Exception:
            continue
        name = t["name"].getDebugName(1) or ""
        if "Plex Sans Arabic" not in name:
            continue
        cmap = t.getBestCmap() or {}
        w = t["OS/2"].usWeightClass
        if 0x0660 in cmap:
            arabic.setdefault(w, f)
        elif 0x2E in cmap and 0x2C in cmap:
            latin.setdefault(w, f)
    return arabic, latin


def build(weight, arabic_src, latin_src, out):
    t = TTFont(arabic_src)
    cmap = t.getBestCmap()
    digits = [cmap[0x0660 + i] for i in range(10)]
    percent, decimal, thousands = cmap[0x066A], cmap[0x066B], cmap[0x066C]

    opts = Options()
    opts.layout_features = []
    opts.name_IDs = [1, 2, 4, 6]
    opts.notdef_outline = True
    opts.glyph_names = True
    sub = Subsetter(opts)
    sub.populate(unicodes=ARABIC_KEEP)
    sub.subset(t)

    glyf, hmtx = t["glyf"], t["hmtx"]
    order = list(t.getGlyphOrder())

    # Period and comma from the same family's Latin file (same 1000-unit em).
    lat = TTFont(latin_src)
    lcmap = lat.getBestCmap()
    for code, new in ((0x2E, "period.lat"), (0x2C, "comma.lat")):
        src = lcmap[code]
        g = copy.deepcopy(lat["glyf"][src])
        if g.isComposite():
            raise SystemExit(f"{new} is composite in {latin_src}")
        glyf[new] = g
        hmtx[new] = lat["hmtx"][src]
        order.append(new)

    # Tabular copies: every digit centred in one shared width.
    for g in digits:
        glyf[g].recalcBounds(glyf)
    widest = max(glyf[g].xMax - glyf[g].xMin for g in digits)
    tab = widest + 2 * 24
    tnum = []
    for g in digits:
        src = glyf[g]
        ink = src.xMax - src.xMin
        lsb = (tab - ink) // 2
        dup = copy.deepcopy(src)
        dup.coordinates.translate((lsb - src.xMin, 0))
        dup.recalcBounds(glyf)
        name = f"{g}.tnum"
        glyf[name] = dup
        hmtx[name] = (tab, dup.xMin)
        order.append(name)
        tnum.append(name)

    t.setGlyphOrder(order)
    glyf.glyphOrder = order
    assert len(order) == len(set(order)) == len(glyf.glyphs), "glyph names collide"

    for table in t["cmap"].tables:
        if table.isUnicode():
            m = {}
            for i in range(10):
                m[0x30 + i] = digits[i]
            m[0x2E] = "period.lat"
            m[0x2C] = "comma.lat"
            m[0x25] = percent
            table.cmap = m

    for rec in t["name"].names:
        if rec.nameID in (1, 4):
            rec.string = "GPA Arabic Digits"
        elif rec.nameID == 6:
            rec.string = "GPAArabicDigits"

    # Round-trip so the new glyphs are part of the compiled font before adding features.
    buf = io.BytesIO()
    t.save(buf)
    buf.seek(0)
    t = TTFont(buf)

    d = " ".join(digits)
    n = " ".join(tnum)
    fea = f"""
languagesystem DFLT dflt;
languagesystem arab dflt;
languagesystem latn dflt;
@D = [{d}];
@T = [{n}];
@ALL = [{d} {n}];
feature tnum {{ sub @D by @T; }} tnum;
feature calt {{
  sub @ALL period.lat' @ALL by {decimal};
  sub @ALL comma.lat' @ALL by {thousands};
}} calt;
"""
    addOpenTypeFeaturesFromString(t, fea)
    t.flavor = "woff2"
    t.save(out)
    print(weight, "tabular", tab, os.path.getsize(out), "bytes")


def build_tr(out):
    src = None
    for f in glob.glob(".next/static/media/*.woff2"):
        try:
            t = TTFont(f)
        except Exception:
            continue
        if (t["name"].getDebugName(1) or "") == "Geist" and "fvar" in t and 0x2E in (t.getBestCmap() or {}):
            src = f
            break
    if not src:
        raise SystemExit("Geist not found: run `npm run build` first")
    t = TTFont(src)
    names = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"]
    tab = [f"{n}.tf" for n in names]
    opts = Options()
    opts.layout_features = []
    opts.name_IDs = [1, 2, 4, 6]
    opts.notdef_outline = True
    opts.glyph_names = True
    sub = Subsetter(opts)
    sub.populate(unicodes=[0x2C, 0x2E] + list(range(0x30, 0x3A)), glyphs=tab)
    sub.subset(t)
    for rec in t["name"].names:
        if rec.nameID in (1, 4):
            rec.string = "GPA TR Numbers"
        elif rec.nameID == 6:
            rec.string = "GPATRNumbers"
    d, n = " ".join(names), " ".join(tab)
    fea = f"""
languagesystem DFLT dflt;
languagesystem latn dflt;
@D = [{d}];
@T = [{n}];
@ALL = [{d} {n}];
feature tnum {{ sub @D by @T; }} tnum;
feature calt {{
  sub @ALL period' @ALL by comma;
  sub @ALL comma' @ALL by period;
}} calt;
"""
    addOpenTypeFeaturesFromString(t, fea)
    t.flavor = "woff2"
    t.save(out)
    print("tr", os.path.getsize(out), "bytes")


def main():
    arabic, latin = plex_files()
    os.makedirs("public/fonts", exist_ok=True)
    for w in WEIGHTS:
        if w not in arabic or w not in latin:
            raise SystemExit(f"missing Plex weight {w}: run `npm run build` first")
        build(w, arabic[w], latin[w], f"public/fonts/ar-digits-{w}.woff2")
    build_tr("public/fonts/tr-numbers.woff2")


if __name__ == "__main__":
    main()
