# Bayesian random-effects meta-analysis

*Method card `bayes-meta` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 3 of 5 — Hard cases complete (next: no design scenario in the test guide yet).  
**In FieldClass:** Meta-Analysis Studio → Bayesian  
**Computed by:** `byMeta`  
**Engine contract:** `fcRun('bayes-meta', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** bayesmeta::bayesmeta(interval.type = "central", delta = 1e-5, epsilon = 1e-8)

## Specification

Normal–normal random-effects model with a half-normal, half-Cauchy or uniform prior for τ and a flat or normal prior for μ; posterior medians and central 95% credible intervals of μ, τ, the effect in a new study and the effect of each study; Bayes factors for μ = 0 (normal prior only) and τ = 0.

For a given τ everything is normal; τ is integrated with the trapezoidal rule on the scale τ = c·sinh(x). No simulation. A uniform prior needs at least 3 studies (the posterior is improper otherwise); the page asks for 5. Repeated with other priors, and shown beside REML with the modified Knapp–Hartung interval.

**References:** Röver (2020) J Stat Softw 93(6); Röver et al. (2021) Res Synth Methods 12: 448–474

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Independent studies, one effect each | not checked; the section for several effects per study has another model |
| Normal effects with known variances | as in the ordinary meta-analysis |
| The scale of the prior fits the effect measure | mean differences ask for a scale in their own unit |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `by_meta_hn` | Eight studies, half-normal prior of tau | 35 | bayesmeta::bayesmeta(interval.type = "central") |
| `by_meta_hc` | The same, half-Cauchy prior of tau and a normal prior of the mean | 36 | bayesmeta::bayesmeta(interval.type = "central") |
| `by_meta_uni` | The same, uniform prior of tau | 34 | bayesmeta::bayesmeta(interval.type = "central") |
| `by_meta_hn1` | The same, wide priors | 36 | bayesmeta::bayesmeta(interval.type = "central") |
| `by_meta_two` | Two studies, the smallest number | 17 | bayesmeta::bayesmeta(interval.type = "central") |
| `by_meta_same` | The same effect in every study: no heterogeneity | 26 | bayesmeta::bayesmeta(interval.type = "central") |
| `by_meta_unequal` | One very large study and four small ones | 27 | bayesmeta::bayesmeta(interval.type = "central") |
| `by_meta_uni2` | Uniform prior with two studies: refused, the distribution would not end | refuses (no result) | improper posterior |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | The dataset of the Studio holds complete effects only. |
| Tied values | ✅ covered | `by_meta_same` |
| Zeros, empty categories or constant data | ✅ covered | `by_meta_same` |
| The smallest sample the method allows | ✅ covered | `by_meta_two`, `by_meta_uni2` |
| Very unequal group sizes | ✅ covered | `by_meta_unequal` |
| A parameter at its boundary (singular fit, variance 0) | ✅ covered | `by_meta_same` |
| An iterative fit that cannot converge or has no finite estimate | — n/a | No iteration: every integral is a sum over a fixed grid. |
| Confidence intervals and their degrees of freedom | ✅ covered | `by_meta_two` |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py bayes-meta` (see `validation/reviews/README.md`).

