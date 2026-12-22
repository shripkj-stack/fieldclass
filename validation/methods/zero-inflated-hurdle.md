# Zero-inflated and hurdle count models (ZIP, ZINB, hurdle Poisson and NB)

*Method card `zero-inflated-hurdle` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 3 of 5 — Hard cases complete (next: no design scenario in the test guide yet).  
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
| `c43_zi_hp_missing` | Hurdle Poisson with missing counts and depths (complete rows only) | 15 | pscl::hurdle (reltol = 1e-14; rows with NA left out) |
| `c43_zi_hp_unbal` | Hurdle Poisson with substrate groups of 8, 20 and 60 quadrats | 15 | pscl::hurdle (reltol = 1e-14; rows with NA left out) |
| `c43_zi_hp_small` | Hurdle Poisson from 30 quadrats (10 per substrate) | 15 | pscl::hurdle (reltol = 1e-14; rows with NA left out) |
| `c43_zi_zip_ties` | Zero-inflated Poisson with depths recorded to the nearest 3 m (many ties) | 15 | pscl::zeroinfl (reltol = 1e-14; rows with NA left out) |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | ✅ covered | `c43_zi_hp_missing` |
| Tied values | ✅ covered | `c43_zi_zip_ties` |
| Zeros, empty categories or constant data | ✅ covered | `c43_zi_zip_z1`, `c43_zi_hp_z1` |
| The smallest sample the method allows | ✅ covered | `c43_zi_hp_small` |
| Very unequal group sizes | ✅ covered | `c43_zi_hp_unbal` |
| A parameter at its boundary (singular fit, variance 0) | — n/a | When one group has no zeros beyond what the count part expects (or only zeros), a zero-part coefficient runs off towards infinity. R (pscl) and FieldClass both stop at an arbitrary large value with a huge SE, so the numbers cannot be compared; FieldClass marks such a coefficient as being at the edge and says it is not meaningful. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | Non-convergence in these models is the boundary case above (a zero-part coefficient running to infinity); FieldClass refits from several starts (BFGS, then Nelder-Mead) and flags the boundary. |
| Confidence intervals and their degrees of freedom | — n/a | Wald z tests and likelihood-ratio tests; no residual degrees of freedom are used. |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py zero-inflated-hurdle` (see `validation/reviews/README.md`).

