# Kolmogorov–Smirnov test against the uniform distribution

*Method card `ks-uniform` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 3 of 5 — Hard cases complete (next: no design scenario in the test guide yet).  
**In FieldClass:** Statistics Lab → Mixed models (residual checks)  
**Computed by:** `mmKSunif`  
**Engine contract:** `fcRun('ks-uniform', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** ks.test(x, "punif")

## Specification

D = max|Fₙ(x) − x|; exact p (Marsaglia, Tsang & Wang 2003) for small n, as R.

Used on simulated (DHARMa-style) residuals.

**References:** Marsaglia, Tsang & Wang (2003) J Stat Softw 8(18)

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Continuous values | built into the use |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `ks_uniform` | Kolmogorov-Smirnov test against the uniform distribution (exact, n = 40; asymptotic, n = 150) | 4 | ks.test(x, "punif") |
| `ks_small` | Kolmogorov-Smirnov test against the uniform distribution, n = 5 and 8 (exact) | 4 | ks.test(x, "punif") (exact) |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | Applied to computed residuals, which are complete. |
| Tied values | — n/a | Used on randomised quantile (PIT) residuals, which are continuous, so ties do not occur. |
| Zeros, empty categories or constant data | — n/a | Used on randomised quantile residuals in (0,1); a constant set cannot arise from the randomisation. |
| The smallest sample the method allows | ✅ covered | `ks_small` |
| Very unequal group sizes | — n/a | There are no groups whose sizes could differ. |
| A parameter at its boundary (singular fit, variance 0) | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| Confidence intervals and their degrees of freedom | — n/a | A test without an interval. |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py ks-uniform` (see `validation/reviews/README.md`).

