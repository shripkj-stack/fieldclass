# Generalised linear mixed models (binomial, Poisson, negative binomial; Laplace and adaptive quadrature)

*Method card `glmm` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**In FieldClass:** Statistics Lab → Mixed models  
**Computed by:** `mmFitGLMM`, `mmOverdisp`, `mmR2`  
**Engine contract:** `fcRun('glmm', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** glmmTMB::glmmTMB() (Laplace); lme4::glmer(nAGQ = 10)

## Specification

Laplace approximation (exact, as glmmTMB) or adaptive Gauss–Hermite quadrature for one random intercept; Poisson overdispersion ratio; likelihood-ratio tests of terms.

**References:** Bolker et al. (2009) TREE 24:127; Brooks et al. (2017) R Journal 9:378

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Correct family | overdispersion ratio reported |
| Enough groups | not checked yet |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `mm_glmm_binomial` | Binomial GLMM (successes/trials), Laplace and 10-point AGQ: cbpp | 18 | glmmTMB::glmmTMB(family = binomial) (exact Laplace); lme4::glmer(nAGQ = 10), log-likelihood with the binomial constant restored |
| `mm_glmm_poisson` | Poisson GLMM, two random intercepts: grouse ticks | 13 | glmmTMB::glmmTMB(family = poisson); likelihood-ratio test for YEAR; Pearson dispersion ratio |
| `mm_glmm_nbinom` | Negative binomial (NB2) GLMM: grouse ticks | 11 | glmmTMB::glmmTMB(family = nbinom2) |
| `c42_rs_bird_bin` | Binomial GLMM (1 + Temp | Site), Laplace | 8 | glmmTMB (Laplace) |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | Rows with a missing value are left out. |
| Tied values | — n/a | Ordinary data. |
| Zeros, empty categories or constant data | ✅ covered | `c42_rs_bird_bin` |
| The smallest sample the method allows | ⬜ open | no case yet |
| Very unequal group sizes | ⬜ open | no case yet |
| A parameter at its boundary (singular fit, variance 0) | ⬜ open | no case yet |
| An iterative fit that cannot converge or has no finite estimate | ⬜ open | no case yet |
| Confidence intervals and their degrees of freedom | ⬜ open | no case yet |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

