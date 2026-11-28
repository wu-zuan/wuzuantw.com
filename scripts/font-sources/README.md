# Font sources

Wuzuan Ink is a renamed, modified SIL OFL 1.1 derivative of LXGW WenKai TC.
Source TTFs are excluded from git. Generated WOFF2s are checked in; normal
`npm run build` does not download or regenerate fonts.

Fetch the Regular and Bold TTFs from the Google Fonts `ofl/lxgwwenkaitc`
directory into this folder. URLs and SHA-256 hashes of the source versions
used for this build are recorded in `public/fonts/ink/coverage.json`.
The required upstream license is in `public/fonts/OFL.txt`.

Regenerate the complete fonts after changing the outline design:

```sh
python -m pip install -r scripts/lettering-requirements.txt
python scripts/build-ink-fonts.py
```

This writes `font-build/wuzuan-ink-400.woff2` and `wuzuan-ink-700.woff2` (all
22,401 characters each) and the SVG lettering. They are checked in but not
served: `npm run build` subsets them to the characters the site uses (see
`lib/fonts.js`), so adding text never requires running this script.
The font's outlines and generated SVG lettering are OFL; they are not
original-from-scratch Chinese glyph designs.
