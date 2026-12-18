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
4. Add a feature test in `tests/features/` (see below) that would fail if the feature broke.
5. Update the user guide (`UG` chapters in `src/js/core/049-…` and `docs/USER_GUIDE.md`) and `CHANGELOG.md`.

## Checks before a pull request

```bash
python tools/build.py --check
cd tests && npm install && npx playwright install chromium && npm test
```

`npm test` runs both sets of checks below. GitHub Actions runs them on every push to `main` and every pull
request, as two jobs; the feature tests' report (with a screenshot and a trace of any failure) is kept as a
download on the workflow run.

- **`npm run validate`** (`tests/run_validation.mjs`) runs every R reference case inside the app, opens every page
  and checks the example data.
- **`npm run features`** runs the browser tests in `tests/features/` with Playwright Test (about 3 minutes on two
  cores). `npx playwright test backup` runs only the files whose names contain "backup";
  `npx playwright test --ui` opens them in an interactive window; `npm run report` shows the last report.

| File | What it checks |
|---|---|
| `workspace.spec.mjs` | work survives a reload; backup restore (replace and merge, with a safety copy); Recently deleted |
| `backup-protection.spec.mjs` | password-protected backups: encrypted, wrong password and tampered file refused, check / change / turn off, Erase everything removes the key |
| `backup-status-recovery.spec.mjs` | the backup status indicator and reminder; encrypted automatic folder backups; recovering an empty workspace from the newest backup in a folder |
| `safeguards.spec.mjs` | attached HTML/SVG are downloaded (from a file and from a web address), the Content Security Policy blocks other sites, reset / safety copies / Erase everything |
| `profile.spec.mjs` | the profile, its photo and greeting, its use in outputs and backups, no HTML injection, clearing it |
| `data-visualisation.spec.mjs` | every chart type, awkward data, HTML in names |
| `teaching-studio.spec.mjs` | every Teaching Studio tab on a desktop and a phone; diagram export |
| `pages.spec.mjs` | every page and tab on a desktop, a phone and in dark mode — no "NaN"/"undefined", nothing wider than the window — pressing every *Use example* button and the main Run button after it |
| `html-injection.spec.mjs` | a workspace with HTML in every field runs none of it, on any page, tab, quiz code or dialog |
| `accessibility.spec.mjs` | axe-core WCAG 2.1 A/AA on every page, tab, chart type and the main dialogs, light and dark |

Each test opens FieldClass in a fresh browser profile through the `app` fixture in `tests/features/_app.mjs`, which
fails the test on any page error or any request that would leave the computer. Tests use the app's own functions
(`go()`, `state`, `save()`…) to set up data quickly and the real buttons and dialogs for what they check. Folder
backups need a web address (the browser's private file system is not available to `file://` pages), so
`backup-status-recovery` runs against a small local server that the test runner starts by itself.

To run the tests with a Chromium you already have, set `CHROMIUM_PATH` to its executable.
