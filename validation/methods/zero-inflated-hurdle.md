# Zero-inflated and hurdle count models (ZIP, ZINB, hurdle Poisson and NB)

*Method card `zero-inflated-hurdle` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**In FieldClass:** Statistics Lab → Linear models & GLMs  
**Computed by:** `glmZiFit`  
**Engine contract:** `fcRun('zero-inflated-hurdle', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** pscl::zeroinfl(); pscl::hurdle() (reltol = 1e-14)

## Specification

Maximum likelihood of the two-part models (BFGS on the joint likelihood, starting from separate fits); standard errors from the numerical Hessian.

**References:** Zeileis, Kleiber & Jackman (2008) J Stat Softw 27(8)

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Excess zeros come from a separate process | compare AIC with the ordinary GLM |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `c43_zi_zip_z1` | Zero-inflated Poisson, juvenile reef fish per quadrat: Substrate + Depth | Substrate | 15 | pscl::zeroinfl (reltol = 1e-14) |
| `c43_zi_zip_z2` | Zero-inflated Poisson, juvenile reef fish per quadrat: Substrate + Depth | Substrate + Depth_m | 17 | pscl::zeroinfl (reltol = 1e-14) |
| `c43_zi_zinb_z1` | Zero-inflated negative binomial, juvenile reef fish per quadrat: Substrate + Depth | Substrate | 16 | pscl::zeroinfl (reltol = 1e-14) |
| `c43_zi_zinb_z2` | Zero-inflated negative binomial, juvenile reef fish per quadrat: Substrate + Depth | Substrate + Depth_m | 18 | pscl::zeroinfl (reltol = 1e-14) |
| `c43_zi_hp_z1` | Hurdle Poisson, juvenile reef fish per quadrat: Substrate + Depth | Substrate | 15 | pscl::hurdle (reltol = 1e-14) |
| `c43_zi_hp_z2` | Hurdle Poisson, juvenile reef fish per quadrat: Substrate + Depth | Substrate + Depth_m | 17 | pscl::hurdle (reltol = 1e-14) |
| `c43_zi_hnb_z1` | Hurdle negative binomial, juvenile reef fish per quadrat: Substrate + Depth | Substrate | 16 | pscl::hurdle (reltol = 1e-14) |
| `c43_zi_hnb_z2` | Hurdle negative binomial, juvenile reef fish per quadrat: Substrate + Depth | Substrate + Depth_m | 18 | pscl::hurdle (reltol = 1e-14) |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | ⬜ open | no case yet |
| Tied values | ⬜ open | no case yet |
| Zeros, empty categories or constant data | ✅ covered | `c43_zi_zip_z1`, `c43_zi_hp_z1` |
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

