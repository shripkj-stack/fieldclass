# McNemar test

*Method card `mcnemar` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 4 of 5 — Design checked (next: awaiting independent review).  
**In FieldClass:** Statistics Lab → McNemar  
**Computed by:** `mcNemar`  
**Engine contract:** `fcRun('mcnemar', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** mcnemar.test(); binom.test()

## Specification

χ² = (|b − c| − 1)²/(b + c) with continuity correction, the uncorrected version, and the exact binomial test on the discordant pairs.

**References:** Agresti (2007)

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Paired binary outcomes | built into the method |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `c40_mc_30_14_5_51` | McNemar test, b = 14, c = 5 | 5 | R stats::mcnemar.test, binom.test |
| `c40_mc_10_9_2_4` | McNemar test, b = 9, c = 2 | 5 | R stats::mcnemar.test, binom.test |
| `c40_mc_45_12_11_32` | McNemar test, b = 12, c = 11 | 5 | R stats::mcnemar.test, binom.test |
| `c40_mc_nodiscordant` | McNemar's test with no discordant pairs: no test is possible | refuses (no result) | mcnemar.test(): statistic NaN (0/0) |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | The inputs are summary numbers or a complete table typed by the user; there are no individual observations to be missing. |
| Tied values | — n/a | Counts have no ranks. |
| Zeros, empty categories or constant data | ✅ covered | `c40_mc_nodiscordant` |
| The smallest sample the method allows | ✅ covered | `c40_mc_10_9_2_4` |
| Very unequal group sizes | — n/a | Paired data. |
| A parameter at its boundary (singular fit, variance 0) | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| Confidence intervals and their degrees of freedom | — n/a | R gives no interval for this test. |

## Methodological validation (design scenarios)

- `paired-yes-no`: The same individuals scored yes/no before and after → **McNemar test**. Paired yes/no outcomes: only the discordant pairs carry information about change.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py mcnemar` (see `validation/reviews/README.md`).

