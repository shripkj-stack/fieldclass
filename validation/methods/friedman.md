# Friedman test

*Method card `friedman` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 4 of 5 — Design checked (next: awaiting independent review).  
**In FieldClass:** Statistics Lab → Test guide  
**Computed by:** `tgFriedman`  
**Engine contract:** `fcRun('friedman', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** friedman.test()

## Specification

Ranks within each block; χ²_F = 12/(nk(k + 1))·ΣRⱼ² − 3n(k + 1) with tie correction; k − 1 df.

**References:** Hollander, Wolfe & Chicken (2014)

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Blocks are independent | not checked |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `tg_friedman_a` | Friedman test, 8 subjects x 3 conditions (ties) | 2 | R friedman.test |
| `tg_friedman_b` | Friedman test, 10 subjects x 4 conditions | 2 | R friedman.test |
| `tg_friedman_small` | Friedman test with 2 blocks x 3 conditions | 2 | friedman.test() |
| `tg_friedman_missing` | Friedman test with missing values: incomplete subjects are left out, as friedman.test does | 2 | friedman.test() (drops incomplete blocks) |
| `tg_friedman_constant` | Friedman test when every subject gives the same value in every condition: no test is possible | refuses (no result) | friedman.test(): statistic NaN |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | ✅ covered | `tg_friedman_missing` |
| Tied values | ✅ covered | `tg_friedman_a` |
| Zeros, empty categories or constant data | ✅ covered | `tg_friedman_constant` |
| The smallest sample the method allows | ✅ covered | `tg_friedman_small` |
| Very unequal group sizes | — n/a | A complete block design has equal numbers by definition. |
| A parameter at its boundary (singular fit, variance 0) | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| Confidence intervals and their degrees of freedom | — n/a | A test without an interval. |

## Methodological validation (design scenarios)

- `repeated-scores`: The same 8 individuals scored under 3 conditions → **Friedman test**. Ordinal repeated measures: the Friedman test ranks within each subject.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py friedman` (see `validation/reviews/README.md`).

