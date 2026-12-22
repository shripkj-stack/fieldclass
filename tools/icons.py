"""The icon font of the app (v1.69): Lucide line icons (ISC licence) on the code points of the symbols used in the pages.
Usage: python3 tools/icons.py LUCIDE_ICONS_DIR      (npm i lucide-static; pip install fonttools brotli skia-pathops)
Reads tools/icons/map.json; writes src/css/icons.css. A new symbol in a page: add it to the map and run this again."""
import base64, io, json, math, pathlib, re, sys
import xml.etree.ElementTree as ET
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.svgLib.path import SVGPath
from fontTools.svgLib.path.parser import parse_path
import pathops
ROOT = pathlib.Path(__file__).resolve().parent.parent
src, M = pathlib.Path(sys.argv[1]), json.loads((ROOT / 'tools/icons/map.json').read_text(encoding='utf8'))
UPM, W = 1200, 1.8  # 24-unit grid × 50; the stroke is a little lighter than Lucide's 2


def f(e, k, d=0.0): return float(e.get(k, d))


def d_of(e):
    t = e.tag.split('}')[-1]
    if t == 'path': return e.get('d')
    if t == 'line': return f"M{f(e,'x1')} {f(e,'y1')}L{f(e,'x2')} {f(e,'y2')}"
    if t in ('polyline', 'polygon'): return 'M' + e.get('points') + ('Z' if t == 'polygon' else '')
    if t in ('circle', 'ellipse'):
        cx, cy, rx, ry = f(e, 'cx'), f(e, 'cy'), f(e, 'rx', e.get('r', 0)), f(e, 'ry', e.get('r', 0))
        return f'M{cx-rx} {cy}A{rx} {ry} 0 1 0 {cx+rx} {cy}A{rx} {ry} 0 1 0 {cx-rx} {cy}Z'
    if t == 'rect':
        x, y, w, h = f(e, 'x'), f(e, 'y'), f(e, 'width'), f(e, 'height'); r = min(f(e, 'rx', e.get('ry', 0)), w / 2, h / 2)
        if not r: return f'M{x} {y}H{x+w}V{y+h}H{x}Z'
        return f'M{x+r} {y}H{x+w-r}A{r} {r} 0 0 1 {x+w} {y+r}V{y+h-r}A{r} {r} 0 0 1 {x+w-r} {y+h}H{x+r}A{r} {r} 0 0 1 {x} {y+h-r}V{y+r}A{r} {r} 0 0 1 {x+r} {y}Z'
    return None


def glyph(name):
    p = pathops.Path()
    for e in ET.parse(src / (name + '.svg')).getroot():
        d = d_of(e)
        if d:
            s = pathops.Path(); parse_path(d, s.getPen(glyphSet=None)); s.convertConicsToQuads()
            s.stroke(W, pathops.LineCap.ROUND_CAP, pathops.LineJoin.ROUND_JOIN, 4); s.convertConicsToQuads(); p.addPath(s) if hasattr(p, 'addPath') else s.draw(p.getPen(glyphSet=None))
    p.simplify(fix_winding=True, keep_starting_points=False)
    pen = TTGlyphPen(None); q = Cu2QuPen(pen, 1.0, reverse_direction=False)
    from fontTools.pens.transformPen import TransformPen
    p.draw(TransformPen(q, (50, 0, 0, -50, 0, 1000)))  # the icon sits a little below the baseline, like a letter with a descender
    return pen.glyph()


names, cmap, G = ['.notdef'], {}, {'.notdef': TTGlyphPen(None).glyph()}
for ch, n in M.items():
    if n not in G: G[n] = glyph(n); names.append(n)
    cmap[ord(ch)] = n
fb = FontBuilder(UPM, isTTF=True); fb.setupGlyphOrder(names); fb.setupCharacterMap(cmap); fb.setupGlyf(G)
fb.setupHorizontalMetrics({n: (UPM, getattr(G[n], 'xMin', 0) or 0) for n in names}); fb.setupHorizontalHeader(ascent=1000, descent=-200)
fb.setupNameTable({'familyName': 'FC Icons', 'styleName': 'Regular', 'copyright': 'Icons: Lucide contributors, ISC licence'}); fb.setupOS2(sTypoAscender=1000, sTypoDescender=-200, usWinAscent=1000, usWinDescent=200); fb.setupPost()
fb.font['head'].created = fb.font['head'].modified = 3850000000  # the same file from the same icons
b = io.BytesIO(); fb.font.flavor = 'woff2'; fb.font.recalcTimestamp = False; fb.save(b)
rng = ','.join(f'U+{c:X}' for c in sorted(cmap))
(ROOT / 'src/css/icons.css').write_text('/* v1.69 icon font, made by tools/icons.py from Lucide (https://lucide.dev, ISC licence, © Lucide contributors): the symbols in the pages are drawn as line icons in the colour of the text. */\n@font-face{font-family:"FC Icons";font-display:block;src:url(data:font/woff2;base64,' + base64.b64encode(b.getvalue()).decode() + ') format("woff2");unicode-range:' + rng + '}\n', encoding='utf8')
print(f'{len(cmap)} symbols, {len(names)-1} icons, {len(b.getvalue())} bytes')
