# Egger's regression test

*Method card `publication-bias-egger` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 3 of 5 — Hard cases complete (next: no design scenario in the test guide yet).  
**In FieldClass:** Meta-Analysis Studio → Publication bias  
**Computed by:** `eggerTest`  
**Engine contract:** `fcRun('publication-bias-egger', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** metafor::regtest(model = "rma" | "lm")

## Specification

Regresses the effect sizes on their standard errors (meta-regression, or the classical weighted linear regression of yᵢ/SEᵢ on 1/SEᵢ); the test of the slope (or intercept) is the test of funnel asymmetry.

Uses the same τ² method as the main model.

**References:** Egger et al. (1997) BMJ 315:629; Sterne & Egger (2005)

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Ten or more studies for useful power | not checked |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `eg_bcg_rma` | Egger's test, meta-regression on SE (REML) - BCG log RR | 5 | metafor::regtest(rma(method = "REML"), model = "rma") |
| `eg_bcg_lm` | Egger's test, classic weighted regression - BCG log RR | 5 | metafor::regtest(rma(method = "REML"), model = "lm") |
| `eg_hack_rma` | Egger's test, meta-regression on SE (fixed effect) - Hackshaw 1998 | 5 | metafor::regtest(rma(method = "EE"), model = "rma") |
| `eg_hack_lm` | Egger's test, classic weighted regression - Hackshaw 1998 | 5 | metafor::regtest(rma(method = "EE"), model = "lm") |
| `eg_k5_fe` | Egger's test with 5 studies (fixed effect) | 2 | metafor::regtest(rma(method = "EE"), model = "rma") |
| `eg_equal_se` | Egger's test when every study has the same standard error: the regression on SE is not identifiable | refuses (no result) | metafor::regtest(): the SE predictor is constant (model matrix not of full rank) |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | — n/a | As for the model. |
| Tied values | — n/a | Ordinary data. |
| Zeros, empty categories or constant data | ✅ covered | `eg_equal_se` |
| The smallest sample the method allows | ✅ covered | `eg_k5_fe` |
| Very unequal group sizes | — n/a | There are no groups whose sizes could differ. |
| A parameter at its boundary (singular fit, variance 0) | ✅ covered | `eg_equal_se` |
| An iterative fit that cannot converge or has no finite estimate | — n/a | Egger's regression is fitted with the same bounded τ² search as meta-regression, which cannot fail to converge; the unidentifiable case (equal SEs) is covered by eg_equal_se. |
| Confidence intervals and their degrees of freedom | ✅ covered | `eg_bcg_rma`, `eg_bcg_lm`, `eg_hack_rma`, `eg_hack_lm` |

## Methodological validation (design scenarios)

None yet.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py publication-bias-egger` (see `validation/reviews/README.md`).

