# Distance sampling (line and point transects)

*Method card `distance-sampling` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 4 of 5 — Design checked (next: awaiting independent review).  
**In FieldClass:** Biology Toolkit → Distance sampling  
**Computed by:** `dsFit`, `dsDensity`, `dsGof`  
**Engine contract:** `fcRun('distance-sampling', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** Distance::ds(), mrds::ddf(); likelihood written out in base R

## Specification

Maximum likelihood of a half-normal, hazard-rate or uniform + cosine detection function for distances truncated at w; density D = n / (2wL p) for lines and n / (πw²K p) for points; log-normal interval.

SE of p by the delta method with the outer product of the scores, as in mrds. Encounter-rate variance: estimators R2 (lines) and P2 (points) of Fewster et al. (2009). CV² of density = CV² of the encounter rate + CV² of p, with Satterthwaite degrees of freedom. Animals: the sum of group sizes takes the place of the number of groups. Functions are compared by AIC; one with a parameter at its limit is not chosen automatically. The half-normal and uniform fits equal those of Distance 2.0.1; Distance integrates the hazard-rate function on a coarser grid, so its log-likelihood differs in the seventh figure and its p in the fourth, and the reference here is the exact integral.

**References:** Buckland et al. (2001) Introduction to Distance Sampling; Fewster et al. (2009) Biometrics 65: 225–236; Miller et al. (2019) J Stat Softw 89(1)

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Animals on the line or at the point are always seen | not checked |
| Animals are recorded where they were first, before they moved | not checked |
| Distances are exact | goodness-of-fit test and histogram |
| Transects are placed at random with respect to the animals | not checked |
| Group size does not affect detection | not checked |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `c71_ds_line_hn` | Line transects, half-normal - 82 groups of deer on 12 transects | 24 | Likelihood in base R (integrate, optim); half-normal fits, SEs and densities equal those of the R package Distance |
| `c71_ds_line_hr` | Line transects, hazard-rate - 82 groups of deer on 12 transects | 25 | Likelihood in base R (integrate, optim); half-normal fits, SEs and densities equal those of the R package Distance |
| `c71_ds_point_hn` | Point transects, half-normal - 86 birds at 30 points | 24 | Likelihood in base R (integrate, optim); half-normal fits, SEs and densities equal those of the R package Distance |
| `c71_ds_point_hr` | Point transects, hazard-rate - 86 birds at 30 points | 25 | Likelihood in base R (integrate, optim); half-normal fits, SEs and densities equal those of the R package Distance |
| `c71_ds_point_unif` | Point transects, uniform + cosine - 86 birds at 30 points | 24 | Likelihood in base R (integrate, optim); half-normal fits, SEs and densities equal those of the R package Distance |
| `c71_ds_small` | Line transects, half-normal: few sightings on only 2 transects (df from 1 transect contrast) | 19 | Likelihood in base R (integrate, optim); half-normal fits, SEs and densities equal those of the R package Distance |
| `c71_ds_ties` | Distances rounded to 0, 5, 10, 20 m, hazard-rate; one transect without a sighting | 21 | Likelihood in base R (integrate, optim); half-normal fits, SEs and densities equal those of the R package Distance |
| `c71_ds_unbal` | Points with 1 to 12 visits, half-normal, almost all sightings at one point | 21 | Likelihood in base R (integrate, optim); half-normal fits, SEs and densities equal those of the R package Distance |
| `c71_ds_limit` | Uniform + cosine when all sightings are close: the cosine term reaches its limit and p is 0.5 | 3 | closed form at the limit a = 1 |
| `c71_ds_const` | All distances the same: no detection function can be fitted | refuses (no result) | no curve is identified by one distance |
| `c71_ds_few` | Three sightings: refused | refuses (no result) | fewer distances than needed for two parameters |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | A row with an empty distance is a transect without a sighting, which is part of the method (c71_ds_ties has such a transect); unreadable rows are named and left out by the page. |
| Tied values | ✅ covered | `c71_ds_ties` |
| Zeros, empty categories or constant data | ✅ covered | `c71_ds_ties`, `c71_ds_const` |
| The smallest sample the method allows | ✅ covered | `c71_ds_small`, `c71_ds_few` |
| Very unequal group sizes | ✅ covered | `c71_ds_unbal` |
| A parameter at its boundary (singular fit, variance 0) | ✅ covered | `c71_ds_const` |
| An iterative fit that cannot converge or has no finite estimate | ✅ covered | `c71_ds_limit` |
| Confidence intervals and their degrees of freedom | ✅ covered | `c71_ds_small` |

## Methodological validation (design scenarios)

- `distances-from-lines`: Deer seen from 14 walked lines, with their distance from the line → **Distance sampling**. The detection function corrects for the animals missed further away (Buckland et al. 2001).

## Scientific validation (plausibility checks)

- `ds-few-sightings` (warns when fewer than 60 sightings (lines) or 75 (points)): With few distances the shape of the detection function, and so the density, is uncertain. *Buckland ST, Anderson DR, Burnham KP, Laake JL, Borchers DL, Thomas L (2001) Introduction to Distance Sampling. Oxford University Press*
- `ds-few-transects` (warns when fewer than 10 transects or points): The variance between transects cannot be estimated well from a few of them. *Buckland ST, Anderson DR, Burnham KP, Laake JL, Borchers DL, Thomas L (2001) Introduction to Distance Sampling. Oxford University Press*
- `ds-boundary` (warns when a detection parameter at the edge of its range): Standard errors from the likelihood are not valid at a boundary. *Buckland ST, Anderson DR, Burnham KP, Laake JL, Borchers DL, Thomas L (2001) Introduction to Distance Sampling. Oxford University Press*
- `ds-poor-fit` (warns when goodness-of-fit p below 0.05): A detection function that does not describe the distances gives a biased density. *Buckland ST, Anderson DR, Burnham KP, Laake JL, Borchers DL, Thomas L (2001) Introduction to Distance Sampling. Oxford University Press*

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py distance-sampling` (see `validation/reviews/README.md`).

