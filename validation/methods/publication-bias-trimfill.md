# Trim-and-fill

*Method card `publication-bias-trimfill` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 3 of 5 — Hard cases complete (next: no design scenario in the test guide yet).  
**In FieldClass:** Meta-Analysis Studio → Publication bias  
**Computed by:** `trimFill`  
**Engine contract:** `fcRun('publication-bias-trimfill', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** metafor::trimfill(estimator = "L0" | "R0")

## Specification

Iteratively estimates the number of missing studies k0 on one side of the funnel (L0 or R0 estimator), fills their mirror images and refits.

The side is chosen from the sign of Egger's slope as metafor does, or set by the user.

**References:** Duval & Tweedie (2000) Biometrics 56:455

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Asymmetry is caused by publication bias | not checkable; shown as a caution |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `tf_hack_fe` | Trim-and-fill L0, fixed effect - Hackshaw 1998 | 15 | metafor::trimfill(rma(method = "EE"), estimator = "L0") |
| `tf_hack_dl` | Trim-and-fill L0, DL - Hackshaw 1998 | 15 | metafor::trimfill(rma(method = "DL"), estimator = "L0") |
| `tf_hack_reml_r0` | Trim-and-fill R0, REML - Hackshaw 1998 | 15 | metafor::trimfill(rma(method = "REML"), estimator = "R0") |
| `tf_bcg_reml` | Trim-and-fill L0 (side chosen automatically), REML - BCG log RR | 9 | metafor::trimfill(rma(method = "REML"), estimator = "L0") |
| `tf_hack_right` | Trim-and-fill L0, side forced right, fixed effect - Hackshaw 1998 | 8 | metafor::trimfill(rma(method = "EE"), estimator = "L0", side = "right") |
| `tf_ties` | Trim-and-fill with tied effect sizes | 7 | metafor::trimfill(rma(method = "EE")) |
| `tf_identical` | Trim-and-fill when every study reports the same effect (nothing to fill) | 7 | metafor::trimfill(rma(method = "EE")) |
| `tf_small` | Trim-and-fill with 3 studies | 9 | metafor::trimfill(rma(method = "EE")) |
| `tf_equal_se` | Trim-and-fill with every study's SE equal: the side to fill cannot be chosen | refuses (no result) | metafor::trimfill(): the Egger slope used to choose the side is not identifiable (error) |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | As for the model. |
| Tied values | ✅ covered | `tf_ties` |
| Zeros, empty categories or constant data | ✅ covered | `tf_identical` |
| The smallest sample the method allows | ✅ covered | `tf_small` |
| Very unequal group sizes | — n/a | There are no groups whose sizes could differ. |
| A parameter at its boundary (singular fit, variance 0) | ✅ covered | `tf_equal_se` |
| An iterative fit that cannot converge or has no finite estimate | — n/a | The k0 iteration stops after 100 rounds with the message 'Trim-and-fill did not converge', as metafor's trimfill() does (maxiter = 100); we found no data on which it fails to settle to compare with. |
| Confidence intervals and their degrees of freedom | ✅ covered | `tf_hack_fe`, `tf_hack_dl`, `tf_hack_reml_r0`, `tf_bcg_reml`, `tf_hack_right`, `tf_ties`, `tf_identical`, `tf_small` |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py publication-bias-trimfill` (see `validation/reviews/README.md`).

