# Circular statistics (mean direction, Rayleigh test, Watson–Williams)

*Method card `circular` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 3 of 5 — Hard cases complete (next: no design scenario in the test guide yet).  
**In FieldClass:** Biology Toolkit → Activity & directions  
**Computed by:** `ciDesc`, `ciWatsonWilliams`  
**Engine contract:** `fcRun('circular', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** circular package formulas

## Specification

Mean direction and resultant length; Rayleigh test; circular SD; Watson–Williams test of equal mean directions.

Times of day are converted to angles.

**References:** Zar (2010) ch. 26; Batschelet (1981)

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Unimodal distribution | not checked |
| Equal concentration (Watson–Williams) | not checked |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `c40_ci_times` | Circular summary and Rayleigh test: times | 6 | R circular 0.5 (mean, rho, sd.circular, rayleigh.test, A1inv); Zar (2010) confidence interval |
| `c40_ci_dirs` | Circular summary and Rayleigh test: dirs | 6 | R circular 0.5 (mean, rho, sd.circular, rayleigh.test, A1inv); Zar (2010) confidence interval |
| `c40_ci_wide` | Circular summary and Rayleigh test: wide | 5 | R circular 0.5 (mean, rho, sd.circular, rayleigh.test, A1inv); Zar (2010) confidence interval |
| `c40_ci_ww` | Watson-Williams test, two groups | 2 | R circular::watson.williams.test |
| `c40_ci_missing` | Circular mean and Rayleigh test with blank directions (left out) | 4 | mean direction, mean resultant length, circular SD sqrt(-2 ln R) in radians, Rayleigh p by the series used in circular::rayleigh.test (clipped to [0, 1]), in base R |
| `c40_ci_ties` | Circular mean and Rayleigh test with many identical directions | 4 | as above |
| `c40_ci_constant` | Circular summary when every direction is the same (R = 1) | 3 | mean direction, R and circular SD in base R |
| `c40_ci_ww_unbal` | Watson-Williams test with groups of 4 and 12 directions | 2 | Watson-Williams F with the (1 + 3/(8 kappa)) correction, as circular::watson.williams.test, in base R (checked against circular on case c40_ci_ww) |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | ✅ covered | `c40_ci_missing` |
| Tied values | ✅ covered | `c40_ci_ties` |
| Zeros, empty categories or constant data | ✅ covered | `c40_ci_constant` |
| The smallest sample the method allows | ✅ covered | `c40_ci_wide` |
| Very unequal group sizes | ✅ covered | `c40_ci_ww_unbal` |
| A parameter at its boundary (singular fit, variance 0) | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| Confidence intervals and their degrees of freedom | ✅ covered | `c40_ci_times`, `c40_ci_dirs`, `c40_ci_wide`, `c40_ci_missing`, `c40_ci_ties`, `c40_ci_constant` |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py circular` (see `validation/reviews/README.md`).

