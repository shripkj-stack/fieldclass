# Similarity between two samples (Bray–Curtis, Morisita–Horn, Jaccard, Sørensen)

*Method card `similarity-indices` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 4 of 5 — Design checked (next: awaiting independent review).  
**In FieldClass:** Biology Toolkit → Diversity  
**Computed by:** `bioSimilarity`  
**Engine contract:** `fcRun('similarity-indices', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** vegan::vegdist(method = "bray" | "horn" | "jaccard", binary = TRUE)

## Specification

Bray–Curtis = 1 − 2Σmin(a,b)/Σ(a + b); Morisita–Horn; Jaccard and Sørensen on presence–absence.

**References:** Legendre & Legendre (2012)

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Comparable sampling effort | not checked |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `eco_beta_bci12` | Similarity - BCI plots 1 vs 2 | 4 | vegan::vegdist(bray / horn / jaccard, binary) |
| `eco_beta_small` | Similarity between two samples of 3 species | 4 | Bray-Curtis, Morisita-Horn, Jaccard, Sorensen formulas in base R (as vegan::vegdist) |
| `eco_beta_identical` | Similarity of two identical samples (Bray-Curtis 0, the rest 1) | 4 | as above |
| `eco_beta_empty` | Similarity when one sample is empty: undefined | refuses (no result) | vegdist(): 0/0 |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | The inputs are summary numbers or a complete table typed by the user; there are no individual observations to be missing. |
| Tied values | — n/a | Ordinary data. |
| Zeros, empty categories or constant data | ✅ covered | `eco_beta_identical`, `eco_beta_empty` |
| The smallest sample the method allows | ✅ covered | `eco_beta_small` |
| Very unequal group sizes | — n/a | There are no groups whose sizes could differ. |
| A parameter at its boundary (singular fit, variance 0) | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| Confidence intervals and their degrees of freedom | — n/a | No interval. |

## Methodological validation (design scenarios)

- `composition-two-lists`: Fish species of two lakes, one catch each → **Similarity indices, without a test**. With one sample per place there is no measure of variation within a place, so a difference cannot be tested (Magurran 2004).

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py similarity-indices` (see `validation/reviews/README.md`).

