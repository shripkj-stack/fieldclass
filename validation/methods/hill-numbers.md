# Hill numbers: rarefaction and extrapolation (iNEXT)

*Method card `hill-numbers` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 4 of 5 — Design checked (next: awaiting independent review).  
**In FieldClass:** Biology Toolkit → Rarefaction & extrapolation  
**Computed by:** `inxValCompute`  
**Engine contract:** `fcRun('hill-numbers', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** iNEXT 3.0.2 (published vignette output and a base-R transcription)

## Specification

Chao et al. (2014) estimators of Hill numbers q = 0, 1, 2 for abundance and incidence data; sample coverage; bootstrap CIs (compared by their point values).

Edge cases with no doubletons, one singleton, no singletons and tiny samples are included.

**References:** Chao et al. (2014) Ecol Monogr 84:45; Hsieh, Ma & Chao (2016) MEE 7:1451

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Random sampling | not checked |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `inext_pub_spider` | Published iNEXT output, abundance data (spider): coverage, asymptotes, richness curve | 30 | Published output in the iNEXT 3.0.2 package vignette (Hsieh, Ma & Chao); values printed to 3-4 decimals |
| `inext_pub_ciliates` | Published iNEXT output, incidence data (ciliates): coverage, asymptotes, richness curve | 51 | Published output in the iNEXT 3.0.2 package vignette (Hsieh, Ma & Chao); values printed to 3-4 decimals |
| `inext_pub_ant` | Published iNEXT output, incidence data (ants): diversity at 98.5% coverage | 20 | Published output in the iNEXT 3.0.2 package vignette (Hsieh, Ma & Chao); values printed to 3-4 decimals |
| `inext_ref_spider` | Abundance curves q = 0, 1, 2 at iNEXT's 40 knots, asymptotes, default size and coverage comparisons (spider) | 430 | Base-R transcription of iNEXT 3.0.2 (Chao et al. 2014; Hsieh, Ma & Chao 2016) |
| `inext_ref_ant` | Incidence curves at 40 knots, asymptotes, default comparisons (ants, 5 elevations) | 1072 | Base-R transcription of iNEXT 3.0.2 (Chao et al. 2014; Hsieh, Ma & Chao 2016) |
| `inext_ref_ciliates` | Incidence curves to endpoint 150, comparison at 300 units and 99% coverage (ciliates) | 597 | Base-R transcription of iNEXT 3.0.2 (Chao et al. 2014; Hsieh, Ma & Chao 2016) |
| `inext_ref_edge` | Edge cases: no doubletons, one singleton, no singletons, tiny samples; fractional sizes | 230 | Base-R transcription of iNEXT 3.0.2 (Chao et al. 2014; Hsieh, Ma & Chao 2016) |
| `inext_ref_edge_inc` | Edge cases for incidence data: no duplicates, only uniques, two sampling units | 114 | Base-R transcription of iNEXT 3.0.2 (Chao et al. 2014; Hsieh, Ma & Chao 2016) |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | The inputs are summary numbers or a complete table typed by the user; there are no individual observations to be missing. |
| Tied values | — n/a | The iNEXT estimators work on frequency counts (f1, f2, ...), so tied abundances are how the data are summarised; samples made of ties (6,1,1,1,1,1,1 and 12,5,4,2,2) are already in reference case inext_ref_edge. |
| Zeros, empty categories or constant data | ✅ covered | `inext_ref_edge`, `inext_ref_edge_inc` |
| The smallest sample the method allows | ✅ covered | `inext_ref_edge`, `inext_ref_edge_inc` |
| Very unequal group sizes | — n/a | There are no groups whose sizes could differ. |
| A parameter at its boundary (singular fit, variance 0) | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| Confidence intervals and their degrees of freedom | — n/a | Bootstrap intervals are random; their point values are compared. |

## Methodological validation (design scenarios)

- `diversity-two-unequal-samples`: Birds of a logged and an unlogged forest, one list each with different numbers of birds → **Rarefaction and extrapolation at equal sample coverage**. Richness rises with the number of individuals, so samples of different size are compared at the same coverage, not by raw indices (Chao et al. 2014).
- `richness-from-counts`: Total number of beetle species, from the individuals of one large light-trap catch → **Asymptotic richness (Chao1) with coverage**. The numbers of species caught once and twice give a lower limit for the total (Chao 1984; Chao et al. 2014).

## Scientific validation (plausibility checks)

- `inext-extrapolation` (warns when extrapolation beyond twice the reference sample): Extrapolation beyond double the reference sample is unreliable (iNEXT). *Chao A et al. (2014) Ecol Monogr 84: 45–67*

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py hill-numbers` (see `validation/reviews/README.md`).

