# Validation

FieldClass is validated in three layers (since 1.61):

1. **Numerical** — the same numbers as R: reference cases computed in R (section 1), including the hard cases (section 2), and the R script exported by every analysis, which repeats it in R (section 3).
2. **Methodological** — the right method for the design: standard study designs are run through the *Which test should I use?* guide, which must recommend the method a statistician would choose (section 5).
3. **Scientific** — a correct number can still be implausible: results that are biologically impossible or rest on a broken assumption are flagged or refused (section 6).

Every method is described in one place, the method registry (section 4), and every result the app gives for its examples is frozen as a permanent regression test (section 7).

## 1. Reference cases (built into the app)

`fieldclass_reference.R` computes 273 reference cases with R and established packages; `fieldclass_reference.json` holds the results (R version 4.3.3 (2024-02-29), metafor 4.4.0, vegan 2.6.4, generated 2026-11-26; data visualisation cases added 2026-12-16). The same reference values are embedded in the app, so anyone can re-run the comparison offline: **Statistical Validation** page → *Run all checks*.

Result for version 1.64: **all 1705 compared values agree** with R within the stated tolerances (1444 in the main cases, 261 in the hard cases of section 2).

| Module | Cases |
|---|---|
| Biology Toolkit: CJS goodness of fit (U-CARE) | 4 |
| Biology Toolkit: Cormack-Jolly-Seber survival | 4 |
| Biology Toolkit: Hill numbers (rarefaction & extrapolation) | 8 |
| Biology Toolkit: Jolly-Seber (POPAN) population size | 4 |
| Biology Toolkit: Mantel test | 3 |
| Biology Toolkit: beta-diversity partitioning | 3 |
| Biology Toolkit: circular statistics | 4 |
| Biology Toolkit: constrained ordination (CCA, RDA) | 4 |
| Biology Toolkit: dose-response (LC50) | 5 |
| Biology Toolkit: ecology | 13 |
| Biology Toolkit: indicator species & SIMPER | 2 |
| Biology Toolkit: multivariate community analysis | 9 |
| Biology Toolkit: occupancy (single season) | 4 |
| Biology Toolkit: population & field methods | 19 |
| Biology Toolkit: survival (Kaplan-Meier, log-rank) | 6 |
| Biology Toolkit: units & lab | 7 |
| Data Quality | 1 |
| Meta-analysis: effect sizes | 9 |
| Meta-analysis: models | 12 |
| Meta-analysis: multilevel models | 5 |
| Meta-analysis: publication bias | 9 |
| Meta-analysis: regression | 6 |
| Meta-analysis: sensitivity | 3 |
| Research Hub: screening agreement | 4 |
| Statistics Lab | 12 |
| Statistics Lab: McNemar test | 3 |
| Statistics Lab: assumption checks & added tests | 28 |
| Statistics Lab: data visualisation | 20 |
| Statistics Lab: linear models & GLMs | 11 |
| Statistics Lab: mixed models | 6 |
| Statistics Lab: mixed models with random slopes | 3 |
| Statistics Lab: model checking & selection | 3 |
| Statistics Lab: post-hoc tests & letters | 3 |
| Statistics Lab: power & sample size | 12 |
| Statistics Lab: rank & post-hoc tests | 16 |
| Statistics Lab: zero-inflated and hurdle count models | 8 |

To regenerate the reference values yourself:

```r
# in an empty folder; needs metafor, metadat, vegan, lme4, lmerTest, glmmTMB, performance, rstatix, FSA, multcompView and jsonlite
source("fieldclass_reference.R")   # writes fieldclass_reference.json
```

## 3. Exported R scripts (every analysis)

Every analysis in the app has an **⤓ R script** button. The script contains the data and settings, re-runs the analysis with standard R packages and ends by comparing each key value with the app's, printing `MATCH` or `DIFFERS`. During development 49 analyses covering all modules were run through R this way, and every compared value matched. The Hill-number rarefaction/extrapolation tool (v1.35) was additionally checked against the iNEXT package itself: the exported script, run with iNEXT 3.0.2 under R 4.6.2 on Windows, matched all 40 compared values (asymptotic estimates and `estimateD()` at equal size and equal coverage); the output is in [`../examples/r-scripts/hill_inext/R_output_iNEXT_3.0.2.txt`](../examples/r-scripts/hill_inext/R_output_iNEXT_3.0.2.txt). Bootstrap confidence intervals differ slightly between runs, as expected for a random resampling method. Worked examples, with R's output, are in [`../examples/r-scripts`](../examples/r-scripts).

Since 1.61, GitHub Actions does this on every change: a browser test presses every *Use example* button, saves every R script the app then offers (`tests/features/examples.spec.mjs` with `FC_RSCRIPTS=<folder>`), and `tools/run_rscripts.R --require-all` runs each one in R with every package installed. A script fails if R stops, if any value `DIFFERS`, or if it compares nothing. The scripts and R's output are kept as a downloadable artifact of the run.

The same job regenerates both reference files in R and compares them with the committed ones (`tools/compare_refs.py`, 1 × 10⁻⁶ relative), so the references are shown to be reproducible, and a change of R package version that moves a value is noticed. The first run, under R 4.6, found that newer versions of R and its packages had changed four defaults behind 7 reference cases, so the scripts now state the method explicitly and give the same values under any version: Wilcoxon tests with ties or zeros (R 4.6 computes exact conditional p-values, R 4.7 keeps zero differences; FieldClass, like R up to 4.5, drops zeros and uses the normal approximation with continuity correction), the log ratio of means (newer metafor may add a bias correction), the R² of a binomial mixed model with several trials per observation (performance 0.12 changed it; FieldClass uses the latent-scale formula of Nakagawa & Schielzeth 2013, now computed from the exact Laplace fit, so the app agrees with R to 6 × 10⁻⁷ instead of 6 × 10⁻⁴), and the 10-point AGQ log-likelihood of a binomial mixed model (lme4 now includes the binomial constant itself). The app's results did not change; the R² reference itself became more precise (the app's value now agrees to 6 × 10⁻⁷ instead of 6 × 10⁻⁴).

## 2. Hard cases (`fieldclass_reference_edge.R`)

`fieldclass_reference_edge.R` adds 62 cases computed in R for the situations where software most often goes wrong: missing values, ties, zeros and constant data, the smallest possible samples, very unbalanced groups, singular fits and convergence failures, and confidence intervals and degrees of freedom at their limits. Some cases check that FieldClass **refuses** to give a result where R gives none, or a meaningless one (`"expect": "error"`): a t-test on constant data, a chi-square test with an empty row, Levene's test with two values per group, a GLM with complete separation, and others. The build joins the two reference files; both run in the app and in Node.

### The validated path is the user's path (v1.63)

For a method on the engine contract, the R validation does not call the engine its own way: it calls `fcRun` with the
reference case's inputs, exactly as the page and the R-script export do. A check in `tests/check_source.mjs` stops any
page from calling those engine functions directly, so agreement with R certifies the calculation users actually run.
Since 1.64 all 70 methods are on the contract (1.63 moved the 11 Statistics Lab methods; 1.64 the Meta-Analysis
Studio, the Biology Toolkit, models, mixed models and the rest). Methods built from several engine functions are
reached as operations (`fcRun('<id>', {op: …})`), and a check runs every reference case and confirms it reaches its
method through `fcRun`. Since 1.64 each analysis a user runs is also kept with the method ids it ran, so a result in
the Analysis history can be traced to the validated methods and their reference cases.

## 4. The method registry (`methods.json`)

`methods.json` describes each of the 70 statistical methods in FieldClass: its mathematical specification with references, its R reference implementation, the FieldClass functions that compute it, its assumptions and how the app handles each, its reference cases, its coverage of the eight kinds of hard case, the design scenarios that should lead to it, the plausibility checks on its results, and a review record. `python3 tools/methods.py` writes a card for each method in [`methods/`](methods/) and the overview [`METHODS.md`](METHODS.md); `--check` (run by GitHub Actions) fails if a reference case belongs to no method, a named function does not exist, a part is missing, a card is out of date, or a hard case is neither covered by a case, declared not applicable with a reason, nor declared open. The open ones are listed, so the gaps are visible. The registry is also shown on the app's **Statistical Validation** page and in its downloadable report.

**Independent review.** Each method carries `review: {status, by, date, version}`, now *awaiting review* for all. A statistician who checks a card (specification, assumptions, cases) can record the review in `methods.json`; the check requires name, date and version for a method marked *reviewed*.

## 5. Methodological validation (`scenarios.json`)

23 design scenarios — two or three independent groups, normal, skewed, with outliers or unequal spread, scores, paired and repeated measures, nested designs, paired yes/no outcomes, correlation versus prediction, sparse and large contingency tables, goodness of fit, counts with many zeros, tiny groups — each with data, the method a statistician would choose and why (with references). `tests/features/scenarios.spec.mjs` runs each through the test guide and checks the recommended method and the warnings it must give (for example, that counts call for a count model, or that very small groups are flagged).

## 6. Scientific validation (`plausibility.json`)

20 plausibility checks, each with its condition, rationale and reference. Five are rules in `src/js/validation/engine/1100-plausibility.js` (a length–weight exponent outside 2.5–3.5, a narrow length range, τ² estimated at 0, a random-effects meta-analysis of fewer than five studies without the Knapp–Hartung adjustment, an implausibly large pooled ratio) and are run on examples by `tests/plausibility.mjs`; fifteen are checks written into the pages (a lethal concentration outside the tested doses, control mortality above 20 %, fewer than 7 recaptures, survival estimates at 0 or 1, overdispersion, singular fits, a life table in which the number alive increases…), and the test makes sure each message is still in the app.

## 7. Permanent regression tests

- **Frozen results of every example.** `tests/features/examples.spec.mjs` presses every *Use example* button with its Run button and compares the numbers in the results with `tests/golden/examples.json` (random numbers are seeded, dates and times ignored). Any change fails the test; an intended change is frozen again with `FC_UPDATE_GOLDEN=1`, and the diff of that file shows what changed.
- **Every fixed bug gets a case.** A calculation bug is fixed only together with a reference case (or a hard case, or a feature test) that fails before the fix and passes after it, so it cannot come back unnoticed.
- **Test data** are in [`datasets/`](datasets/): the published datasets used by the reference cases, the data of every design scenario and the inputs of every hard case, as CSV files with source, citation and licence.

## Known, expected differences

- **NMDS stress and permutation p-values** (PERMANOVA, ANOSIM, envfit) depend on random numbers, and R's generator differs from the app's; they agree approximately, and the scripts compare them with a tolerance.
- **PERMDISP around spatial medians**: vegan finds each median numerically with `optim()`, the app solves it exactly, so the results agree to about 5–6 significant digits.
- **R² for Poisson/negative-binomial mixed models with an offset**: the app uses λ = the mean expected count per observation (offset included); `performance::r2_nakagawa()` may differ. The exported script prints both.
