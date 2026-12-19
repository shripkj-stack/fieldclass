# Single-season occupancy (MacKenzie)

*Method card `occupancy` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**In FieldClass:** Biology Toolkit → Occupancy  
**Computed by:** `occFit`  
**Engine contract:** `fcRun('occupancy', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** unmarked::occu()

## Specification

Maximum likelihood of ψ (occupancy) and p (detection) from detection histories, with covariates on the logit scale; SEs from the Hessian.

**References:** MacKenzie et al. (2002) Ecology 83:2248

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Closure within the season | not checked |
| No false positives | not checked |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `c42_occ_frogs_full` | Occupancy, frogs at 40 ponds psi(site covariate) p(visit covariate) | 9 | Occupancy likelihood (MacKenzie et al. 2002) in base R, optim BFGS |
| `c42_occ_frogs_null` | Occupancy, frogs at 40 ponds psi(.) p(.) | 5 | Occupancy likelihood (MacKenzie et al. 2002) in base R, optim BFGS |
| `c42_occ_birds_full` | Occupancy, woodpeckers at 30 points psi(site covariate) p(visit covariate) | 9 | Occupancy likelihood (MacKenzie et al. 2002) in base R, optim BFGS |
| `c42_occ_birds_null` | Occupancy, woodpeckers at 30 points psi(.) p(.) | 5 | Occupancy likelihood (MacKenzie et al. 2002) in base R, optim BFGS |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | Missing visits are part of the method (not yet tested as a separate case). |
| Tied values | — n/a | Ordinary data. |
| Zeros, empty categories or constant data | ⬜ open | species never detected. |
| The smallest sample the method allows | ✅ covered | `c42_occ_frogs_null` |
| Very unequal group sizes | ⬜ open | no case yet |
| A parameter at its boundary (singular fit, variance 0) | ⬜ open | ψ or p at 0 or 1. |
| An iterative fit that cannot converge or has no finite estimate | ⬜ open | no case yet |
| Confidence intervals and their degrees of freedom | ⬜ open | no case yet |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

