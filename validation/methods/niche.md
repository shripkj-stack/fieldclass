# Niche breadth and overlap

*Method card `niche` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**In FieldClass:** Biology Toolkit → Niche  
**Computed by:** `nicheBreadth`, `nicheOverlap`  
**Engine contract:** `fcRun('niche', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** Krebs (1999) ch. 14 formulas

## Specification

Levins' B and standardised B_A, Hurlbert, Smith; Pianka, Schoener and Morisita overlap.

**References:** Krebs (1999)

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Resource states defined by the user | not checked |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `bt_niche` | Niche breadth (Levins, Hurlbert, Smith) and overlap (Pianka, Schoener, Morisita) | 8 | Krebs (1999) chapter 14 formulas |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | The inputs are summary numbers or a complete table typed by the user; there are no individual observations to be missing. |
| Tied values | — n/a | Counts have no ranks. |
| Zeros, empty categories or constant data | ⬜ open | no case yet |
| The smallest sample the method allows | ⬜ open | no case yet |
| Very unequal group sizes | — n/a | There are no groups whose sizes could differ. |
| A parameter at its boundary (singular fit, variance 0) | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| Confidence intervals and their degrees of freedom | — n/a | No interval in the cases. |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

