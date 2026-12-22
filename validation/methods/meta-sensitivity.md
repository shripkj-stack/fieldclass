# Leave-one-out and subgroup analysis

*Method card `meta-sensitivity` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 3 of 5 — Hard cases complete (next: no design scenario in the test guide yet).  
**In FieldClass:** Meta-Analysis Studio → Sensitivity  
**Computed by:** `metaFit`  
**Engine contract:** `fcRun('meta-sensitivity', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** metafor::leave1out(); rma(subset = )

## Specification

Refits the model k times, each time without one study; subgroups are fitted separately with their own τ².

Uses the same estimator and test settings as the main model.

**References:** Viechtbauer & Cheung (2010) Res Synth Methods 1:112

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| As for the model | see the specification |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `ma_bcg_loo` | Leave-one-out (REML) - BCG log RR | 52 | metafor::leave1out() |
| `ma_bcg_subgroup` | Subgroups by allocation (REML, fitted separately) - BCG log RR | 3 | metafor::rma(subset = alloc == g) |
| `ma_norm_loo_dlkh` | Leave-one-out (DL + modified Knapp-Hartung) - Normand MD | 36 | metafor::leave1out(rma(method = "DL", test = "adhoc")) |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | As for the model. |
| Tied values | — n/a | As for the model. |
| Zeros, empty categories or constant data | — n/a | As for the model. |
| The smallest sample the method allows | — n/a | As for the model. |
| Very unequal group sizes | — n/a | Subgroup sizes may differ; each is fitted on its own. |
| A parameter at its boundary (singular fit, variance 0) | — n/a | As for the model (τ² may reach 0 in a subgroup). |
| An iterative fit that cannot converge or has no finite estimate | — n/a | As for the model. |
| Confidence intervals and their degrees of freedom | ✅ covered | `ma_bcg_loo`, `ma_norm_loo_dlkh` |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py meta-sensitivity` (see `validation/reviews/README.md`).

