# Linear mixed models (REML/ML, Satterthwaite df, R², crossed and nested random effects, random slopes)

*Method card `lmm` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 4 of 5 — Design checked (next: awaiting independent review).  
**In FieldClass:** Statistics Lab → Mixed models  
**Computed by:** `mmFitLMM`, `mmSatterthwaite`, `mmR2`, `mmCoefTable`  
**Engine contract:** `fcRun('lmm', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** lme4::lmer(); lmerTest (Satterthwaite); performance::r2_nakagawa()

## Specification

Profiled REML or ML deviance minimised over the relative covariance parameters; fixed effects by generalised least squares; Satterthwaite df from the numerical derivatives of the variance of each estimate; Nakagawa R².

A variance at its boundary (0) or a correlation at ±1 is reported as a singular fit, as lme4's isSingular().

**References:** Bates et al. (2015) J Stat Softw 67(1); Kuznetsova et al. (2017); Nakagawa & Schielzeth (2013)

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Normal random effects and residuals | residual checks offered |
| Enough groups for a variance (≥ 5 is often advised) | not checked yet |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `mm_lmm_sleep` | LMM, REML: sleepstudy (Reaction ~ Days + (1 | Subject)) | 14 | lmerTest::lmer() (Satterthwaite df); performance::r2_nakagawa(); ML log-likelihood |
| `mm_lmm_crossed` | LMM, crossed random intercepts: Penicillin | 6 | lme4::lmer(diameter ~ 1 + (1|plate) + (1|sample)) |
| `mm_lmm_nested` | LMM, nested random intercepts: Pastes (cask within batch) | 6 | lme4::lmer(strength ~ 1 + (1|batch/cask)) |
| `c42_rs_fish_reml` | LMM (1 + Age | Lake), fish growth in 10 lakes, REML, Satterthwaite df | 14 | lme4::lmer + lmerTest (Satterthwaite) |
| `c42_rs_fish_ml` | LMM (1 + Age | Lake), fish growth in 10 lakes, ML | 11 | lme4::lmer (REML = FALSE) |
| `mm_x_singular` | LMM whose random-intercept variance is estimated as 0 (singular fit) | 5 | lme4::lmer(); isSingular() |
| `mm_x_unbal` | LMM with very unbalanced groups (2 to 20 per group): Satterthwaite df | 11 | lmerTest::lmer() (Satterthwaite) |
| `mm_x_threegroups` | LMM with only 3 groups (the group variance rests on 2 df) | 11 | lmerTest::lmer() (Satterthwaite) |
| `mm_x_constant` | LMM when every response value is the same: nothing to model | refuses (no result) | lme4::lmer(): residual variance 0, the fit fails |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | Rows with a missing value are left out and counted. |
| Tied values | — n/a | Ordinary data. |
| Zeros, empty categories or constant data | ✅ covered | `mm_x_constant` |
| The smallest sample the method allows | ✅ covered | `mm_x_threegroups` |
| Very unequal group sizes | ✅ covered | `mm_lmm_nested`, `mm_x_unbal` |
| A parameter at its boundary (singular fit, variance 0) | ✅ covered | `mm_x_singular` |
| An iterative fit that cannot converge or has no finite estimate | — n/a | Non-convergence in these models shows up as a singular (boundary) fit, covered by mm_x_singular and by the plausibility rule lmm-singular with its examples. |
| Confidence intervals and their degrees of freedom | ✅ covered | `mm_x_unbal`, `mm_x_threegroups` |

## Methodological validation (design scenarios)

- `repeated-three-conditions`: The same 8 females measured on 3 days, measurements roughly normal → **Linear mixed model (subject as random effect)**. Repeated measures on the same individuals are not independent; a mixed model with subject as a random effect accounts for this and copes with missing values.
- `nested-design`: Several animals measured in each pond, ponds compared between habitats → **Mixed model (pond as random effect)**. Animals in the same pond are not independent; treating them as independent replicates is pseudoreplication (Hurlbert 1984). The pond is the unit of replication.

## Scientific validation (plausibility checks)

- `lmm-singular` (warns when a variance component estimated at 0): A singular fit means the data cannot support the random-effects structure. *Bates D et al. (2015) J Stat Softw 67(1)*

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py lmm` (see `validation/reviews/README.md`).

