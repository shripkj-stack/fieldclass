# Species association (2 × 2 presence–absence)

*Method card `species-association` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 3 of 5 — Hard cases complete (next: no design scenario in the test guide yet).  
**In FieldClass:** Biology Toolkit → Species association  
**Computed by:** `speciesAssoc`  
**Engine contract:** `fcRun('species-association', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** chisq.test() on the 2 × 2 table

## Specification

χ² and association coefficients from the co-occurrence table.

**References:** Ludwig & Reynolds (1988)

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Expected counts ≥ 5 | smallest expected count shown |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `bt_assoc_dune` | Species association 2 x 2 - dune: Agrostis stolonifera vs Alopecurus geniculatus | 5 | chisq.test() on the 2 x 2 presence table |
| `bt_assoc_small` | Species association from 6 sites | 5 | chisq.test() on the 2 x 2 presence table |
| `bt_assoc_absent` | Species association when one species is never present: no test | refuses (no result) | chisq.test(): an empty row gives NaN |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | The inputs are summary numbers or a complete table typed by the user; there are no individual observations to be missing. |
| Tied values | — n/a | Counts have no ranks. |
| Zeros, empty categories or constant data | ✅ covered | `bt_assoc_absent` |
| The smallest sample the method allows | ✅ covered | `bt_assoc_small` |
| Very unequal group sizes | — n/a | There are no groups whose sizes could differ. |
| A parameter at its boundary (singular fit, variance 0) | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| Confidence intervals and their degrees of freedom | — n/a | A chi-square test on a 2 x 2 table (1 df) with no interval; the df do not depend on the data. |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py species-association` (see `validation/reviews/README.md`).

