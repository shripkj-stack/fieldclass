# Third-party components

`fieldclass.html` bundles the components below. Each keeps its own licence; their full licence texts are also embedded in the HTML file itself.

| Component | Version | Licence | Use in the app |
|---|---|---|---|
| [pdf.js](https://github.com/mozilla/pdf.js) (`pdfjs-dist`), with its OpenJPEG, JBIG2 and qcms WebAssembly decoders | 6.5.438 | Apache-2.0 | Reading and rendering PDFs (Document Studio, literature) |
| [pdf-lib](https://github.com/Hopding/pdf-lib) | 1.17.1 | MIT | Merging, splitting and editing PDFs |
| [SheetJS Community Edition](https://sheetjs.com) (`xlsx`) | 0.20.3 | Apache-2.0 | Excel (.xlsx/.xls) import and export |
| [Noto Serif Bengali](https://github.com/notofonts/bengali) via `@fontsource/noto-serif-bengali` (Bengali subset) | 5.3.0 | SIL Open Font License 1.1 | Bengali text on screen, in printed papers and in Word exports |
| [Lucide](https://lucide.dev) icons via `lucide-static`, converted to a font by `tools/icons.py` | 1.94.0 | ISC; some icons MIT (Feather) | Icons on every page and in diagrams (`tools/diagram_icons.py`) |

Not bundled, downloaded only if the user chooses to install them (from registry.npmjs.org, checked against the registry's SHA-512 values, then used offline):

| Component | Licence | Use |
|---|---|---|
| [tesseract.js](https://github.com/naptha/tesseract.js) and tesseract.js-core | Apache-2.0 | Optional OCR of scanned PDFs and images |
| Tesseract language data (eng, ben) | Apache-2.0 | Optional OCR |
| Newer versions of the bundled components (optional component updater) | as above | Updates |

The R packages named in exported R scripts (vegan, lme4, lmerTest, glmmTMB, performance, metafor, rstatix, multcompView) are **not** part of this software; they are used only when the user runs an exported script in their own R installation.
