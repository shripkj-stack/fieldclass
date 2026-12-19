# Trim-and-fill

*Method card `publication-bias-trimfill` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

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

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | As for the model. |
| Tied values | ⬜ open | no case yet |
| Zeros, empty categories or constant data | ⬜ open | no case yet |
| The smallest sample the method allows | ⬜ open | no case yet |
| Very unequal group sizes | — n/a | There are no groups whose sizes could differ. |
| A parameter at its boundary (singular fit, variance 0) | ⬜ open | no case yet |
| An iterative fit that cannot converge or has no finite estimate | ⬜ open | no case yet |
| Confidence intervals and their degrees of freedom | ✅ covered | `tf_hack_fe`, `tf_hack_dl`, `tf_hack_reml_r0`, `tf_bcg_reml`, `tf_hack_right` |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

