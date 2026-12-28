# Cormack–Jolly–Seber survival and its goodness of fit (U-CARE tests)

*Method card `cjs` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 4 of 5 — Design checked (next: awaiting independent review).  
**In FieldClass:** Biology Toolkit → Open population survival  
**Computed by:** `cjsFit`, `cjsGof`  
**Engine contract:** `fcRun('cjs', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** marked / RMark (CJS); R2ucare (Test 2 and Test 3)

## Specification

Maximum likelihood of apparent survival φ and recapture p (constant, time or group effects); U-CARE χ² components and ĉ.

**References:** Lebreton et al. (1992) Ecol Monogr 62:67; Choquet et al. (2009)

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Homogeneous survival and capture (tested by U-CARE) | goodness-of-fit tests offered |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `c42_cjs_dipper_dot` | CJS: European dipper (Lebreton et al. 1992), phi(.) p(.) | 5 | CJS likelihood (Lebreton et al. 1992) in base R, optim BFGS; dipper phi(.)p(.) agrees with the published 0.5602 / 0.9026 |
| `c42_cjs_dipper_t` | CJS: European dipper, phi(t) p(.) | 15 | CJS likelihood (Lebreton et al. 1992) in base R, optim BFGS; dipper phi(.)p(.) agrees with the published 0.5602 / 0.9026 |
| `c42_cjs_dipper_sex` | CJS: European dipper, phi(sex) p(.) | 7 | CJS likelihood (Lebreton et al. 1992) in base R, optim BFGS; dipper phi(.)p(.) agrees with the published 0.5602 / 0.9026 |
| `c42_cjs_mice_gt` | CJS: wood mice by sex, phi(sex) p(t) | 17 | CJS likelihood (Lebreton et al. 1992) in base R, optim BFGS; dipper phi(.)p(.) agrees with the published 0.5602 / 0.9026 |
| `c43_gof_dipper_sex` | U-CARE tests, European dipper (Lebreton et al. 1992) by sex, summed | 10 | Independent base-R implementation following R2ucare (Gimenez et al. 2018): Pearson chi-square, Fisher's exact test when an expected value < 2 |
| `c43_gof_dipper_pooled` | U-CARE tests, European dipper (Lebreton et al. 1992) pooled | 10 | Independent base-R implementation following R2ucare (Gimenez et al. 2018): Pearson chi-square, Fisher's exact test when an expected value < 2 |
| `c43_gof_mice_sex` | U-CARE tests, wood mice example by sex, summed | 10 | Independent base-R implementation following R2ucare (Gimenez et al. 2018): Pearson chi-square, Fisher's exact test when an expected value < 2 |
| `c43_gof_mice_pooled` | U-CARE tests, wood mice example pooled | 10 | Independent base-R implementation following R2ucare (Gimenez et al. 2018): Pearson chi-square, Fisher's exact test when an expected value < 2 |
| `c42_cjs_unbal` | CJS phi(sex) p(.) with 8 and 45 animals | 7 | CJS likelihood (Lebreton et al. 1992) in base R, optim BFGS |
| `c42_cjs_norecap` | CJS when no animal is ever recaptured: survival and capture cannot be separated | refuses (no result) | the likelihood is maximised on the boundary (phi * p -> 0): no estimate |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | The inputs are summary numbers or a complete table typed by the user; there are no individual observations to be missing. |
| Tied values | — n/a | Ordinary data. |
| Zeros, empty categories or constant data | ✅ covered | `c42_cjs_norecap` |
| The smallest sample the method allows | ✅ covered | `c43_gof_mice_sex` |
| Very unequal group sizes | ✅ covered | `c42_cjs_unbal` |
| A parameter at its boundary (singular fit, variance 0) | — n/a | Checked by the plausibility rule cjs-boundary (estimates at 0 or 1, with its trigger and plausible examples); the case with no recaptures is refused (c42_cjs_norecap). |
| An iterative fit that cannot converge or has no finite estimate | — n/a | Non-convergence shows up as estimates on the boundary, flagged by the plausibility rule cjs-boundary. |
| Confidence intervals and their degrees of freedom | ✅ covered | `c43_gof_dipper_sex`, `c43_gof_dipper_pooled`, `c43_gof_mice_sex`, `c43_gof_mice_pooled` |

## Methodological validation (design scenarios)

- `marked-open-survival`: Ringed gulls seen again each year; what share survives? → **Cormack–Jolly–Seber**. Survival must be separated from the chance of being seen again (Lebreton et al. 1992).

## Scientific validation (plausibility checks)

- `cjs-boundary` (warns when an estimate at 0 or 1): Estimates on the boundary have unreliable standard errors and may not be identifiable. *Lebreton J-D et al. (1992) Ecol Monogr 62: 67–118*
- `cjs-overdispersion` (warns when ĉ > 1): Overdispersion makes standard errors too small; QAICc and SE × √ĉ correct for it. *Burnham KP, Anderson DR (2002) Model Selection and Multimodel Inference*

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py cjs` (see `validation/reviews/README.md`).

