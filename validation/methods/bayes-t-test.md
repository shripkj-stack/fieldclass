# Bayesian t-test (two groups and pairs)

*Method card `bayes-t-test` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 3 of 5 — Hard cases complete (next: no design scenario in the test guide yet).  
**In FieldClass:** Statistics Lab → Compare two groups; Compare paired measurements  
**Computed by:** `byTwo`, `byPairs`  
**Engine contract:** `fcRun('bayes-t-test', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** BayesFactor::ttestBF(rscale = r); one direction and the posterior by exact integration

## Specification

Bayes factor of a Cauchy(0, r) prior on the effect size δ against δ = 0, from the pooled (or paired) t statistic; posterior median and central 95% credible interval of δ; one direction: the prior is cut at 0 and doubled.

The noncentral t likelihood is integrated over the standard deviation and the product with the prior over δ, both with the trapezoidal rule on grids that are fine compared with the width of the curve. BayesFactor simulates the posterior and the one-sided case; the reference values are therefore exact integrals in R, and the two-sided Bayes factor is also compared with BayesFactor. Shown again for r = 0.5, 0.707, 1 and 1.414.

**References:** Rouder et al. (2009) Psychon Bull Rev 16: 225–237; Kass & Raftery (1995) J Am Stat Assoc 90: 773–795

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Independent observations | not checked (study design) |
| Roughly normal data, equal variances | Shapiro–Wilk and Brown–Forsythe in the test guide; the Bayesian test pools the variances |
| The prior was chosen before the data were seen | stated on the page; the table with other priors shows whether it matters |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `by_t_clear` | Seedling height with two kinds of manure: a clear difference | 5 | BayesFactor::ttestBF; exact integration |
| `by_t_none` | Two similar groups: evidence for no difference | 5 | BayesFactor::ttestBF; exact integration |
| `by_t_wide` | The same groups with a wide prior | 5 | BayesFactor::ttestBF; exact integration |
| `by_t_up` | One direction: is the first group higher? | 4 | exact integration (noncentral t, Cauchy prior) |
| `by_t_against` | One direction, against the data | 4 | exact integration (noncentral t, Cauchy prior) |
| `by_t_paired` | Earthworms before and after mulching | 5 | BayesFactor::ttestBF; exact integration |
| `by_t_two` | Two values in each group, the smallest number | 5 | BayesFactor::ttestBF; exact integration |
| `by_t_unbalanced` | Three values against forty | 5 | BayesFactor::ttestBF; exact integration |
| `by_t_ties` | Counts with many equal values | 5 | BayesFactor::ttestBF; exact integration |
| `by_t_pairs2` | Two pairs | 5 | BayesFactor::ttestBF; exact integration |
| `by_t_equal` | Two groups with exactly the same mean | 5 | BayesFactor::ttestBF; exact integration |
| `by_t_constant` | The same value everywhere: refused | refuses (no result) | t.test: data are essentially constant |
| `by_t_one` | One value in a group: refused | refuses (no result) | too few values |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | Blanks and NA are left out by the page, which says how many. |
| Tied values | ✅ covered | `by_t_ties` |
| Zeros, empty categories or constant data | ✅ covered | `by_t_equal`, `by_t_constant` |
| The smallest sample the method allows | ✅ covered | `by_t_two`, `by_t_pairs2`, `by_t_one` |
| Very unequal group sizes | ✅ covered | `by_t_unbalanced` |
| A parameter at its boundary (singular fit, variance 0) | — n/a | No model is fitted; data without spread are refused. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | No iteration: every integral is a sum over a fixed grid. |
| Confidence intervals and their degrees of freedom | ✅ covered | `by_t_two` |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py bayes-t-test` (see `validation/reviews/README.md`).

