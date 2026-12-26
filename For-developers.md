# For developers

`fieldclass.html` is built from readable source files in [`src/`](https://github.com/shripkj-stack/fieldclass/tree/main/src) with `python tools/build.py`, which simply joins them, so the built file is exactly the sum of its sources. Edit `src/`, never `fieldclass.html`. The app must keep working offline: no external scripts, fonts or network requests.

**Read first:** [docs/DEVELOPING.md](https://github.com/shripkj-stack/fieldclass/blob/main/docs/DEVELOPING.md) · [CONTRIBUTING.md](https://github.com/shripkj-stack/fieldclass/blob/main/CONTRIBUTING.md) · [Code of Conduct](https://github.com/shripkj-stack/fieldclass/blob/main/CODE_OF_CONDUCT.md) · [CHANGELOG](https://github.com/shripkj-stack/fieldclass/blob/main/CHANGELOG.md)

## Layout
- Ten topic folders (research, meta-analysis, statistics, biology, data, teaching, documents, dataviz, platform, validation). Each keeps its calculations apart in an `engine/` folder: pure functions that use nothing from the page.
- `tools/manifest.txt` gives the build order.
- **Engine contract:** every statistical method is registered in `FC_ENGINES` (`src/js/platform/engine/1120-engine-contract.js`) under the id it has in `validation/methods.json`, and is reached only through `fcRun(methodId, input, options)`. Methods built from several engine functions are reached as operations, `fcRun('<id>', {op: '<function>', …})`.
- **Workspace:** every kind of record FieldClass keeps is described once, in `FC_WORKSPACE`.
- **Analysis records:** when a page reports a result, `src/js/platform/1122-analysis-history.js` keeps it with the methods it ran and its dataset version.

## Checks
```
python tools/build.py          # build fieldclass.html
python tools/methods.py        # method cards and METHODS.md (--check in CI)
cd tests && npm run checks     # source rules, validation in Node, plausibility, engine contract, simulations and more
npx playwright test            # browser tests: Chromium, Firefox, WebKit
npm run validate               # validation inside the app, in a browser
```
GitHub Actions runs all of these on every change, and also runs every exported example R script in R and compares the regenerated reference values.

Source rules include: one definition per function; engines are pure; colours come from design tokens; third-party files match their records; code outside `engine/` calls a method's engine functions only through `fcRun`; and long lists use `fcMax`, `fcMin` and `fcPush` instead of `Math.max(...list)`.

**The version on this wiki** is updated by hand after a release: numbers on *Home* and *Validation*, the version on *Citing FieldClass*, and the pictures in `docs/images/` of the repository.

## Reporting problems
Use the [issue templates](https://github.com/shripkj-stack/fieldclass/issues/new/choose): **Bug report**, **Result differs from R** (the most valuable kind: attach the exported R script and its output) and **Feature request**.
