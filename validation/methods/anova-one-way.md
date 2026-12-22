# One-way ANOVA with effect sizes

*Method card `anova-one-way` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 4 of 5 — Design checked (next: awaiting independent review).  
**In FieldClass:** Statistics Lab → ANOVA  
**Computed by:** `statAnova`  
**Engine contract:** `fcRun('anova-one-way', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** aov(); summary()

## Specification

F = MS_between/MS_within on (k − 1, N − k) df; η² = SS_between/SS_total; ω² = (SS_b − (k − 1)MS_w)/(SS_t + MS_w).

Missing values are left out within each group.

**References:** Zar (2010) ch. 10

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Independent observations | not checked |
| Normal residuals | Shapiro–Wilk offered |
| Equal variances | Brown–Forsythe offered; Welch ANOVA available |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `st_anova_plant` | One-way ANOVA - PlantGrowth (3 groups) | 5 | aov() |
| `st_anova_es` | ANOVA effect sizes - PlantGrowth (omega-squared) | 1 | omega^2 = (SSB - df1*MSW)/(SST + MSW) from aov() |
| `st_anova_unbal` | One-way ANOVA, groups of 3, 12 and 40 | 5 | aov() |
| `st_anova_small` | One-way ANOVA, 2 values in each of 3 groups (df = 2, 3) | 5 | aov() |
| `st_anova_missing` | One-way ANOVA, values typed with NA (left out) | 5 | aov() on complete values |
| `st_anova_constant` | One-way ANOVA when every value is the same: no test is possible | refuses (no result) | R: aov gives F = NaN (all sums of squares 0) |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | ✅ covered | `st_anova_missing` |
| Tied values | — n/a | Ties do not affect F. |
| Zeros, empty categories or constant data | ✅ covered | `st_anova_constant` |
| The smallest sample the method allows | ✅ covered | `st_anova_small` |
| Very unequal group sizes | ✅ covered | `st_anova_unbal` |
| A parameter at its boundary (singular fit, variance 0) | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| Confidence intervals and their degrees of freedom | ✅ covered | `st_anova_plant`, `st_anova_unbal`, `st_anova_small`, `st_anova_missing` |

## Methodological validation (design scenarios)

- `three-groups-normal`: Three independent groups, roughly normal with similar spread (n = 12 each) → **One-way ANOVA + Tukey HSD**. Classical ANOVA is optimal when its assumptions hold; Tukey HSD controls the family-wise error rate for all pairs.

## Simulation studies

Data drawn from a known truth with a fixed seed and analysed through `fcRun` (`tests/simulations.mjs`; results in `validation/simulations.json`, checked in CI).

| Scenario | Runs | Rate | Value | Band | |
|---|---|---|---|---|---|
| One-way ANOVA, 3 groups of 10, equal variances, no difference | 3000 | Type I error | 0.052 | 0.04–0.06 | ✅ |
| One-way ANOVA, groups of 6, 12, 24 with SD 3, 1.5, 1, no difference | 3000 | Type I error | 0.220 | 0.1–0.3 | ✅ |

- *One-way ANOVA, 3 groups of 10, equal variances, no difference:* Assumptions hold: exact by theory.
- *One-way ANOVA, groups of 6, 12, 24 with SD 3, 1.5, 1, no difference:* Known failure of the classical F test when the smallest group has the largest variance; use Welch’s ANOVA (Welch 1951).

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py anova-one-way` (see `validation/reviews/README.md`).

