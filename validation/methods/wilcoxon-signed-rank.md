# Wilcoxon signed-rank test

*Method card `wilcoxon-signed-rank` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 4 of 5 — Design checked (next: awaiting independent review).  
**In FieldClass:** Statistics Lab → Rank tests  
**Computed by:** `statSignedRank`  
**Engine contract:** `fcRun('wilcoxon-signed-rank', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** wilcox.test(paired = TRUE)

## Specification

V = sum of the ranks of the positive differences; exact distribution for n < 50 without ties or zeros, otherwise the normal approximation with tie correction and continuity correction, as R before 4.6. Exact p-values with ties, as R 4.6, can be chosen (v1.70).

Zero differences are dropped before ranking, as R does.

**References:** Hollander, Wolfe & Chicken (2014)

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Differences symmetric around the median | not checked |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `np_sr_sleep` | Wilcoxon signed-rank - sleep data (ties and a zero; normal approximation) | 2 | wilcox.test(paired = TRUE) |
| `np_sr_exact` | Wilcoxon signed-rank - Hollander & Wolfe depression scores (exact, n = 9) | 2 | wilcox.test(paired = TRUE, exact) |
| `np_sr_n60` | Wilcoxon signed-rank - simulated 60 pairs (no ties; normal approximation) | 2 | wilcox.test(paired = TRUE) |
| `np_sr_zeros` | Wilcoxon signed-rank with several zero differences (dropped, as R does) | 2 | wilcox.test(paired = TRUE) |
| `np_sr_small` | Wilcoxon signed-rank, 5 pairs (exact, smallest p = 0.0625) | 2 | wilcox.test(paired = TRUE) |
| `np_sr_missing` | Wilcoxon signed-rank, pairs with a missing value are left out | 2 | wilcox.test(paired = TRUE) on complete pairs |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | ✅ covered | `np_sr_missing` |
| Tied values | ✅ covered | `np_sr_sleep`, `np_sr_zeros` |
| Zeros, empty categories or constant data | ✅ covered | `np_sr_sleep`, `np_sr_zeros` |
| The smallest sample the method allows | ✅ covered | `np_sr_exact`, `np_sr_small` |
| Very unequal group sizes | — n/a | Paired data. |
| A parameter at its boundary (singular fit, variance 0) | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| Confidence intervals and their degrees of freedom | — n/a | R's default output has no interval for this test. |

## Methodological validation (design scenarios)

- `paired-outlier`: The same 10 individuals twice, one difference far from the rest → **Wilcoxon signed-rank test**. An extreme paired difference distorts the mean difference; the signed-rank test is robust to it.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py wilcoxon-signed-rank` (see `validation/reviews/README.md`).

