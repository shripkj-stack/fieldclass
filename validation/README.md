# Validation against R

The app's calculations are checked against R in two independent ways.

## 1. Reference cases (built into the app)

`fieldclass_reference.R` computes 273 reference cases with R and established packages; `fieldclass_reference.json` holds the results (R version 4.3.3 (2024-02-29), metafor 4.4.0, vegan 2.6.4, generated 2026-11-26; data visualisation cases added 2026-12-16). The same reference values are embedded in the app, so anyone can re-run the comparison offline: **Statistical Validation** page → *Run all checks*.

Result for version 1.56.1: **all 1444 compared values agree** with R within the stated tolerances.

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

## 2. Exported R scripts (every analysis)

Every analysis in the app has an **⤓ R script** button. The script contains the data and settings, re-runs the analysis with standard R packages and ends by comparing each key value with the app's, printing `MATCH` or `DIFFERS`. During development 49 analyses covering all modules were run through R this way, and every compared value matched. The Hill-number rarefaction/extrapolation tool (v1.35) was additionally checked against the iNEXT package itself: the exported script, run with iNEXT 3.0.2 under R 4.6.2 on Windows, matched all 40 compared values (asymptotic estimates and `estimateD()` at equal size and equal coverage); the output is in [`../examples/r-scripts/hill_inext/R_output_iNEXT_3.0.2.txt`](../examples/r-scripts/hill_inext/R_output_iNEXT_3.0.2.txt). Bootstrap confidence intervals differ slightly between runs, as expected for a random resampling method. Worked examples, with R's output, are in [`../examples/r-scripts`](../examples/r-scripts).

## Known, expected differences

- **NMDS stress and permutation p-values** (PERMANOVA, ANOSIM, envfit) depend on random numbers, and R's generator differs from the app's; they agree approximately, and the scripts compare them with a tolerance.
- **PERMDISP around spatial medians**: vegan finds each median numerically with `optim()`, the app solves it exactly, so the results agree to about 5–6 significant digits.
- **R² for Poisson/negative-binomial mixed models with an offset**: the app uses λ = the mean expected count per observation (offset included); `performance::r2_nakagawa()` may differ. The exported script prints both.
