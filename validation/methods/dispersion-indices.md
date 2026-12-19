# Dispersion indices (variance/mean, Morisita, standardised Morisita, Green, Lloyd)

*Method card `dispersion-indices` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**In FieldClass:** Biology Toolkit → Spatial pattern  
**Computed by:** `bioDispersion`  
**Engine contract:** `fcRun('dispersion-indices', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** formulas (Morisita 1962; Smith-Gill 1975; Green 1966; Lloyd 1967)

## Specification

Variance-to-mean ratio with χ² test; Morisita's Iδ and standardised Ip; Green's index; Lloyd's mean crowding and patchiness.

**References:** Krebs (1999) ch. 6

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Quadrats of equal size | not checked |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `eco_disp` | Dispersion - 20 quadrat counts | 5 | Index of dispersion; Morisita (1962); Smith-Gill (1975) via qchisq |
| `eco_disp_extra` | Green's index and Lloyd's mean crowding - 20 quadrats | 4 | Green (1966); Lloyd (1967); pchisq() |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | ⬜ open | no case yet |
| Tied values | ⬜ open | no case yet |
| Zeros, empty categories or constant data | ⬜ open | all-zero quadrats. |
| The smallest sample the method allows | ⬜ open | no case yet |
| Very unequal group sizes | — n/a | There are no groups whose sizes could differ. |
| A parameter at its boundary (singular fit, variance 0) | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| Confidence intervals and their degrees of freedom | ⬜ open | no case yet |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

