# One or two proportions with a beta prior

*Method card `bayes-proportion` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 3 of 5 — Hard cases complete (next: no design scenario in the test guide yet).  
**In FieldClass:** Statistics Lab → Estimate a proportion  
**Computed by:** `byProp`, `byProp2`  
**Engine contract:** `fcRun('bayes-proportion', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** qbeta(), pbeta(), lbeta(); BayesFactor::contingencyTableBF("indepMulti") for a uniform prior

## Specification

Beta posterior with median and central 95% credible interval; Bayes factor against a fixed proportion, or of two different proportions against a common one; distribution of the difference by integration.

Priors: beta(1, 1), beta(½, ½), or beta(1 + x₀, 1 + n₀ − x₀) from earlier data. The same prior is used for both groups and for the common proportion.

**References:** Gelman et al. (2013) Bayesian Data Analysis, 3rd ed., ch. 2; Günel & Dickey (1974) Biometrika 61: 545–557

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Independent individuals, each counted once | stated on the page |
| Earlier data come from the same kind of place and method | stated on the page when they are used |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `by_prop_half` | 34 of 50, compared with one half | 5 | qbeta, pbeta, lbeta |
| `by_prop_prior` | Earlier data (12 of 30) as the prior | 3 | qbeta, pbeta, lbeta |
| `by_prop_two` | Germination with and without smoke | 11 | BayesFactor::contingencyTableBF (uniform prior); integration of beta distributions |
| `by_prop_jeff` | Infected fish in two ponds, Jeffreys' prior | 11 | BayesFactor::contingencyTableBF (uniform prior); integration of beta distributions |
| `by_prop_zero` | None of 12, Jeffreys' prior | 3 | qbeta, pbeta, lbeta |
| `by_prop_all` | All of 9, compared with 90% | 5 | qbeta, pbeta, lbeta |
| `by_prop_single` | One individual | 5 | qbeta, pbeta, lbeta |
| `by_prop_unequal` | None of 9 against 3 of 900 | 11 | BayesFactor::contingencyTableBF (uniform prior); integration of beta distributions |
| `by_prop_over` | More cases than individuals: refused | refuses (no result) | impossible |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | Blanks and NA are left out by the page, which says how many. |
| Tied values | — n/a | Counts of two categories have no ties. |
| Zeros, empty categories or constant data | ✅ covered | `by_prop_zero`, `by_prop_all`, `by_prop_unequal`, `by_prop_over` |
| The smallest sample the method allows | ✅ covered | `by_prop_single` |
| Very unequal group sizes | ✅ covered | `by_prop_unequal` |
| A parameter at its boundary (singular fit, variance 0) | — n/a | No model is fitted. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | No iteration: every integral is a sum over a fixed grid. |
| Confidence intervals and their degrees of freedom | ✅ covered | `by_prop_zero` |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py bayes-proportion` (see `validation/reviews/README.md`).

