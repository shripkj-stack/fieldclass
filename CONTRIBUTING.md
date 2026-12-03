# Contributing to FieldClass

Thank you for helping to improve FieldClass. Contributions of every size are welcome — a bug report, a corrected sentence in the user guide, an example dataset for teaching, or a new analysis.

## Reporting a problem

Open an [issue](https://github.com/shripkj-stack/fieldclass/issues/new/choose) and choose the template that fits:

- **Bug report** — something does not work or looks wrong.
- **Result differs from R** — a number in FieldClass does not match R. Use the **R script** button under the result to export the analysis, run it in R, and attach the output. These reports are the most valuable of all.
- **Feature request** — an analysis or tool you need for your research or teaching.

Please say which version you use (bottom of the sidebar) and which browser. Do not attach data you are not allowed to share; a small made-up example that shows the problem is enough.

## Changing the code

FieldClass is one self-contained file, `fieldclass.html`, written in plain JavaScript, HTML and CSS with no build step.

1. Fork the repository and create a branch.
2. Edit `fieldclass.html`. Keep the app working offline: no external scripts, fonts or network requests.
3. Run the checks (below) and open a pull request describing what changed and why.

### New or changed calculations

Every statistical result must agree with an established R implementation:

1. Add reference cases to `validation/fieldclass_reference.R` (the same script is embedded in the app as `BRTD_R_SCRIPT`) and regenerate `validation/fieldclass_reference.json` with R in a UTF-8 locale.
2. Embed the new reference values in the app (`BRTD_REFERENCE`) and add the computation to the validation hook (`valCompute`).
3. Where the tool has an **R script** export, include checks that compare the app's values with R.

### Running the checks

```bash
cd tests
npm install
npx playwright install chromium
npm test
```

This runs the full validation suite (all reference values computed with R) and opens every page in a headless browser. The same check runs automatically on every push and pull request (GitHub Actions).

## Ground rules

Please be kind and constructive; see the [Code of Conduct](CODE_OF_CONDUCT.md). By contributing you agree that your contribution is released under the project's [MIT licence](LICENSE).
