# Generalised linear models (Poisson, negative binomial, binomial; offsets)

*Method card `glm` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**In FieldClass:** Statistics Lab → Linear models & GLMs  
**Computed by:** `xaFitModel`, `xaIRLS`, `xaTests`, `xaEMM`  
**Reference implementation:** glm(); MASS::glm.nb(); car::Anova(); emmeans

## Specification

Iteratively reweighted least squares to a deviance change of 1e-14; Wald standard errors from the inverse Fisher information; likelihood-ratio tests (Type II/III); negative-binomial θ by maximum likelihood alternated with IRLS, as glm.nb.

Complete separation in a binomial model has no finite estimate: refused with an explanation (R gives huge estimates and a warning).

**References:** McCullagh & Nelder (1989); Venables & Ripley (2002) MASS

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Correct family and link | dispersion and residual checks offered |
| No overdispersion (Poisson) | dispersion ratio reported |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `c40_glm_pois` | Poisson GLM, factor + covariate | 22 | R glm + car::Anova + emmeans (Tukey) |
| `c40_glm_poisoff` | Poisson GLM with effort offset | 22 | R glm + car::Anova + emmeans (Tukey) |
| `c40_glm_nb` | Negative binomial GLM, two factors + covariate | 23 | R MASS::glm.nb + car::Anova + emmeans (Tukey) |
| `c40_glm_nbint` | Negative binomial GLM with interaction (Type III) | 20 | R MASS::glm.nb + car::Anova  |
| `c40_glm_binT` | Binomial GLM (successes out of trials), logit | 22 | R glm + car::Anova + emmeans (Tukey) |
| `c40_glm_binP` | Binomial GLM (successes out of trials), probit | 13 | R glm + car::Anova  |
| `c40_glm_bin01` | Logistic regression (0/1) with factor x covariate (Type III) | 15 | R glm + car::Anova  |
| `c40_glm_zeroheavy` | Poisson GLM on zero-heavy counts (33 of 50 zeros) | 7 | R glm(family = poisson) + car::Anova |
| `c40_glm_sep` | Binomial GLM with complete separation: no finite estimate exists | refuses (no result) | R glm warns 'fitted probabilities numerically 0 or 1 occurred' and gives meaningless estimates |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | ⬜ open | no case yet |
| Tied values | ⬜ open | no case yet |
| Zeros, empty categories or constant data | ✅ covered | `c40_glm_zeroheavy` |
| The smallest sample the method allows | ⬜ open | no case yet |
| Very unequal group sizes | ⬜ open | no case yet |
| A parameter at its boundary (singular fit, variance 0) | ⬜ open | no case yet |
| An iterative fit that cannot converge or has no finite estimate | ✅ covered | `c40_glm_sep` |
| Confidence intervals and their degrees of freedom | ⬜ open | no case yet |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

