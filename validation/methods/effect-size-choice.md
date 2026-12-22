# Log choice ratio (choice experiments)

*Method card `effect-size-choice` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 3 of 5 — Hard cases complete (next: no design scenario in the test guide yet).  
**In FieldClass:** Meta-Analysis Studio → Effect sizes  
**Computed by:** `metaEffect`  
**Engine contract:** `fcRun('effect-size-choice', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** formula in base R

## Specification

yi = log(n1/n0), vi = 1/n1 + 1/n0 for n1 animals choosing option 1 and n0 choosing option 0.

Counts must be positive.

**References:** Lajeunesse (2010) in Handbook of Meta-analysis in Ecology and Evolution

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Each animal chooses once | not checked (study design) |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `es_choice` | Log choice ratio - 4 choice experiments | 8 | log(n1/n0); var = 1/n1 + 1/n0 (formula in base R) |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | The inputs are summary numbers or a complete table typed by the user; there are no individual observations to be missing. |
| Tied values | — n/a | Counts have no ranks. |
| Zeros, empty categories or constant data | — n/a | A zero count is refused (the logarithm is undefined). |
| The smallest sample the method allows | — n/a | A formula per study; tested through the models. |
| Very unequal group sizes | — n/a | There are no groups whose sizes could differ. |
| A parameter at its boundary (singular fit, variance 0) | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| Confidence intervals and their degrees of freedom | — n/a | Gives an effect and its variance; intervals come from the models. |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py effect-size-choice` (see `validation/reviews/README.md`).

