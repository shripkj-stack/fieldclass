# Model selection by AIC and AICc

*Method card `model-selection` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 3 of 5 — Hard cases complete (next: no design scenario in the test guide yet).  
**In FieldClass:** Statistics Lab → Model selection  
**Computed by:** `mmICTable`  
**Engine contract:** `fcRun('model-selection', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** AIC(); AICc = AIC + 2k(k + 1)/(n − k − 1)

## Specification

Akaike weights exp(−Δ/2)/Σexp(−Δ/2).

Models compared must be fitted to the same rows and by ML.

**References:** Burnham & Anderson (2002)

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Same data for every model | checked |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `mm_select_grouse` | AIC/AICc model selection, Poisson and NB2 GLMMs: grouse ticks | 32 | glmmTMB::glmmTMB(); AIC(); AICc = AIC + 2k(k + 1)/(n - k - 1); Akaike weights |
| `mm_select_sleep` | AIC/AICc for linear mixed models fitted by ML: sleepstudy | 6 | lme4::lmer(REML = FALSE); AIC(); AICc |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | Rows are the same for every model by construction. |
| Tied values | — n/a | Ties in AIC are reported as equal. |
| Zeros, empty categories or constant data | — n/a | No data of its own. |
| The smallest sample the method allows | — n/a | AICc is the small-sample version. |
| Very unequal group sizes | — n/a | There are no groups whose sizes could differ. |
| A parameter at its boundary (singular fit, variance 0) | — n/a | Inherits from the models. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | Inherits from the models. |
| Confidence intervals and their degrees of freedom | — n/a | No interval. |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py model-selection` (see `validation/reviews/README.md`).

