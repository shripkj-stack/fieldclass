# Circular statistics (mean direction, Rayleigh test, Watson–Williams)

*Method card `circular` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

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

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | ⬜ open | no case yet |
| Tied values | ⬜ open | no case yet |
| Zeros, empty categories or constant data | ⬜ open | no case yet |
| The smallest sample the method allows | ✅ covered | `c40_ci_wide` |
| Very unequal group sizes | ⬜ open | no case yet |
| A parameter at its boundary (singular fit, variance 0) | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| Confidence intervals and their degrees of freedom | ✅ covered | `c40_ci_times`, `c40_ci_dirs`, `c40_ci_wide` |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

