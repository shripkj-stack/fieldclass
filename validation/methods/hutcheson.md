# Hutcheson t-test comparing Shannon diversity

*Method card `hutcheson` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 3 of 5 — Hard cases complete (next: no design scenario in the test guide yet).  
**In FieldClass:** Biology Toolkit → Diversity  
**Computed by:** `bioHutcheson`  
**Engine contract:** `fcRun('hutcheson', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** Hutcheson (1970) formulas in base R

## Specification

t = (H₁ − H₂)/√(var H₁ + var H₂) with Hutcheson's variance and df.

**References:** Hutcheson (1970) J Theor Biol 29:151

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Random sampling of individuals | not checked |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `eco_hutcheson` | Hutcheson t-test for Shannon H' - BCI plots 1 vs 2 | 3 | Hutcheson (1970) in base R; pt() |
| `eco_hutcheson_small` | Hutcheson t-test with 3 and 2 species (zero counts in the lists) | 3 | Hutcheson (1970) in base R; pt() |
| `eco_hutcheson_single` | Hutcheson t-test when both samples hold one species (H = 0, variance 0): no test | refuses (no result) | Hutcheson (1970): 0/0 |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | The inputs are summary numbers or a complete table typed by the user; there are no individual observations to be missing. |
| Tied values | — n/a | Ordinary data. |
| Zeros, empty categories or constant data | ✅ covered | `eco_hutcheson_small`, `eco_hutcheson_single` |
| The smallest sample the method allows | ✅ covered | `eco_hutcheson_small` |
| Very unequal group sizes | — n/a | There are no groups whose sizes could differ. |
| A parameter at its boundary (singular fit, variance 0) | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| Confidence intervals and their degrees of freedom | ✅ covered | `eco_hutcheson`, `eco_hutcheson_small` |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py hutcheson` (see `validation/reviews/README.md`).

