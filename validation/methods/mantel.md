# Mantel test

*Method card `mantel` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 3 of 5 — Hard cases complete (next: no design scenario in the test guide yet).  
**In FieldClass:** Biology Toolkit → Distance decay  
**Computed by:** `mtDist`, `mtTest`  
**Engine contract:** `fcRun('mantel', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** vegan::mantel()

## Specification

Correlation (Pearson or Spearman) between two distance matrices; the statistic is compared (the permutation p-value is random).

**References:** Mantel (1967); Legendre & Legendre (2012)

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Linear (or monotonic) relationship of distances | not checked |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `c40_mt_bray_pearson` | Mantel r: bray dissimilarity vs Euclidean distance (pearson), mite data | 1 | R vegan::mantel (statistic) |
| `c40_mt_bray_spearman` | Mantel r: bray dissimilarity vs Euclidean distance (spearman), mite data | 1 | R vegan::mantel (statistic) |
| `c40_mt_jaccard_pearson` | Mantel r: jaccard dissimilarity vs Euclidean distance (pearson), mite data | 1 | R vegan::mantel (statistic) |
| `c40_mt_small` | Mantel r from 4 sites (6 pairs): Bray-Curtis vs Euclidean | 1 | Bray-Curtis and Euclidean distances and Pearson r in base R (as vegan::mantel statistic) |
| `c40_mt_emptysite` | Mantel test when a site has no individuals: Bray-Curtis is undefined | refuses (no result) | vegdist(bray): 0/0 for the empty site |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | The inputs are summary numbers or a complete table typed by the user; there are no individual observations to be missing. |
| Tied values | ✅ covered | `c40_mt_bray_spearman` |
| Zeros, empty categories or constant data | ✅ covered | `c40_mt_emptysite` |
| The smallest sample the method allows | ✅ covered | `c40_mt_small` |
| Very unequal group sizes | — n/a | There are no groups whose sizes could differ. |
| A parameter at its boundary (singular fit, variance 0) | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| Confidence intervals and their degrees of freedom | — n/a | No interval. |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py mantel` (see `validation/reviews/README.md`).

