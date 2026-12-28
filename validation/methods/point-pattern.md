# Point pattern: Ripley's K and L, Clark–Evans index

*Method card `point-pattern` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 3 of 5 — Hard cases complete (next: no design scenario in the test guide yet).  
**In FieldClass:** Biology Toolkit → Point pattern  
**Computed by:** `ppRun`  
**Engine contract:** `fcRun('point-pattern', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** spatstat.explore::Kest(correction = "isotropic"), clarkevans(correction = c("none", "Donnelly")); the simulation test with the same random patterns in both programs

## Specification

Ripley's K with isotropic edge correction in a rectangle or any simple polygon; L(r) = sqrt(K(r) / pi); test of the largest |L(r) - r| against random patterns in the same plot; Clark and Evans' index.

K(r) = area / (n (n - 1)) times the sum over ordered pairs within r of 1 / (share of the circle round the first point, through the second, that lies inside the plot), at most 100. Distances: 51 values from 0 to a quarter of the shorter side, or the user's choice. p = (1 + number of random patterns with a difference at least as large) / (patterns + 1), with 199 or 999 patterns of the same number of points (99 above 1,000 points) and a fixed seed; the grey band is the 5% point of the same differences, so the curve leaves it exactly when p is at most 0.05. Clark–Evans R = mean nearest-neighbour distance / (0.5 / sqrt(density)); for rectangles also with Donnelly's correction; two-sided p from the same random patterns.

**References:** Ripley (1977) J R Stat Soc B 39: 172–212; Clark & Evans (1954) Ecology 35: 445–453; Donnelly (1978) in Hodder, Simulation Methods in Archaeology: 91–95; Baddeley, Rubak & Turner (2015) Spatial Point Patterns

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Every individual in the plot was mapped | not checked; stated on the page |
| The plot limits are known | entered by the user; warning when they are estimated from the points |
| The same density everywhere in the plot (homogeneity) | not checked; the page says that clusters can come from better ground |
| Positions are not rounded | warning when several points share one position |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `c94_pp_cluster` | Clustered points in a plot of 20 x 10 | 9 | spatstat.explore::Kest (isotropic), clarkevans |
| `c94_pp_regular` | Evenly spaced points, with 19 given random patterns for the test | 11 | spatstat.explore::Kest (isotropic), clarkevans |
| `c94_pp_polygon` | Points in an L-shaped plot | 8 | spatstat.explore::Kest (isotropic), clarkevans |
| `c94_pp_five` | Five points, the smallest number accepted | 9 | spatstat.explore::Kest (isotropic), clarkevans |
| `c94_pp_ties` | Positions rounded to whole metres: points at the same place and on the edge | 9 | spatstat.explore::Kest (isotropic), clarkevans |
| `c94_pp_triangle` | A narrow triangular plot, distances up to its short side | 8 | spatstat.explore::Kest (isotropic), clarkevans |
| `c94_pp_four` | Four points: refused | refuses (no result) | too few points |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | Rows without a usable position are named and left out by the page. |
| Tied values | ✅ covered | `c94_pp_ties` |
| Zeros, empty categories or constant data | ✅ covered | `c94_pp_triangle` |
| The smallest sample the method allows | ✅ covered | `c94_pp_five`, `c94_pp_four` |
| Very unequal group sizes | — n/a | There is one group of points. |
| A parameter at its boundary (singular fit, variance 0) | — n/a | No matrix is inverted. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | No iteration. |
| Confidence intervals and their degrees of freedom | — n/a | No interval is given. |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

- `pp-plot-guessed` (warns when the limits of the plot are not given): Empty ground round the points is left out, so density, edge correction and random patterns are wrong. *Baddeley A, Rubak E, Turner R (2015) Spatial Point Patterns, chapter 3*
- `pp-few-points` (warns when fewer than 30 points): The test has little power. *Rule of thumb of FieldClass*
- `pp-same-place` (warns when two or more points at the same position): A random pattern has no equal positions; rounding or double entries look like clusters. *Baddeley A, Rubak E, Turner R (2015) Spatial Point Patterns, chapter 3*

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py point-pattern` (see `validation/reviews/README.md`).

