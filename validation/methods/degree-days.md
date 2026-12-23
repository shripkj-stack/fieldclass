# Degree-days (single sine method)

*Method card `degree-days` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 3 of 5 — Hard cases complete (next: no design scenario in the test guide yet).  
**In FieldClass:** Biology Toolkit → Population dynamics  
**Computed by:** `degreeDays`  
**Engine contract:** `fcRun('degree-days', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** Baskerville & Emin (1969) closed form

## Specification

Area under a sine curve between daily minimum and maximum above a lower threshold, with an optional horizontal upper cutoff.

**References:** Baskerville & Emin (1969) Ecology 50:514

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Daily temperature follows a sine curve | method choice |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `bt_degreedays` | Degree-days - single sine (10 C) and with 30 C horizontal cutoff; simple average | 21 | Baskerville & Emin (1969) closed form |
| `bt_degreedays_flat` | Degree-days on days with no daily range (tmin = tmax) and days touching the thresholds | 15 | Baskerville & Emin (1969) closed form |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | The inputs are summary numbers or a complete table typed by the user; there are no individual observations to be missing. |
| Tied values | — n/a | No ranks. |
| Zeros, empty categories or constant data | ✅ covered | `bt_degreedays_flat` |
| The smallest sample the method allows | — n/a | One day is a valid input. |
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

To review this method, generate its packet with `python tools/review_packet.py degree-days` (see `validation/reviews/README.md`).

