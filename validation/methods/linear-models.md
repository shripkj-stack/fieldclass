# Linear models: two-way ANOVA, ANCOVA, Type II and III tests, estimated marginal means

*Method card `linear-models` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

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

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | ⬜ open | no case yet |
| Tied values | ⬜ open | no case yet |
| Zeros, empty categories or constant data | ⬜ open | no case yet |
| The smallest sample the method allows | ⬜ open | no case yet |
| Very unequal group sizes | ✅ covered | `c40_glm_anova2`, `c40_glm_anova3` |
| A parameter at its boundary (singular fit, variance 0) | — n/a | Aliased terms (an empty factor combination) are refused with a message. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| Confidence intervals and their degrees of freedom | ⬜ open | no case yet |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

