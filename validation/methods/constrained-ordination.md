# Constrained ordination (CCA, RDA)

*Method card `constrained-ordination` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 3 of 5 — Hard cases complete (next: no design scenario in the test guide yet).  
**In FieldClass:** Biology Toolkit → Many sites  
**Computed by:** `msConstrained`  
**Engine contract:** `fcRun('constrained-ordination', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** vegan::cca(); vegan::rda()

## Specification

Eigen-analysis of fitted values from the regression of the (transformed) community on the environment; inertia partitions and axes.

**References:** ter Braak (1986); Legendre & Legendre (2012)

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Unimodal (CCA) or linear (RDA) responses | method choice |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `c42_cca_plants` | CCA  on the plant plots example, 3 environmental variables | 15 | vegan::cca, vif.cca; marginal F as anova(..., by = "margin") |
| `c42_rda_plants` | RDA (Hellinger) on the plant plots example, 3 environmental variables | 15 | vegan::rda, vif.cca; marginal F as anova(..., by = "margin") |
| `c42_cca_reef` | CCA  on the reef fish example, 3 environmental variables | 15 | vegan::cca, vif.cca; marginal F as anova(..., by = "margin") |
| `c42_rda_reef` | RDA (Hellinger) on the reef fish example, 3 environmental variables | 15 | vegan::rda, vif.cca; marginal F as anova(..., by = "margin") |
| `c42_rda_small` | RDA with 5 sites and 2 environmental variables (2 residual df) | 5 | RDA of Hellinger-transformed counts written out in base R (lm fitted values, SVD), checked against vegan::rda on case c42_rda_plants |
| `c42_rda_aliased` | RDA with a variable that is the sum of two others (left out as aliased, as vegan does) | 5 | RDA of Hellinger-transformed counts written out in base R (lm fitted values, SVD), checked against vegan::rda on case c42_rda_plants |
| `c42_rda_empty` | RDA with an empty site: its Hellinger profile is 0/0 | refuses (no result) | RDA of Hellinger-transformed counts written out in base R (lm fitted values, SVD), checked against vegan::rda on case c42_rda_plants |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | The inputs are summary numbers or a complete table typed by the user; there are no individual observations to be missing. |
| Tied values | — n/a | Ordinary data. |
| Zeros, empty categories or constant data | ✅ covered | `c42_rda_empty` |
| The smallest sample the method allows | ✅ covered | `c42_rda_small` |
| Very unequal group sizes | — n/a | There are no groups whose sizes could differ. |
| A parameter at its boundary (singular fit, variance 0) | ✅ covered | `c42_rda_aliased` |
| An iterative fit that cannot converge or has no finite estimate | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| Confidence intervals and their degrees of freedom | — n/a | No intervals. |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py constrained-ordination` (see `validation/reviews/README.md`).

