"""Build the full Wuzuan Ink source fonts (SIL OFL 1.1).

This is a custom derivative of LXGW WenKai TC, not a claim of original CJK
letter skeletons. Every glyph receives the same outline treatment, and both
weights keep the upstream character repertoire.

Output: font-build/wuzuan-ink-{400,700}.woff2, the complete fonts. They are NOT
served. `npm run build` (lib/fonts.js) subsets them at build time down to the
characters the site actually uses, so this script only needs re-running when the
outline design itself changes. It also regenerates the SVG lettering.
"""
from pathlib import Path
from copy import deepcopy
import math
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables._g_l_y_f import Glyph, GlyphCoordinates
from fontTools.pens.svgPathPen import SVGPathPen

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'scripts/font-sources'
OUT = ROOT / 'font-build'
OUT.mkdir(parents=True, exist_ok=True)
FAMILY = 'Wuzuan Ink'

def customize(font):
    glyf=font['glyf']
    drawn={}
    for index,name in enumerate(font.getGlyphOrder()):
        coords, endpoints, flags = glyf[name].getCoordinates(glyf)
        glyph = Glyph()
        if not coords:
            glyph.numberOfContours=0
        else:
            # A controlled forward lean, compact body and a shallow rising pen
            # arc. Applied to real outlines, including composite glyphs.
            advance=font['hmtx'][name][0]
            phase=(sum(map(ord,name)) % 7 - 3)*.45
            points=[]
            for x,y in coords:
                nx=advance/2 + (x-advance/2)*.94 + (y-350)*.065
                nx+=4*math.sin((y+80)*math.pi/1000)
                ny=y*.98 + 6*math.sin(x*math.pi/1000) + phase
                points.append((round(nx),round(ny)))
            glyph.numberOfContours=len(endpoints)
            glyph.coordinates=GlyphCoordinates(points)
            glyph.endPtsOfContours=endpoints
            glyph.flags=flags
        drawn[name]=glyph
    for name,glyph in drawn.items():
        glyf[name]=glyph
        glyph.recalcBounds(glyf)
        advance,_=font['hmtx'][name]
        font['hmtx'][name]=(advance,getattr(glyph,'xMin',0))
    weight=font['OS/2'].usWeightClass
    style='Bold' if weight >= 600 else 'Regular'
    # Keep upstream copyright and license records. Rename all family identifiers.
    replacements={1:FAMILY,2:style,3:f'WuzuanInk-{style}-1.000',
                  4:f'{FAMILY} {style}',5:'Version 1.000',
                  6:f'WuzuanInk-{style}',16:FAMILY,17:style,
                  10:'Custom outline derivative of LXGW WenKai TC. SIL OFL 1.1. '
                     'Narrowed glyph body, forward pen angle, rising contour arc.'}
    font['name'].names=[n for n in font['name'].names if n.nameID not in replacements]
    for name_id,value in replacements.items():
        font['name'].setName(value,name_id,3,1,0x409)
    font['head'].created=font['head'].modified=3862400000
    font.recalcTimestamp=False
    # Fixed horizontal metrics remain available for dynamic time/date displays.
    return font

def save_full(font,filename):
    copy=deepcopy(font)
    options=subset.Options()
    options.hinting=False
    options.drop_tables += ['meta']
    options.name_IDs=['*']
    options.name_legacy=True
    options.name_languages=['*']
    subsetter=subset.Subsetter(options=options)
    subsetter.populate(unicodes=list(copy.getBestCmap()))
    subsetter.subset(copy)
    copy.flavor='woff2'
    copy.save(OUT/filename)

def export_wordmark(font,text,filename):
    glyphset=font.getGlyphSet()
    cmap=font.getBestCmap()
    paths=[]; cursor=30
    for char in text:
        name=cmap[ord(char)]
        pen=SVGPathPen(glyphset)
        glyphset[name].draw(pen)
        paths.append(f'<path transform="translate({cursor},1040) scale(1,-1)" d="{pen.getCommands()}"/>')
        cursor+=font['hmtx'][name][0]
    svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {cursor+30} 1340" fill="#e0e0e0"><title>{text}</title>{"".join(paths)}</svg>'
    (ROOT/'public/images/identity'/filename).write_text(svg,encoding='utf-8')

def main():
    reference=None
    for style,weight in [('Regular',400),('Bold',700)]:
        font=customize(TTFont(SOURCE/f'LXGWWenKaiTC-{style}.ttf'))
        supported=set(font.getBestCmap())
        if reference is not None:
            assert supported==reference,'Weights must cover the same characters'
        reference=supported
        filename=f'wuzuan-ink-{weight}.woff2'
        save_full(font,filename)
        print(f'{style}: {len(supported)} characters -> font-build/{filename} ({(OUT/filename).stat().st_size:,} bytes)',flush=True)
        if weight==700:
            export_wordmark(font,'Wuzuan','wuzuan-wordmark.svg')
            export_wordmark(font,'吳鑽','wuzuan-name.svg')

if __name__=='__main__':
    main()
