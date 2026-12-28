# Spatial autocorrelation: Moran's I and correlogram

*Method card `spatial-autocorrelation` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 3 of 5 — Hard cases complete (next: no design scenario in the test guide yet).  
**In FieldClass:** Biology Toolkit → Spatial autocorrelation  
**Computed by:** `saRun`  
**Engine contract:** `fcRun('spatial-autocorrelation', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** spdep::moran.test(alternative = "two.sided", zero.policy = TRUE) with nb2listw(style = "W"); dnearneigh(), knearneigh(); p.adjust(method = "holm")

## Specification

Moran's I with row-standardised weights; permutation test; z test under randomisation; correlogram over classes of distance with Holm's correction.

Neighbours: places within a distance (default: the smallest that gives every place a neighbour) or the k nearest places; places at the same distance as the k-th all count. Places without a neighbour do not count in n (adjust.n of spdep). Permutation p = (1 + number of permutations whose I lies at least as far from its expected value) / 1000. Correlogram: classes of equal width up to half of the largest distance, at most 20; classes with fewer than 30 pairs are not tested.

**References:** Moran (1950) Biometrika 37: 17–23; Cliff & Ord (1981) Spatial Processes; Bivand & Wong (2018) TEST 27: 716–748

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| No trend over the whole area (stationarity) | not checked; stated in the guide |
| Enough places | warning below 30; refused below 8 |
| Values are measurements, not residuals | the page says that p is approximate for residuals |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `c94_sa_distance` | Fifty places, neighbours within the smallest distance that gives everyone one | 13 | spdep::moran.test (row-standardised, randomisation, two-sided) |
| `c94_sa_nearest` | The same places, five nearest neighbours | 11 | spdep::moran.test (row-standardised, randomisation, two-sided) |
| `c94_sa_ties` | A regular grid: many equal distances, four nearest neighbours | 9 | spdep::moran.test (row-standardised, randomisation, two-sided) |
| `c94_sa_eight` | Eight places, the smallest number accepted | 7 | spdep::moran.test (row-standardised, randomisation, two-sided) |
| `c94_sa_alone` | Two places far from all others have no neighbour | 9 | spdep::moran.test (row-standardised, randomisation, two-sided) |
| `c94_sa_same` | The same value everywhere: refused | refuses (no result) | moran.test: variance 0 |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | Rows without a position or value are named and left out by the page. |
| Tied values | ✅ covered | `c94_sa_ties` |
| Zeros, empty categories or constant data | ✅ covered | `c94_sa_same` |
| The smallest sample the method allows | ✅ covered | `c94_sa_eight` |
| Very unequal group sizes | ✅ covered | `c94_sa_alone` |
| A parameter at its boundary (singular fit, variance 0) | — n/a | No matrix is inverted. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | No iteration. |
| Confidence intervals and their degrees of freedom | — n/a | No interval is given. |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

- `sa-few-places` (warns when fewer than 30 places): The test has little power and the z test is approximate. *Legendre P, Fortin MJ (1989) Vegetatio 80: 107–138*
- `sa-no-neighbour` (warns when a place without a neighbour within the chosen distance): These places do not count in Moran's I. *Bivand RS, Wong DWS (2018) TEST 27: 716–748*

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py spatial-autocorrelation` (see `validation/reviews/README.md`).

