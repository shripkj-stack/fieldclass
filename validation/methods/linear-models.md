# Linear models: two-way ANOVA, ANCOVA, Type II and III tests, estimated marginal means

*Method card `linear-models` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 4 of 5 — Design checked (next: awaiting independent review).  
**In FieldClass:** Statistics Lab → Linear models & GLMs  
**Computed by:** `xaFitModel`, `xaTests`, `xaEMM`  
**Engine contract:** `fcRun('linear-models', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** lm() + car::Anova(type = 2 | 3) + emmeans (Tukey)

## Specification

Least squares with R's treatment coding (sum-to-zero coding for Type III); F tests by comparison of nested models (Type II) or marginal tests (Type III); estimated marginal means over a balanced reference grid; Tukey-adjusted pairwise comparisons.

Unbalanced designs are the normal case and are tested.

**References:** Fox & Weisberg (2019) An R Companion to Applied Regression; Searle, Speed & Milliken (1980)

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| As for regression; independent observations | residual plots offered |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `c40_glm_anova2` | Two-way ANOVA with interaction, unbalanced (Type II) | 28 | R lm + car::Anova + emmeans (Tukey) |
| `c40_glm_anova3` | Two-way ANOVA with interaction, unbalanced (Type III) | 19 | R lm + car::Anova  |
| `c40_glm_ancova` | ANCOVA: factor + covariate | 22 | R lm + car::Anova + emmeans (Tukey) |
| `c40_glm_slopes` | ANCOVA with factor x covariate (separate slopes) | 19 | R lm + car::Anova  |
| `c40_glm_lm_missing` | ANCOVA with missing values in the response and the covariate (complete rows only) | 22 | R lm + car::Anova + emmeans (Tukey) (rows with NA left out by na.omit) |
| `c40_glm_lm_ties` | ANCOVA whose covariate takes only 3 values and whose response has ties | 22 | R lm + car::Anova + emmeans (Tukey) (rows with NA left out by na.omit) |
| `c40_glm_lm_small` | One-way linear model with 2 observations per group (3 residual df; Tukey on 3 df) | 18 | R lm + car::Anova + emmeans (Tukey) (rows with NA left out by na.omit) |
| `c40_glm_lm_constant` | Linear model when every response value is the same: no residual variation, no test | refuses (no result) | car::Anova(lm()): F = 0/0 (residual sum of squares 0) |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | ✅ covered | `c40_glm_lm_missing` |
| Tied values | ✅ covered | `c40_glm_lm_ties` |
| Zeros, empty categories or constant data | ✅ covered | `c40_glm_lm_constant` |
| The smallest sample the method allows | ✅ covered | `c40_glm_lm_small` |
| Very unequal group sizes | ✅ covered | `c40_glm_anova2`, `c40_glm_anova3` |
| A parameter at its boundary (singular fit, variance 0) | — n/a | Aliased terms (an empty factor combination) are refused with a message. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| Confidence intervals and their degrees of freedom | ✅ covered | `c40_glm_lm_small` |

## Methodological validation (design scenarios)

- `factorial-two-factors`: Body length measured in two habitats in two seasons (2 × 2 factorial), every individual measured once → **A linear model with both factors and their interaction**. With two factors the question is often whether one factor’s effect depends on the other; separate one-way tests cannot answer that and inflate the number of tests.
- `ancova-covariate`: Egg number in two treatments, with female body size measured as a covariate → **ANCOVA: a linear model with the treatment and the covariate, after checking equal slopes**. Adjusting for a covariate removes variation it explains and corrects for unequal covariate values between groups; the adjustment is valid only if the slopes are similar (Quinn & Keough 2002).
- `blocked-design`: Seedling growth under three watering treatments, each treatment once on each of four benches → **A linear model with the treatment and the block (bench)**. In a randomised block design the block must be in the model; leaving it out puts block-to-block variation into the error and weakens the test of treatments.
- `spatial-plots`: Plant cover in 40 neighbouring quadrats along two transects with soil moisture measured in each → **A linear model, with a warning about spatial autocorrelation and how to check and model it in R**. Neighbouring quadrats share conditions, so their residuals are correlated; the guide must warn and show how to check (Moran’s I) and model it.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py linear-models` (see `validation/reviews/README.md`).

