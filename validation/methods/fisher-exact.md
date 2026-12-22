# Fisher's exact test (2 × 2) with conditional odds ratio

*Method card `fisher-exact` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 4 of 5 — Design checked (next: awaiting independent review).  
**In FieldClass:** Statistics Lab → Test guide  
**Computed by:** `tgFisher2`  
**Engine contract:** `fcRun('fisher-exact', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** fisher.test()

## Specification

Hypergeometric probabilities; two-sided p sums tables no more probable than the observed (relative tolerance 1e-7, as R); conditional MLE of the odds ratio and its exact interval.

With a zero cell the odds ratio is 0 or ∞ and one limit is 0 or ∞, as R.

**References:** Agresti (2007)

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Margins fixed by design or conditioned on | built into the method |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `tg_fisher_a` | Fisher's exact test, 2 x 2 table (3, 1, 1, 3) | 6 | R fisher.test (p-values); odds ratio and CI: the same conditional-likelihood equations as fisher.test, solved with uniroot(tol = 1e-13) |
| `tg_fisher_b` | Fisher's exact test, 2 x 2 table (1, 13, 4, 2) | 6 | R fisher.test (p-values); odds ratio and CI: the same conditional-likelihood equations as fisher.test, solved with uniroot(tol = 1e-13) |
| `tg_fisher_c` | Fisher's exact test, 2 x 2 table (12, 3, 0, 9) | 5 | R fisher.test (p-values); odds ratio and CI: the same conditional-likelihood equations as fisher.test, solved with uniroot(tol = 1e-13) |
| `tg_fisher_d` | Fisher's exact test, 2 x 2 table (18, 6, 7, 14) | 6 | R fisher.test (p-values); odds ratio and CI: the same conditional-likelihood equations as fisher.test, solved with uniroot(tol = 1e-13) |
| `tg_fisher_e` | Fisher's exact test, 2 x 2 table (40, 35, 12, 28) | 6 | R fisher.test (p-values); odds ratio and CI: the same conditional-likelihood equations as fisher.test, solved with uniroot(tol = 1e-13) |
| `tg_fisher_zero_or` | Fisher's exact test with a zero cell (odds ratio 0) | 6 | R fisher.test (p-values); odds ratio and CI: fisher.test's equations solved with uniroot(tol = 1e-13) |
| `tg_fisher_tiny` | Fisher's exact test, 2 x 2 with n = 5 | 5 | R fisher.test (p-values); odds ratio and CI: fisher.test's equations solved with uniroot(tol = 1e-13) |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | The inputs are summary numbers or a complete table typed by the user; there are no individual observations to be missing. |
| Tied values | — n/a | Counts have no ranks. |
| Zeros, empty categories or constant data | ✅ covered | `tg_fisher_c`, `tg_fisher_zero_or` |
| The smallest sample the method allows | ✅ covered | `tg_fisher_tiny` |
| Very unequal group sizes | — n/a | Margins may differ; ordinary data. |
| A parameter at its boundary (singular fit, variance 0) | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | Interval limits solved by bisection on the log scale (200 steps). |
| Confidence intervals and their degrees of freedom | ✅ covered | `tg_fisher_zero_or`, `tg_fisher_tiny` |

## Methodological validation (design scenarios)

- `table-sparse-2x2`: A 2 × 2 table with expected counts below 5 → **Fisher’s exact test**. Small expected counts make the χ² approximation unreliable; Fisher’s test is exact.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py fisher-exact` (see `validation/reviews/README.md`).

