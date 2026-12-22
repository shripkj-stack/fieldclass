# Generalised linear models (Poisson, negative binomial, binomial; offsets)

*Method card `glm` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 4 of 5 — Design checked (next: awaiting independent review).  
**In FieldClass:** Statistics Lab → Linear models & GLMs  
**Computed by:** `xaFitModel`, `xaIRLS`, `xaTests`, `xaEMM`  
**Engine contract:** `fcRun('glm', …)` — the page, its R script and the R validation all use this one path.  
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
| `c40_glm_pois_missing` | Poisson GLM with missing counts (complete rows only) | 16 | R glm + car::Anova + emmeans (Tukey) (rows with NA left out by na.omit) |
| `c40_glm_pois_unbal` | Poisson GLM with very unbalanced groups (2, 3 and 25) | 22 | R glm + car::Anova + emmeans (Tukey) (rows with NA left out by na.omit) |
| `c40_glm_pois_small` | Poisson GLM from 8 counts with a tied covariate | 7 | R glm + car::Anova  (rows with NA left out by na.omit) |
| `c40_glm_aliased` | GLM whose two covariates carry the same information (x2 = 2 x1): the coefficients are not identifiable | refuses (no result) | R glm() reports an NA coefficient (aliased) |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | ✅ covered | `c40_glm_pois_missing` |
| Tied values | ✅ covered | `c40_glm_pois_small` |
| Zeros, empty categories or constant data | ✅ covered | `c40_glm_zeroheavy` |
| The smallest sample the method allows | ✅ covered | `c40_glm_pois_small` |
| Very unequal group sizes | ✅ covered | `c40_glm_pois_unbal` |
| A parameter at its boundary (singular fit, variance 0) | ✅ covered | `c40_glm_aliased` |
| An iterative fit that cannot converge or has no finite estimate | ✅ covered | `c40_glm_sep` |
| Confidence intervals and their degrees of freedom | — n/a | GLMs other than the Normal one use Wald z and likelihood-ratio chi-square tests, which have no residual degrees of freedom; the Normal case is checked under linear models. |

## Methodological validation (design scenarios)

- `counts-two-groups`: Counts with many zeros (eggs per female) in two groups → **Count model advised (Poisson or negative binomial GLM); rank test as fallback**. Counts are discrete and their variance grows with the mean; a Poisson or negative binomial GLM models this directly (O’Hara & Kotze 2010). The guide must say so.
- `counts-unequal-effort`: Larvae counted in traps left for different numbers of hours in two habitats → **A Poisson or negative binomial GLM with log(effort) as an offset**. Counts made with different effort must be compared as rates; an offset keeps the count distribution, whereas dividing by effort and using a t-test or ANOVA does not (Zuur et al. 2009).
- `time-series-counts`: Dragonfly counts at one pond every week for two seasons, compared before and after restoration → **A count model, with a warning about temporal autocorrelation and how to check and model it in R**. Successive weekly counts are correlated; treating them as independent gives too-small p-values. FieldClass cannot fit an autocorrelation structure, so the guide must say so and point to the check and the R model.

## Simulation studies

Data drawn from a known truth with a fixed seed and analysed through `fcRun` (`tests/simulations.mjs`; results in `validation/simulations.json`, checked in CI).

| Scenario | Runs | Rate | Value | Band | |
|---|---|---|---|---|---|
| Poisson GLM, 2 groups of 20, mean 3, no difference (likelihood-ratio test) | 1500 | Type I error | 0.043 | 0.035–0.065 | ✅ |
|  |  | 95% CI coverage | 0.961 | 0.935–0.965 | ✅ |
|  |  | Convergence | 1.000 | 0.999–1 | ✅ |
| Negative binomial GLM, 2 groups of 25, mean 5, θ = 2, no difference | 500 | Type I error | 0.050 | 0.025–0.085 | ✅ |
|  |  | 95% CI coverage | 0.944 | 0.915–0.975 | ✅ |
|  |  | Convergence | 1.000 | 0.98–1 | ✅ |

- *Poisson GLM, 2 groups of 20, mean 3, no difference (likelihood-ratio test):* Large-sample theory; close to nominal at this size (McCullagh & Nelder 1989).
- *Negative binomial GLM, 2 groups of 25, mean 5, θ = 2, no difference:* Likelihood-ratio tests with θ estimated are slightly liberal in small samples (Lloyd-Smith 2007); the band allows for that.

## Scientific validation (plausibility checks)

- `glm-overdispersion` (warns when Pearson χ²/df well above 1 in a Poisson or binomial GLM): Overdispersion makes p-values too small; use a negative binomial or quasi model. *O’Hara RB, Kotze DJ (2010) Methods Ecol Evol 1: 118–122*
- `tg-count-model` (warns when counts compared between groups): Counts are discrete with variance rising with the mean; a count model is the natural analysis. *O’Hara RB, Kotze DJ (2010) Methods Ecol Evol 1: 118–122*

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py glm` (see `validation/reviews/README.md`).

