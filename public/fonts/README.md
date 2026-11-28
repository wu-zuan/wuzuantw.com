# Wuzuan Ink

A site-specific handwriting treatment of **LXGW WenKai TC**, licensed under
SIL Open Font License 1.1. Copyright 2024 The LXGW WenKai Project Authors
(https://github.com/lxgw/LxgwWenkaiTC). The full upstream notice is in `OFL.txt`.
The modified font and SVG lettering remain under OFL, not the site's ISC license.

This is a custom derivative, not a claim that 22,401 glyphs were drawn from
scratch, nor a claim that this style has never existed on another website.

Design changes apply to every glyph in both Regular (400) and Bold (700):

- A 94% width treatment around the advance center, retaining readable spacing.
- A consistent forward pen angle.
- A shallow rising contour arc and restrained baseline variation.
- Renamed family metadata, without claiming upstream author endorsement.

All 22,401 supported codepoints are included in **both** weights. This covers
the site's Traditional Chinese, English, numbers and punctuation, plus the
upstream repertoire. It does not cover all of Unicode. System fallback remains
available only for unsupported characters or when font files cannot load.

## How the font reaches the browser

The complete fonts (both weights, all 22,401 codepoints) live in `font-build/`
and are **not** served. `npm run build` (see `lib/fonts.js`) renders every page,
collects the characters actually used, and cuts the complete fonts down to just
those characters. The result is written to `dist/fonts/ink/` with content-hash
file names, plus a generated `dist/css/ink-fonts.css`. New text therefore needs
no manual font step, and unchanged text keeps the same cached URL. The dev
server (`server.js`) does the same at startup.

Characters outside the 22,401 supported codepoints (for example emoji) fall back
to the system font.

`font-build/` only has to be regenerated when the outline design itself changes:

```sh
python -m pip install -r scripts/lettering-requirements.txt
python scripts/build-ink-fonts.py   # or: npm run fonts
```

See `scripts/font-sources/README.md` for where the upstream TTFs come from.
