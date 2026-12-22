# Spearman rank correlation

*Method card `spearman` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 4 of 5 — Design checked (next: awaiting independent review).  
**In FieldClass:** Statistics Lab → Correlation  
**Computed by:** `statSpearman`  
**Engine contract:** `fcRun('spearman', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** cor.test(method = "spearman")

## Specification

ρ = Pearson correlation of the ranks; S = (n³ − n)(1 − ρ)/6; exact p for n ≤ 9 without ties, the Edgeworth series (AS 89) for n < 1290, otherwise the t approximation, as R.

Ties get average ranks and use the t approximation.

**References:** Best & Roberts (1975) Applied Statistics AS 89

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Monotonic relationship | scatter plot shown |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `np_sp_exact` | Spearman - n = 8, no ties (exact permutation) | 3 | cor.test(method = 'spearman') |
| `np_sp_edgeworth` | Spearman - n = 25, no ties (AS 89 Edgeworth series) | 3 | cor.test(method = 'spearman') |
| `np_sp_ties` | Spearman - cars speed vs distance (ties; t approximation) | 3 | cor.test(method = 'spearman') |
| `np_sp_small_ties` | Spearman, n = 6 with ties (t approximation) | 3 | cor.test(method = 'spearman') |
| `np_sp_missing` | Spearman, pairs with a missing value are left out | 3 | cor.test(method = 'spearman') on complete pairs |
| `np_sp_constant` | Spearman when one variable is constant: no correlation exists | refuses (no result) | cor.test(method = 'spearman'): the standard deviation is zero |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | ✅ covered | `np_sp_missing` |
| Tied values | ✅ covered | `np_sp_ties`, `np_sp_small_ties` |
| Zeros, empty categories or constant data | ✅ covered | `np_sp_constant` |
| The smallest sample the method allows | ✅ covered | `np_sp_exact`, `np_sp_small_ties` |
| Very unequal group sizes | — n/a | Paired data. |
| A parameter at its boundary (singular fit, variance 0) | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| Confidence intervals and their degrees of freedom | — n/a | R gives no interval for Spearman's ρ. |

## Methodological validation (design scenarios)

- `association-scores`: A measurement and a score on the same animals → **Spearman rank correlation**. With an ordinal variable only ranks are meaningful.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py spearman` (see `validation/reviews/README.md`).

