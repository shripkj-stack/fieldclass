# Third-party code inside fieldclass.html

The licences and full notices are in [`THIRD_PARTY_NOTICES.md`](../../THIRD_PARTY_NOTICES.md) (and inside `fieldclass.html` itself).

FieldClass is one offline file, so these libraries are embedded in it (base64, in `src/vendor/`). Each file below is checked on every change: `tests/check_source.mjs` fails if a file changes without its record in `tools/vendor.json` (version, licence, SHA-256) being updated too.

| File | Library | npm package | Version | Licence | Used for |
|---|---|---|---|---|---|
| `blob-pdfjs.b64` | pdf.js (Mozilla) — display library | `pdfjs-dist` | 6.5.438 | Apache-2.0 | Reads and shows PDFs (Document Studio) |
| `blob-pdfworker.b64` | pdf.js (Mozilla) — worker | `pdfjs-dist` | 6.5.438 | Apache-2.0 | Parses PDFs in the background |
| `blob-openjpeg.b64` | OpenJPEG decoder (WebAssembly) | `pdfjs-dist (wasm/)` | 6.5.438 | Apache-2.0 (part of pdfjs-dist) | JPEG 2000 images inside PDFs |
| `blob-qcms.b64` | qcms colour management (WebAssembly) | `pdfjs-dist (wasm/)` | 6.5.438 | Apache-2.0 (part of pdfjs-dist) | ICC colour profiles inside PDFs |
| `blob-jbig2.b64` | JBIG2 decoder (WebAssembly) | `pdfjs-dist (wasm/)` | 6.5.438 | Apache-2.0 (part of pdfjs-dist) | JBIG2 scanned images inside PDFs |
| `blob-pdflib.b64` | pdf-lib | `pdf-lib` | 1.17.1 | MIT | Creates and edits PDFs (Document Studio) |
| `blob-sheetjs.b64` | SheetJS Community Edition | `@e965/xlsx` | 0.20.3 | Apache-2.0 | Excel import and export |

Also embedded, in `src/js/teaching/043-v1-21-bengali-bilingual-papers.js`: the **Noto Serif Bengali** font 5.3.0 (`@fontsource/noto-serif-bengali`, SIL Open Font License 1.1), for Bengali question papers.

Downloaded only when you ask, never embedded: the **Tesseract.js** OCR engine and its language data (Document Studio → Read scanned pages), and newer versions of the libraries above (Settings → Component updates), both from the public npm registry with integrity checks.

**Are they the real ones?** `node tools/vendor_check.mjs` downloads the packages named in `package.json` (fixed versions, checked with the SHA-512 values of the lock file) and compares every file here with the published one, byte for byte. It runs on every change.

**Updating a library:** change its version in `package.json` here and run `npm install --package-lock-only --ignore-scripts`, replace its file, update its record in `tools/vendor.json` (version, `bytes`, `sha256`), run `python tools/build.py` and the tests, and note the change in `CHANGELOG.md`. Settings → Component updates can also fetch, self-test and save newer versions on a user's own computer.
