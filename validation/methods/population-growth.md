# Population growth rate, logistic projection and life tables

*Method card `population-growth` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 3 of 5 — Hard cases complete (next: no design scenario in the test guide yet).  
**In FieldClass:** Biology Toolkit → Population dynamics  
**Computed by:** `growthSeries`, `logisticN`, `logisticTimeTo`, `lifeTable`  
**Engine contract:** `fcRun('population-growth', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** lm(log(N) ~ t); logistic formula; life-table identities with uniroot()

## Specification

r from the slope of ln N on t with its CI; N(t) = K/(1 + ((K − N₀)/N₀)e^{−rt}); R₀ = Σlₓmₓ, generation time and r from the Euler–Lotka equation.

**References:** Gotelli (2008) A Primer of Ecology

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Exponential or logistic growth | not checked |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `bt_growth_series` | Exponential growth rate from a census series (log-linear regression) | 5 | lm(log(N) ~ t) |
| `bt_logistic` | Logistic projection and time to K/2 | 2 | N(t) = K / (1 + ((K - N0)/N0) exp(-rt)) |
| `bt_lifetable` | Cohort life table with fecundity (R0, Tc, Euler-Lotka r) | 17 | life-table identities; uniroot(Euler-Lotka) |
| `bt_growth_series_missing` | Exponential growth rate with a missing census (left out) | 5 | lm(log(N) ~ t) on the censuses given |
| `bt_growth_series_small` | Exponential growth rate from 3 censuses (t on 1 df) | 5 | lm(log(N) ~ t) |
| `bt_growth_series_zero` | Exponential growth rate when a census is 0: log(0) undefined | refuses (no result) | log(0) = -Inf |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | ✅ covered | `bt_growth_series_missing` |
| Tied values | — n/a | Ordinary data. |
| Zeros, empty categories or constant data | ✅ covered | `bt_growth_series_zero` |
| The smallest sample the method allows | ✅ covered | `bt_growth_series_small` |
| Very unequal group sizes | — n/a | There are no groups whose sizes could differ. |
| A parameter at its boundary (singular fit, variance 0) | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | Euler–Lotka root bracketed. |
| Confidence intervals and their degrees of freedom | ✅ covered | `bt_growth_series`, `bt_growth_series_missing`, `bt_growth_series_small` |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

- `life-table-increase` (refuses when numbers alive increase with age): In a cohort life table the number alive cannot increase with age. *Krebs CJ (1999) Ecological Methodology*

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py population-growth` (see `validation/reviews/README.md`).

