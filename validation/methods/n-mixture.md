# Repeated counts (N-mixture model)

*Method card `n-mixture` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 4 of 5 — Design checked (next: awaiting independent review).  
**In FieldClass:** Biology Toolkit → Repeated counts  
**Computed by:** `nmFit`, `nmStable`, `nmGof`  
**Engine contract:** `fcRun('n-mixture', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** unmarked::pcount(); likelihood written out in base R

## Specification

Maximum likelihood of the binomial N-mixture model: y(i,t) ~ Binomial(N(i), p(i,t)), N(i) ~ Poisson or negative binomial with mean λ(i); one condition on log λ and one on logit p.

The sum over N ends at the highest count + 100, as in unmarked. BFGS from two starts, then Newton steps; standard errors from the numerical Hessian. Total: Σλ with a delta-method SE and an interval on the log scale. Number at each site: mean and 95% range of N given the counts. The fit is repeated with a sum more than twice as long: a change of 1% or more in the total is reported as unstable. Goodness of fit: parametric bootstrap of the Pearson χ² (simulation, not compared with R).

**References:** Royle (2004) Biometrics 60: 108–115; Dennis et al. (2015) Biometrics 71: 237–246; Barker et al. (2018) Biometrics 74: 369–377

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| No animals come, go, are born or die between visits | not checked |
| All animals at a site have the same chance of being counted, independently of each other | goodness-of-fit check |
| No animal is counted twice in one visit | not checked |
| Numbers at sites follow the chosen distribution | both compared by AIC |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `c72_nm_const` | Turtles at 40 ponds, constant abundance and detection, Poisson | 49 | Likelihood in base R (dpois or dnbinom times dbinom); the same model as unmarked::pcount |
| `c72_nm_cov` | Turtles at 40 ponds, abundance with pond area and detection with water temperature | 53 | Likelihood in base R (dpois or dnbinom times dbinom); the same model as unmarked::pcount |
| `c72_nm_nb` | Counts that vary more than a Poisson distribution allows: negative binomial | 71 | Likelihood in base R (dpois or dnbinom times dbinom); the same model as unmarked::pcount |
| `c72_nm_small` | 8 sites counted twice | 17 | Likelihood in base R (dpois or dnbinom times dbinom); the same model as unmarked::pcount |
| `c72_nm_missing` | Two to five visits for each site, one site never visited | 38 | Likelihood in base R (dpois or dnbinom times dbinom); the same model as unmarked::pcount |
| `c72_nm_ties` | Most counts are 0 or 1 | 59 | Likelihood in base R (dpois or dnbinom times dbinom); the same model as unmarked::pcount |
| `c72_nm_zero` | No animal was ever counted: refused | refuses (no result) | lambda * p = 0 |
| `c72_nm_once` | Every site counted once: refused | refuses (no result) | lambda and p cannot be separated |
| `c72_nm_infinite` | Repeated counts that do not vary together: abundance has no finite estimate | 1 | covariance diagnostic below 0 (Dennis, Morgan & Ridout 2015) |
| `c72_nm_flat` | Negative binomial for counts without extra variation: the size becomes infinite and the result is that of the Poisson model | 5 | the Poisson model is the limit of the negative binomial for an infinite size |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | ✅ covered | `c72_nm_missing` |
| Tied values | ✅ covered | `c72_nm_ties` |
| Zeros, empty categories or constant data | ✅ covered | `c72_nm_ties`, `c72_nm_zero` |
| The smallest sample the method allows | ✅ covered | `c72_nm_small` |
| Very unequal group sizes | ✅ covered | `c72_nm_missing` |
| A parameter at its boundary (singular fit, variance 0) | ✅ covered | `c72_nm_once` |
| An iterative fit that cannot converge or has no finite estimate | ✅ covered | `c72_nm_infinite`, `c72_nm_flat` |
| Confidence intervals and their degrees of freedom | ✅ covered | `c72_nm_small` |

## Methodological validation (design scenarios)

- `counts-repeated-visits`: Frogs calling at 40 ponds, counted on four evenings → **N-mixture model**. Variation between visits separates numbers from detection, but the estimate depends strongly on the assumptions (Royle 2004; Barker et al. 2018).

## Scientific validation (plausibility checks)

- `nm-unstable` (warns when the total changes by 1% or more when the sum over N goes further): The likelihood is flat towards infinite abundance. *Dennis EB, Morgan BJT, Ridout MS (2015) Computational aspects of N-mixture models. Biometrics 71: 237–246*
- `nm-low-detection` (warns when detection below 0.15): With low detection small breaches of the assumptions change the abundance greatly. *Barker RJ, Schofield MR, Link WA, Sauer JR (2018) On the reliability of N-mixture models for count data. Biometrics 74: 369–377*
- `nm-few-sites` (warns when fewer than 20 sites): The variance between sites is the information about abundance. *Royle JA (2004) N-mixture models for estimating population size from spatially replicated counts. Biometrics 60: 108–115*
- `nm-poor-fit` (warns when bootstrap goodness-of-fit p below 0.05): Unmodelled variation biases abundance. *Barker RJ, Schofield MR, Link WA, Sauer JR (2018) On the reliability of N-mixture models for count data. Biometrics 74: 369–377*

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py n-mixture` (see `validation/reviews/README.md`).

