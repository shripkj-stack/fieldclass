# Descriptive statistics (mean, SD, quantiles, CI of the mean, CV, IQR, skewness)

*Method card `descriptive` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 3 of 5 — Hard cases complete (next: no design scenario in the test guide yet).  
**In FieldClass:** Statistics Lab → Descriptive  
**Computed by:** `statDescribe`, `tgSkew`  
**Engine contract:** `fcRun('descriptive', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** mean(), sd(), quantile(type = 7), t.test()$conf.int, IQR()

## Specification

Sample SD with n − 1; quantiles by R's type 7 (linear interpolation); CI of the mean = x̄ ± t_{n−1}·s/√n; CV = s/x̄; G1 = g1·√(n(n − 1))/(n − 2).

Non-numeric entries and blanks are left out before any calculation.

**References:** Hyndman & Fan (1996) Am Stat 50:361

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Data are a sample from the population of interest | not checked |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `st_desc_rivers` | Descriptive statistics - rivers (n = 141) | 7 | mean(), sd(), quantile(type = 7), t.test()$conf.int |
| `st_desc_cv` | Coefficient of variation and IQR - rivers | 3 | sd()/mean(); IQR(type = 7); var() |
| `tg_skew` | Sample skewness G1 (adjusted Fisher–Pearson) | 1 | Formula G1 = g1 * sqrt(n(n-1)) / (n-2), as e1071::skewness(type = 2) |
| `st_desc_missing` | Descriptive statistics with NA and blanks typed in (left out) | 7 | mean(), sd(), quantile(type = 7), t.test()$conf.int on complete values |
| `st_desc_n2` | Descriptive statistics with 2 values (CI with 1 df) | 5 | mean(), sd(), t.test()$conf.int |
| `st_desc_ties` | Descriptive statistics with many tied values (quantiles by interpolation) | 5 | quantile(type = 7) |
| `st_desc_constant` | Descriptive statistics of identical values (SD 0, the interval collapses to the mean) | 7 | mean(), sd(), quantile(type = 7); mean +/- qt * 0 |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | ✅ covered | `st_desc_missing` |
| Tied values | ✅ covered | `st_desc_ties` |
| Zeros, empty categories or constant data | ✅ covered | `st_desc_constant` |
| The smallest sample the method allows | ✅ covered | `st_desc_n2` |
| Very unequal group sizes | — n/a | There are no groups whose sizes could differ. |
| A parameter at its boundary (singular fit, variance 0) | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| Confidence intervals and their degrees of freedom | ✅ covered | `st_desc_missing`, `st_desc_n2` |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py descriptive` (see `validation/reviews/README.md`).

