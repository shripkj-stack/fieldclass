# Indicator species (IndVal) and SIMPER

*Method card `indicator-species` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**In FieldClass:** Biology Toolkit → Many sites  
**Computed by:** `msIndStat`, `msSimper`  
**Engine contract:** `fcRun('indicator-species', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** indicspecies::multipatt(); vegan::simper()

## Specification

Dufrêne–Legendre IndVal (specificity × fidelity) for groups and combinations; SIMPER contributions to Bray–Curtis.

**References:** De Cáceres & Legendre (2009) Ecology 90:3566; Clarke (1993)

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Groups defined before the analysis | not checked |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `c42_iv_plants` | IndVal.g and SIMPER: plants in forest, grassland and wetland plots | 75 | IndVal.g formula as indicspecies::multipatt(duleg = TRUE); vegan::simper |
| `c42_iv_reef` | IndVal.g and SIMPER: fish in three reef zones | 75 | IndVal.g formula as indicspecies::multipatt(duleg = TRUE); vegan::simper |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | The inputs are summary numbers or a complete table typed by the user; there are no individual observations to be missing. |
| Tied values | ⬜ open | no case yet |
| Zeros, empty categories or constant data | ⬜ open | no case yet |
| The smallest sample the method allows | ⬜ open | no case yet |
| Very unequal group sizes | ⬜ open | no case yet |
| A parameter at its boundary (singular fit, variance 0) | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| Confidence intervals and their degrees of freedom | — n/a | No intervals. |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

