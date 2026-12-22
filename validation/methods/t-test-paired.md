# Paired t-test

*Method card `t-test-paired` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 4 of 5 — Design checked (next: awaiting independent review).  
**In FieldClass:** Statistics Lab → t-test (paired)  
**Computed by:** `statPairedT`  
**Engine contract:** `fcRun('t-test-paired', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** t.test(paired = TRUE)

## Specification

t = d̄/(s_d/√n) on the paired differences with n − 1 df; 95% CI of the mean difference.

Pairs with a missing value in either column are left out, as R's complete-case pairing.

**References:** Zar (2010) Biostatistical Analysis, ch. 9

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Differences roughly normal | Shapiro–Wilk on differences offered |
| Pairs are independent of each other | not checked |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `np_paired_sleep` | Paired t-test - sleep data (10 pairs) | 6 | t.test(paired = TRUE) |
| `np_paired_missing` | Paired t-test, pairs with a missing value are left out | 5 | t.test(paired = TRUE) on complete pairs |
| `np_paired_small` | Paired t-test, 3 pairs (df = 2) | 5 | t.test(paired = TRUE) |
| `np_paired_ties` | Paired t-test whose differences are tied (only two distinct differences) | 6 | t.test(paired = TRUE) |
| `np_paired_constant` | Paired t-test when every difference is the same: no test is possible | refuses (no result) | t.test(paired = TRUE): data are essentially constant |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | ✅ covered | `np_paired_missing` |
| Tied values | ✅ covered | `np_paired_ties` |
| Zeros, empty categories or constant data | ✅ covered | `np_paired_constant` |
| The smallest sample the method allows | ✅ covered | `np_paired_small` |
| Very unequal group sizes | — n/a | Paired data have equal numbers by definition. |
| A parameter at its boundary (singular fit, variance 0) | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| Confidence intervals and their degrees of freedom | ✅ covered | `np_paired_missing`, `np_paired_small` |

## Methodological validation (design scenarios)

- `paired-normal`: The same 12 individuals measured before and after, differences roughly normal → **Paired t-test**. Pairing removes between-individual variation; the paired t-test needs only the differences to be roughly normal.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py t-test-paired` (see `validation/reviews/README.md`).

