# PERMANOVA, ANOSIM and PERMDISP

*Method card `multivariate-groups` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 4 of 5 — Design checked (next: awaiting independent review).  
**In FieldClass:** Biology Toolkit → Many sites  
**Computed by:** `msPermanova`, `msAnosim`, `msBetadisper`  
**Engine contract:** `fcRun('multivariate-groups', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** vegan::adonis2(), anosim(), betadisper()

## Specification

Pseudo-F from sums of squared distances; ANOSIM R from ranked distances; PERMDISP distances to centroids or spatial medians with an ANOVA; statistics compared, permutation p-values within tolerance.

**References:** Anderson (2001) Austral Ecol 26:32; Clarke (1993)

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Exchangeable units under the null | not checked |
| Similar dispersions for PERMANOVA | PERMDISP offered |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `ms_groups_dune` | PERMANOVA, ANOSIM and PERMDISP by management - dune | 25 | vegan::adonis2(), anosim(), betadisper(type = "centroid") + anova() |
| `ms_disp_median_dune` | PERMDISP around spatial medians (vegan default) - dune | 22 | vegan::betadisper() (type = "median") + anova() |
| `ms_groups_small` | PERMANOVA, ANOSIM and PERMDISP with 2 groups of 2 sites | 7 | PERMANOVA F and R2, ANOSIM R and PERMDISP (centroid) written out in base R; checked against vegan::adonis2, anosim and betadisper on case ms_groups_dune |
| `ms_groups_unbal` | PERMANOVA, ANOSIM and PERMDISP with groups of 2 and 9 sites | 16 | PERMANOVA F and R2, ANOSIM R and PERMDISP (centroid) written out in base R; checked against vegan::adonis2, anosim and betadisper on case ms_groups_dune |
| `ms_groups_identical` | PERMANOVA, ANOSIM and PERMDISP when one group's sites are identical (dispersion 0) and one site is empty (left out) | 11 | PERMANOVA F and R2, ANOSIM R and PERMDISP (centroid) written out in base R; checked against vegan::adonis2, anosim and betadisper on case ms_groups_dune |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | The inputs are summary numbers or a complete table typed by the user; there are no individual observations to be missing. |
| Tied values | — n/a | Ties in distances are ordinary. |
| Zeros, empty categories or constant data | ✅ covered | `ms_groups_identical` |
| The smallest sample the method allows | ✅ covered | `ms_groups_small` |
| Very unequal group sizes | ✅ covered | `ms_groups_unbal` |
| A parameter at its boundary (singular fit, variance 0) | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| Confidence intervals and their degrees of freedom | — n/a | No intervals. |

## Methodological validation (design scenarios)

- `composition-replicates`: Soil fungi in six cores from each of three land uses → **PERMANOVA with PERMDISP and an ordination**. Differences in composition are tested on the dissimilarities by permutation; unequal spread can also give a small p-value (Anderson 2001; Anderson & Walsh 2013).

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py multivariate-groups` (see `validation/reviews/README.md`).

