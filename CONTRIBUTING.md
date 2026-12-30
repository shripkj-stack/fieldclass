# Contributing to FieldClass

Thank you for helping to improve FieldClass. Contributions of every size are welcome — a bug report, a corrected sentence in the user guide, an example dataset for teaching, or a new analysis.

## Reporting a problem

Open an [issue](https://github.com/shripkj-stack/fieldclass/issues/new/choose) and choose the template that fits:

- **Bug report** — something does not work or looks wrong.
- **Result differs from R** — a number in FieldClass does not match R. Use the **R script** button under the result to export the analysis, run it in R, and attach the output. These reports are the most valuable of all.
- **Feature request** — an analysis or tool you need for your research or teaching.

Please say which version you use (bottom of the sidebar) and which browser. Do not attach data you are not allowed to share; a small made-up example that shows the problem is enough.

**What happens then.** You get an answer in the issue. Wrong results and lost work come first, then everything else that stops people from working. When a fault is repaired, the issue names the version, and the [change log](CHANGELOG.md) describes it. FieldClass is maintained by one person beside teaching, so please allow some time.

A weakness that could harm users is reported **privately**: see the [security policy](SECURITY.md).

## Questions and proposals

Questions about using FieldClass, and proposals for changes, are discussed in public in the [issues](https://github.com/shripkj-stack/fieldclass/issues): open one, or join one that is there. For a larger change please do so before you write code.

## Changing the code

FieldClass is delivered as one self-contained file, `fieldclass.html`, but the code lives in `src/` as ordinary files (one per feature) and `fieldclass.html` is built from them with `python tools/build.py`. See **[docs/DEVELOPING.md](docs/DEVELOPING.md)** for how the code is organised, how later releases replace or wrap earlier functions, and the `tools/where.py` helper that finds them.

1. Fork the repository and create a branch.
2. Edit the files in `src/` (not `fieldclass.html`), then run `python tools/build.py`. Keep the app working offline: no external scripts, fonts or network requests.
3. Run the checks (below) and open a pull request with both the source change and the rebuilt `fieldclass.html`.

### New or changed calculations

Every statistical result must agree with an established R implementation:

1. Add reference cases to `validation/fieldclass_reference.R` and regenerate `validation/fieldclass_reference.json` with R in a UTF-8 locale.
2. Run `python tools/build.py --sync` to copy both into the app (`src/data/`), and add the computation to the validation hook (`valCompute`).
3. Where the tool has an **R script** export, include checks that compare the app's values with R.

### Tests for new functions and repairs

- **Every new function comes with automatic tests in the same pull request**: a calculation with reference cases from R (above), a page or button with a test in `tests/features/`.
- **Every repair comes with a test that fails without it.**
- A pull request is merged only when all checks pass. Warnings of the source rules (`tests/check_source.mjs`) are errors. A new warning of CodeQL is examined, and repaired when it is real.

### Running the checks

```bash
python tools/build.py --check
cd tests
npm install
npx playwright install chromium
npm test
```

The first command checks that `fieldclass.html` is exactly what `src/` builds; `npm test` runs the full validation suite (all reference values computed with R) and opens every page in a headless browser. The same check runs automatically on every push and pull request (GitHub Actions).

## Ground rules

Never put a password, a key, or real data of students or studies into an issue or a pull request. GitHub looks for keys and stops them, but it does not recognise everything.

Please be kind and constructive; see the [Code of Conduct](CODE_OF_CONDUCT.md). By contributing you agree that your contribution is released under the project's [MIT licence](LICENSE).
