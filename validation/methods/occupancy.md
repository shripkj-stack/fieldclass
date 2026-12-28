# Single-season occupancy (MacKenzie)

*Method card `occupancy` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 4 of 5 — Design checked (next: awaiting independent review).  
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
| `c42_occ_unbal` | Occupancy psi(.) p(.) with 2 to 6 visits per site | 5 | Occupancy likelihood (MacKenzie et al. 2002) in base R, optim BFGS |
| `c42_occ_nodetect` | Occupancy when the species is never detected: psi and p cannot be separated | refuses (no result) | the likelihood is maximised on the boundary (psi * p -> 0): no estimate |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | Missing visits are part of the method (not yet tested as a separate case). |
| Tied values | — n/a | Ordinary data. |
| Zeros, empty categories or constant data | ✅ covered | `c42_occ_nodetect` |
| The smallest sample the method allows | ✅ covered | `c42_occ_frogs_null` |
| Very unequal group sizes | ✅ covered | `c42_occ_unbal` |
| A parameter at its boundary (singular fit, variance 0) | — n/a | When ψ or p reaches 0 or 1 the maximum lies on the boundary, where R's optim and FieldClass both stop at an arbitrary large logit, so the numbers cannot be compared. FieldClass marks such estimates as being at the edge with unreliable SEs; the case with no detections is refused (c42_occ_nodetect). |
| An iterative fit that cannot converge or has no finite estimate | — n/a | The likelihood is maximised by BFGS twice from the fitted values (as the R reference does); non-convergence shows up as a boundary fit, covered under singular. |
| Confidence intervals and their degrees of freedom | — n/a | Wald z intervals on the logit scale; no degrees of freedom are used. |

## Methodological validation (design scenarios)

- `seen-or-not`: Otter signs noted as present or absent at 60 river sections on three visits → **Single-season occupancy**. Repeated visits separate absence from missed presence; the result is the share of sites, not a number of animals (MacKenzie et al. 2002).

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py occupancy` (see `validation/reviews/README.md`).

