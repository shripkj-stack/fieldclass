# Chi-square goodness of fit and exact binomial test

*Method card `goodness-of-fit` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 4 of 5 — Design checked (next: awaiting independent review).  
**In FieldClass:** Statistics Lab → Test guide  
**Computed by:** `tgGof`, `tgBinom`  
**Engine contract:** `fcRun('goodness-of-fit', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** chisq.test(x, p = ); binom.test()

## Specification

X² = Σ(O − E)²/E on k − 1 df against expected proportions; binomial test with Clopper–Pearson interval and R's two-sided p (sum of outcomes no more probable than observed).

**References:** Clopper & Pearson (1934)

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Expected counts ≥ 5 for χ² | smallest expected count shown |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `tg_gof_mendel` | Goodness of fit, 4 categories | 2 | R chisq.test(x, p = ) and binom.test |
| `tg_gof_equal` | Goodness of fit, 4 categories | 2 | R chisq.test(x, p = ) and binom.test |
| `tg_gof_two` | Goodness of fit, 2 categories + exact binomial | 5 | R chisq.test(x, p = ) and binom.test |
| `tg_binom_0_9` | Exact binomial test, 0 of 9, p0 = 0.5 | 3 | R binom.test |
| `tg_binom_7_7` | Exact binomial test, 7 of 7, p0 = 0.25 | 3 | R binom.test |
| `tg_binom_3_40` | Exact binomial test, 3 of 40, p0 = 0.1 | 3 | R binom.test |
| `tg_propci_wilson_17_40` | Wilson score interval for 17 of 40 (p0 = 0.5, 95%) | 2 | prop.test(correct = FALSE)$conf.int |
| `tg_propci_wilson_0_12` | Wilson score interval for 0 of 12 (p0 = 0.5, 95%) | 2 | prop.test(correct = FALSE)$conf.int |
| `tg_propci_wilson_12_12` | Wilson score interval for 12 of 12 (p0 = 0.5, 95%) | 2 | prop.test(correct = FALSE)$conf.int |
| `tg_propci_wilson_1_1` | Wilson score interval for 1 of 1 (p0 = 0.5, 95%) | 2 | prop.test(correct = FALSE)$conf.int |
| `tg_propci_wilson_0_1` | Wilson score interval for 0 of 1 (p0 = 0.5, 95%) | 2 | prop.test(correct = FALSE)$conf.int |
| `tg_propci_wilson_2_200` | Wilson score interval for 2 of 200 (p0 = 0.01, 95%) | 2 | prop.test(correct = FALSE)$conf.int |
| `tg_propci_wilson_5_20_c99` | Wilson score interval for 5 of 20 (p0 = 0.25, 99%) | 2 | prop.test(correct = FALSE)$conf.int |
| `tg_propci_wilsoncc_17_40` | Wilson score with continuity correction interval for 17 of 40 (p0 = 0.5, 95%) | 2 | prop.test(correct = TRUE)$conf.int |
| `tg_propci_wilsoncc_0_12` | Wilson score with continuity correction interval for 0 of 12 (p0 = 0.5, 95%) | 2 | prop.test(correct = TRUE)$conf.int |
| `tg_propci_wilsoncc_12_12` | Wilson score with continuity correction interval for 12 of 12 (p0 = 0.5, 95%) | 2 | prop.test(correct = TRUE)$conf.int |
| `tg_propci_wilsoncc_1_1` | Wilson score with continuity correction interval for 1 of 1 (p0 = 0.5, 95%) | 2 | prop.test(correct = TRUE)$conf.int |
| `tg_propci_wilsoncc_0_1` | Wilson score with continuity correction interval for 0 of 1 (p0 = 0.5, 95%) | 2 | prop.test(correct = TRUE)$conf.int |
| `tg_propci_wilsoncc_2_200` | Wilson score with continuity correction interval for 2 of 200 (p0 = 0.01, 95%) | 2 | prop.test(correct = TRUE)$conf.int |
| `tg_propci_wilsoncc_5_20_c99` | Wilson score with continuity correction interval for 5 of 20 (p0 = 0.25, 99%) | 2 | prop.test(correct = TRUE)$conf.int |
| `tg_propci_cp_17_40` | Clopper-Pearson interval for 17 of 40 (p0 = 0.5, 95%) | 2 | binom.test()$conf.int |
| `tg_propci_cp_0_12` | Clopper-Pearson interval for 0 of 12 (p0 = 0.5, 95%) | 2 | binom.test()$conf.int |
| `tg_propci_cp_12_12` | Clopper-Pearson interval for 12 of 12 (p0 = 0.5, 95%) | 2 | binom.test()$conf.int |
| `tg_propci_cp_1_1` | Clopper-Pearson interval for 1 of 1 (p0 = 0.5, 95%) | 2 | binom.test()$conf.int |
| `tg_propci_cp_0_1` | Clopper-Pearson interval for 0 of 1 (p0 = 0.5, 95%) | 2 | binom.test()$conf.int |
| `tg_propci_cp_2_200` | Clopper-Pearson interval for 2 of 200 (p0 = 0.01, 95%) | 2 | binom.test()$conf.int |
| `tg_propci_cp_5_20_c99` | Clopper-Pearson interval for 5 of 20 (p0 = 0.25, 99%) | 2 | binom.test()$conf.int |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | The inputs are summary numbers or a complete table typed by the user; there are no individual observations to be missing. |
| Tied values | — n/a | Counts have no ranks. |
| Zeros, empty categories or constant data | ✅ covered | `tg_binom_0_9`, `tg_binom_7_7`, `tg_propci_wilson_0_12`, `tg_propci_wilson_12_12`, `tg_propci_wilsoncc_0_12`, `tg_propci_wilsoncc_12_12`, `tg_propci_cp_0_12`, `tg_propci_cp_12_12` |
| The smallest sample the method allows | ✅ covered | `tg_gof_two`, `tg_propci_wilson_1_1`, `tg_propci_wilson_0_1`, `tg_propci_wilsoncc_1_1`, `tg_propci_wilsoncc_0_1`, `tg_propci_cp_1_1`, `tg_propci_cp_0_1` |
| Very unequal group sizes | — n/a | There are no groups whose sizes could differ. |
| A parameter at its boundary (singular fit, variance 0) | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| Confidence intervals and their degrees of freedom | ✅ covered | `tg_gof_two`, `tg_binom_0_9`, `tg_binom_7_7`, `tg_binom_3_40`, `tg_propci_wilson_17_40`, `tg_propci_wilson_0_12`, `tg_propci_wilson_12_12`, `tg_propci_wilson_1_1`, `tg_propci_wilson_0_1`, `tg_propci_wilson_2_200`, `tg_propci_wilson_5_20_c99`, `tg_propci_wilsoncc_17_40`, `tg_propci_wilsoncc_0_12`, `tg_propci_wilsoncc_12_12`, `tg_propci_wilsoncc_1_1`, `tg_propci_wilsoncc_0_1`, `tg_propci_wilsoncc_2_200`, `tg_propci_wilsoncc_5_20_c99`, `tg_propci_cp_17_40`, `tg_propci_cp_0_12`, `tg_propci_cp_12_12`, `tg_propci_cp_1_1`, `tg_propci_cp_0_1`, `tg_propci_cp_2_200`, `tg_propci_cp_5_20_c99` |

## Methodological validation (design scenarios)

- `fit-large`: Counts in 4 categories against expected ratios, all expected counts ≥ 5 → **Chi-square goodness-of-fit test**. Goodness of fit with adequate expected counts.
- `fit-two-small`: Counts in 2 categories with an expected count below 5 → **Exact binomial test**. Two categories with small counts: the exact binomial test.

## Simulation studies

Data drawn from a known truth with a fixed seed and analysed through `fcRun` (`tests/simulations.mjs`; results in `validation/simulations.json`, checked in CI).

| Scenario | Runs | Rate | Value | Band | |
|---|---|---|---|---|---|
| Wilson score 95% interval for a proportion, n = 10: exact coverage over p = 0.01 … 0.99 | exact | Mean coverage over p | 0.955 | 0.935–0.965 | ✅ |
| Wilson score 95% interval for a proportion, n = 30: exact coverage over p = 0.01 … 0.99 | exact | Mean coverage over p | 0.952 | 0.94–0.96 | ✅ |
| Clopper–Pearson 95% interval for a proportion, n = 10: exact coverage over p = 0.01 … 0.99 | exact | Minimum coverage over p | 0.962 | 0.95–1 | ✅ |
| Clopper–Pearson 95% interval for a proportion, n = 30: exact coverage over p = 0.01 … 0.99 | exact | Minimum coverage over p | 0.954 | 0.95–1 | ✅ |

- *Wilson score 95% interval for a proportion, n = 10: exact coverage over p = 0.01 … 0.99:* Wilson’s mean coverage over p is close to 95% (Newcombe 1998; Brown, Cai & DasGupta 2001); its minimum can dip, near p = 0 or 1.
- *Wilson score 95% interval for a proportion, n = 30: exact coverage over p = 0.01 … 0.99:* As above.
- *Clopper–Pearson 95% interval for a proportion, n = 10: exact coverage over p = 0.01 … 0.99:* Clopper–Pearson never covers less than 95% (by construction), so it is wider (Newcombe 1998).
- *Clopper–Pearson 95% interval for a proportion, n = 30: exact coverage over p = 0.01 … 0.99:* As above.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py goodness-of-fit` (see `validation/reviews/README.md`).

