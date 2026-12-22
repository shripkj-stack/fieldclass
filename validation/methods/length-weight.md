# Length–weight relationship and test of isometry

*Method card `length-weight` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 3 of 5 — Hard cases complete (next: no design scenario in the test guide yet).  
**In FieldClass:** Biology Toolkit → Fisheries & growth  
**Computed by:** `lengthWeight`  
**Engine contract:** `fcRun('length-weight', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** lm(log10(W) ~ log10(L))

## Specification

W = aL^b fitted on log10 scale; t test of b = 3.

**References:** Froese (2006) J Appl Ichthyol 22:241

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Log-linear relationship | plot shown |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `bt_lengthweight` | Length-weight relationship W = aL^b and test of isometry | 5 | lm(log10(W) ~ log10(L)) |
| `bt_lengthweight_missing` | Length-weight relationship with incomplete pairs (left out) | 5 | lm(log10(W) ~ log10(L)) on complete pairs |
| `bt_lengthweight_small` | Length-weight relationship from 3 fish (t on 1 df) | 5 | lm(log10(W) ~ log10(L)) |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | ✅ covered | `bt_lengthweight_missing` |
| Tied values | — n/a | Ordinary data. |
| Zeros, empty categories or constant data | — n/a | Zero length or weight is refused (logarithm). |
| The smallest sample the method allows | ✅ covered | `bt_lengthweight_small` |
| Very unequal group sizes | — n/a | There are no groups whose sizes could differ. |
| A parameter at its boundary (singular fit, variance 0) | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| Confidence intervals and their degrees of freedom | ✅ covered | `bt_lengthweight_small` |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

- `lw-b-range` (warns when b < 2.5 or b > 3.5): Almost all fish species have b between 2.5 and 3.5; values outside usually come from unit errors, mixed life stages, a narrow length range or outliers, not from real allometry. *Froese R (2006) J Appl Ichthyol 22: 241–253*
- `lw-narrow-range` (warns when largest length < 1.5 × smallest): Over a narrow length range the slope of log W on log L is poorly determined and easily biased by measurement error. *Froese R (2006) J Appl Ichthyol 22: 241–253*

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py length-weight` (see `validation/reviews/README.md`).

