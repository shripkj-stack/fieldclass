# Brown–Forsythe and Levene tests of equal variances

*Method card `levene-brown-forsythe` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 3 of 5 — Hard cases complete (next: no design scenario in the test guide yet).  
**In FieldClass:** Statistics Lab → Test guide (assumption checks)  
**Computed by:** `tgLevene`  
**Engine contract:** `fcRun('levene-brown-forsythe', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** car::leveneTest(center = median | mean)

## Specification

One-way ANOVA on |yᵢⱼ − median_j| (Brown–Forsythe) or |yᵢⱼ − mean_j| (Levene).

**References:** Brown & Forsythe (1974)

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| As for ANOVA on the deviations | see the specification |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `tg_lev_a` | Brown–Forsythe and Levene tests, 3 groups | 4 | Brown–Forsythe = car::leveneTest default (centre = median), computed as anova(lm(|y - median| ~ g)); Levene with means likewise |
| `tg_lev_b` | Brown–Forsythe and Levene tests, 2 groups | 4 | Brown–Forsythe = car::leveneTest default (centre = median), computed as anova(lm(|y - median| ~ g)); Levene with means likewise |
| `tg_lev_c` | Brown–Forsythe and Levene tests, 4 groups | 4 | Brown–Forsythe = car::leveneTest default (centre = median), computed as anova(lm(|y - median| ~ g)); Levene with means likewise |
| `tg_lev_small` | Brown-Forsythe and Levene tests with 2 values per group: no test is possible | refuses (no result) | R gives F of about 1e30 from rounding: with 2 values the deviations are identical within each group |
| `tg_lev_missing` | Brown-Forsythe and Levene tests with NA typed in (left out) | 4 | anova(lm(|y - median| ~ g)) on the values given |
| `tg_lev_constant` | Brown-Forsythe and Levene tests when every group is constant: no test is possible | refuses (no result) | anova(lm()): no residual variation |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | ✅ covered | `tg_lev_missing` |
| Tied values | ✅ covered | `tg_lev_c` |
| Zeros, empty categories or constant data | ✅ covered | `tg_lev_constant` |
| The smallest sample the method allows | ✅ covered | `tg_lev_small` |
| Very unequal group sizes | ✅ covered | `tg_lev_c` |
| A parameter at its boundary (singular fit, variance 0) | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| Confidence intervals and their degrees of freedom | — n/a | An F test reported without a confidence interval; its degrees of freedom are checked in the missing and unbalanced cases. |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py levene-brown-forsythe` (see `validation/reviews/README.md`).

