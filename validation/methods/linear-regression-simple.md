# Simple linear regression

*Method card `linear-regression-simple` · generated from `validation/methods.json` — edit the registry, then run `python tools/methods.py`.*

**Status:** level 4 of 5 — Design checked (next: awaiting independent review).  
**In FieldClass:** Statistics Lab → Test guide / Regression  
**Computed by:** `tgLinReg`  
**Engine contract:** `fcRun('linear-regression-simple', …)` — the page, its R script and the R validation all use this one path.  
**Reference implementation:** lm(y ~ x); confint()

## Specification

Least squares a, b with standard errors from the residual variance on n − 2 df; t tests, R², adjusted R², 95% CI of the slope.

**References:** Zar (2010) ch. 17

## Assumptions

| Assumption | How FieldClass handles it |
|---|---|
| Linearity, constant variance, normal residuals | residual plots offered |
| Independent observations | not checked |

## Numerical validation (reference cases)

| Case | What it tests | Values | Source |
|---|---|---|---|
| `tg_linreg_a` | Simple linear regression, n = 12 | 9 | R lm(y ~ x), confint() |
| `tg_linreg_b` | Simple linear regression, n = 30 | 9 | R lm(y ~ x), confint() |
| `tg_linreg_n3` | Simple linear regression, n = 3 (residual df = 1) | 9 | lm(y ~ x), confint() |
| `tg_linreg_ties` | Simple linear regression with repeated x values | 9 | lm(y ~ x), confint() |
| `tg_linreg_constant_x` | Simple linear regression when x never changes: no slope exists | refuses (no result) | R: lm gives NA for the slope (singular fit) |
| `tg_linreg_missing` | Simple linear regression, pairs with a missing value are left out | 9 | lm() on complete pairs |

## Hard cases

| Kind | Status | Case or reason |
|---|---|---|
| Missing values: blanks and NA are left out the way the page does it | ✅ covered | `tg_linreg_missing` |
| Tied values | ✅ covered | `tg_linreg_ties` |
| Zeros, empty categories or constant data | ✅ covered | `tg_linreg_constant_x` |
| The smallest sample the method allows | ✅ covered | `tg_linreg_n3` |
| Very unequal group sizes | — n/a | There are no groups whose sizes could differ. |
| A parameter at its boundary (singular fit, variance 0) | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| An iterative fit that cannot converge or has no finite estimate | — n/a | A closed-form calculation: there is no iterative fit that could fail to converge or reach a boundary. |
| Confidence intervals and their degrees of freedom | ✅ covered | `tg_linreg_n3`, `tg_linreg_ties` |

## Methodological validation (design scenarios)

- `prediction`: How does mass change with length? (20 animals) → **Simple linear regression**. Prediction of Y from X is regression, not correlation.

## Scientific validation (plausibility checks)

None yet.

## Review

Status: **awaiting review**.

To review this method, generate its packet with `python tools/review_packet.py linear-regression-simple` (see `validation/reviews/README.md`).

