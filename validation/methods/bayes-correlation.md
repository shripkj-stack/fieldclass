# Bayesian correlation

*Method card `bayes-correlation` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 3 of 5 — Hard cases complete (next: no design scenario in the test guide yet).  
**In FieldClass:** Statistics Lab → Relate two measurements  
**Computed by:** `byCorr`  
**Engine contract:** `fcRun('bayes-correlation', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** BayesFactor::correlationBF(rscale = k); one direction and the posterior by exact integration

## Specification

Bayes factor of a stretched beta(1/k, 1/k) prior on Pearson's ρ against ρ = 0 (Jeffreys); posterior median and central 95% credible interval of ρ.

Exact likelihood of r given ρ as Jeffreys' integral, on the scale of atanh ρ. Refused when r is exactly 1 or −1, or one column is constant.

**References:** Jeffreys (1961) Theory of Probability; Ly, Verhagen & Wagenmakers (2016) J Math Psychol 72: 19–32

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| A straight-line relationship, both measurements roughly normal | scatter plot on the page of the ordinary correlation |
| Independent pairs | not checked (study design) |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `by_cor_strong` | Soil moisture and seedlings | 5 | BayesFactor::correlationBF; exact integration (Jeffreys 1961; Ly et al. 2016) |
| `by_cor_none` | Two unrelated measurements, every correlation equally likely before | 5 | BayesFactor::correlationBF; exact integration (Jeffreys 1961; Ly et al. 2016) |
| `by_cor_narrow` | A weak relationship with a narrow prior | 5 | BayesFactor::correlationBF; exact integration (Jeffreys 1961; Ly et al. 2016) |
| `by_cor_up` | Only positive correlations | 4 | BayesFactor::correlationBF; exact integration (Jeffreys 1961; Ly et al. 2016) |
| `by_cor_down` | Only negative correlations, against the data | 4 | BayesFactor::correlationBF; exact integration (Jeffreys 1961; Ly et al. 2016) |
| `by_cor_three` | Three pairs, the smallest number | 5 | BayesFactor::correlationBF; exact integration (Jeffreys 1961; Ly et al. 2016) |
| `by_cor_ties` | Ranks with many equal values | 5 | BayesFactor::correlationBF; exact integration (Jeffreys 1961; Ly et al. 2016) |
| `by_cor_perfect` | One column calculated from the other: refused | refuses (no result) | correlation 1 |
| `by_cor_constant` | A constant column: refused | refuses (no result) | standard deviation 0 |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | Blanks and NA are left out by the page, which says how many. |
| Tied values | ✅ covered | `by_cor_ties` |
| Zeros, empty categories or constant data | ✅ covered | `by_cor_constant` |
| The smallest sample the method allows | ✅ covered | `by_cor_three` |
| Very unequal group sizes | — n/a | There are no groups. |
| A parameter at its boundary (singular fit, variance 0) | ✅ covered | `by_cor_perfect` |
| An iterative fit that cannot converge or has no finite estimate | — n/a | No iteration: every integral is a sum over a fixed grid. |
| Confidence intervals and their degrees of freedom | ✅ covered | `by_cor_three` |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py bayes-correlation` (see `validation/reviews/README.md`).

