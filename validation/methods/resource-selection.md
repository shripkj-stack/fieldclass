# Resource selection (Ivlev, Jacobs, Manly α, Neu test)

*Method card `resource-selection` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 3 of 5 — Hard cases complete (next: no design scenario in the test guide yet).  
**In FieldClass:** Biology Toolkit → Habitat use  
**Computed by:** `resourceSelection`  
**Engine contract:** `fcRun('resource-selection', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** chisq.test(p = availability); Manly et al. (2002) formulas

## Specification

Use versus availability: Ivlev's E, Jacobs' D, Manly's standardised α with Bonferroni intervals; χ² goodness of fit.

**References:** Manly et al. (2002) Resource Selection by Animals

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Independent observations of use | not checked |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `bt_selection` | Resource selection - oviposition substrates (Ivlev, Jacobs, Manly, Neu) | 38 | chisq.test(p = availability); Manly et al. (2002) formulas |
| `bt_selection_small` | Resource selection with 2 habitat types | 17 | chisq.test(p = availability); Manly et al. (2002) formulas |
| `bt_selection_unused` | Resource selection with a habitat never used (0 log 0 taken as 0 in G) | 31 | as above; G sums over used categories |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | The inputs are summary numbers or a complete table typed by the user; there are no individual observations to be missing. |
| Tied values | — n/a | Counts have no ranks. |
| Zeros, empty categories or constant data | ✅ covered | `bt_selection_unused` |
| The smallest sample the method allows | ✅ covered | `bt_selection_small` |
| Very unequal group sizes | — n/a | There are no groups whose sizes could differ. |
| A parameter at its boundary (singular fit, variance 0) | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| Confidence intervals and their degrees of freedom | ✅ covered | `bt_selection`, `bt_selection_small`, `bt_selection_unused` |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py resource-selection` (see `validation/reviews/README.md`).

