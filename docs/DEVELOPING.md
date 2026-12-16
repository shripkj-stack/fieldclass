# Developing FieldClass

FieldClass is delivered as one self-contained file, `fieldclass.html`, so that it runs offline from a double-click.
The code is kept in **`src/`** as ordinary files and `fieldclass.html` is **built** from them.

## The two rules

1. **Edit the files in `src/`, never `fieldclass.html` directly.**
2. **After editing, run `python tools/build.py`** and commit both the source change and the rebuilt `fieldclass.html`.

`python tools/build.py --check` fails if `fieldclass.html` is not exactly what `src/` builds, or if the R reference
data embedded in the app differ from `validation/`. The automated tests on GitHub run this check on every push.

## How the build works

`tools/manifest.txt` lists every source file in order. The build concatenates them byte for byte — nothing is
minified, rewritten or generated — so every line of `fieldclass.html` comes from exactly one source file, and
the browser runs the scripts in manifest order. Python 3 is all that is needed.

| Folder | What it holds |
|---|---|
| `src/page/` | The HTML around the scripts and styles: `<head>`, the app shell (sidebar, top bar), and the tags that open and close each script. |
| `src/css/` | `main.css` (layout and components) and `dark.css` (dark mode). Later features add their own CSS from JavaScript. |
| `src/js/00-theme-before-paint.js` | Applies dark mode before the page is drawn. |
| `src/js/core/` | The main script, one file per feature, numbered in load order (`064-v1-40-biology-toolkit-dose-response-lc50-ld50.js`). The version in the name is the release that added it. |
| `src/js/later/` | Later scripts, one folder per release (`08-v1-56-data-visualisation/`). They run after the core and may replace or wrap earlier functions. |
| `src/data/` | `r-reference.json` (the R reference values for the Validation page) and `r-reference-script.json` (the R script that computes them, as a JSON string). Both are copies of `validation/`; update them with `python tools/build.py --sync`. |
| `src/vendor/` | Bundled third-party engines (PDF.js, pdf-lib, SheetJS, OpenJPEG, Little CMS, JBIG2) as base64 — not edited by hand; see `THIRD_PARTY_NOTICES.md` and the component updater in Settings. |

## Layers: replacing and wrapping functions

FieldClass grew release by release, and a later file can change an earlier function in two ways:

- **Replace:** declare `function name(…)` again in a later script. The later declaration is used from then on.
- **Wrap:** keep the earlier version and add to it:
  ```js
  try { const _old = name; window.name = function () { const r = _old.apply(this, arguments); /* extra work */ return r } } catch (e) {}
  ```

Before changing a function, find every layer:

```bash
python tools/where.py datasetEditor     # each definition and wrapper, the one in use marked →
python tools/where.py --redefined       # all names defined or wrapped more than once
```

When you change behaviour, prefer editing the definition that is in use, or add a wrapper in the newest layer;
do not edit a definition that a later layer replaces (your change would never run).

## Adding a feature

1. Create a folder `src/js/later/NN-vX-YY-short-name/` with your script file(s), and add them to `tools/manifest.txt`
   together with the `<script>` and `</script>` page pieces (copy the pattern of the previous release).
2. Register a new page as the existing pages do (the `pages` breadcrumbs, the sidebar groups, `go()`), keep it offline
   (the Content Security Policy blocks network access anyway), escape every user-supplied text with `esc()`,
   and give dialogs and charts accessible names.
3. New calculations need R reference cases: add them to `validation/fieldclass_reference.R`, regenerate
   `validation/fieldclass_reference.json` in R, run `python tools/build.py --sync`, and route the case ids to your
   code in `valCompute` (see the data-visualisation layer for an example with the `dv_` prefix).
4. Update the user guide (`UG` chapters in `src/js/core/049-…` and `docs/USER_GUIDE.md`) and `CHANGELOG.md`.

## Checks before a pull request

```bash
python tools/build.py --check
cd tests && npm install && npx playwright install chromium && npm test
```

`npm test` runs every R reference case inside the app, opens every page in a headless browser and checks the
example data.
