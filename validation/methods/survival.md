# Kaplan–Meier survival and log-rank tests

*Method card `survival` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 3 of 5 — Hard cases complete (next: no design scenario in the test guide yet).  
**In FieldClass:** Biology Toolkit → Survival  
**Computed by:** `kmFit`, `kmAt`, `survDiff`  
**Engine contract:** `fcRun('survival', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** survival::survfit(conf.type = "log"); survdiff(rho = 0 | 1)

## Specification

Product-limit estimate with Greenwood variance and log-transformed CI; median and its lower limit; log-rank (ρ = 0) and Peto–Peto (ρ = 1) tests.

Tied event times are handled as R (events before censorings at the same time).

**References:** Kaplan & Meier (1958); Harrington & Fleming (1982)

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Censoring independent of survival | not checked |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `c40_km_A` | Kaplan-Meier, group A (n = 30, 16 events) | 11 | R survival::survfit (log confidence limits) |
| `c40_km_B` | Kaplan-Meier, group B (n = 28, 23 events) | 12 | R survival::survfit (log confidence limits) |
| `c40_km_C` | Kaplan-Meier, group C (n = 25, 17 events) | 11 | R survival::survfit (log confidence limits) |
| `c40_lr_0` | Log-rank test, 3 groups with ties | 8 | R survival::survdiff |
| `c40_lr_1` | Peto-Peto test (rho = 1), 3 groups | 8 | R survival::survdiff |
| `c40_km_half` | Kaplan-Meier median when the curve is exactly 0.5 on an interval | 3 | R survival::survfit |
| `c40_km_n5` | Kaplan-Meier with 5 animals, a tie between an event and a censoring | 6 | survival::survfit(conf.type = 'log') |
| `c40_km_missing` | Kaplan-Meier with a missing time and a missing status (rows left out) | 7 | R survival::survfit on complete rows |
| `c40_km_noevents` | Kaplan-Meier when every animal is censored (survival stays at 1) | 2 | R survival::survfit |
| `c40_lr_noevents` | Log-rank test when one group has no deaths | 6 | R survival::survdiff |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | ✅ covered | `c40_km_missing` |
| Tied values | ✅ covered | `c40_lr_0`, `c40_km_half`, `c40_km_n5` |
| Zeros, empty categories or constant data | ✅ covered | `c40_km_noevents`, `c40_lr_noevents` |
| The smallest sample the method allows | ✅ covered | `c40_km_n5` |
| Very unequal group sizes | ✅ covered | `c40_lr_0` |
| A parameter at its boundary (singular fit, variance 0) | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| Confidence intervals and their degrees of freedom | ✅ covered | `c40_km_n5` |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py survival` (see `validation/reviews/README.md`).

