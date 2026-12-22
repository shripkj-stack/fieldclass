# Beta-diversity partitioning (turnover and nestedness)

*Method card `beta-partitioning` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 3 of 5 — Hard cases complete (next: no design scenario in the test guide yet).  
**In FieldClass:** Biology Toolkit → Many sites  
**Computed by:** `bpCore`, `bpMulti`  
**Engine contract:** `fcRun('beta-partitioning', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** betapart::beta.pair(), beta.multi()

## Specification

Baselga's partition of Sørensen and Jaccard dissimilarity into turnover and nestedness; abundance-based (Bray–Curtis) partition.

**References:** Baselga (2010) Glob Ecol Biogeogr 19:134

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Complete species lists | not checked |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `c43_beta_islands` | Multiple-site beta diversity (Sorensen, Jaccard, Bray-Curtis): birds on 12 islands | 9 | Formulas of betapart::beta.multi and beta.multi.abund (Baselga 2010, 2013), written out in base R |
| `c43_beta_plants` | Multiple-site beta diversity (Sorensen, Jaccard, Bray-Curtis): plants in forest, grassland and wetland plots | 9 | Formulas of betapart::beta.multi and beta.multi.abund (Baselga 2010, 2013), written out in base R |
| `c43_beta_reef` | Multiple-site beta diversity (Sorensen, Jaccard, Bray-Curtis): fish in three reef zones | 9 | Formulas of betapart::beta.multi and beta.multi.abund (Baselga 2010, 2013), written out in base R |
| `c43_beta_small` | Beta diversity partitioning for 2 sites | 9 | Formulas of betapart::beta.multi and beta.multi.abund (Baselga 2010, 2013) in base R |
| `c43_beta_zerospecies` | Beta diversity partitioning with a species absent from every site (a zero column) | 9 | as above |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | The inputs are summary numbers or a complete table typed by the user; there are no individual observations to be missing. |
| Tied values | — n/a | Ordinary data. |
| Zeros, empty categories or constant data | ✅ covered | `c43_beta_zerospecies` |
| The smallest sample the method allows | ✅ covered | `c43_beta_small` |
| Very unequal group sizes | — n/a | There are no groups whose sizes could differ. |
| A parameter at its boundary (singular fit, variance 0) | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| Confidence intervals and their degrees of freedom | — n/a | No intervals. |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py beta-partitioning` (see `validation/reviews/README.md`).

